/* Native directory controls, pure search and validation for local tests. */
const AZMLAtlasUI=(()=>{
"use strict";
function validate(rows){
 const ids=new Set();
 for(const r of rows){
  for(const k of ["id","name","domain","task","url","rights","evidence","engagement","boundary"])if(typeof r[k]!=="string"||!r[k].trim())throw Error("Missing field "+k);
  if(ids.has(r.id)||!/^https:\/\//.test(r.url)||!["reference","docs-reviewed"].includes(r.evidence)||!["curate","demonstrate","evaluate"].includes(r.engagement))throw Error("Invalid resource "+r.id);
  ids.add(r.id);
 }
 return rows;
}
function filter(rows,query="",domain="",engagement=""){
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return rows.filter(r=>(!domain||r.domain===domain)&&(!engagement||r.engagement===engagement)&&terms.every(t=>[r.name,r.domain,r.task,r.boundary,r.rights].join(" ").toLowerCase().includes(t)));
}
function init(doc,rows){
 validate(rows);const $=id=>doc.getElementById(id),mk=(tag,text)=>{const e=doc.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 const domain=$("domain"),query=$("query"),engagement=$("engagement"),out=$("atlas-results");
 for(const d of [...new Set(rows.map(r=>r.domain))].sort()){const o=mk("option",d);o.value=d;domain.append(o);}
 function render(){
  const visible=filter(rows,query.value,domain.value,engagement.value);
  $("count").textContent=visible.length+" / "+rows.length+" resources";
  out.replaceChildren();
  if(!visible.length){out.append(mk("p","No matching resources. Try fewer terms or clear filters."));return;}
  for(const r of visible){
   const article=mk("article");article.className="resource";
   const first=mk("div"),h=mk("h3"),a=mk("a",r.name);a.href=r.url;h.append(a);first.append(h);
   const cat=mk("span",r.domain);cat.className="meta";first.append(cat);
   const second=mk("div");second.append(mk("p",r.task));
   const d=mk("details");d.append(mk("summary","Rights & limitations"),mk("p",r.rights),mk("p",r.boundary));second.append(d);
   const last=mk("div"),p=mk("p",r.evidence);p.className="small";last.append(p,mk("p",r.engagement));
   article.append(first,second,last);out.append(article);
  }
 }
 query.addEventListener("input",render);domain.addEventListener("change",render);engagement.addEventListener("change",render);
 $("reset").addEventListener("click",()=>{query.value="";domain.value="";engagement.value="";render();query.focus();});
 render();$("atlas-controls").hidden=false;
}
return {validate,filter,init};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=AZMLAtlasUI;
if(typeof document!=="undefined")AZMLAtlasUI.init(document,AZMLToolAtlas);
