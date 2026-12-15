import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const cli=fileURLToPath(new URL('./azml.mjs',import.meta.url));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'azml-harness-'));
const passed=[];
function run(args,expected){
 const r=spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});
 assert.equal(r.error,undefined);
 assert.equal(r.status,expected,JSON.stringify({args,stdout:r.stdout,stderr:r.stderr}));
 return r.stdout;
}
function test(name,fn){fn();passed.push(name)}
try{
 test('profiles list five',()=>assert.equal(Object.keys(JSON.parse(run(['profiles'],0))).length,5));
 test('context resolves repository files',()=>{const out=run(['context','figure'],0);assert.match(out,/harness\/skills\/scientific-figure\/SKILL.md/);assert.match(out,/figure-recipes.md/)});
 const project=path.join(tmp,'pilot');
 test('init creates starter and draft manifest',()=>{run(['init','figure','pilot',project],0);assert.equal(JSON.parse(fs.readFileSync(path.join(project,'project.json'),'utf8')).status,'draft');assert.ok(fs.statSync(path.join(project,'artwork.svg')).isFile())});
 test('draft check succeeds with warnings',()=>{const r=JSON.parse(run(['check',project],0));assert.equal(r.errors,0);assert.ok(r.warnings>0)});
 test('release gate rejects draft',()=>assert.ok(JSON.parse(run(['check',project,'--release'],1)).errors>0));
 test('init refuses overwrite',()=>{const old=fs.readFileSync(path.join(project,'project.json'));run(['init','editorial','replacement',project],2);assert.deepEqual(fs.readFileSync(path.join(project,'project.json')),old)});
 test('edited asset fails hash check',()=>{const p=path.join(project,'artwork.svg');const original=fs.readFileSync(p);try{fs.appendFileSync(p,'\n<!-- modified -->');assert.ok(JSON.parse(run(['check',project],1)).issues.some(x=>x.code==='HAR008'))}finally{fs.writeFileSync(p,original)}});
 if(process.platform!=='win32')test('symlink asset refused',()=>{const p=path.join(project,'artwork.svg'),q=path.join(tmp,'original.svg');fs.renameSync(p,q);try{fs.symlinkSync(q,p);assert.ok(JSON.parse(run(['check',project],1)).issues.some(x=>x.code==='HAR008'))}finally{if(fs.existsSync(p))fs.unlinkSync(p);fs.renameSync(q,p)}});
 test('unknown profile fails',()=>run(['context','invalid'],2));
 test('core self tests replay',()=>assert.ok(JSON.parse(run(['self-test'],0)).passed>=32));
 console.log(JSON.stringify({passed:passed.length,tests:passed,symlinkTestSkipped:process.platform==='win32'},null,2));
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
