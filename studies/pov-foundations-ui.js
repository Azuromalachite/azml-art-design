/* Local native controls; deterministic SVG exports. */
(()=>{
"use strict";
const f=AZMLFoundations,$=id=>document.getElementById(id);
function show(id,svg){$(id).innerHTML=svg;}
function table(id,headers,rows){
 const t=document.createElement("table"),h=t.createTHead().insertRow();
 for(const name of headers){const c=document.createElement("th");c.scope="col";c.textContent=name;h.append(c);}
 const b=t.createTBody();for(const row of rows){const r=b.insertRow();for(const v of row)r.insertCell().textContent=String(v);}
 $(id).replaceChildren(t);
}
const encoding=()=>{const v=f.encoding($("encoding-mode").value);show("encoding-view",v.svg);table("encoding-table",["ID","Value (a.u.)"],v.rows);$("encoding-caption").textContent=v.caption;};
const grouping=()=>{const v=f.grouping($("group-mode").value);show("group-view",v.svg);table("group-table",["Object","Group"],v.rows);};
const align=()=>show("align-view",f.alignment($("align-guides").checked));
const salience=()=>show("salience-view",f.salience($("salience-mode").value));
const grammar=()=>show("grammar-view",f.grammar($("grammar-mode").value));
const composition=()=>show("comp-view",f.composition($("comp-mode").value,$("comp-guides").checked));
const typography=()=>{show("type-view",f.typography($("type-mode").value));$("spacing-summary").textContent="Study roles: "+Object.entries(f.spacing).map(([k,v])=>k+" "+v).join(" · ");};
const axes=()=>show("axis-view",f.axes(Number($("grid-count").value),Number($("grid-opacity").value),Number($("axis-weight").value)));
const labels=()=>{const v=f.labels($("label-mode").value);show("label-view",v.svg);table("label-table",["ID","Label","x","y"],v.rows);$("label-caption").textContent=v.plan.placed.length+" labels drawn; unresolved "+(v.plan.unresolved.join(", ")||"none")+". Estimated bounds only; inspect actual font metrics and leader paths.";};
for(const [ids,fn] of [[["encoding-mode"],encoding],[["group-mode"],grouping],[["align-guides"],align],[["salience-mode"],salience],[["grammar-mode"],grammar],[["comp-mode","comp-guides"],composition],[["type-mode"],typography],[["grid-count","grid-opacity","axis-weight"],axes],[["label-mode"],labels]]){
 for(const id of ids)$(id).addEventListener("change",fn);fn();
}
table("axis-table",["Predictor (a.u.)","Response (a.u.)"],f.axisData);
show("callout-view",f.callouts());
for(const id of ["encoding-view","group-view","align-view","salience-view","grammar-view","comp-view","type-view","axis-view","label-view","callout-view"]){
 const wrap=document.createElement("div"),b=document.createElement("button");wrap.className="actions";b.type="button";b.textContent="Save editable SVG";b.setAttribute("aria-label","Save editable SVG for "+id.replace("-view",""));
 wrap.append(b);$(id).closest("figure").after(wrap);
 b.addEventListener("click",()=>{
  const svg=$(id).querySelector("svg");if(!svg)return;
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:"image/svg+xml;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="azml-foundations-"+id+".svg";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  $("export-status").textContent="SVG download requested for "+id+". Retain source inputs and review notes.";
 });
}
})();
