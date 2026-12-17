const test=require("node:test");
const assert=require("node:assert/strict");
const rows=require("./tool-atlas-data.js");
const {validate,filter}=require("./tool-atlas.js");
const fs=require("node:fs");
const path=require("node:path");
test("schema, unique IDs and explicit review tiers",()=>{
 assert.equal(validate(rows).length,57);
 assert.equal(new Set(rows.map(r=>r.domain)).size,10);
 assert.equal(rows.filter(r=>r.evidence==="docs-reviewed").length,15);
 assert.equal(rows.filter(r=>r.engagement==="evaluate").length,9);
 assert.throws(()=>validate([...rows,rows[0]]));
 assert.throws(()=>validate([{...rows[0],url:"javascript:alert(1)"}]));
});
test("combined case-insensitive search, facets and empty result",()=>{
 assert.equal(filter(rows,"  COLOR   simulation ","Color","evaluate").length,2);
 assert.equal(filter(rows,"no-such-tool-foo").length,0);
 assert.equal(filter(rows,"","Biology").length,14);
 assert.deepEqual(filter(rows,"molart").map(r=>r.id),["molart"]);
 assert.deepEqual(filter(rows,"reprofig").map(r=>r.id),["reprofig"]);
 assert.equal(filter(rows).length,rows.length);
});
test("static directory covers every registered link",()=>{
 const md=fs.readFileSync(path.join(__dirname,"../collections/tool-atlas.md"),"utf8");
 for(const r of rows)assert.ok(md.includes("["+r.name+"]("+r.url+")"),r.id);
});
