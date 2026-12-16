#!/usr/bin/env node
// Local, read-only adapter for the versioned pilot. No consumer code execution.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const hex=/^#[0-9A-F]{6}$/i, digest=/^[a-f0-9]{64}$/;
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const sha=x=>createHash('sha256').update(x).digest('hex');
const fail=x=>{throw Error(x)};

export function luminance(color){
 if(typeof color!=='string'||!hex.test(color))fail('Expected six-digit hex color');
 const rgb=color.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
}
export function contrast(a,b){
 const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
export function validateContract(c,t){
 if(!object(c)||c.schemaVersion!==1||!/^\d+\.\d+\.\d+$/.test(c.version)||c.status!=='pilot')fail('Unsupported federation contract');
 const f=c.figure;
 if(!object(f)||!object(c.profiles)||!object(c.scientific)||!Array.isArray(c.requiredReview))fail('Incomplete contract');
 for(const [k,v] of Object.entries({background:t.color.neutral.white,ink:t.color.neutral.ink,muted:t.color.neutral.muted,hairline:t.color.neutral.line})){
  if(f[k]!==v)fail('Foundation drift: '+k);
 }
 for(const k of ['background','ink','muted','hairline','missing'])if(!hex.test(f[k]))fail('Invalid figure color '+k);
 for(const k of ['bodyPt','labelPt','panelPt','strokePt','axisPt','markerPt','exportDpi'])if(!Number.isFinite(f[k])||f[k]<=0)fail('Invalid figure size '+k);
 if(f.fontFamily!=='sans-serif'||!Array.isArray(f.fontFallback)||!f.fontFallback.length||f.fontFallback.some(x=>!nonempty(x)))fail('Invalid font defaults');
 for(const [k,v] of Object.entries(c.profiles)){
  if(!/^[a-z]+(?:-[a-z]+)*$/.test(k)||!object(v)||!hex.test(v.accent)||!hex.test(v.wash)||!nonempty(v.intent))fail('Invalid profile '+k);
  if(contrast(v.accent,f.background)<4.5||contrast(v.accent,t.color.neutral.paper)<4.5||contrast(v.accent,v.wash)<4.5)fail('Insufficient accent text contrast '+k);
 }
 const expected=['evidence','encoding','zeroMissing','accessibility','composition','delivery','integrity'];
 if(JSON.stringify(c.requiredReview)!==JSON.stringify(expected))fail('Invalid review inventory');
 for(const k of ['categorical','sequential','diverging','cyclic','none'])if(!object(c.scientific[k]))fail('Missing color relationship '+k);
 const cats=c.scientific.categorical.colors;
 if(!Array.isArray(cats)||cats.length!==8||cats.some(x=>!hex.test(x))||new Set(cats).size!==8)fail('Invalid categorical reference');
 return c;
}

export function adapters(c,profile,sourceDigest){
 if(!Object.hasOwn(c.profiles,profile)||!digest.test(sourceDigest))fail('Unknown profile or source digest');
 const p=c.profiles[profile],f=c.figure;
 const css=[
  '/* AZML federation '+c.version+'; '+profile+'; contract SHA-256 '+sourceDigest+' */',
  '/* Editorial identity only; never use these accents as automatic data colors. */',
  ':root {',
  '  --azml-project-accent: '+p.accent+';',
  '  --azml-project-wash: '+p.wash+';',
  '  --azml-figure-bg: '+f.background+';',
  '  --azml-figure-ink: '+f.ink+';',
  '  --azml-figure-muted: '+f.muted+';',
  '  --azml-figure-missing: '+f.missing+';',
  '}',''
 ].join('\n');
 // Direct matplotlib rcParams.update-compatible JSON. Deliberately no
 // axes.prop_cycle or image.cmap: data colors must be chosen explicitly.
 const mpl={
  'font.family':f.fontFamily,'font.sans-serif':f.fontFallback,
  'font.size':f.bodyPt,'axes.labelsize':f.labelPt,'axes.titlesize':f.panelPt,
  'figure.facecolor':f.background,'axes.facecolor':f.background,'savefig.facecolor':f.background,
  'text.color':f.ink,'axes.labelcolor':f.ink,'axes.edgecolor':f.ink,
  'xtick.color':f.ink,'ytick.color':f.ink,'axes.linewidth':f.axisPt,
  'lines.linewidth':f.strokePt,'lines.markersize':f.markerPt,
  'axes.spines.top':false,'axes.spines.right':false,
  'savefig.dpi':f.exportDpi,'svg.fonttype':'none'
 };
 return {version:c.version,profile,sourceDigest,css,matplotlib:mpl};
}

export function figureIssues(c,sourceDigest,m,release=false){
 const errors=[],notes=[];
 const requireText=(v,k)=>{if(!nonempty(v))errors.push('Missing '+k)};
 if(!object(m))return {errors:['Expected figure declaration object'],notes};
 if(m.schemaVersion!==1||m.federationVersion!==c.version||m.federationSHA256!==sourceDigest)errors.push('Federation version/digest mismatch');
 if(!Object.hasOwn(c.profiles,m.profile))errors.push('Unknown profile');
 for(const k of ['figureId','question','source','units','denominator','uncertainty','zeroTreatment','missingTreatment','widthMM','heightMM']){
  if(k.endsWith('MM')){if(!Number.isFinite(m[k])||m[k]<=0)errors.push('Invalid '+k)}
  else requireText(m[k],k);
 }
 if(!['observed','predicted','simulated','illustrative','mixed'].includes(m.evidence))errors.push('Invalid evidence category');
 if(m.evidence==='mixed')requireText(m.evidenceKey,'evidenceKey');
 if(m.zeroTreatment===m.missingTreatment)errors.push('Zero and missing treatments must be distinguished');
 if(m.medium!=='scientific')errors.push('This declaration is for scientific figures');
 const e=m.encoding;
 if(!object(e)||!Object.hasOwn(c.scientific,e.relationship))errors.push('Invalid encoding relationship');
 else if(e.relationship==='none')requireText(e.reason,'encoding.reason');
 else {
  for(const k of ['map','version','normalization','direction','units','missing','outOfRange'])requireText(e[k],'encoding.'+k);
  if(e.relationship==='categorical')requireText(e.redundantEncoding,'encoding.redundantEncoding');
  if(e.relationship==='diverging'&&!Number.isFinite(e.center))errors.push('Diverging center required');
  if(e.relationship==='cyclic'&&(!Number.isFinite(e.period)||e.period<=0||!Number.isFinite(e.origin)))errors.push('Cyclic origin and positive period required');
  if(e.map==='project-accent'||e.map==='artistic-hue')errors.push('Editorial/artistic accent is not a scientific data palette');
 }
 if(!['draft','review','release-candidate'].includes(m.status))errors.push('Invalid status');
 if(release&&m.status!=='release-candidate')errors.push('Release review requires release-candidate status');
 for(const k of c.requiredReview){
  const v=m.review?.[k];
  if(v!=='pass'){
   const msg='Human review outstanding: '+k;
   (release?errors:notes).push(msg);
  }
 }
 if(release){for(const k of ['reviewer','date','notes'])requireText(m.review?.[k],'review.'+k)}
 return {errors,notes,nonClaim:'Declaration checks only; inspect actual figure, source, rights, accessibility and scientific meaning. Use azml check/review for asset integrity.'};
}

async function main(){
 const bytes=await readFile(resolve(root,'kit/federation.json'));
 const c=validateContract(JSON.parse(bytes),JSON.parse(await readFile(resolve(root,'kit/tokens.json'),'utf8')));
 const hash=sha(bytes);
 const [cmd,...args]=process.argv.slice(2);
 if(cmd==='list'&&!args.length){console.log(JSON.stringify({version:c.version,sha256:hash,profiles:c.profiles},null,2));return}
 if(cmd==='style'&&args.length===2){
  const a=adapters(c,args[0],hash);
  if(args[1]==='css')console.log(a.css.trimEnd());
  else if(args[1]==='matplotlib')console.log(JSON.stringify(a.matplotlib,null,2));
  else fail('Format must be css or matplotlib');
  return;
 }
 if(cmd==='check'&&(args.length===1||args.length===2&&args[1]==='--release')){
  const m=JSON.parse(await readFile(resolve(args[0]),'utf8'));
  const r=figureIssues(c,hash,m,args[1]==='--release');
  console.log(JSON.stringify(r,null,2));if(r.errors.length)process.exitCode=1;return;
 }
 fail('Use list | style PROFILE css|matplotlib | check FIGURE.json [--release]');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{await main()}catch(e){console.error(e.message);process.exitCode=1}
}
