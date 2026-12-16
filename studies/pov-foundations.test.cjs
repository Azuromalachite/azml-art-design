const test=require("node:test");
const assert=require("node:assert/strict");
const f=require("./pov-foundations-core.js");

test("same values and proportional area",()=>{
 const a=f.encoding("position"),b=f.encoding("length"),c=f.encoding("area");
 assert.deepEqual(a.rows,b.rows);assert.deepEqual(b.rows,c.rows);
 const radii=[...c.svg.matchAll(/<circle [^>]*r="([^"]+)"/g)].map(m=>Number(m[1]));
 assert.equal(radii.length,3);
 for(let i=0;i<3;i++)assert.ok(Math.abs(radii[i]**2/225-f.values[i].value)<1e-10);
 assert.throws(()=>f.encoding("unknown"));
});
test("all grouping views conserve identities and membership",()=>{
 const a=f.grouping("neutral").rows;
 for(const k of ["similarity","proximity","connection","enclosure"])assert.deepEqual(a,f.grouping(k).rows);
 assert.equal(a.length,8);assert.equal(a.filter(r=>r[1]===1).length,4);
});
test("guides, salience and visual grammar preserve primary text",()=>{
 assert.notEqual(f.alignment(false),f.alignment(true));
 for(const k of ["neutral","relevant","distractor"]){
 const a=f.salience(k);assert.match(a,/A 2 B 5 C 8/);
 }
 for(const k of ["parallel","ornament"]){const a=f.grammar(k);for(const s of ["Input","Transform","Output"])assert.ok(a.includes(">"+s+"<"));}
});
test("same source panels across all composition modes",()=>{
 for(const id of ["A","B","C"])for(const mode of ["equal","narrative"])for(const guide of [true,false])assert.ok(f.composition(mode,guide).includes(f.panel(id)));
 assert.notEqual(f.composition("equal",false),f.composition("narrative",false));
});
test("semantic spacing and hierarchy preserve wording",()=>{
 const extract=s=>[...s.matchAll(/<text [^>]*>([^<]*)<\/text>/g)].map(m=>m[1]);
 assert.deepEqual(extract(f.typography("uniform")),extract(f.typography("semantic")));
 assert.ok(f.spacing.between>f.spacing.within);assert.ok(f.type.heading>f.type.body);
});
test("navigation settings never change observation marks",()=>{
 for(const n of [0,2,5,10])for(const o of [.15,.3,.45])for(const w of [.6,1.5])assert.ok(f.axes(n,o,w).includes(f.axisMarks()));
 assert.equal((f.axisMarks().match(/<circle /g)||[]).length,f.axisData.length);
 assert.throws(()=>f.axes(100,.3,.6));
});
test("label planner is deterministic, bounded and does not move points",()=>{
 const p=f.planLabels(f.labelPoints,560,190),again=f.planLabels(f.labelPoints,560,190);
 assert.deepEqual(p,again);assert.equal(p.placed.length+p.unresolved.length,f.labelPoints.length);
 assert.ok(p.placed.length>0);
 const source=new Map(f.labelPoints.map(x=>[x.id,x]));
 for(const a of p.placed){
  assert.equal(a.x,source.get(a.id).x);assert.equal(a.y,source.get(a.id).y);
  assert.ok(a.box.x>=0&&a.box.y>=0&&a.box.x+a.box.w<=560&&a.box.y+a.box.h<=190);
  for(const b of p.placed)if(a.id!==b.id)assert.ok(!f.overlaps(a.box,b.box));
  for(const b of f.labelPoints)assert.ok(!f.overlaps(a.box,{x:b.x-6,y:b.y-6,w:12,h:24}));
 }
 const bad=f.planLabels([{id:"z",x:10,y:10,label:"A deliberately oversized label"}],20,20);
 assert.deepEqual(bad.unresolved,["z"]);assert.equal(bad.placed.length,0);
 assert.throws(()=>f.planLabels([f.labelPoints[0],f.labelPoints[0]],560,190));
 assert.deepEqual(f.labels("naive").rows,f.labels("planned").rows);
 assert.match(f.callouts(),/Component C/);
});
