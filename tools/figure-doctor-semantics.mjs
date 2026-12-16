/* Optional declaration-level scientific semantics. No inference from pixels. */
const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
const str=x=>typeof x==="string"&&x.trim().length>0;
const num=Number.isFinite;
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const near=(a,b)=>Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(a),Math.abs(b));
function require_(ok,msg){if(!ok)throw Error("Semantic contract: "+msg);}
const kinds=["confidence","credible","prediction","sd","sem","quantile","range","none"];
const evidence=["observed","predicted","simulated","illustrative"];
const states=["measured","rounded_or_thresholded","missing","excluded","not_applicable","below_detection","estimator_refused"];
export const semanticRules={
 "SEM-001":{source:"S01/S03/S04",level:"warning",remedy:"Identify uncertainty type, level where applicable, construction, independent unit, and why any interval is omitted."},
 "SEM-002":{source:"S04",level:"error",remedy:"Reconcile group counts, numerator, denominator and reported proportion; preserve missing/excluded states."},
 "SEM-003":{source:"S01/S03/S06/H10",level:"warning",remedy:"Match declared marks to a unique legend/key; distinguish evidence kinds and unavailable states."},
 "SEM-004":{source:"S03/S04/S07",level:"warning",remedy:"Name the source and evidence type; distinguish predictions, simulations and observations; disclose the comparison basis."},
 "SEM-005":{source:"S04",level:"warning",remedy:"For equivalence, disclose prespecified bounds, appropriate interval and decision method; a nonsignificant difference is not equivalence."},
};
export function semanticAudit(contract){
 require_(obj(contract)&&contract.version===1,"expected version 1 object");
 const findings=[],coverage=Object.fromEntries(Object.keys(semanticRules).map(k=>[k,{status:"not-evaluated",reason:"Optional declaration unavailable"}]));
 const checked=(id,reason)=>coverage[id]={status:"evaluated-with-limits",reason};
 const add=(id,message,level=semanticRules[id].level)=>{if(findings.length>=500)throw Error("Semantic finding budget exceeded");findings.push({rule:id,message,level,basis:"declaration",location:null,...semanticRules[id],level});};
 const rows=(a,name)=>{require_(Array.isArray(a)&&a.length>0&&a.length<=500,name+" must be nonempty (max 500)");const seen=new Set();for(const r of a){require_(obj(r)&&str(r.id)&&!seen.has(r.id),name+" unique id required");seen.add(r.id);}return a;};
 if(contract.uncertainty!==undefined){
  checked("SEM-001","Declared interval semantics and optional source/display endpoints; not statistical recomputation or pixel inspection.");
  for(const r of rows(contract.uncertainty,"uncertainty")){
   require_(kinds.includes(r.kind)&&typeof r.shown==="boolean","invalid interval type/shown");
   if(r.kind==="none"){if(r.shown||r.source!==undefined||r.display!==undefined)add("SEM-001",r.id+": interval data or mark present but declared none");if(!str(r.reason))add("SEM-001",r.id+": no interval justification");continue;}
   if(!str(r.method)||!str(r.independentUnit))add("SEM-001",r.id+": missing construction or independent unit");
   if(["confidence","credible","prediction","quantile"].includes(r.kind)&&(!num(r.level)||r.level<=0||r.level>=1))add("SEM-001",r.id+": interval probability/coverage must be in (0,1)");
   if(!r.shown&&!str(r.reason))add("SEM-001",r.id+": interval not shown and no reason/location declared");
   for(const k of ["source","display"]){
    if(r[k]!==undefined){require_(Array.isArray(r[k])&&r[k].length===2&&r[k].every(num),r.id+" invalid "+k+" interval");if(r[k][0]>r[k][1])add("SEM-001",r.id+": reversed "+k+" interval","error");}
   }
   if(r.shown&&r.source!==undefined&&r.display===undefined)add("SEM-001",r.id+": source bounds available but displayed bounds not declared");
   if(r.source&&r.display&&!r.source.every((v,j)=>near(v,r.display[j])))add("SEM-001",r.id+": declared source and display bounds differ","error");
  }
 }
 if(contract.groups!==undefined){
  checked("SEM-002","Declared mutually exclusive planned categories and unweighted count proportions only; weighted/overlapping groups not covered.");
  for(const r of rows(contract.groups,"groups")){
   for(const k of ["planned","observed","missing","excluded","notApplicable","numerator","denominator"])require_(nat(r[k]),r.id+" invalid count "+k);
   require_(["planned","observed","eligible"].includes(r.basis),r.id+" denominator basis");
   const eligible=r.planned-r.excluded-r.notApplicable;
   if(r.planned!==r.observed+r.missing+r.excluded+r.notApplicable)add("SEM-002",r.id+": planned counts do not reconcile");
   const expected=r.basis==="planned"?r.planned:r.basis==="observed"?r.observed:eligible;
   if(r.denominator!==expected||r.numerator>r.observed||r.numerator>r.denominator)add("SEM-002",r.id+": numerator/denominator inconsistent with declared basis");
   if(!str(r.unit))add("SEM-002",r.id+": counting unit not declared","warning");
   require_(r.proportion===null||num(r.proportion),r.id+" invalid proportion");
   if(r.denominator===0?r.proportion!==null:!num(r.proportion)||!near(r.proportion,r.numerator/r.denominator))add("SEM-002",r.id+": proportion disagrees with counts or undefined denominator");
  }
 }
 if(contract.keys!==undefined){
  const k=contract.keys;require_(obj(k),"keys object");
  const marks=rows(k.marks,"marks"),keys=rows(k.legend,"legend");
  const lookup=new Map(keys.map(r=>[r.id,r]));
  checked("SEM-003","Declared keys and mark categories only; no OCR, actual legend/mark matching or visual separation proof.");
  const used=new Set(),labels=new Map();
  for(const q of keys){
   require_(str(q.label)&&evidence.includes(q.evidence)&&(q.state===undefined||states.includes(q.state)),"invalid legend label/evidence/state");
   const label=q.label.trim().toLowerCase();if(labels.has(label))add("SEM-003",q.id+": ambiguous duplicate legend label with "+labels.get(label));labels.set(label,q.id);
  }
  for(const r of marks){
   require_(str(r.key)&&evidence.includes(r.evidence)&&(r.state===undefined||states.includes(r.state)),"invalid mark evidence/key/state");
   const q=lookup.get(r.key);used.add(r.key);
   if(!q)add("SEM-003",r.id+": no declared legend key "+r.key);
   else {
    if(q.evidence!==r.evidence)add("SEM-003",r.id+": mark and legend evidence types disagree","error");
    if(q.state!==r.state)add("SEM-003",r.id+": mark and legend observation states disagree","error");
   }
  }
  for(const q of keys)if(!used.has(q.id)&&q.referenceOnly!==true)add("SEM-003",q.id+": unused legend key (review whether intentional)","advisory");
 }
 if(contract.claims!==undefined){
  checked("SEM-004","Explicit claim/evidence disclosures, not truth, inference or independent provenance.");
  for(const r of rows(contract.claims,"claims")){
   require_(evidence.includes(r.evidence)&&["descriptive","comparative","equivalence","causal","prediction"].includes(r.intent),"invalid claim intent/evidence");
   if(!str(r.source)||!str(r.disclosure))add("SEM-004",r.id+": evidence source or disclosure missing");
   if(r.intent==="comparative"&&!str(r.reference))add("SEM-004",r.id+": comparison reference missing");
   if(r.intent==="causal"&&!str(r.designJustification))add("SEM-004",r.id+": causal interpretation requires human review of design");
   if(r.presentedAsObserved===true&&r.evidence!=="observed")add("SEM-004",r.id+": non-observed evidence declared as observed","error");
   if(r.intent==="equivalence"){
    checked("SEM-005","Declared prespecified bounds, interval containment and method only; no validation of equivalence test assumptions.");
    const b=r.bounds,c=r.interval,valid=x=>Array.isArray(x)&&x.length===2&&x.every(num)&&x[0]<x[1];
    if(r.prespecified!==true||!valid(b)||!valid(c)||!str(r.method)||!num(r.level)||r.level<=0||r.level>=1)add("SEM-005",r.id+": incomplete equivalence declaration");
    else if(c[0]<b[0]||c[1]>b[1])add("SEM-005",r.id+": declared interval is not contained in equivalence bounds","error");
   }
  }
 }
 return {coverage,findings,nonClaim:"Declaration checks only. No statistical validity, source authenticity, OCR or figure-level scientific certification."};
}
