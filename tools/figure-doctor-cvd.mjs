/* Machado et al. 2009 severity 1.0 numerical coefficients, applied in linear sRGB.
   DOI 10.1109/TVCG.2009.113; values cross-checked against palettecore R/cvd.R.
   D65 CIELAB Euclidean distance is a screening proxy, not a CVD observer model. */
export const matrices={
 protanopia:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]],
 deuteranopia:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]],
 tritanopia:[[1.255528,-.076749,-.178779],[-.078411,.930809,.147602],[.004733,.691367,.303900]]
};
export const conditions=["normal",...Object.keys(matrices),"grayscale"];
export const cvdRules={
 "CVD-001":{source:"S06; Machado2009",level:"warning",remedy:"Change confusing category colors or provide distinct non-color cues; inspect the actual marks."},
 "CVD-002":{source:"S06",level:"advisory",remedy:"Review declared cue differences on actual marks and in the legend; ensure the cue remains readable."},
 "CVD-003":{source:"S06; Machado2009",level:"advisory",remedy:"Inspect simulated foreground/background contrast and consider a darker or lighter text/mark."}
};
const str=x=>typeof x==="string"&&x.trim().length>0;
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const clip=x=>Math.max(0,Math.min(1,x));
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
const srgb=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
const rgb=h=>{if(typeof h!=="string"||!/^#[0-9a-f]{6}$/i.test(h))throw Error("Expected opaque #RRGGBB");return h.slice(1).match(/../g).map(v=>lin(parseInt(v,16)/255));};
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const Y=a=>dot([.2126,.7152,.0722],a);
export function simulate(h,mode){
 const a=rgb(h);
 if(!conditions.includes(mode))throw Error("Unknown simulation condition");
 const raw=mode==="normal"?a:mode==="grayscale"?Array(3).fill(Y(a)):matrices[mode].map(r=>dot(r,a));
 const clipped=raw.map(clip);
 return {hex:"#"+clipped.map(v=>Math.round(255*srgb(v)).toString(16).padStart(2,"0")).join("").toUpperCase(),
  linearRGB:clipped,gamutExcursion:Math.max(0,...raw.map(v=>Math.max(-v,v-1)))};
}
export function lab(a){
 const xyz=[[.4124564,.3575761,.1804375],[.2126729,.7151522,.0721750],[.0193339,.1191920,.9503041]].map(r=>dot(r,a));
 const f=t=>t>216/24389?Math.cbrt(t):(24389/27*t+16)/116;
 const [x,y,z]=xyz.map((v,i)=>f(v/[.95047,1,1.08883][i]));
 return [116*y-16,500*(x-y),200*(y-z)];
}
export function deltaE(a,b){const x=lab(a),y=lab(b);return Math.hypot(...x.map((v,i)=>v-y[i]));}
const ratio=(a,b)=>(Math.max(Y(a),Y(b))+.05)/(Math.min(Y(a),Y(b))+.05);
export function cvdAudit(c){
 if(!obj(c)||c.version!==1)throw Error("CVD contract version 1 required");
 const threshold=c.deltaEThreshold??10;
 if(!Number.isFinite(threshold)||threshold<=0||threshold>100)throw Error("Invalid deltaE threshold");
 const findings=[],coverage=Object.fromEntries(Object.keys(cvdRules).map(k=>[k,{status:"not-evaluated",reason:"Optional declaration unavailable"}]));
 const checked=(id,reason)=>coverage[id]={status:"evaluated-with-limits",reason};
 const add=(id,message,level=cvdRules[id].level)=>{if(findings.length>=500)throw Error("CVD finding budget exceeded; split palette");findings.push({rule:id,message,basis:"declaration+simulation",location:null,...cvdRules[id],level});};
 const groups=[],contrastPairs=[];
 if(c.groups!==undefined){
  if(!Array.isArray(c.groups)||!c.groups.length||c.groups.length>20)throw Error("Invalid CVD groups");
  checked("CVD-001","Full-severity Machado endpoint simulations and grayscale; D65 Lab distance on clipped linear RGB, no psychophysical threshold validation.");
  checked("CVD-002","Declared pair-specific difference in same cue channel only, not actual readability.");
  const ids=new Set();
  for(const g of c.groups){
   if(!obj(g)||!str(g.id)||ids.has(g.id)||!Array.isArray(g.categories)||g.categories.length<2||g.categories.length>32)throw Error("Invalid CVD group");
   ids.add(g.id);const seen=new Set();
   const cats=g.categories.map(q=>{
    if(!obj(q)||!str(q.id)||seen.has(q.id)||!str(q.label)||!obj(q.cues??{}))throw Error("Invalid CVD category");
    seen.add(q.id);
    for(const [k,v] of Object.entries(q.cues??{}))if(!["shape","pattern","line","directLabel"].includes(k)||!str(v))throw Error("Invalid non-color cue");
    return {id:q.id,label:q.label,color:q.color,cues:q.cues??{},simulated:Object.fromEntries(conditions.map(mode=>[mode,simulate(q.color,mode)]))};
   });
   const pairs=[];
   for(let j=0;j<cats.length;j++)for(let k=j+1;k<cats.length;k++){
    const a=cats[j],b=cats[k],distances=Object.fromEntries(conditions.map(mode=>[mode,deltaE(a.simulated[mode].linearRGB,b.simulated[mode].linearRGB)]));
    const close=conditions.filter(mode=>distances[mode]<threshold);
    const cues=Object.keys(a.cues).filter(key=>Object.hasOwn(b.cues,key)&&a.cues[key].trim().toLowerCase()!==b.cues[key].trim().toLowerCase());
    pairs.push({a:a.id,b:b.id,distances,closeConditions:close,declaredDistinctCueChannels:cues});
    if(close.length){
     const msg=g.id+"/"+a.id+" vs "+b.id+": near colors in "+close.join(", ");
     if(!cues.length)add("CVD-001",msg+"; no distinct shared non-color cue declared");
     else add("CVD-002",msg+"; declared cue(s) "+cues.join(", ")+" require visual review");
    }
   }
   groups.push({id:g.id,categories:cats,pairs});
  }
 }
 if(c.textPairs!==undefined){
  if(!Array.isArray(c.textPairs)||!c.textPairs.length||c.textPairs.length>100)throw Error("Invalid simulated contrast pairs");
  checked("CVD-003","Declared opaque flat RGB pairs under endpoint simulations; 4.5:1 advisory, not actual rendered contrast.");
  const ids=new Set();
  for(const q of c.textPairs){
   if(!obj(q)||!str(q.id)||ids.has(q.id))throw Error("Invalid contrast pair ID");
   ids.add(q.id);
   const ratios=Object.fromEntries(conditions.map(mode=>[mode,ratio(simulate(q.foreground,mode).linearRGB,simulate(q.background,mode).linearRGB)]));
   const low=conditions.filter(mode=>ratios[mode]<4.5);
   contrastPairs.push({id:q.id,ratios,lowConditions:low});
   if(low.length)add("CVD-003",q.id+": declared contrast below 4.5:1 in "+low.join(", "));
  }
 }
 return {coverage,findings,model:{name:"Machado2009 endpoint matrices",severity:1,conditions,matrices,metric:"DeltaE76, CIELAB D65, clipped unquantized linear sRGB",threshold},groups,contrastPairs,nonClaim:"Simulation proxy, not individual perception, accessibility certification or final-render validation. Grayscale is an additional luminance view, not a CVD type."};
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
export function swatchSVG(report){
 const w=760,row=27,h=60+report.groups.reduce((n,g)=>n+row*(g.categories.length+1),0);
 if(h>20000)throw Error("Swatch sheet too large");
 let b='<rect width="760" height="'+h+'" fill="white"/><g font-family="sans-serif" font-size="12" fill="#202E32">';
 conditions.forEach((mode,j)=>{b+='<text x="'+(220+j*104)+'" y="24">'+mode+'</text>';});
 let y=48;
 for(const g of report.groups){
  b+='<text x="10" y="'+y+'" font-weight="bold">'+esc(g.id.slice(0,40))+'</text>';y+=row;
  for(const q of g.categories){
   b+='<text x="10" y="'+(y+14)+'">'+esc(q.label.slice(0,30))+'</text>';
   conditions.forEach((mode,j)=>{const x=220+j*104;b+='<rect x="'+x+'" y="'+y+'" width="94" height="18" fill="'+q.simulated[mode].hex+'" stroke="#777" stroke-width=".4"/>';});
   y+=row;
  }
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Declared palette simulation swatches, not figure rendering">'+b+'</g></svg>\n';
}
