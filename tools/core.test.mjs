import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {runInNewContext} from 'node:vm';
import {safePath,tokenIssues,opticalSettings,opticalArtwork,svgDimensions,manifestIssues,reviewPayload} from './core.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)), run=(...args)=>execFileSync(process.execPath,[join(root,'tools/azml.mjs'),...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
test('stable tokens and safe paths',async()=>{
 assert.deepEqual(tokenIssues(JSON.parse(await readFile(join(root,'kit/tokens.json'),'utf8')),await readFile(join(root,'kit/tokens.css'),'utf8')),[]);
 for(const p of ['../a','/a','x/../y','x\\y','x/.git/y','x:y'])assert.equal(safePath(p),false);
});
test('all optical exporters deterministic and bounded',async()=>{
 const optics=runInNewContext(await readFile(join(root,'studies/optics.js'),'utf8')+'\nAZMLOptics',{});
 for(const model of ['film','stack','grating']){
  const s=opticalSettings({model}),a=opticalArtwork(optics,s,'a'.repeat(64));
  assert.equal(a.svg,opticalArtwork(optics,s,'a'.repeat(64)).svg);
  assert.equal((a.svg.match(/<rect /g)||[]).length,720);
  assert.deepEqual(svgDimensions(a.svg),{width:216,height:100});
 }
 assert.throws(()=>opticalSettings({pairs:1.5}));
 assert.throws(()=>opticalSettings({model:'unrecognized'}));
});
test('CLI export, replay, review fingerprint, changed asset rejection',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'azml-test-')),out=join(dir,'art');
 try{
  assert.match(run('context','--medium','scientific'),/Scientific color/);
  assert.match(run('studies','list'),/optical-color/);
  run('export','--study','optical-color','--out',out);
  assert.throws(()=>run('export','--study','optical-color','--out',out));
  assert.match(run('check','--project',out),/Implemented technical checks passed/);
  assert.throws(()=>run('check','--project',out,'--release','yes'));
  const p=join(out,'azml-project.json'),m=JSON.parse(await readFile(p,'utf8'));
  // Synthetic test declarations only; not actual approval or rights clearance.
  m.status='release-candidate';m.assets[0].rights='original';m.assets[0].rightsNote='synthetic test declaration';
  m.review={render:'pass',accessibility:'pass',scientific:'pass',rights:'pass',creative:'pass',reviewer:'synthetic test',date:'2000-01-01',notes:'test only'};
  await writeFile(p,JSON.stringify(m));
  const fp=run('review','--project',out).match(/Review fingerprint: ([a-f0-9]{64})/)[1];m.review.fingerprint=fp;await writeFile(p,JSON.stringify(m));
  assert.match(run('check','--project',out,'--release','yes'),/Implemented technical checks passed/);
  m.review.notes='changed';await writeFile(p,JSON.stringify(m));
  assert.throws(()=>run('check','--project',out,'--release','yes'));
  await writeFile(join(out,'artwork.svg'),'<svg/>');assert.throws(()=>run('check','--project',out));
 }finally{await rm(dir,{recursive:true,force:true})}
});

import {studies as exportStudies,artwork as studyArtwork} from './export.mjs';
test('shared study export and replay',async()=>{
 const source=await Promise.all(['studies/chromatic.js','studies/geometry.js'].map(p=>readFile(join(root,p),'utf8')));
 const engine=runInNewContext(source.join('\n')+'\n({color:AZMLColor,geometry:AZMLGeometry})',{});
 const counts=[144,150,144,63,640,4,360],tokens={accent:'#294D68','material-teal':'#79A69A','spectral-lavender':'#A395B7'};
 const dir=await mkdtemp(join(tmpdir(),'azml-export-'));
 try{
 for(const [i,k] of exportStudies.entries()){
  const a=studyArtwork(k,{},engine,'a'.repeat(64),tokens);
  assert.equal(a.meta.elementCount,counts[i]);
  assert.equal(a.svg,studyArtwork(k,a.meta.settings,engine,'a'.repeat(64),tokens).svg);
  assert.ok(!a.svg.includes('var(--'));
  const out=join(dir,k);run('export','--study',k,'--out',out);
  assert.match(run('check','--project',out),/Implemented technical checks passed/);
 }
 }finally{await rm(dir,{recursive:true,force:true})}
});
