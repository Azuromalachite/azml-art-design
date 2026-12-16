/* Browser wiring for the original local study. All data are in pov-lab-core.js. */
(() => {
  "use strict";
  const lab=AZMLLab, $=id=>document.getElementById(id);
  function table(id,headers,rows){
    const t=document.createElement("table"),head=t.createTHead().insertRow();
    for(const h of headers){const c=document.createElement("th");c.scope="col";c.textContent=h;head.append(c);}
    const body=t.createTBody();
    for(const row of rows){const tr=body.insertRow();for(const v of row)tr.insertCell().textContent=String(v);}
    $(id).replaceChildren(t);
  }
  function show(id,s){$(id).innerHTML=s;}
  function charts(){const c=lab.chart($("chart").value);show("chart-view",c.svg);$("chart-caption").textContent=c.caption;table("chart-table",c.headers,c.rows);}
  function observations(){show("state-view",lab.statePlate());const c=lab.counts(lab.states);$("state-caption").textContent=c.total+" illustrative records; "+c.observedNumeric+" observed numeric, "+c.predictedNumeric+" predicted numeric. Other records include censoring and unavailable states; no denominator silently changed.";
    table("state-table",["ID","State","Evidence","Value","Limit","Reason"],lab.states.map(r=>[r.id,r.state,r.evidence,r.value??"NA",r.limit??"—",r.reason??"—"]));}
  function colors(){const k=$("scale").value,m=$("vision").value,c=lab.colorStudy(k,m);show("color-view",c.svg);$("color-caption").textContent=c.reversals+" downward luminance step(s) among 8 intervals. Absence of reversals alone does not imply perceptual uniformity.";
    table("color-table",["Input fraction","Source RGB","Displayed RGB","Relative luminance"],lab.scales[k].colors.map((h,i)=>[i/8,h,m==="gray"?lab.gray(h):h,c.luminance[i].toFixed(5)]));}
  function layouts(){show("composition-view",lab.composition($("layout").value));}
  for(const [id,fn] of [["chart",charts],["scale",colors],["vision",colors],["layout",layouts]])$(id).addEventListener("change",fn);
  charts();observations();colors();layouts();
  for(const b of document.querySelectorAll("[data-export]")){
    b.disabled=false;
    b.addEventListener("click",()=>{
      const svg=$(b.dataset.export).querySelector("svg");
      if(!svg)return;
      const blob=new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml;charset=utf-8"});
      const url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download="azml-"+b.dataset.export+".svg";a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      $("export-status").textContent="SVG download requested. Source inputs remain in the study tables.";
    });
  }
})();
