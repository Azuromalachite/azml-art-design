const test=require("node:test");
const assert=require("node:assert/strict");
const lab=require("./pov-lab-core.js");

test("same input observations and means across chart representations",()=>{
  const a=lab.chart("distribution"),b=lab.chart("summary");
  assert.deepEqual(a.rows,b.rows);
  assert.deepEqual(a.headers,b.headers);
  assert.equal(lab.mean(lab.groups[0].v),5);
  assert.equal(lab.mean(lab.groups[1].v),5);
  assert.notEqual(a.svg,b.svg);
  assert.equal((a.svg.match(/<circle /g)||[]).length,10);
  assert.equal((b.svg.match(/<circle /g)||[]).length,0);
});
test("no silent time interpolation and no lost denominator",()=>{
  assert.deepEqual(lab.timeSegments(lab.time).map(s=>s.map(p=>p.t)),[[0,1],[4,5]]);
  assert.equal(lab.chart("time").rows[2][1],"NA");
  for(const r of lab.chart("proportion").rows){
    assert.equal(r[1]+r[2]+r[3],r[4]);
    assert.equal(r[1]+r[2],r[5]);
  }
});
test("numeric zero and orthogonal prediction; fail closed on refused values",()=>{
  assert.equal(lab.validateStates(lab.states),true);
  const c=lab.counts(lab.states);
  assert.equal(c.total,9);assert.equal(c.numeric,4);
  assert.equal(c.observedNumeric,3);assert.equal(c.predictedNumeric,1);
  assert.equal(Object.values(c.states).reduce((a,b)=>a+b,0),c.total);
  assert.throws(()=>lab.validateStates([{id:"E",state:"estimator_refused",value:0,evidence:"observed",reason:"tie"}]),/mismatch/);
  assert.throws(()=>lab.validateStates([{id:"D",state:"below_detection",value:null,evidence:"observed",reason:"no signal"}]),/limit/);
  assert.throws(()=>lab.validateStates([{id:"A",state:"measured",value:Infinity,evidence:"observed"}]),/mismatch/);
  assert.throws(()=>lab.validateStates([lab.states[0],lab.states[0]]),/identity/);
  const plate=lab.statePlate();
  assert.equal((plate.match(/<circle /g)||[]).length,3);
  assert.match(plate,/&lt;2/);
});
test("relative luminance, grayscale and reversal checks",()=>{
  assert.equal(lab.luminance("#000000"),0);assert.equal(lab.luminance("#FFFFFF"),1);
  assert.equal(lab.gray("#000000"),"#000000");assert.equal(lab.gray("#FFFFFF"),"#ffffff");
  for(const [key,scale] of Object.entries(lab.scales)){
    const c=lab.colorStudy(key,"color"),g=lab.colorStudy(key,"gray");
    assert.deepEqual(c.luminance,g.luminance);assert.equal(c.reversals,g.reversals);
    for(const h of scale.colors)assert.ok(Math.abs(lab.luminance(h)-lab.luminance(lab.gray(h)))<.005);
  }
  assert.equal(lab.colorStudy("ordered","color").reversals,0);
  assert.ok(lab.colorStudy("rainbow","color").reversals>0);
  assert.throws(()=>lab.colorStudy("unknown","color"));
});
test("composition embeds identical panels in each layout",()=>{
  const a=lab.composition("comparison"),b=lab.composition("narrative");
  for(const k of ["distribution","time","association"]){
    const p=lab.chart(k).svg;assert.ok(a.includes(p));assert.ok(b.includes(p));
  }
  assert.notEqual(a,b);assert.throws(()=>lab.composition("unknown"));
});
