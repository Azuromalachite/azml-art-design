// Pure helpers for the AZML production tools. No project code is executed.
const nonempty = x => typeof x === 'string' && x.trim().length > 0;
const hex64 = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const safePath = x => nonempty(x) && !x.includes('\\') && !x.includes(':') && !x.includes('\0') && x.split('/').every(p=>p && p!=='.' && p!=='..' && !p.startsWith('.'));
const escapeXML = x => String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const kebab = s => s.replace(/[A-Z]/g,m=>'-'+m.toLowerCase());
function tokenIssues(json,css){
 const expected={}; for(const g of Object.values(json.color))for(const [k,v] of Object.entries(g))expected[kebab(k)]=v;
 for(const [k,v] of Object.entries(json.font))expected['font-'+k]=v.join(', ');
 for(const g of ['space','type'])for(const [k,v] of Object.entries(json[g]))expected[g+'-'+k]=v;
 for(const [k,v] of Object.entries(json.layout))expected[kebab(k)]=v;
 const entries=[...css.matchAll(/--([\w-]+):\s*([^;]+);/g)],actual=Object.fromEntries(entries.map(m=>[m[1],m[2]]));
 const norm=x=>String(x).replace(/["']/g,'').replace(/\s+/g,' ').trim();
 return [...Object.entries(expected).filter(([k,v])=>!(k in actual)||norm(v)!==norm(actual[k])).map(([k])=>'Token mismatch: '+k),...Object.keys(actual).filter(k=>!(k in expected)).map(k=>'Undeclared CSS token: '+k),...(entries.length!==Object.keys(actual).length?['Duplicate CSS token']:[])];
}
const models={film:{min:0,max:1000,label:'Film thickness'},stack:{min:420,max:700,label:'Design wavelength'},grating:{min:700,max:1600,label:'Grating pitch'}};
function opticalSettings(raw={}){
 const allowed=['model','index','pairs','temperature','exposure','width-mm'];
 for(const k of Object.keys(raw))if(!allowed.includes(k))throw Error('Unknown optical option: '+k);
 const model=raw.model??'film';if(!Object.hasOwn(models,model))throw Error('Invalid optical model');
 const number=(k,d,min,max,int=false)=>{const v=raw[k]??d;if(typeof v!=='number'&&typeof v!=='string'||String(v).trim()==='')throw Error('Invalid '+k);const n=Number(v);if(!Number.isFinite(n)||n<min||n>max||(int&&!Number.isInteger(n)))throw Error('Invalid '+k);return n};
 return {model,index:number('index',1.38,1.2,2.1),pairs:number('pairs',5,1,8,true),temperature:number('temperature',6500,3000,7500),exposure:number('exposure',model==='film'?4:model==='stack'?1:2,.5,8),widthMM:number('width-mm',216,10,1000),columns:36,rows:20,angleMin:0,angleMax:65};
}
function opticalArtwork(optics,s,sourceSha){
 const m=models[s.model],width=s.widthMM,height=Number((width*200/432).toFixed(6));
 const cells=[];let clipped=0;
 for(let j=0;j<s.rows;j++)for(let i=0;i<s.columns;i++){
  const p=m.min+(m.max-m.min)*i/(s.columns-1),a=65*j/(s.rows-1);
  const sp=optics.spectrum(s.model,p,a,s.pairs,s.index);
  if(sp.length!==81||sp.some(v=>!Number.isFinite(v)||v< -1e-9||v>1+1e-9))throw Error('Invalid optical spectrum');
  const c=optics.toColor(sp,s.temperature,s.exposure);
  if(!/^#[A-F0-9]{6}$/.test(c.hex))throw Error('Invalid color');
  clipped+=Number(c.clipped);cells.push('<rect x="'+i*12+'" y="'+j*10+'" width="12" height="10" fill="'+c.hex+'"/>');
 }
 const meta={study:'optical-color',settings:s,modelRange:[m.min,m.max],wavelengths:{start:380,end:780,step:5,unit:'nm'},intensity:s.model==='grating'?'relative zero-order intensity':'unpolarized reflectance',color:'approximate CIE observer, Planck illuminant, sRGB clipping; not calibrated',sourceSHA256:sourceSha,clippedCells:clipped};
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'mm" height="'+height+'mm" viewBox="0 0 432 200" role="img" aria-labelledby="title desc">\n<title id="title">Light as material — '+s.model+'</title><desc id="desc">Calculated optical color field. Horizontal: '+m.label+' '+m.min+'–'+m.max+' nm; vertical: angle 0–65 degrees. Approximate display colors.</desc>\n<metadata>'+escapeXML(JSON.stringify(meta))+'</metadata>\n'+cells.join('\n')+'\n</svg>\n';
 return {svg,meta,width,height};
}
function manifestIssues(m,release=false){
 const errors=[],warnings=[],e=x=>errors.push(x),pending=x=>(release?errors:warnings).push(x);
 if(!m||typeof m!=='object'||Array.isArray(m))return {errors:['Manifest must be an object'],warnings};
 if(m.version!==1)e('Manifest version must be 1');
 if(!['editorial','scientific','artistic'].includes(m.medium))e('Unknown medium');
 if(!['draft','review','release-candidate'].includes(m.status))e('Unknown status');
 if(release&&m.status!=='release-candidate')e('Release candidate status required');
 if(!nonempty(m.intent))pending('State creative intent');
 if(!Array.isArray(m.assets)||!m.assets.length)e('Declare at least one asset');
 else {const seen=new Set();for(const a of m.assets){
  if(!a||typeof a!=='object'||!safePath(a.path)){e('Invalid asset path');continue}
  if(seen.has(a.path))e('Duplicate asset: '+a.path);seen.add(a.path);
  if(!hex64(a.sha256))e('Missing/invalid SHA-256: '+a.path);
  if(!nonempty(a.source))pending('Missing asset source: '+a.path);
  if(!['original','licensed','public-domain','permission','pending'].includes(a.rights))e('Unknown rights status: '+a.path);
  if(a.rights==='pending'||!nonempty(a.rightsNote))pending('Unresolved rights: '+a.path);
  if(['licensed','public-domain','permission'].includes(a.rights)&&!nonempty(a.attribution))pending('Missing attribution: '+a.path);
  if(a.path.endsWith('.svg')&&(!Number.isFinite(a.widthMM)||a.widthMM<=0||!Number.isFinite(a.heightMM)||a.heightMM<=0))e('Declare positive SVG dimensions in mm: '+a.path);
 }}
 if(m.medium==='scientific'){
  const d=m.encoding??{};
  if(!['categorical','sequential','diverging','cyclic','none'].includes(d.relationship))pending('Declare data relationship');
  if(d.relationship!=='none'){for(const k of ['map','version','normalization','units','missing','outOfRange'])if(!nonempty(d[k]))pending('Scientific encoding: '+k+' required');
  if(d.relationship==='diverging'&&!Number.isFinite(d.center))pending('Diverging scale needs numeric meaningful center');
  if(d.relationship==='cyclic'&&!(Number.isFinite(d.period)&&d.period>0))pending('Cyclic scale needs positive period');
  if(d.relationship==='categorical'&&!nonempty(d.redundantEncoding))pending('Describe redundant categorical encoding');}
  if(d.relationship==='none'&&!nonempty(d.reason))pending('Explain why color does not encode data');
  if(d.artisticGenerator===true||['hue','cycle','discrete'].includes(d.map))e('Artistic generator is not a scientific data scale');
 }
 if(m.optical&&m.generated)e('Use one generated provenance type');
 if(m.generated){if(!m.generated.study||!hex64(m.generated.sourceSHA256)||!m.generated.settings||!Number.isInteger(m.generated.elementCount)||m.generated.elementCount<1)e('Invalid generated study provenance');}
 if(m.optical){const o=m.optical;if(o.study!=='optical-color'||!hex64(o.sourceSHA256))e('Invalid optical provenance');
  try{const s=o.settings??{},v=opticalSettings({model:s.model,index:s.index,pairs:s.pairs,temperature:s.temperature,exposure:s.exposure,'width-mm':s.widthMM});
   if(Object.entries(v).some(([k,x])=>s[k]!==x))e('Optical settings incomplete or inconsistent');
  }catch{e('Invalid optical settings')}
  if(!nonempty(o.color)||!o.color.includes('not calibrated'))e('Optical color limitation required');
 }
 if(!Array.isArray(m.exceptions)||m.exceptions.some(x=>!x||!nonempty(x.decision)||!nonempty(x.reason)))e('Exceptions must be documented decisions and reasons');
 const r=m.review??{};
 for(const k of ['render','accessibility','scientific','rights','creative'])if(!['pass','not-checked','not-applicable'].includes(r[k]))e('Invalid review state: '+k);
 if(release){for(const k of ['render','rights','creative'])if(r[k]!=='pass')e('Human review required: '+k);
  for(const k of ['accessibility','scientific']){if(r[k]==='not-checked')e('Human review required: '+k);if(r[k]==='not-applicable'&&!nonempty(r[k+'Reason']))e('Explain not-applicable '+k)}
  if((m.medium==='scientific'||m.optical)&&r.scientific!=='pass')e('Scientific/model review required');
  if(!nonempty(r.reviewer)||!nonempty(r.date)||!nonempty(r.notes)||!hex64(r.fingerprint))e('Review needs reviewer, date, notes and current fingerprint');
 }
 return {errors,warnings};
}
function svgDimensions(text){
 // Root attribute inspection, NOT an XML parser.
 const root=text.match(/^\s*(?:<\?xml[^?]*\?>\s*)?<svg\b([^>]+)>/);
 if(!root||!/<\/svg>\s*$/.test(text))return null;
 const get=k=>{const m=root[1].match(new RegExp('\\b'+k+'\\s*=\\s*["\\x27]([0-9]+(?:\\.[0-9]+)?)mm["\\x27]'));return m?Number(m[1]):NaN};
 const width=get('width'),height=get('height');return Number.isFinite(width)&&Number.isFinite(height)?{width,height}:null;
}
const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;
function reviewPayload(m){const {review,...rest}=m;const {fingerprint,...reviewClaims}=review??{};return JSON.stringify(stable({...rest,review:reviewClaims}));}
export {safePath,tokenIssues,opticalSettings,opticalArtwork,manifestIssues,svgDimensions,reviewPayload};
