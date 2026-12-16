import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateContract,contrast,adapters,figureIssues} from './federation.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const bytes=await readFile(join(root,'kit/federation.json'));
const c=JSON.parse(bytes),t=JSON.parse(await readFile(join(root,'kit/tokens.json'),'utf8'));
const hash=createHash('sha256').update(bytes).digest('hex');
const run=(...args)=>execFileSync(process.execPath,[join(root,'tools/federation.mjs'),...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
const draft=()=>({schemaVersion:1,federationVersion:c.version,federationSHA256:hash,
 profile:'geometric-methods',medium:'scientific',status:'draft',figureId:'synthetic-demo',
 question:'Does the synthetic display distinguish zero from missing?',
 source:'Synthetic demonstration only; no biological input',units:'arbitrary units',denominator:'three illustrative rows',
 evidence:'illustrative',uncertainty:'none; demonstration only',zeroTreatment:'open baseline marker',
 missingTreatment:'gray cross at separate missing row',widthMM:90,heightMM:65,
 encoding:{relationship:'none',reason:'position and shape only'},review:{}});

test('contract preserves editorial foundation and accessible accent text pairs',()=>{
 assert.equal(validateContract(c,t),c);
 assert.equal(contrast('#000000','#FFFFFF'),21);
 for(const p of Object.values(c.profiles)){
  for(const ground of [c.figure.background,t.color.neutral.paper,p.wash])assert.ok(contrast(p.accent,ground)>=4.5);
 }
 const bad=structuredClone(c);bad.figure.ink='#000000';assert.throws(()=>validateContract(bad,t),/drift/);
 const low=structuredClone(c);low.profiles.general.accent='#FFFFFF';assert.throws(()=>validateContract(low,t),/contrast/);
});
test('style adapters keep identity and scientific encodings separate',()=>{
 const a=adapters(c,'reference-atlas',hash),b=adapters(c,'scaling-dynamics',hash);
 assert.notEqual(a.css,b.css);
 assert.deepEqual(a.matplotlib,b.matplotlib);
 assert.ok(!Object.hasOwn(a.matplotlib,'axes.prop_cycle'));
 assert.ok(!Object.hasOwn(a.matplotlib,'image.cmap'));
 assert.match(a.css,new RegExp(hash));
 assert.throws(()=>adapters(c,'unknown',hash));
 assert.throws(()=>adapters(c,'general','bad'));
});
test('figure semantics, missingness and color relationship refusals',()=>{
 let m=draft();assert.deepEqual(figureIssues(c,hash,m).errors,[]);
 assert.equal(figureIssues(c,hash,m).notes.length,7);
 m.missingTreatment=m.zeroTreatment;assert.match(figureIssues(c,hash,m).errors.join(' '),/distinguished/);
 m=draft();m.evidence='mixed';assert.match(figureIssues(c,hash,m).errors.join(' '),/evidenceKey/);
 m=draft();m.encoding={relationship:'diverging',map:'RdBu_r',version:'example',normalization:'linear',direction:'standard',units:'units',missing:'gray cross',outOfRange:'label'};
 assert.match(figureIssues(c,hash,m).errors.join(' '),/center/);m.encoding.center=0;assert.deepEqual(figureIssues(c,hash,m).errors,[]);
 m.encoding.map='project-accent';assert.match(figureIssues(c,hash,m).errors.join(' '),/Editorial/);
 m.encoding.relationship='cyclic';m.encoding.map='twilight';assert.match(figureIssues(c,hash,m).errors.join(' '),/period/);
 m=draft();m.federationSHA256='0'.repeat(64);assert.match(figureIssues(c,hash,m).errors.join(' '),/digest/);
});
test('release declarations are not automatic approval',()=>{
 const m=draft();assert.ok(figureIssues(c,hash,m,true).errors.length>0);
 m.status='release-candidate';
 m.review=Object.fromEntries(c.requiredReview.map(x=>[x,'pass']));
 Object.assign(m.review,{reviewer:'synthetic test',date:'2000-01-01',notes:'test declarations only'});
 assert.deepEqual(figureIssues(c,hash,m,true).errors,[]);
 assert.match(figureIssues(c,hash,m,true).nonClaim,/Declaration checks only/);
});
test('CLI read-only integration',async()=>{
 assert.equal(JSON.parse(run('list')).sha256,hash);
 assert.match(run('style','reference-atlas','css'),/--azml-project-accent/);
 assert.equal(JSON.parse(run('style','general','matplotlib'))['svg.fonttype'],'none');
 const d=await mkdtemp(join(tmpdir(),'azml-federation-'));
 try{
  const p=join(d,'figure.json');await writeFile(p,JSON.stringify(draft()));
  assert.deepEqual(JSON.parse(run('check',p)).errors,[]);
  assert.throws(()=>run('check',p,'--release'));
  assert.throws(()=>run('style','unknown','css'));
 }finally{await rm(d,{recursive:true,force:true})}
});
