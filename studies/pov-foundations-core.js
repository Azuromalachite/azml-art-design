/* Experimental foundations laboratory; fixed synthetic fixtures, no external data. */
const AZMLFoundations=(()=>{
"use strict";
const ink="#202E32",muted="#526267",line="#C7CDC9",blue="#0072B2",soft="#A8C4D7",accent="#D55E00";
const values=[{id:"A",value:2},{id:"B",value:5},{id:"C",value:8}];
const spacing=Object.freeze({markLabel:6,line:16,within:12,between:28,margin:24});
const type=Object.freeze({small:12,body:15,heading:20});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
const T=(x,y,s,size=12,anchor="start",color=ink)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+color+'">'+esc(s)+'</text>';
const L=(x1,y1,x2,y2,c=line,w=1,opacity=1)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+opacity+'"/>';
const C=(x,y,r,c=blue,stroke="none")=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'"/>';
const R=(x,y,w,h,c="none",stroke="none")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" stroke="'+stroke+'"/>';
const S=(body,w,h,label)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'">'+R(0,0,w,h,"#FFFFFF")+body+'</svg>';
const choose=(v,a)=>{if(!a.includes(v))throw Error("Unknown mode: "+v);};
function encoding(mode){
 choose(mode,["position","length","area"]);
 let b=T(24,22,"Same values: 2, 5, 8 (arbitrary units)",15);
 if(mode==="area"){
  values.forEach((d,i)=>{const x=115+i*190;b+=C(x,116,15*Math.sqrt(d.value),blue)+T(x,190,d.id+" = "+d.value,13,"middle");});
  b+=T(24,222,"Circle area, not radius, is proportional to value.");
 }else{
  const x=v=>70+48*v;
  values.forEach((d,i)=>{const y=60+i*48;b+=T(38,y+4,d.id,14);
   b+=mode==="position"?C(x(d.value),y,5):R(x(0),y-10,x(d.value)-x(0),20,blue);
   b+=T(x(d.value)+10,y+4,d.value);});
  b+=L(x(0),191,x(10),191,ink);
  for(let k=0;k<=10;k+=2)b+=L(x(k),191,x(k),197,ink)+T(x(k),212,k,11,"middle");
 }
 return {svg:S(b,600,244,"Same three values using "+mode),rows:values.map(d=>[d.id,d.value]),caption:"Same exact values; "+mode+" encoding. No measured perceptual accuracy."};
}
function grouping(mode){
 choose(mode,["neutral","similarity","proximity","connection","enclosure"]);
 const p=Array.from({length:8},(_,i)=>({id:i+1,g:i<4?0:1,x:65+(i%4)*65+(i>=4?270:0),y:95}));
 // Same identities, group membership and order; proximity is the only position-changing view.
 const pts=p.map((d,i)=>({...d,x:mode==="proximity"? (i<4?55+i*48:370+(i-4)*48):55+i*70}));
 let b=T(24,24,"Eight abstract objects · groups 1–4 and 5–8",15);
 if(mode==="enclosure")for(const j of [0,4])b+=R(pts[j].x-23,65,pts[j+3].x-pts[j].x+46,60,"#E6EEF4",blue);
 if(mode==="connection")for(const j of [0,4])for(let i=j;i<j+3;i++)b+=L(pts[i].x,95,pts[i+1].x,95,blue,2);
 for(const d of pts)b+=C(d.x,d.y,12,mode==="similarity"?(d.g===0?blue:accent):ink)+T(d.x,151,d.id,12,"middle");
 b+=T(24,193,mode==="neutral"?"No explicit grouping cue.":"Grouping cue: "+mode+". Membership is declared, not inferred.");
 return {svg:S(b,600,212,"Eight objects shown with "+mode+" grouping"),rows:pts.map(d=>[d.id,d.g+1])};
}
function alignment(guides){
 let b=T(24,22,"Alignment creates structure without additional borders",15);
 if(guides)for(const x of [42,170,340,470])b+=L(x,38,x,160,accent,.8,.65);
 for(let i=0;i<3;i++){const yy=54+i*44;b+=T(42,yy+15,"Step "+(i+1),15)+R(170,yy,104,20,soft)+T(340,yy+15,"Detail "+(i+1),12)+R(470,yy+4,90,10,line);}
 b+=T(24,211,"Ordered abstract marks along a guide (not a measured trajectory)",12);
 const pts=Array.from({length:9},(_,i)=>[60+i*60,254+25*Math.sin(i*.55)]);
 if(guides)b+='<polyline points="'+pts.map(p=>p.join(",")).join(" ")+'" fill="none" stroke="'+accent+'" stroke-dasharray="4 4"/>';
 for(const [x,y] of pts)b+=C(x,y,5,blue);
 return S(b,600,310,"Same aligned content and ordered abstract marks, guides "+(guides?"visible":"hidden"));
}
function salience(mode){
 choose(mode,["neutral","relevant","distractor"]);
 let b=T(24,22,"Reader task: locate group B",15)+T(24,42,"All values and positions remain fixed.",12);
 values.forEach((d,i)=>{const x=85+i*180,active=mode==="relevant"?i===1:mode==="distractor"?i===2:false;
 b+=R(x-24,180-d.value*14,48,d.value*14,active?accent:muted)+T(x,200,d.id,14,"middle")+T(x,173-d.value*14,d.value,12,"middle");});
 b+=L(52,180,530,180,ink);
 return S(b,600,222,"Reader task B, emphasis "+mode+"; A 2 B 5 C 8");
}
function grammar(mode){
 choose(mode,["ornament","parallel"]);
 let b=T(24,22,"Abstract process: input → transform → output",15);
 const labs=["Input","Transform","Output"];
 for(let i=0;i<3;i++){const x=24+i*200;
  if(mode==="ornament"){if(i===0)b+=C(x+70,98,43,"#E6EEF4",blue);else if(i===1)b+=R(x+27,55,86,86,"#F6EBE2",accent);else b+='<polygon points="'+(x+70)+',52 '+(x+115)+',98 '+(x+70)+',144 '+(x+25)+',98" fill="#E6EEF4" stroke="'+blue+'"/>';}
  else b+=R(x+15,66,110,64,"#E6EEF4",blue);
  b+=T(x+70,103,labs[i],14,"middle");
  if(i<2)b+=L(x+127,98,x+191,98,ink,1.3)+'<path d="M'+(x+184)+' 93 L'+(x+191)+' 98 L'+(x+184)+' 103" fill="none" stroke="'+ink+'"/>';
 }
 b+=T(24,174,"Shapes are stylistic only; no biological or causal claim.");
 return S(b,600,192,"Three identical conceptual stages, "+mode+" styling");
}
function panel(id){
 let b=T(12,19,id,14)+L(30,116,172,116,ink)+L(30,32,30,116,ink);
 for(const v of [0,5,10])b+=T(25,119-v*8,v,9,"end");
 const data={A:[2,5,8],B:[3,4,7],C:[1,6,6]}[id];
 data.forEach((v,i)=>b+=C(55+i*45,116-v*8,4,blue));
 return S(b,190,132,"Panel "+id+", fixed 0 to 10 scale; "+data.join(", "));
}
function composition(mode,guides){
 choose(mode,["equal","narrative"]);
 const slots=mode==="equal"?[[24,48,1],[220,48,1],[416,48,1]]:[[24,48,1.75],[380,48,1],[380,195,1]];
 const h=mode==="equal"?204:348;
 let b=T(24,24,mode==="equal"?"Equal emphasis":"Primary panel A with supporting panels",15);
 for(let i=0;i<3;i++){const [x,y,s]=slots[i];b+='<g transform="translate('+x+' '+y+') scale('+s+')">'+panel("ABC"[i])+'</g>';
 if(guides)b+=R(x,y,190*s,132*s,"none",accent);}
 return S(b,630,h,"Identical three panels in "+mode+" arrangement; guides "+guides);
}
function typography(mode){
 choose(mode,["uniform","semantic"]);
 const content=[["Evidence",["Observed measurements","Planned denominator"]],["Interpretation",["Conditional comparison","Unresolved uncertainty"]]];
 let b=T(24,24,"Same text and reading order",15),y=56;
 for(const [head,rows] of content){
 b+=T(24,y,head,mode==="semantic"?type.heading:type.body);
 y+=mode==="semantic"?spacing.within+type.body:24;
 for(const s of rows){b+=T(24,y,s,type.body);y+=mode==="semantic"?spacing.line+4:24;}
 y+=mode==="semantic"?spacing.between:0;
 }
 return S(b,600,265,"Identical wording using "+mode+" typography and spacing");
}
const axisData=[[1,2],[2,4],[4,3],[6,7],[8,6],[9,9]];
function axisMarks(){
 return axisData.map(([x,y])=>C(48+49*x,222-19*y,5,blue)).join("");
}
function axes(gridCount,opacity,weight){
 if(![0,2,5,10].includes(gridCount)||![.15,.30,.45].includes(opacity)||![.6,1.5].includes(weight))throw Error("Invalid navigation preset");
 let b=T(24,20,"Fixed measurements and 0–10 scales",15);
 const x=v=>48+49*v,y=v=>222-19*v;
 for(let i=1;i<=gridCount;i++)b+=L(x(0),y(i*10/gridCount),x(10),y(i*10/gridCount),ink,.65,opacity);
 b+=L(x(0),y(0),x(10),y(0),ink,weight)+L(x(0),y(0),x(0),y(10),ink,weight);
 for(let i=0;i<=10;i+=2)b+=L(x(i),y(0),x(i),y(0)+5,ink,.6)+L(x(0)-5,y(i),x(0),y(i),ink,.6)+T(x(i),241,i,10,"middle")+T(39,y(i)+4,i,10,"end");
 b+=axisMarks()+T(293,261,"Predictor (a.u.)",12,"middle")+T(48,31,"Response (a.u.)",11);
 return S(b,600,275,"Fixed six pairs, "+gridCount+" horizontal gridlines, opacity "+opacity+", axis weight "+weight);
}
const labelPoints=[{id:"A",x:95,y:65,label:"Alpha"},{id:"B",x:120,y:70,label:"Beta"},{id:"C",x:142,y:83,label:"Gamma"},{id:"D",x:220,y:130,label:"Delta"},{id:"E",x:225,y:145,label:"Epsilon"},{id:"F",x:310,y:62,label:"Zeta"}];
const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
function planLabels(points,width,height){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error("Invalid bounds");
 const ids=new Set();
 for(const p of points){if(typeof p.id!=="string"||ids.has(p.id)||typeof p.label!=="string"||!p.label||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.x>width||p.y<0||p.y>height)throw Error("Invalid point");ids.add(p.id);}
 const marks=points.map(p=>({x:p.x-6,y:p.y-6,w:12,h:24})),placed=[],unresolved=[];
 for(const p of points){
 const w=Math.max(16,p.label.length*8+6),h=17;
 const candidates=[[8,-h-6],[-w-8,-h-6],[8,6],[-w-8,6],[-w/2,-h-8],[-w/2,8]];
 let box=null;
 for(const [dx,dy] of candidates){const a={x:p.x+dx,y:p.y+dy,w,h};if(a.x>=0&&a.y>=0&&a.x+a.w<=width&&a.y+a.h<=height&&!marks.some(m=>overlaps(a,m))&&!placed.some(q=>overlaps(a,q.box))){box=a;break;}}
 if(box)placed.push({id:p.id,label:p.label,x:p.x,y:p.y,box});else unresolved.push(p.id);
 }
 return {placed,unresolved};
}
function labels(mode){
 choose(mode,["naive","planned"]);
 const w=560,h=190,offset=40;
 const plan=mode==="planned"?planLabels(labelPoints,w,h):{placed:labelPoints.map(p=>({...p,box:{x:p.x+8,y:p.y-23,w:p.label.length*8+6,h:17}})),unresolved:[]};
 let b=T(24,21,"Fixed point positions; "+mode+" labels",15);
 for(const p of plan.placed){
 const tx=Math.max(p.box.x,Math.min(p.x,p.box.x+p.box.w)),ty=Math.max(p.box.y,Math.min(p.y,p.box.y+p.box.h));
 b+=L(p.x+16,p.y+offset,tx+16,ty+offset,line,.7)+T(p.box.x+19,p.box.y+offset+12,p.label,12);
 }
 for(const p of labelPoints)b+=C(p.x+16,p.y+offset,4,blue)+T(p.x+16,p.y+offset+15,p.id,9,"middle",muted);
 b+=T(24,248,"Unresolved: "+(plan.unresolved.join(", ")||"none")+" · all exact labels remain in the table",11);
 return {svg:S(b,600,264,"Fixed point labels with "+mode+" placement"),plan,rows:labelPoints.map(p=>[p.id,p.label,p.x,p.y])};
}
function callouts(){
 let b=T(24,21,"Schematic labels: aligned ends and horizontal leaders",15);
 for(let i=0;i<3;i++){const yy=65+i*48;b+=C(120,yy,15,soft,blue)+L(135,yy,250,yy,muted,.9)+T(260,yy+4,["Component A","Component B","Component C"][i],14);}
 return S(b,600,220,"Three schematic components with aligned horizontal callouts; abstract objects, no biology");
}
return {values,spacing,type,encoding,grouping,alignment,salience,grammar,panel,composition,typography,axisData,axisMarks,axes,labelPoints,overlaps,planLabels,labels,callouts};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=AZMLFoundations;
