/* Original synthetic figure studies; no external assets or dependencies.
 * Browser classic script, also importable from Node via require().
 */
const AZMLLab = (() => {
  "use strict";
  const ink="#202E32", muted="#526267", line="#C7CDC9", blue="#0072B2", orange="#D55E00";
  const states=[
    {id:"A",state:"measured",value:6,evidence:"observed"},
    {id:"B",state:"measured",value:0,evidence:"observed"},
    {id:"C",state:"missing",value:null,evidence:"observed",reason:"No reading"},
    {id:"D",state:"below_detection",value:null,limit:2,evidence:"observed",reason:"Below 2 a.u."},
    {id:"E",state:"estimator_refused",value:null,evidence:"observed",reason:"Tied radii"},
    {id:"F",state:"excluded",value:null,evidence:"observed",reason:"QC rule"},
    {id:"G",state:"not_applicable",value:null,evidence:"observed",reason:"Undefined"},
    {id:"H",state:"rounded_or_thresholded",value:4,evidence:"observed",reason:"Rounded to unit"},
    {id:"I",state:"measured",value:5,evidence:"predicted"}
  ];
  const groups=[{id:"X",v:[4,4,5,6,6]},{id:"Y",v:[1,2,5,8,9]}];
  const time=[{t:0,v:2},{t:1,v:4},{t:2,v:null},{t:4,v:6},{t:5,v:5}];
  const association=[[1,2],[2,4],[3,3],[4,7],[5,6],[6,8]];
  const proportions=[{id:"A",positive:4,negative:4,missing:2},{id:"B",positive:0,negative:9,missing:1}];
  const scales={
    "ordered":{name:"Illustrative sampled viridis",colors:["#440154","#472D7B","#3B528B","#2C728E","#21918C","#28AE80","#5EC962","#ADDC30","#FDE725"]},
    "rainbow":{name:"Illustrative hue sweep",colors:["#8000FF","#0040FF","#0080FF","#00D4B0","#00B000","#D4E000","#FFDA00","#FF8000","#D00000"]},
    "gray":{name:"Illustrative grayscale",colors:["#202020","#404040","#606060","#808080","#999999","#B3B3B3","#CCCCCC","#E5E5E5","#FFFFFF"]}
  };
  const esc=s=>String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[x]));
  const text=(x,y,s,anchor="start",size=12)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+ink+'">'+esc(s)+'</text>';
  const path=(d,stroke=ink,w=1,dash="")=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+'/>';
  const circle=(x,y,r=4,fill=blue,stroke=blue)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.4"/>';
  const rect=(x,y,w,h,fill,stroke="none")=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'"/>';
  const svg=(body,w,h,label)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(label)+'">'+rect(0,0,w,h,"#FFFFFF")+body+'</svg>';
  const mean=v=>v.reduce((a,b)=>a+b,0)/v.length;
  const y=v=>190-16*v;
  const x=v=>54+46*v;
  function axes(xlabel=""){
    let a=path("M44 30V190H338");
    for(const n of [0,5,10])a+=path("M44 "+y(n)+"H338",line,.7)+text(36,y(n)+4,n,"end");
    return a+text(44,18,"Value (a.u.)")+text(191,222,xlabel,"middle");
  }
  function timeSegments(rows){
    const segments=[];let current=[];
    for(const p of rows){if(p.v===null){if(current.length)segments.push(current);current=[];}else current.push(p);}
    if(current.length)segments.push(current);return segments;
  }
  function validateStates(rows){
    const valid=new Set(["measured","rounded_or_thresholded","below_detection","missing","excluded","not_applicable","estimator_refused"]);
    const seen=new Set();
    for(const r of rows){
      if(!r.id||seen.has(r.id)||!valid.has(r.state)||!["observed","predicted","simulated","illustrative"].includes(r.evidence))throw Error("Invalid observation identity/state");
      seen.add(r.id);
      const numeric=["measured","rounded_or_thresholded"].includes(r.state);
      if(numeric?!Number.isFinite(r.value):r.value!==null)throw Error("Observation state/value mismatch");
      if(r.state==="below_detection"&&!Number.isFinite(r.limit))throw Error("Detection limit required");
      if(r.state!=="measured"&&!r.reason)throw Error("Reason required");
    }
    return true;
  }
  function counts(rows){
    validateStates(rows);const result={total:rows.length,numeric:0,observedNumeric:0,predictedNumeric:0,states:{}};
    for(const r of rows){result.states[r.state]=(result.states[r.state]||0)+1;
      if(Number.isFinite(r.value)){result.numeric++;if(r.evidence==="observed")result.observedNumeric++;if(r.evidence==="predicted")result.predictedNumeric++;}}
    return result;
  }
  function chart(kind){
    let a=axes(),caption="",headers=[],rows=[];
    if(kind==="distribution"||kind==="summary"){
      groups.forEach((g,i)=>{const cx=120+i*140;
        if(kind==="summary")a+=rect(cx-24,y(mean(g.v)),48,190-y(mean(g.v)),blue);
        else {const seen={};g.v.forEach(v=>{const k=seen[v]||0;seen[v]=k+1;a+=circle(cx+(k===0?-5:5),y(v),4,"#fff");});a+=path("M"+(cx-24)+" "+y(mean(g.v))+"H"+(cx+24),ink,2);}
        a+=text(cx,207,g.id,"middle");});
      headers=["Group","Exact values","n","Mean"];rows=groups.map(g=>[g.id,g.v.join(", "),g.v.length,mean(g.v)]);
      caption=kind==="summary"?"Mean-only bars hide spread; same data as distribution view.":"Open dots = individual values; black line = mean; horizontal separation only avoids overlap.";
    }else if(kind==="time"){
      for(const p of time)a+=text(x(p.t),207,p.t,"middle");
      for(const seg of timeSegments(time)){if(seg.length>1)a+=path(seg.map((p,i)=>(i?"L":"M")+x(p.t)+" "+y(p.v)).join(" "),blue,1.7);seg.forEach(p=>a+=circle(x(p.t),y(p.v)));}
      a+=text(x(2),222,"NA","middle")+text(310,222,"Time (h)","end");
      headers=["Time (h)","Value (a.u.)"];rows=time.map(p=>[p.t,p.v===null?"NA":p.v]);
      caption="Time spacing is numerical; missing time 2 is not bridged. No imputation.";
    }else if(kind==="association"){
      association.forEach(([u,v])=>a+=circle(x(u-1),y(v),4,"#fff"));
      for(let u=1;u<=6;u++)a+=text(x(u-1),207,u,"middle");
      a+=text(190,222,"Predictor (a.u.)","middle");headers=["Predictor","Response"];rows=association;
      caption="Paired observations on numerical axes; association does not demonstrate causation.";
    }else if(kind==="proportion"){
      a=text(44,18,"Planned observations (count)")+path("M44 190H344");
      for(let n=0;n<=10;n+=2)a+=text(44+30*n,208,n,"middle");
      proportions.forEach((g,i)=>{const yy=65+i*72;a+=text(33,yy+16,g.id,"end");let xx=44;
        for(const [k,c] of [["positive",blue],["negative","#B6C4CA"],["missing","#FFFFFF"]]){const n=g[k];if(n){a+=rect(xx,yy,n*30,28,c,ink);a+=text(xx+n*15,yy-5,n,"middle",10);}xx+=n*30;}
        if(!g.positive)a+=circle(44,yy+14,3,"#fff",blue)+text(44,yy-5,"0","middle",10);});
      a+=text(44,228,"Blue: positive · gray: negative · white: missing","start",10);
      headers=["Group","Positive","Negative","Missing","Planned","Observed"];rows=proportions.map(g=>[g.id,g.positive,g.negative,g.missing,g.positive+g.negative+g.missing,g.positive+g.negative]);
      caption="Equal planned denominators; observed denominators differ. Zero positive is labeled, missing is not negative.";
    }else throw Error("Unknown chart");
    return {svg:svg(a,360,238,caption),headers,rows,caption};
  }
  function statePlate(rows=states){
    validateStates(rows);let a=text(48,17,"Numeric or censored value (a.u.)")+text(374,17,"Observation state");
    const xx=v=>48+v*30;
    for(let v=0;v<=8;v+=2){a+=path("M"+xx(v)+" 28V"+(38+rows.length*33),line,.7)+text(xx(v),30,v,"middle",10);}
    rows.forEach((r,i)=>{const yy=56+i*33;a+=text(22,yy+4,r.id,"middle");
      if(Number.isFinite(r.value)){
        const px=xx(r.value);
        if(r.evidence==="predicted")a+=path("M"+px+" "+(yy-5)+"l5 5 -5 5 -5 -5Z",orange,1.8);
        else a+=circle(px,yy,4,"#fff",blue);
        a+=text(px+9,yy-7,r.value,"start",10);
      }else if(r.state==="below_detection"){const px=xx(r.limit);a+=path("M"+px+" "+(yy-5)+"v10m0 -5h-17l5 -4m-5 4l5 4",blue,1.6)+text(px+5,yy-7,"<"+r.limit,"start",10);}
      // No marks on the quantitative axis for other unavailable states.
      a+=text(374,yy+4,r.evidence==="predicted"?"predicted numeric":r.state.replaceAll("_"," "), "start",11);
    });
    return svg(a,580,rows.length*33+55,"Synthetic state specimen. Exact values and below-detection limits occupy the numeric axis; unavailable states appear as text only.");
  }
  function lin(c){return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;}
  function luminance(h){if(!/^#[0-9a-f]{6}$/i.test(h))throw Error("Invalid RGB");const c=h.slice(1).match(/../g).map(s=>lin(parseInt(s,16)/255));return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
  function gray(h){const l=luminance(h),s=l<=.0031308?12.92*l:1.055*l**(1/2.4)-.055;return "#"+Math.round(s*255).toString(16).padStart(2,"0").repeat(3);}
  function colorStudy(key,mode){
    if(!Object.hasOwn(scales,key)||!["color","gray"].includes(mode))throw Error("Invalid color selection");
    const s=scales[key],l=s.colors.map(luminance),colors=mode==="gray"?s.colors.map(gray):s.colors;
    let a=text(24,16,s.name+" · "+mode);
    colors.forEach((c,i)=>{const px=24+56*i;a+=rect(px,28,56,45,c)+text(px+28,88,i/8,"middle",10);});
    a+=text(24,111,"Relative sRGB luminance (source samples)");
    a+=path("M24 120V205H528",ink);
    for(let i=0;i<l.length;i++){const px=52+56*i,py=205-85*l[i];if(i)a+=path("M"+(px-56)+" "+(205-85*l[i-1])+"L"+px+" "+py,blue,1.5);a+=circle(px,py,3,blue);}
    a+=text(20,124,"1","end",10)+text(20,209,"0","end",10);
    const reversals=l.slice(1).filter((v,i)=>v<l[i]-1e-12).length;
    return {svg:svg(a,550,220,s.name+" in "+mode+"; "+reversals+" downward luminance steps."),luminance:l,reversals};
  }
  function composition(mode){
    if(!["comparison","narrative"].includes(mode))throw Error("Unknown layout");
    const panels=[chart("distribution"),chart("time"),chart("association")];
    const slots=mode==="comparison"?[[0,30,1],[365,30,1],[730,30,1]]:[[0,30,1.6],[590,30,1],[590,292,1]];
    const w=mode==="comparison"?1090:950,h=mode==="comparison"?276:540;
    let a=text(10,19,mode==="comparison"?"Equal-weight overview":"Primary result + supporting views","start",14);
    panels.forEach((p,i)=>{const [xx,yy,s]=slots[i];a+='<g transform="translate('+xx+' '+yy+') scale('+s+')">'+p.svg+'</g>'+text(xx+9,yy+15,String.fromCharCode(65+i),"start",11);});
    return svg(a,w,h,"Three unchanged synthetic panels arranged as "+mode+". A distribution, B time, C association.");
  }
  return {states,groups,time,association,proportions,scales,mean,timeSegments,validateStates,counts,chart,statePlate,luminance,gray,colorStudy,composition};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=AZMLLab;
