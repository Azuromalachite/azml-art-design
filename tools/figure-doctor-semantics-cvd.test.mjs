import test from "node:test";
import assert from "node:assert/strict";
import {semanticAudit} from "./figure-doctor-semantics.mjs";
import {simulate,deltaE,cvdAudit,swatchSVG} from "./figure-doctor-cvd.mjs";
import {diagnose} from "./figure-doctor.mjs";
import {fixture,benchmark} from "./figure-doctor-benchmark.mjs";

const copy=x=>JSON.parse(JSON.stringify(x));
const clean=()=>({version:1,
 uncertainty:[{id:"slope",kind:"confidence",level:.95,method:"cluster bootstrap",independentUnit:"assembly",shown:true,source:[.2,.8],display:[.2,.8]},
 {id:"raw",kind:"none",shown:false,reason:"individual observations"}],
 groups:[{id:"g",unit:"specimen",planned:10,observed:7,missing:1,excluded:1,notApplicable:1,numerator:3,denominator:7,basis:"observed",proportion:3/7},
 {id:"zero",unit:"specimen",planned:1,observed:0,missing:1,excluded:0,notApplicable:0,numerator:0,denominator:0,basis:"observed",proportion:null}],
 keys:{marks:[{id:"m1",key:"o",evidence:"observed",state:"measured"},{id:"m2",key:"p",evidence:"predicted",state:"measured"},{id:"m3",key:"r",evidence:"observed",state:"estimator_refused"}],
 legend:[{id:"o",label:"Observed",evidence:"observed",state:"measured"},{id:"p",label:"Predicted",evidence:"predicted",state:"measured"},{id:"r",label:"Refused",evidence:"observed",state:"estimator_refused"},{id:"ref",label:"Reference",evidence:"illustrative",referenceOnly:true}]},
 claims:[{id:"eq",evidence:"observed",intent:"equivalence",source:"receipt",disclosure:"conditional",prespecified:true,bounds:[-.2,.2],interval:[-.1,.1],method:"TOST",level:.9},
 {id:"pred",evidence:"predicted",intent:"prediction",source:"model receipt",disclosure:"prediction, not measurement"}]});
const palette=(cue=false)=>({version:1,groups:[{id:"g",categories:[
 {id:"a",label:"A",color:"#FF0000",cues:cue?{shape:"circle"}:{}},
 {id:"b",label:"B",color:"#FF0000",cues:cue?{shape:"square"}:{}}]}]});
const ruleIds=r=>[...new Set(r.findings.map(f=>f.rule))].sort();
test("clean declarations preserve zero denominator and reference-only legend",()=>{
 assert.deepEqual(ruleIds(semanticAudit(clean())),[]);
 assert.equal(semanticAudit({version:1}).coverage["SEM-001"].status,"not-evaluated");
});
test("planted semantic defects and valid alternative denominator",()=>{
 const cases=[
  ["SEM-001",m=>delete m.uncertainty[0].method],
  ["SEM-001",m=>m.uncertainty[0].display=[.2,.7]],
  ["SEM-001",m=>{m.uncertainty[0].shown=false;}],
  ["SEM-002",m=>m.groups[0].missing=2],
  ["SEM-002",m=>m.groups[1].proportion=0],
  ["SEM-003",m=>m.keys.marks[1].key="o"],
  ["SEM-003",m=>m.keys.legend[2].state="missing"],
  ["SEM-004",m=>m.claims[1].presentedAsObserved=true],
  ["SEM-005",m=>m.claims[0].interval=[-.3,.1]],
  ["SEM-005",m=>m.claims[0].prespecified=false]
 ];
 for(const [id,plant] of cases){const m=clean();plant(m);assert.ok(ruleIds(semanticAudit(m)).includes(id),id);}
 const m=clean();Object.assign(m.groups[0],{basis:"eligible",denominator:8,proportion:3/8});
 assert.deepEqual(ruleIds(semanticAudit(m)),[]);
 const d=clean();d.groups.push(d.groups[0]);assert.throws(()=>semanticAudit(d),/unique/);
});
test("known endpoint numerical controls and gamut clipping",()=>{
 assert.equal(simulate("#FF0000","normal").hex,"#FF0000");
 assert.equal(simulate("#000000","deuteranopia").hex,"#000000");
 assert.equal(simulate("#FFFFFF","protanopia").hex,"#FFFFFF");
 assert.equal(simulate("#FF0000","deuteranopia").hex,"#A39000");
 assert.ok(simulate("#FF0000","deuteranopia").gamutExcursion>0);
 assert.ok(Math.abs(deltaE([0,0,0],[1,1,1])-100)<.001);
 assert.equal(deltaE([.3,.2,.1],[.3,.2,.1]),0);
 assert.throws(()=>simulate("#red","normal"));
});
test("pair-specific cues do not erase close-color finding",()=>{
 const a=cvdAudit(palette()),b=cvdAudit(palette(true));
 assert.deepEqual(ruleIds(a),["CVD-001"]);
 assert.deepEqual(ruleIds(b),["CVD-002"]);
 assert.equal(a.groups[0].pairs[0].closeConditions.length,5);
 assert.deepEqual(b.groups[0].pairs[0].declaredDistinctCueChannels,["shape"]);
 const c=palette();c.groups[0].categories[0].cues={shape:"circle"};c.groups[0].categories[1].cues={pattern:"stripe"};
 assert.deepEqual(ruleIds(cvdAudit(c)),["CVD-001"]);
 assert.match(swatchSVG(a),/not figure rendering/);
});
test("contrast and integration with existing benchmark",()=>{
 assert.deepEqual(ruleIds(cvdAudit({version:1,textPairs:[{id:"safe",foreground:"#000000",background:"#FFFFFF"}]})),[]);
 assert.deepEqual(ruleIds(cvdAudit({version:1,textPairs:[{id:"weak",foreground:"#BBBBBB",background:"#FFFFFF"}]})),["CVD-003"]);
 const f=fixture();f.m.semantics=clean();f.m.cvd=palette();
 const r=diagnose(f.i,f.m,f.options);assert.ok(r.cvd.groups.length===1);assert.ok(r.semantics);
 assert.ok(r.findings.some(x=>x.rule==="CVD-001"));
 assert.equal(diagnose(f.i).coverage["CVD-001"].status,"not-evaluated");
 assert.deepEqual(benchmark().totals,{tp:19,fp:0,fn:0});
});
