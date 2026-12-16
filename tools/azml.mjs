#!/usr/bin/env node
import {readFile,writeFile,mkdir,realpath,stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {fileURLToPath} from 'node:url';
import {resolve,relative,sep,extname} from 'node:path';
import {runInNewContext} from 'node:vm';
import {safePath,tokenIssues,opticalSettings,opticalArtwork,manifestIssues,svgDimensions,reviewPayload} from './core.mjs';
import {sha256 as sha,readBoundedFile} from './lib/common.mjs';

import {studies as exportStudies, artwork as studyArtwork} from './export.mjs';

const root=await realpath(fileURLToPath(new URL('../',import.meta.url)));
const studies={'phyllotaxis':'studies/from-rule-to-form.html','rule-atlas':'studies/rule-atlas.html','color-context':'studies/color-context.html','chromatic-worlds':'studies/palette-explorer.html','optical-color':'studies/light-as-material.html','living-collections':'studies/living-collections.html','pov-figure-studio':'studies/pov-figure-studio.html','pov-lab':'studies/pov-lab.html','pov-foundations':'studies/pov-foundations.html','tool-atlas':'studies/tool-atlas.html'};
const read=p=>readFile(resolve(root,p),'utf8');
const options=args=>{const result={};for(let i=0;i<args.length;i+=2){const k=args[i],v=args[i+1];if(!k.startsWith('--')||!v||v.startsWith('--')||Object.hasOwn(result,k.slice(2)))throw Error('Expected unique --option value pairs');result[k.slice(2)]=v}return result};
function only(o,keys){for(const k of Object.keys(o))if(!keys.includes(k))throw Error('Unknown option: '+k)}
async function confined(dir,p){if(!safePath(p))throw Error('Unsafe path: '+p);const f=await realpath(resolve(dir,p)),r=relative(dir,f);if(!r||r==='..'||r.startsWith('..'+sep)||resolve(dir,r)!==f)throw Error('Outside project: '+p);if(!(await stat(f)).isFile())throw Error('Not a file: '+p);return f}
async function studyEngine(){
 const paths=['studies/chromatic.js','studies/geometry.js','tools/export.mjs','tools/lib/common.mjs','tools/lib/color.mjs','kit/tokens.css'];
 const sources=await Promise.all(paths.map(read));
 const byPath=Object.fromEntries(paths.map((p,i)=>[p,sources[i]]));
 const sourceSHA256=sha(JSON.stringify(paths.map(p=>[p,byPath[p]])));
 const engine=runInNewContext(byPath['studies/chromatic.js']+'\n'+byPath['studies/geometry.js']+'\n({color:AZMLColor,geometry:AZMLGeometry})',{}, {timeout:1000});
 const tokens=Object.fromEntries([...byPath['kit/tokens.css'].matchAll(/--([\w-]+):\s*([^;]+);/g)].map(m=>[m[1],m[2].trim()]));
 return {engine,sourceSHA256,tokens};
}
async function generateStudy(study,raw){
 const {engine,sourceSHA256,tokens}=await studyEngine();
 return studyArtwork(study,raw,engine,sourceSHA256,tokens);
}
async function checkProject(dir,release){
 const project=await realpath(dir),manifestPath=await confined(project,'azml-project.json'),m=JSON.parse((await readBoundedFile(manifestPath,8*1024*1024)).toString('utf8')),r=manifestIssues(m,release);
 const error=s=>r.errors.push(s);
 for(const a of Array.isArray(m?.assets)?m.assets:[]){
  if(!a||!safePath(a.path))continue;
  try{const f=await confined(project,a.path),b=await readBoundedFile(f,32*1024*1024);if(sha(b)!==a.sha256)error('Asset hash mismatch: '+a.path);
   if(a.path.endsWith('.svg')){const d=svgDimensions(b.toString('utf8'));if(!d||Math.abs(d.width-a.widthMM)>1e-6||Math.abs(d.height-a.heightMM)>1e-6)error('SVG root dimensions mismatch: '+a.path)}
  }catch(err){error('Asset '+a.path+': '+err.message)}
 }
 if(m?.optical){
  try{const source=await read('studies/optics.js');if(sha(source)!==m.optical.sourceSHA256)error('Optical source digest differs from current studio model');
   else {const s=m.optical.settings??{};const validated=opticalSettings({model:s.model,index:s.index,pairs:s.pairs,temperature:s.temperature,exposure:s.exposure,'width-mm':s.widthMM});
    if(reviewPayload({settings:s})!==reviewPayload({settings:validated}))throw Error('Optical settings are incomplete or invalid');
    const o=runInNewContext(source+'\nAZMLOptics',{}, {timeout:1000});const a=opticalArtwork(o,validated,sha(source));
    if(reviewPayload({optical:a.meta})!==reviewPayload({optical:m.optical}))error('Optical metadata differs from regenerated model');
    if(!m.assets?.some(x=>x?.path==='artwork.svg'&&x.sha256===sha(a.svg)))error('Optical artwork differs from regenerated model');
   }
  }catch(err){error('Optical replay failed: '+err.message)}
 }
 if(m?.generated){
  try{const a=await generateStudy(m.generated.study,m.generated.settings);
   if(reviewPayload({generated:a.meta})!==reviewPayload({generated:m.generated}))error('Generated study metadata differs from replay');
   if(!m.assets?.some(x=>x?.path==='artwork.svg'&&x.sha256===sha(a.svg)))error('Generated artwork differs from replay');
  }catch(err){error('Generated study replay failed: '+err.message)}
 }
 const fingerprint=sha(reviewPayload(m));if(release&&m?.review?.fingerprint!==fingerprint)error('Review fingerprint stale or missing');
 const tokenErrors=tokenIssues(JSON.parse(await read('kit/tokens.json')),await read('kit/tokens.css'));r.errors.push(...tokenErrors);
 return {...r,fingerprint};
}
function report(r){for(const e of r.errors)console.log('ERROR '+e);for(const w of r.warnings)console.log('NOTE  '+w);console.log('Review fingerprint: '+r.fingerprint);console.log(r.errors.length?'Technical checks failed.':'Implemented technical checks passed; not a certification of rights, accessibility, XML validity, scientific correctness or aesthetic quality.');if(r.errors.length)process.exitCode=1}
async function preview(port){
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Port must be 1024–65535');
 const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.md':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8'};
 const server=createServer(async(req,res)=>{
  try{if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end();return}
   // Reject encoded traversal before URL normalization. Only serve known study/kit/style areas.
   const p=decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/,'');
   if(!p){res.writeHead(302,{Location:'/'+studies['optical-color']});res.end();return}
   const file=p;
   if(!/^(studies|kit|style|collections)\//.test(file)||!safePath(file)||!types[extname(file)])throw Error('not found');
   const f=await confined(root,file);if(f!==resolve(root,file))throw Error('Symlinks are not served');
   const b=await readFile(f);res.writeHead(200,{'Content-Type':types[extname(file)],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:b);
  }catch{res.writeHead(404);res.end('Not found')}
 });
 server.on('error',err=>{console.error(err.message);process.exitCode=1});
 server.listen(port,'127.0.0.1',()=>console.log('Local preview: http://127.0.0.1:'+port+'/'+studies['optical-color']+' (Ctrl+C to stop)'));
}
const help='AZML production tools (Node 20+)\n'+
'  node tools/azml.mjs context --medium editorial|scientific|artistic\n'+
'  node tools/azml.mjs studies list\n'+
'  node tools/azml.mjs preview [--port 8765]\n'+
'  node tools/azml.mjs export --study optical-color --out NEW_DIRECTORY [--model film|stack|grating] [--index 1.38] [--pairs 5] [--temperature 6500] [--exposure 4] [--width-mm 216]\n'+
'  node tools/azml.mjs export --study phyllotaxis|permutation|intervals|branching|fields|color-context|chromatic-worlds --out NEW_DIRECTORY [study-specific options]\n'+
'  node tools/azml.mjs check --project DIRECTORY [--release yes]\n'+
'  node tools/azml.mjs review --project DIRECTORY';
try{
 const [cmd,...args]=process.argv.slice(2);
 if(!cmd||cmd==='help'||cmd==='--help')console.log(help);
 else if(cmd==='studies'){if(args.join(' ')!=='list')throw Error('Use studies list');for(const [k,v] of Object.entries(studies))console.log(k+'  '+v)}
 else if(cmd==='context'){
  const o=options(args);only(o,['medium']);const medium=o.medium??'editorial';if(!['editorial','scientific','artistic'].includes(medium))throw Error('Unknown medium');
  const paths=['DESIGN.md','style/color.md',...medium==='scientific'?['style/scientific-color.md','style/scientific-handbook.md','style/visual-foundations.md','style/figure-review.md','kit/federation.md','collections/scientific-visualization.md']:medium==='artistic'?['style/artistic-color.md','style/optical-color.md']:['kit/tokens.css','style/typography.md']];
  for(const p of paths)console.log('\n--- '+p+' ---\n'+await read(p));console.log('\nAdapt to the actual project intent. Inspect rendered work. See collections/works.md and kit/templates/.');
 }else if(cmd==='preview'){const o=options(args);only(o,['port']);await preview(Number(o.port??8765))}
 else if(cmd==='export'){
  const o=options(args);if(!o.out||!['optical-color',...exportStudies].includes(o.study))throw Error('Select a supported --study and --out NEW_DIRECTORY');const {study,out,...raw}=o;
  let a,provenance;
  if(study==='optical-color'){
   const s=opticalSettings(raw),source=await read('studies/optics.js'),opt=runInNewContext(source+'\nAZMLOptics',{}, {timeout:1000});
   a=opticalArtwork(opt,s,sha(source));provenance={optical:a.meta};
  }else{a=await generateStudy(study,raw);provenance={generated:a.meta}}
  const m={version:1,status:'draft',medium:'artistic',intent:'Explore '+study,assets:[{path:'artwork.svg',sha256:sha(a.svg),source:'AZML study source SHA-256 '+a.meta.sourceSHA256,rights:'pending',rightsNote:'Owner to review rights and distribution terms',widthMM:a.width,heightMM:a.height}],...provenance,exceptions:[],review:{render:'not-checked',accessibility:'not-checked',scientific:'not-checked',rights:'not-checked',creative:'not-checked'}};
  const dest=resolve(out);await mkdir(dest);await writeFile(resolve(dest,'artwork.svg'),a.svg,{flag:'wx'});await writeFile(resolve(dest,'azml-project.json'),JSON.stringify(m,null,2)+'\n',{flag:'wx'});
  console.log('Wrote draft '+dest+' ('+(a.meta.elementCount??720)+' editable study marks). Existing directories are never overwritten.');
 }else if(cmd==='check'||cmd==='review'){
  const o=options(args);only(o,cmd==='check'?['project','release']:['project']);if(!o.project||o.release&&o.release!=='yes')throw Error('Use --project DIRECTORY [--release yes]');
  const r=await checkProject(o.project,o.release==='yes');report(r);
  if(cmd==='review')console.log('Human review: inspect actual rendering, dimensions, fonts, keyboard/contrast as applicable, scientific semantics/model limitations, asset rights, and creative intent. Set review states, notes, reviewer and date in the manifest. Re-run review after editing; copy the resulting fingerprint only after inspection. Then check --release yes. This command never approves or edits files.');
 }else throw Error('Unknown command: '+cmd);
}catch(err){console.error(err.message);process.exitCode=1}
