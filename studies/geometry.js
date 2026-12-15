/* Shared browser and CLI study geometry. No DOM or IO. */
const AZMLGeometry=(()=>{
const palette = ["#294D68","#79A69A","#A395B7","#E9A99E","#FDF4E8"];
const rules = {"permutation":{"name":"Permutation","label":"Row shift","min":0,"max":4,"step":1,"initial":2,"description":"A repeating color sequence shifts across rows. Change the modular offset independently of the chromatic mechanism.","formula":"color(i,j) = (i + shift × j) mod 5","parameter":"A shift of zero aligns the colors into columns; other offsets distribute them across diagonals."},"intervals":{"name":"Intervals","label":"Phase increment (°)","min":0,"max":90,"step":1,"initial":23,"description":"Thirty-six horizontal lines are separated into four segments by three moving gaps. Their endpoints move sinusoidally with row index.","formula":"q = j × phase; a = 72 + 28 sin(q); b = a + 92 + 20 cos(q); c = b + 92 + 17 sin(q + π/3)","parameter":"Zero repeats one arrangement; increasing phase changes the rhythm of the intervals."},"branching":{"name":"Branching","label":"Branch angle (°)","min":10,"max":45,"step":1,"initial":29,"description":"Each segment produces two shorter segments rotated in opposite directions. The length shrinks by a constant ratio at each level.","formula":"θchild = θparent ± angle; Lchild = 0.65 × Lparent; six levels","parameter":"Narrow angles gather the branches into a tight structure. Wider angles spread the form. Overlap is allowed."},"fields":{"name":"Fields","label":"Wavelength (units)","min":36,"max":150,"step":2,"initial":78,"description":"Two radial cosine fields are added. A regular lattice samples their sum; circle radius follows magnitude, and the artistic color rule follows the signed value (the original mode uses sign only).","formula":"v = [cos(2πd₁/λ) + cos(2πd₂/λ)] / 2; radius = 1.2 + 4.5|v|","parameter":"Changing wavelength alters the bands of reinforcement and cancellation. This is a mathematical pattern, not a simulation of a physical wave."}};
function geometry(kind,value,colors){
 const chosen=colors.palette, color=t=>AZMLColor.chromatic(chosen,colors.mode,t,colors.phase,colors.saturation);
 const out=[];const n=(x)=>Math.round(x*1000)/1000;
 const rect=(x,y,w,h,fill)=>out.push({tag:"rect",x:n(x),y:n(y),width:n(w),height:n(h),fill});
 const circle=(x,y,r,fill)=>out.push({tag:"circle",cx:n(x),cy:n(y),r:n(r),fill});
 const line=(x1,y1,x2,y2,stroke,width)=>out.push({tag:"line",x1:n(x1),y1:n(y1),x2:n(x2),y2:n(y2),stroke,"stroke-width":n(width),"stroke-linecap":"round"});
 if(kind==="permutation"){
   for(let j=0;j<10;j++)for(let i=0;i<15;i++)rect(30+i*28,10+j*28,26,26,colors.mode==="original"?palette[(i+value*j)%5]:color((i+value*j)/chosen.length));
 }else if(kind==="intervals"){
   for(let j=0;j<36;j++){const q=j*value*Math.PI/180;const a=72+28*Math.sin(q),b=a+92+20*Math.cos(q),c=b+92+17*Math.sin(q+Math.PI/3),y=20+j*7.4;
   [[30,a-4],[a+4,b-4],[b+4,c-4],[c+4,450]].forEach(([l,r],i)=>line(l,y,r,y,palette[(i+Math.floor(j/9))%3],j%6===0?2.8:1.25));}
 }else if(kind==="branching"){
   function grow(x,y,theta,len,depth){const x2=x+len*Math.cos(theta),y2=y+len*Math.sin(theta);line(x,y,x2,y2,palette[depth%3],Math.max(.8,4-depth*.55));if(depth<5){const a=value*Math.PI/180;grow(x2,y2,theta-a,len*.65,depth+1);grow(x2,y2,theta+a,len*.65,depth+1)}}
   grow(240,280,-Math.PI/2,87,0);
 }else if(kind==="fields"){
   for(let j=0;j<20;j++)for(let i=0;i<32;i++){const x=22+i*14,y=17+j*14,d1=Math.hypot(x-140,y-150),d2=Math.hypot(x-340,y-150);const v=(Math.cos(2*Math.PI*d1/value)+Math.cos(2*Math.PI*d2/value))/2;circle(x,y,1.2+4.5*Math.abs(v),colors.mode==="original"?(v>=0?palette[0]:palette[1]):color((v+1)/2*0.85));}
 }
 return out;
}

function colorStudy(mode,a,b,c,alpha){
 const rect=(x,y,width,height,fill,opacity)=>({tag:"rect",x,y,width,height,fill,...(opacity===undefined?{}:{"fill-opacity":opacity})});
 if(mode==="adjacency")return [rect(20,20,220,260,a),rect(240,20,220,260,b),rect(96,116,68,68,c),rect(316,116,68,68,c)];
 return [rect(20,20,220,260,a),rect(240,20,220,260,b),rect(96,116,68,68,c,alpha),rect(316,116,68,68,c,alpha)];
}
function composite(fg,bg,alpha){const chan=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return "#"+chan(fg).map((v,i)=>Math.round(alpha*v+(1-alpha)*chan(bg)[i]).toString(16).padStart(2,"0")).join("").toUpperCase()}

function phyllotaxis(stage,degrees,colors){
 const index=stage-1,count=[1,12,48,144][index],out=[];
 for(let i=0;i<count;i++){
  const r=Math.sqrt(i/143),theta=i*degrees*Math.PI/180;
  out.push({tag:'circle',cx:(240+198*r*Math.cos(theta)).toFixed(3),cy:(150+124*r*Math.sin(theta)).toFixed(3),r:index<2?'4.5':String(3.2+(i%5)*.7),fill:colors.mode==='original'?(index<2?'var(--accent)':['var(--accent)','var(--material-teal)','var(--spectral-lavender)'][i%3]):AZMLColor.chromatic(colors.palette,colors.mode,.65*theta/(2*Math.PI)+.35*r,colors.phase,colors.saturation)});
 }
 return out;
}
function comparison(key,mode,phase,sat){
 const p=AZMLColor.palettes.art[key];
 return Array.from({length:180},(_,i)=>{const x=i%18,y=Math.floor(i/18);return {tag:'rect',x:x*20,y:y*20,width:20,height:20,fill:AZMLColor.chromatic(p,mode,(x*13+y*21)/360,phase,sat)}});
}
return {rules,geometry,colorStudy,composite,phyllotaxis,comparison};
})();
