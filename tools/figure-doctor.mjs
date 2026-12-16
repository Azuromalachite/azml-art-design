#!/usr/bin/env node
/* Experimental, read-only Figure Doctor. Inventory coordinates: top-left,
   x/y/w/h in a common canvas unit. Never execute or render input SVG/code. */
import {readFile,writeFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {semanticAudit,semanticRules} from './figure-doctor-semantics.mjs';
import {cvdAudit,cvdRules,swatchSVG} from './figure-doctor-cvd.mjs';

const rule=(source,level,remedy)=>({source,level,remedy});
export const rules={
 ...semanticRules,...cvdRules,
 "GEO-001":rule("H10","warning","Inspect intersecting labels; use alternate offsets, a keyed legend or more space."),
 "GEO-002":rule("H06","warning","Inspect canvas bounds and export margins; preserve coordinates."),
 "TYP-001":rule("H08","advisory","Inspect text at intended final size; increase size or change layout if needed."),
 "COL-001":rule("S05","warning","Choose a task-appropriate ordered map; inspect direction and full-resolution luminance."),
 "COL-002":rule("S06","warning","Add non-color cues or change categorical colors; inspect the actual figure under CVD simulations."),
 "COL-003":rule("S06","advisory","Inspect declared text/background pair and actual rendered contrast."),
 "NAV-001":rule("H09","warning","Verify comparison intent; use comparable scales or disclose the transformation."),
 "NAV-002":rule("H09","advisory","Inspect grid prominence against evidence; no universal opacity threshold."),
 "ENC-001":rule("H01","error","Check proportional-area mapping; area, not radius, should scale with declared magnitude."),
 "ENC-002":rule("H01/S01","warning","Inspect truncated zero-baseline bars; use a dot plot or explicit appropriate baseline."),
 "ENC-003":rule("S04","error","Keep missing, refused, censored and numeric states separate."),
 "EVD-001":rule("S01/S04","error","Reconcile declared observation IDs, values and denominators with the source."),
 "EVD-002":rule("S01/S03","advisory","Declare units, denominator and uncertainty semantics."),
 "EVD-003":rule("S01","error","Reconcile expected bar extent against inspected artist data; verify units and mapping."),
 "IMG-001":rule("S07","advisory","Inspect physical scale, acquisition and processing disclosures for image panels."),
 "SAL-001":rule("H04/S02","advisory","Ask a reader what they notice first and whether it matches the message."),
 "LAY-001":rule("H06/H07","advisory","Inspect reading order, alignment and whitespace at final dimensions.")
};
const finite=Number.isFinite;
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const str=x=>typeof x==="string"&&x.trim().length>0;
const arr=(x,name,max=1500)=>{if(!Array.isArray(x)||x.length>max)throw Error("Invalid "+name);return x;};
const fail=x=>{throw Error(x)};
const hex=/^#[0-9a-f]{6}$/i;
const sha=x=>createHash("sha256").update(x).digest("hex");
const box=b=>obj(b)&&["x","y","w","h"].every(k=>finite(b[k]))&&b.w>=0&&b.h>=0;
const area=b=>b.w*b.h;
const inter=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
const near=(a,b)=>Math.abs(a-b)<=1e-9*Math.max(1,Math.abs(a),Math.abs(b));
const pair=x=>Array.isArray(x)&&x.length===2&&x.every(finite)&&x[0]!==x[1];
export function luminance(h){
 if(typeof h!=="string"||!hex.test(h))fail("Expected #RRGGBB");
 const a=h.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return a[0]*.2126+a[1]*.7152+a[2]*.0722;
}
export function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function colorFamily(h){
 if(typeof h!=="string"||!hex.test(h))fail("Invalid category color");
 const [r,g,b]=h.slice(1).match(/../g).map(x=>parseInt(x,16));
 return r>g+45&&r>b+45?"red":g>r+45&&g>b+45?"green":"other";
}
export function validateInventory(i){
 if(!obj(i)||i.schemaVersion!==1||!["svg-estimate","svg-rendered","matplotlib-rendered","synthetic"].includes(i.kind)||!obj(i.canvas)||!finite(i.canvas.width)||!finite(i.canvas.height)||i.canvas.width<=0||i.canvas.height<=0||i.canvas.width>1e7||i.canvas.height>1e7)fail("Invalid inventory/canvas");
 if(i.sourceSHA256!==undefined&&(typeof i.sourceSHA256!=="string"||!/^[a-f0-9]{64}$/.test(i.sourceSHA256)))fail("Invalid source digest");
 if(!Array.isArray(i.limitations)||i.limitations.some(x=>!str(x)))fail("Missing coverage limitations");
 if(i.kind==="svg-rendered"){
  const r=i.render;
  if(!obj(r)||!finite(r.dpi)||r.dpi<72||r.dpi>600||!finite(r.actualWidthMM)||!finite(r.actualHeightMM)||!near(r.actualWidthMM,i.canvas.width*25.4/r.dpi)||!near(r.actualHeightMM,i.canvas.height*25.4/r.dpi)||typeof r.previewSHA256!=="string"||!/^[a-f0-9]{64}$/.test(r.previewSHA256)||!i.sourceSHA256)fail("Invalid rendered SVG size/digest receipt");
 }
 const ids=new Set();
 for(const t of arr(i.texts,"texts")){
  if(!obj(t)||!str(t.id)||ids.has(t.id)||!box(t.box)||!finite(t.size)||t.size<=0||!["estimated","rendered"].includes(t.precision))fail("Invalid text record");
  ids.add(t.id);
 }
 for(const t of arr(i.marks??[],"marks",5000)){
  if(!obj(t)||!str(t.id)||ids.has(t.id)||!box(t.box)||!["estimated","rendered"].includes(t.precision))fail("Invalid shape record");
  ids.add(t.id);
 }
 const axisIds=new Set();
 for(const a of arr(i.axes,"axes")){
  if(!obj(a)||!str(a.id)||axisIds.has(a.id)||!pair(a.xlim)||!pair(a.ylim)||!str(a.xscale)||!str(a.yscale)||!box(a.box))fail("Invalid axis record");
  axisIds.add(a.id);
  if(a.grid!==undefined&&(!obj(a.grid)||!Number.isInteger(a.grid.visible)||a.grid.visible<0||!finite(a.grid.maxAlpha)||a.grid.maxAlpha<0||a.grid.maxAlpha>1))fail("Invalid grid");
 }
 const barIds=new Set();
 for(const b of arr(i.bars,"bars",5000)){
  if(!obj(b)||!str(b.id)||barIds.has(b.id)||!axisIds.has(b.axis)||!["x","y"].includes(b.dimension)||!finite(b.start)||!finite(b.extent)||!(b.box===null||box(b.box)))fail("Invalid bar record");
  barIds.add(b.id);
 }
 return i;
}
export function diagnose(i,m=null,options={}){
 validateInventory(i);
 const {widthMM=i.render?.actualWidthMM??null,minTextPt=7,inventorySHA256=null}=options;
 if(widthMM!==null&&(!finite(widthMM)||widthMM<=0||widthMM>10000))fail("Invalid final width");
 if(!finite(minTextPt)||minTextPt<=0||minTextPt>100)fail("Invalid text threshold");
 if(m!==null&&(!obj(m)||m.schemaVersion!==1||typeof inventorySHA256!=="string"||!/^[a-f0-9]{64}$/.test(inventorySHA256)||m.inventorySHA256!==inventorySHA256))fail("Evidence manifest does not match inventory digest");
 const findings=[],coverage=Object.fromEntries(Object.keys(rules).map(k=>[k,{status:"not-evaluated",reason:"Required evidence unavailable or human judgment required"}]));
 const checked=(id,reason)=>{coverage[id]={status:"evaluated-with-limits",reason};};
 const add=(id,message,location=null,level=rules[id].level,basis="inventory")=>{
  if(findings.length>=1000)fail("Finding budget exceeded; inspect smaller panels");
  findings.push({number:findings.length+1,rule:id,level,message,location,basis,source:rules[id].source,remedy:rules[id].remedy});
 };
 const canvas={x:0,y:0,w:i.canvas.width,h:i.canvas.height};
 const offCanvas=b=>(area(b)>0&&inter(b,canvas)<area(b)-Math.max(1,area(b)*.005))||(inter(b,canvas)===0&&(b.x<0||b.y<0||b.x+b.w>canvas.w||b.y+b.h>canvas.h));
 if(i.texts.length){
  checked("GEO-001","Pairwise axis-aligned text boxes; possible intentional overlap or bounding-box false positive.");
  checked("GEO-002","Text extent versus inventory canvas, not every artist or clip path.");
  if(widthMM!==null)checked("TYP-001","Final width from user or rendered receipt and advisory threshold; uniform scaling assumed.");
  for(let j=0;j<i.texts.length;j++){
   const t=i.texts[j],b=t.box,level=t.precision==="estimated"?"advisory":"warning";
   if(offCanvas(b))add("GEO-002",t.id+" extends beyond canvas",b,level,t.precision);
   if(widthMM!==null){const pt=t.size/i.canvas.width*widthMM*72/25.4;if(pt<minTextPt)add("TYP-001",t.id+" estimated final size "+pt.toFixed(2)+" pt below selected "+minTextPt+" pt",b,"advisory",t.precision);}
   for(let k=j+1;k<i.texts.length;k++){
    const u=i.texts[k],overlap=inter(b,u.box);
    if(overlap>1&&overlap>0.05*Math.min(area(b),area(u.box)))add("GEO-001",t.id+" overlaps "+u.id,{x:Math.min(b.x,u.box.x),y:Math.min(b.y,u.box.y),w:Math.max(b.x+b.w,u.box.x+u.box.w)-Math.min(b.x,u.box.x),h:Math.max(b.y+b.h,u.box.y+u.box.h)-Math.min(b.y,u.box.y)},t.precision==="estimated"||u.precision==="estimated"?"advisory":"warning",t.precision==="estimated"||u.precision==="estimated"?"estimated":"rendered");
   }
  }
 }
 if(i.marks?.length){
  checked("GEO-002","Selected text and simple shape extents versus canvas; clip paths, stroke and intentional cropping not evaluated.");
  for(const t of i.marks){const b=t.box;if(offCanvas(b))add("GEO-002",t.id+" shape extends beyond canvas",b,"advisory",t.precision);}
 }
 const axes=new Map(i.axes.map(a=>[a.id,a])),bars=new Map(i.bars.map(b=>[b.id,b]));
 if(i.axes.some(a=>a.grid)){
  checked("NAV-002","Heuristic: at least five visible major gridlines and max alpha > 0.45; no contrast/density model.");
  for(const a of i.axes)if(a.grid?.visible>=5&&a.grid.maxAlpha>.45)add("NAV-002",a.id+" dense/high-alpha grid (heuristic)",a.box);
 }
 if(i.bars.length){
  checked("ENC-002","Only inspected linear zero-origin bar artists; floating and log bars not covered.");
  for(const b of i.bars){
   const a=axes.get(b.axis),limits=a[b.dimension+"lim"],scale=a[b.dimension+"scale"];
   if(scale==="linear"&&near(b.start,0)&&(Math.min(...limits)>0||Math.max(...limits)<0))add("ENC-002",b.id+" starts at zero but zero is outside visible "+b.dimension+" limits",b.box??a.box);
  }
 }
 if(m){
  if(m.palette!==undefined){
   const p=m.palette;if(!obj(p)||!["sequential","categorical","diverging","cyclic","none"].includes(p.relationship))fail("Invalid palette");
   if(p.relationship==="sequential"){
    const cols=arr(p.colors,"palette colors",1024);if(cols.length<2||!["increasing","decreasing"].includes(p.direction))fail("Invalid ordered palette");
    const l=cols.map(luminance),sign=p.direction==="increasing"?1:-1;
    checked("COL-001","Declared sampled RGB values only, not rendered palette or perceptual uniformity.");
    const n=l.slice(1).filter((v,j)=>sign*(v-l[j])< -1e-6).length;
    if(n)add("COL-001",n+" sampled luminance reversal(s) in declared "+p.direction+" sequence",null,"warning","declaration");
   }
   if(p.relationship==="categorical"){
    const cols=arr(p.colors,"palette colors",1024);if(typeof p.redundantEncoding!=="boolean")fail("Declare redundantEncoding boolean");
    if(cols.length){const f=cols.map(colorFamily);
     checked("COL-002","Simple RGB dominance heuristic, not a CVD model or proof of discriminability.");
     if(f.includes("red")&&f.includes("green")&&!p.redundantEncoding)add("COL-002","Declared red/green categories lack redundant encoding",null,"warning","declaration");
    }
   }
  }
  if(m.textPairs!==undefined){
   const pairs=arr(m.textPairs,"text pairs");
   if(pairs.length){
    checked("COL-003","Declared opaque flat RGB text pairs; 4.5:1 conservative advisory threshold, not publication standard.");
    const seen=new Set();
    for(const p of pairs){if(!obj(p)||!str(p.id)||seen.has(p.id))fail("Invalid text pair");seen.add(p.id);const c=contrast(p.foreground,p.background);if(c<4.5)add("COL-003",p.id+" declared contrast "+c.toFixed(2)+":1",null,"advisory","declaration");}
   }
  }
  if(m.comparisonGroups!==undefined){
   const groups=arr(m.comparisonGroups,"comparison groups");
   if(groups.length){
    checked("NAV-001","Explicit comparability groups only; exact scale type and tolerant ordered limit comparison.");
    for(const g of groups){
     if(!obj(g)||!["x","y"].includes(g.dimension)||!Array.isArray(g.axes)||g.axes.length<2||new Set(g.axes).size!==g.axes.length||g.axes.some(id=>!axes.has(id)))fail("Invalid comparison group");
     const a=axes.get(g.axes[0]),k=g.dimension;
     for(const id of g.axes.slice(1)){const b=axes.get(id);if(a[k+"scale"]!==b[k+"scale"]||!a[k+"lim"].every((v,j)=>near(v,b[k+"lim"][j])))add("NAV-001",a.id+" and "+id+" have different declared comparable "+k+" scales",b.box,"warning","inventory+declaration");}
    }
   }
  }
  if(m.areaMarks!==undefined){
   const ms=arr(m.areaMarks,"area marks");let ratio=null;
   if(ms.length){
    checked("ENC-001","Declared positive values and areas; verifies proportionality, not actual SVG geometry.");
    const seen=new Set();
    for(const p of ms){if(!obj(p)||!str(p.id)||seen.has(p.id)||!finite(p.value)||!finite(p.area)||p.value<0||p.area<0)fail("Invalid area mark");seen.add(p.id);
     if(p.value===0){if(p.area!==0)add("ENC-001",p.id+" zero magnitude has positive declared area",null,"error","declaration");}
     else if(p.area===0){add("ENC-001",p.id+" positive magnitude has zero area",null,"error","declaration");}
     else{const rVal=p.area/p.value;if(!finite(rVal))fail("Non-finite area/value ratio");if(ratio===null)ratio=rVal;else if(!near(rVal,ratio))add("ENC-001",p.id+" area/value ratio differs from reference",null,"error","declaration");}
    }
   }
  }
  if(m.observations!==undefined){
   const o=m.observations;if(!obj(o))fail("Invalid observations");
   const known=new Set(["measured","rounded_or_thresholded","missing","excluded","not_applicable","below_detection","estimator_refused"]);
   const num=r=>["measured","rounded_or_thresholded"].includes(r.state);
   const map=(rows,name)=>{const result=new Map();for(const r of arr(rows,name,5000)){
    if(!obj(r)||!str(r.id)||result.has(r.id)||!known.has(r.state)||!["observed","predicted","simulated","illustrative"].includes(r.evidence)||!(r.value===null||finite(r.value)))fail("Invalid "+name+" row");
    if(num(r)?!finite(r.value):r.value!==null)add("ENC-003",name+" "+r.id+" state/value inconsistency",null,"error","declaration");
    if(r.state==="below_detection"&&!finite(r.limit))add("ENC-003",name+" "+r.id+" lacks a detection limit",null,"error","declaration");
    result.set(r.id,r);
   }return result;};
   checked("ENC-003","State/value consistency in explicit source and displayed declarations, not visual recovery.");
   checked("EVD-001","Declared one-to-one observation ledger; all planned rows including unavailable states must be listed.");
   const source=map(o.source,"source"),display=map(o.display,"display");
   for(const [id,r] of source){const d=display.get(id);
    if(!d){add("EVD-001",id+" missing from display ledger",null,"error","declaration");continue;}
    if(r.state!==d.state||r.evidence!==d.evidence||r.value!==d.value||(r.state==="below_detection"&&r.limit!==d.limit))add("EVD-001",id+" display declaration differs from source",null,"error","declaration");
   }
   for(const id of display.keys())if(!source.has(id))add("EVD-001",id+" has no source record",null,"error","declaration");
   const n=[...source.values()].filter(r=>num(r)&&finite(r.value)&&r.evidence==="observed").length;
   if(o.planned!==source.size||o.observedNumeric!==n)add("EVD-001","Declared planned/observed-numeric denominators disagree with source ledger",null,"error","declaration");
  }
  if(m.expectedBars!==undefined){
   const expected=arr(m.expectedBars,"expected bars",5000);
   if(expected.length){
    checked("EVD-003","Explicit bar artist ID → expected signed extent, not independent source provenance.");
    const seen=new Set();
    for(const e of expected){
     if(!obj(e)||!str(e.id)||seen.has(e.id)||!finite(e.extent))fail("Invalid expected bar");
     seen.add(e.id);
     const b=bars.get(e.id);
     if(!b){add("EVD-003","Expected bar "+e.id+" not in inventory",null,"error","inventory+declaration");continue;}
     if(!near(e.extent,b.extent))add("EVD-003",e.id+" expected "+e.extent+"; inspected "+b.extent,b.box,"error","inventory+declaration");
    }
   }
  }
  checked("EVD-002","Presence of declarations only, not truth.");
  for(const k of ["units","denominator","uncertainty"])if(!str(m[k]))add("EVD-002","Missing "+k+" declaration",null,"advisory","declaration");
  if(m.imagePanel===true){checked("IMG-001","Presence of declared scale and processing notes only.");for(const k of ["physicalScale","imageProcessing"])if(!str(m[k]))add("IMG-001","Image panel lacks "+k+" declaration",null,"advisory","declaration");}
 }
 let semantics=null,cvd=null;
 if(m?.semantics!==undefined){
  semantics=semanticAudit(m.semantics);
  Object.assign(coverage,semantics.coverage);
  for(const f of semantics.findings)add(f.rule,f.message,f.location,f.level,f.basis);
 }
 if(m?.cvd!==undefined){
  cvd=cvdAudit(m.cvd);
  Object.assign(coverage,cvd.coverage);
  for(const f of cvd.findings)add(f.rule,f.message,f.location,f.level,f.basis);
 }
 // These are prompts, not automatic findings about the artifact.
 coverage["SAL-001"]={status:"human-review",reason:"Attention and relevance require the intended task and reader feedback."};
 coverage["LAY-001"]={status:"human-review",reason:"Alignment, whitespace and reading order require final-render inspection."};
 return {schemaVersion:1,kind:i.kind,inventorySHA256,sourceSHA256:i.sourceSHA256??null,render:i.render??null,canvas:i.canvas,finalWidthMM:widthMM,minTextPt,coverage,findings,semantics,cvd,limitations:i.limitations,nonClaim:"No clean bill of health, scientific validation, aesthetic score or accessibility certification. Unchecked and human-review rules remain open. Declarations are not independently verified."};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
export function overlay(report){
 const {width:w,height:h}=report.canvas;
 // Safe diagnostic map, not the original artwork. Preserve coordinate space.
 const scale=Math.min(w,h)/500;
 let b='<rect x="0" y="0" width="'+w+'" height="'+h+'" fill="none" stroke="#B6C4CA"/>';
 for(const f of report.findings){if(!f.location)continue;const r=f.location,x=Math.max(0,Math.min(w,r.x)),y=Math.max(0,Math.min(h,r.y)),x2=Math.max(x,Math.min(w,r.x+r.w)),y2=Math.max(y,Math.min(h,r.y+r.h));
  b+='<rect x="'+x+'" y="'+y+'" width="'+(x2-x)+'" height="'+(y2-y)+'" fill="#D55E00" fill-opacity=".1" stroke="#D55E00" stroke-width="'+(1.5*scale)+'"/><text x="'+Math.min(w-8*scale,Math.max(2*scale,x))+'" y="'+Math.min(h-2*scale,Math.max(12*scale,y+12*scale))+'" font-family="sans-serif" font-size="'+(12*scale)+'" fill="#202E32">'+esc(f.number)+'</text>';
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Diagnostic coordinate map only; source artwork not embedded">'+b+'</svg>\n';
}
async function bounded(path){if((await stat(path)).size>8*1024*1024)fail("Input exceeds 8 MiB");return readFile(path);}
async function main(){
 const [path,...rest]=process.argv.slice(2);
 if(!path||path==="--help"){console.log("node tools/figure-doctor.mjs INVENTORY.json [--manifest JSON] [--width-mm N] [--min-text-pt N] [--report NEW.json] [--overlay NEW.svg] [--cvd-swatches NEW.svg]");return;}
 const flags={};for(let j=0;j<rest.length;j+=2){const k=rest[j],v=rest[j+1];if(!["--manifest","--width-mm","--min-text-pt","--report","--overlay","--cvd-swatches"].includes(k)||Object.hasOwn(flags,k)||!v||v.startsWith("--"))fail("Invalid option "+k);flags[k]=v;}
 const bytes=await bounded(path),m=flags["--manifest"]?JSON.parse(await bounded(flags["--manifest"])):null;
 const r=diagnose(JSON.parse(bytes),m,{inventorySHA256:sha(bytes),widthMM:flags["--width-mm"]===undefined?undefined:Number(flags["--width-mm"]),minTextPt:flags["--min-text-pt"]===undefined?7:Number(flags["--min-text-pt"])});
 if(flags["--cvd-swatches"]&&!r.cvd?.groups.length)fail("CVD swatches require declared categorical groups");
 const json=JSON.stringify(r,null,2)+"\n";
 if(flags["--report"])await writeFile(flags["--report"],json,{flag:"wx"});
 if(flags["--overlay"])await writeFile(flags["--overlay"],overlay(r),{flag:"wx"});
 if(flags["--cvd-swatches"])await writeFile(flags["--cvd-swatches"],swatchSVG(r.cvd),{flag:"wx"});
 process.stdout.write(json);
 if(r.findings.some(f=>f.level==="error"))process.exitCode=1;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{await main()}catch(e){console.error(e.message);process.exitCode=2;}
}
