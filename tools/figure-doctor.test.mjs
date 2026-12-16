import test from "node:test";
import assert from "node:assert/strict";
import {diagnose,overlay,contrast,validateInventory} from "./figure-doctor.mjs";
import {benchmark,fixture} from "./figure-doctor-benchmark.mjs";

test("planted rule occurrences and clean controls",()=>{
 const r=benchmark();
 assert.equal(r.fixtureCount,22);
 assert.equal(r.cleanControls,5);
 assert.equal(r.rulesPlanted.length,15);
 assert.deepEqual(r.totals,{tp:19,fp:0,fn:0});
});
test("unavailable evidence is not marked as a pass",()=>{
 const f=fixture(),r=diagnose(f.i);
 assert.equal(r.coverage["EVD-001"].status,"not-evaluated");
 assert.equal(r.coverage["TYP-001"].status,"not-evaluated");
 assert.equal(r.coverage["SAL-001"].status,"human-review");
 assert.equal(r.coverage["LAY-001"].status,"human-review");
 assert.throws(()=>diagnose(f.i,f.m,{inventorySHA256:"b".repeat(64)}),/digest/);
});
test("estimate warnings do not become measured findings",()=>{
 const f=fixture();
 f.i.texts[1].box={x:40,y:12,w:70,h:20};f.i.texts[1].precision="estimated";
 const r=diagnose(f.i,f.m,f.options);
 const v=r.findings.find(x=>x.rule==="GEO-001");
 assert.equal(v.level,"advisory");assert.equal(v.basis,"estimated");
 assert.match(overlay(r),/coordinate map only/);
 assert.ok(!overlay(r).includes("script"));
});
test("malformed input and duplicate identity refusal",()=>{
 const f=fixture();
 f.i.texts[1].id=f.i.texts[0].id;
 assert.throws(()=>validateInventory(f.i),/text record/);
 const g=fixture();g.i.bars[0].extent=Infinity;
 assert.throws(()=>validateInventory(g.i),/bar record/);
 const h=fixture();h.m.observations.source.push(h.m.observations.source[0]);
 assert.throws(()=>diagnose(h.i,h.m,h.options),/source row/);
 assert.equal(contrast("#000000","#FFFFFF"),21);
});
test("comparison is opt-in and unsupported categories remain unverified",()=>{
 const f=fixture();f.i.axes[1].ylim=[0,15];delete f.m.comparisonGroups;
 const r=diagnose(f.i,f.m,f.options);
 assert.equal(r.coverage["NAV-001"].status,"not-evaluated");
 assert.ok(!r.findings.some(x=>x.rule==="NAV-001"));
});
