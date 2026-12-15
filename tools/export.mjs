// Validated settings and deterministic SVG serialization of shared study geometry.
const studies=['phyllotaxis','permutation','intervals','branching','fields','color-context','chromatic-worlds'];
const palettes=['systematic','spectral','mineral','nocturnal','original'];
const xml=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function settings(study,raw={}){
 if(!studies.includes(study))throw Error('Unknown export study');
 const used=new Set();
 const choice=(k,d,allowed)=>{used.add(k);const v=raw[k]??d;if(!allowed.includes(v))throw Error('Invalid '+k);return v};
 const num=(k,d,min,max,step=0)=>{used.add(k);const v=raw[k]??d;if(!['string','number'].includes(typeof v)||!String(v).trim())throw Error('Invalid '+k);const n=Number(v);if(!Number.isFinite(n)||n<min||n>max||(step&&Math.abs((n-min)/step-Math.round((n-min)/step))>1e-7))throw Error('Invalid '+k);return n};
 const hex=(k,d)=>{used.add(k);const v=raw[k]??d;if(typeof v!=='string'||!/^#[0-9a-fA-F]{6}$/.test(v))throw Error('Invalid '+k);return v.toUpperCase()};
 const s={'width-mm':num('width-mm',study==='chromatic-worlds'?185:160,10,1000)};
 const artistic=['phyllotaxis','permutation','fields'].includes(study);
 if(artistic||study==='chromatic-worlds'){
  s.mechanism=choice('mechanism',study==='permutation'?'discrete':'cycle',study==='chromatic-worlds'?['discrete','cycle','hue']:['discrete','cycle','hue','original']);
  s.phase=num('phase',0,0,360,1);s.saturation=num('saturation',85,0,100,1);
 }
 if(artistic){s.palette=choice('palette',study==='permutation'?'systematic':'spectral',palettes.slice(0,4));s.ground=choice('ground',study==='permutation'?'light':'dark',['light','dark'])}
 if(study==='phyllotaxis'){s.stage=num('stage',4,1,4,1);s.angle=num('angle',137.5,120,155,.1)}
 if(study==='permutation')s.shift=num('shift',2,0,4,1);
 if(study==='intervals')s.increment=num('increment',23,0,90,1);
 if(study==='branching')s.angle=num('angle',29,10,45,1);
 if(study==='fields')s.wavelength=num('wavelength',78,36,150,2);
 if(study==='color-context'){s.mode=choice('mode','adjacency',['adjacency','transparency']);s.left=hex('left','#294D68');s.right=hex('right','#FDF4E8');s.target=hex('target','#A395B7');s.opacity=num('opacity',60,0,100,1)}
 if(study==='chromatic-worlds'){s.left=choice('left','systematic',palettes);s.right=choice('right','spectral',palettes)}
 for(const k of Object.keys(raw))if(!used.has(k))throw Error('Unknown option: '+k);
 return s;
}
function artwork(study,raw,engine,sourceSHA256,tokenMap){
 const s=settings(study,raw),{geometry:g,color:c}=engine;
 const colors={palette:c.palettes.art[s.palette??'systematic'],mode:s.mechanism??'original',phase:s.phase??0,saturation:s.saturation??85};
 const ground=s.ground==='dark'?'#101222':'#FFFFFF';
 let shapes,view=[480,300],count;
 if(study==='phyllotaxis')shapes=g.phyllotaxis(s.stage,s.angle,colors);
 else if(['permutation','intervals','branching','fields'].includes(study))shapes=g.geometry(study,s.shift??s.increment??s.angle??s.wavelength,colors);
 else if(study==='color-context')shapes=g.colorStudy(s.mode,s.left,s.right,s.target,s.opacity/100);
 else {view=[740,200];shapes=[...g.comparison(s.left,s.mechanism,s.phase,s.saturation),...g.comparison(s.right,s.mechanism,s.phase,s.saturation).map(x=>({...x,x:x.x+380}))]}
 count=shapes.length;
 function serialize({tag,...attrs}){
  if(!['circle','rect','line'].includes(tag))throw Error('Unexpected shape');
  return '<'+tag+' '+Object.entries(attrs).map(([k,v])=>{
   if(typeof v==='string'&&v.startsWith('var(--')){v=tokenMap[v.slice(6,-1)];if(!v)throw Error('Unresolved token')}
   return k+'="'+xml(v)+'"';
  }).join(' ')+'/>';
 }
 const width=s['width-mm'],height=Number((width*view[1]/view[0]).toFixed(6));
 const meta={study,settings:s,sourceSHA256,elementCount:count,description:'Original study geometry; artistic display, not a scientific data scale or measured material.'};
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'mm" height="'+height+'mm" viewBox="0 0 '+view.join(' ')+'" role="img" aria-labelledby="title desc">\n<title id="title">'+xml(study)+'</title><desc id="desc">'+xml(meta.description)+'</desc>\n<metadata>'+xml(JSON.stringify(meta))+'</metadata>\n<rect width="'+view[0]+'" height="'+view[1]+'" fill="'+ground+'"/>\n'+shapes.map(serialize).join('\n')+'\n</svg>\n';
 return {svg,meta,width,height};
}
export {studies,settings,artwork};
