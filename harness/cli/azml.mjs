#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {profiles,contextFor,scaffold,lintProject,safePath,selfTests} from './core.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const usage='azml: profiles | context PROFILE | init PROFILE ID DIRECTORY | check DIRECTORY [--release] | self-test';
function readSafe(base,rel){
 if(!safePath(rel))throw Error('Unsafe relative path');
 const resolved=fs.realpathSync(base);
 let target=resolved;
 for(const part of rel.split('/')){target=path.join(target,part);if(fs.lstatSync(target).isSymbolicLink())throw Error('Symlink not permitted')}
 if(!fs.statSync(target).isFile())throw Error('Not a regular file');
 return fs.readFileSync(target);
}
function main(args){
 const [cmd,...rest]=args;
 if(cmd==='profiles'&&rest.length===0){console.log(JSON.stringify(profiles,null,2));return 0}
 if(cmd==='context'&&rest.length===1){for(const f of contextFor(rest[0]))console.log('\n--- '+f+' ---\n'+readSafe(root,f).toString('utf8'));return 0}
 if(cmd==='init'&&rest.length===3){
   const [profile,id,dir]=rest;
   contextFor(profile);
   const source=readSafe(root,profiles[profile].starter);
   const manifest=scaffold(profile,id,sha(source));
   const dest=path.resolve(dir);
   // Never overwrite or merge into an existing directory. Parent must exist.
   fs.mkdirSync(dest);
   fs.writeFileSync(path.join(dest,'artwork.svg'),source,{flag:'wx'});
   fs.writeFileSync(path.join(dest,'project.json'),JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
   fs.writeFileSync(path.join(dest,'README.md'),'# '+id+'\n\nDRAFT starter: replace placeholder content. Edit project.json and record actual review evidence. No release approval.\n',{flag:'wx'});
   console.log('Draft scaffold created: '+dest);return 0;
 }
 if(cmd==='check'&&(rest.length===1||rest.length===2&&rest[1]==='--release')){
   const dir=path.resolve(rest[0]),release=rest[1]==='--release';
   const m=JSON.parse(readSafe(dir,'project.json').toString('utf8'));
   const issues=lintProject(m,p=>sha(readSafe(dir,p)),{release});
   const errors=issues.filter(x=>x.level==='error').length;
   console.log(JSON.stringify({mode:release?'release-metadata':'draft',errors,warnings:issues.length-errors,issues,limitation:'Metadata and file integrity only. No visual, factual, rights, or release certification.'},null,2));
   return errors?1:0;
 }
 if(cmd==='self-test'&&rest.length===0){const tests=selfTests();console.log(JSON.stringify({passed:tests.length,tests},null,2));return 0}
 if((cmd==='--help'||cmd==='help'||!cmd)&&rest.length===0){console.log(usage);return 0}
 throw Error(usage);
}
try{process.exitCode=main(process.argv.slice(2))}catch(e){console.error('azml: '+e.message);process.exitCode=2}
