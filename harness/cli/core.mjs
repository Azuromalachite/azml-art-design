// AZML harness core — draft v0.1.0; deterministic metadata checks only.
export const profiles={
  "figure": {
    "label": "Scientific figure",
    "width": 180,
    "height": 88,
    "starter": "specimens/publishing/figure.svg",
    "skill": "scientific-figure",
    "science": true,
    "context": [
      "practice/scientific-publishing/README.md",
      "practice/scientific-publishing/figure-recipes.md",
      "practice/scientific-publishing/export.md"
    ]
  },
  "graphical-abstract": {
    "label": "Graphical abstract",
    "width": 180,
    "height": 92,
    "starter": "specimens/publishing/graphical-abstract.svg",
    "skill": "scientific-figure",
    "science": true,
    "context": [
      "practice/scientific-publishing/README.md",
      "practice/scientific-publishing/export.md"
    ]
  },
  "scientific-portrait": {
    "label": "Scientific A0 portrait",
    "width": 841,
    "height": 1189,
    "starter": "specimens/posters/scientific-a0.svg",
    "skill": "poster",
    "science": true,
    "context": [
      "practice/posters/README.md",
      "practice/posters/layout.md",
      "practice/posters/production.md",
      "practice/scientific-publishing/figure-recipes.md"
    ]
  },
  "scientific-landscape": {
    "label": "Scientific A0 landscape",
    "width": 1189,
    "height": 841,
    "starter": "specimens/posters/scientific-a0-landscape.svg",
    "skill": "poster",
    "science": true,
    "context": [
      "practice/posters/README.md",
      "practice/posters/layout.md",
      "practice/posters/production.md",
      "practice/scientific-publishing/figure-recipes.md"
    ]
  },
  "editorial": {
    "label": "Editorial A2 portrait",
    "width": 420,
    "height": 594,
    "starter": "specimens/posters/editorial-a2.svg",
    "skill": "poster",
    "science": false,
    "context": [
      "practice/posters/README.md",
      "practice/posters/layout.md",
      "practice/posters/production.md"
    ]
  }
};
const common=["identity/charter.md","identity/visual-grammar.md","identity/typography.md","identity/color.md","harness/agent-instructions.md","library/design-tokens/tokens.json","critique/review-rubrics/design-review.md","critique/anti-patterns/register.md"];
export const reviewKeys=["intent","evidence","rights","hierarchy","composition","typography","color","accessibility","craft","originality","production","reproducibility"];
export function validId(id){return typeof id==="string"&&/^[a-z0-9][a-z0-9-]{0,63}$/.test(id)}

export function safePath(p){return typeof p==="string"&&p.length>0&&p.length<240&&p.split("/").every(x=>/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(x)&&x!=="."&&x!=="..")}

export function contextFor(profile){if(!Object.hasOwn(profiles,profile))throw Error("Unknown profile: "+profile);const p=profiles[profile];return [...new Set([...common,`harness/skills/${p.skill}/SKILL.md`,...p.context,"harness/skills/review/SKILL.md"])]}

export function scaffold(profile,id,sha){
 if(!validId(id))throw Error("Project ID must be a lowercase slug (1–64 characters)");
 if(!/^[0-9a-f]{64}$/.test(sha))throw Error("Invalid starter SHA-256");
 const context=contextFor(profile),p=profiles[profile];
 return {schemaVersion:1,id,profile,status:"draft",intent:{audience:"",purpose:"",focalVisual:"",readingOrder:"",organizingRule:"",colorRationale:""},target:{widthMm:p.width,heightMm:p.height,venue:"",specification:"",format:"svg"},content:{placeholder:true,evidenceType:p.science?"synthetic":"conceptual",limitations:"Starter artwork; replace or explicitly develop as original work."},assets:[{path:"artwork.svg",sha256:sha,role:"editable-master",source:"AZML original starter: "+p.starter,rights:"pending"}],panels:[],review:Object.fromEntries(reviewKeys.map(k=>[k,{status:"not-checked",evidence:""}])),approval:{owner:"",date:""},context};
}

export function lintProject(m,probe,{release=false}={}){
 const issues=[];const add=(code,level,field,message)=>issues.push({code,level,field,message});const error=(c,f,s)=>add(c,"error",f,s);const need=(c,f,s)=>add(c,release?"error":"warning",f,s);
 const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
 const filled=x=>typeof x==="string"&&x.trim().length>0&&!/^(REPLACE|TBD|TODO|PLACEHOLDER|UNKNOWN)(?:\b|$)/i.test(x.trim());
 const positive=x=>typeof x==="number"&&Number.isFinite(x)&&x>0;
 if(!obj(m)){error("HAR001","manifest","Expected a JSON object");return issues}
 if(m.schemaVersion!==1||!validId(m.id)||!Object.hasOwn(profiles,m.profile)||!["draft","review","release-candidate"].includes(m.status))error("HAR001","manifest","Invalid schema version, ID, profile or status");
 const p=profiles[m.profile];
 if(release&&m.status!=="release-candidate")error("HAR002","status","Explicit release-candidate status required");
 for(const k of ["audience","purpose","focalVisual","readingOrder","organizingRule","colorRationale"])if(!filled(m.intent?.[k]))need("HAR003","intent."+k,"Design intent is missing");
 if(!positive(m.target?.widthMm)||!positive(m.target?.heightMm))error("HAR004","target","Positive finite physical dimensions in mm required");
 if(!["svg","pdf","png","tiff"].includes(m.target?.format))error("HAR004","target.format","Unknown output format");
 if(!filled(m.target?.venue))need("HAR004","target.venue","Identify the actual venue or self-directed use");
 if(!filled(m.target?.specification))need("HAR004","target.specification","Record applicable requirements, or explicit self-directed constraints");
 if(typeof m.content?.placeholder!=="boolean")error("HAR005","content.placeholder","Explicit boolean required");
 else if(m.content.placeholder)need("HAR005","content.placeholder","Starter/placeholder material still present");
 if(!["observed","predicted","simulated","synthetic","conceptual","mixed"].includes(m.content?.evidenceType))error("HAR006","content.evidenceType","Explicit evidence type required");
 if(!filled(m.content?.limitations))need("HAR006","content.limitations","Describe interpretation limits");
 if(!Array.isArray(m.assets)||m.assets.length===0)error("HAR007","assets","At least one asset required");
 else {
   const seen=new Set();let masters=0;let dataCount=0;let delivery=false;
   for(const [i,a] of m.assets.entries()){
     const f="assets."+i;
     if(!obj(a)||!safePath(a.path)||seen.has(a.path)){error("HAR007",f,"Invalid, nonportable, traversal or duplicate asset path");continue}seen.add(a.path);
     if(!["editable-master","delivery","data","reference","render","code"].includes(a.role))error("HAR007",f+".role","Unknown asset role");
     if(a.role==="editable-master")masters++;
     if(a.role==="data")dataCount++;
     if(a.role==="delivery"&&a.path.toLowerCase().endsWith("."+m.target?.format))delivery=true;
     if(!/^[0-9a-f]{64}$/.test(a.sha256??""))error("HAR008",f+".sha256","Expected lowercase SHA-256");
     let actual;try{actual=probe(a.path)}catch{actual=null}
     if(!actual||actual!==a.sha256)error("HAR008",f,"Asset absent, unsafe, unreadable or hash mismatch");
     if(!filled(a.source))need("HAR009",f+".source","Source provenance required");
     if(!["original","licensed","permission","pending"].includes(a.rights))error("HAR009",f+".rights","Invalid rights status");
     else if(a.rights==="pending")need("HAR009",f+".rights","Rights review pending");
     else if(!filled(a.rightsEvidence))need("HAR009",f+".rightsEvidence","Record rights basis (attestation, licence or permission)");
   }
   if(masters!==1)error("HAR007","assets","Exactly one editable master required");
   if(!delivery)need("HAR010","assets","Declare delivery file with target extension");
   if(p?.science&&["observed","predicted","simulated","mixed"].includes(m.content?.evidenceType)&&dataCount===0)need("HAR011","assets","Declare at least one source data asset for nonconceptual scientific claims");
 }
 if(!Array.isArray(m.panels))error("HAR011","panels","Expected panel list");
 else if(p?.science){
   if(m.panels.length===0)need("HAR011","panels","Describe scientific panels, including conceptual panels");
   const ids=new Set();
   for(const [i,a] of m.panels.entries()){
     const f="panels."+i;
     if(!obj(a)||!filled(a.id)||ids.has(a.id)){error("HAR011",f,"Missing or duplicate panel ID");continue}ids.add(a.id);
     for(const k of ["observable","units","uncertainty","encoding","denominator"])if(!filled(a[k]))need("HAR011",f+"."+k,"Declare value or explain not applicable");
     if(a.sampleN!==null&&(!Number.isSafeInteger(a.sampleN)||a.sampleN<1))error("HAR011",f+".sampleN","Use positive integer or null with explanation");
     if(a.sampleN===null&&!filled(a.sampleNReason))need("HAR011",f+".sampleNReason","Explain null sample count");
   }
 }
 for(const k of reviewKeys){
   const r=m.review?.[k],f="review."+k;
   if(!obj(r)||!["not-checked","pass","revise","block","not-applicable"].includes(r.status)){error("HAR012",f,"Missing or invalid review disposition");continue}
   if(r.status==="block")error("HAR012",f,"Reviewer recorded a blocking issue");
   else if(!["pass","not-applicable"].includes(r.status))need("HAR012",f,"Review incomplete");
   if(r.status!=="not-checked"&&!filled(r.evidence))need("HAR012",f+".evidence","Document the actual observation or reason");
   if(["rights","intent","production"].includes(k)&&r.status==="not-applicable")error("HAR012",f,"This review layer cannot be marked not applicable");
   if(p?.science&&k==="evidence"&&r.status==="not-applicable")error("HAR012",f,"Scientific evidence review is required even for conceptual diagrams");
 }
 if(release&&(!filled(m.approval?.owner)||!(/^\d{4}-\d{2}-\d{2}$/.test(m.approval?.date??""))||!Number.isFinite(Date.parse(m.approval.date))||new Date(m.approval.date).toISOString().slice(0,10)!==m.approval.date))error("HAR013","approval","Record explicit owner approval and valid date; metadata alone is not proof");
 return issues;
}

export function selfTests(){
 const h="a".repeat(64),probe=p=>["artwork.svg","output.svg","data.csv"].includes(p)?h:null;
 const copy=x=>JSON.parse(JSON.stringify(x));let cases=[];
 const test=(name,fn)=>{if(!fn())throw Error("Test failed: "+name);cases.push(name)};
 const draft=scaffold("figure","sample",h);
 test("five profiles dispatch",()=>Object.keys(profiles).every(k=>contextFor(k).length>=12));
 test("valid draft has no errors and warnings",()=>{const v=lintProject(draft,probe);return !v.some(x=>x.level==="error")&&v.some(x=>x.level==="warning")});
 test("draft not releasable",()=>lintProject(draft,probe,{release:true}).some(x=>x.code==="HAR005"&&x.level==="error"));
 const ready=copy(draft);ready.status="release-candidate";for(const k of Object.keys(ready.intent))ready.intent[k]="Documented example";ready.target.venue="self-directed";ready.target.specification="Internal demonstration, declared dimensions";ready.content={placeholder:false,evidenceType:"conceptual",limitations:"Conceptual original example; no empirical claim."};ready.assets[0].rights="original";ready.assets[0].rightsEvidence="Creator attestation example";ready.assets.push({path:"output.svg",sha256:h,role:"delivery",source:"Editable master export",rights:"original",rightsEvidence:"Creator attestation example"});ready.panels=[{id:"a",observable:"conceptual structure",units:"Not applicable: conceptual",uncertainty:"Not applicable: no estimate",encoding:"shape",denominator:"Not applicable: no counts",sampleN:null,sampleNReason:"Conceptual diagram"}];for(const k of reviewKeys)ready.review[k]={status:"pass",evidence:"Synthetic fixture evidence; not actual review"};ready.approval={owner:"Fixture owner",date:"2026-12-15"};
 test("complete conceptual fixture passes release metadata",()=>lintProject(ready,probe,{release:true}).length===0);
 function defect(name,code,mut,customProbe=probe){test(name,()=>{const v=copy(ready);mut(v);return lintProject(v,customProbe,{release:true}).some(i=>i.level==="error"&&i.code===code)})}
 defect("invalid schema","HAR001",v=>v.schemaVersion=0);defect("draft status","HAR002",v=>v.status="draft");defect("missing purpose","HAR003",v=>v.intent.purpose="TBD");defect("negative dimensions","HAR004",v=>v.target.widthMm=-1);defect("unknown format","HAR004",v=>v.target.format="jpg");defect("placeholder flagged","HAR005",v=>v.content.placeholder=true);defect("unknown evidence type","HAR006",v=>v.content.evidenceType="maybe");defect("traversal rejected","HAR007",v=>v.assets[0].path="../escape");defect("duplicate path","HAR007",v=>v.assets.push(copy(v.assets[0])));defect("two editable masters","HAR007",v=>v.assets[1].role="editable-master");defect("hash mismatch","HAR008",v=>v.assets[0].sha256="b".repeat(64));defect("missing file","HAR008",v=>{},()=>null);defect("pending rights","HAR009",v=>v.assets[0].rights="pending");defect("no rights evidence","HAR009",v=>delete v.assets[0].rightsEvidence);defect("wrong delivery extension","HAR010",v=>{v.target.format="pdf"});defect("observed data missing","HAR011",v=>v.content.evidenceType="observed");defect("missing units","HAR011",v=>delete v.panels[0].units);defect("duplicate panel","HAR011",v=>v.panels.push(copy(v.panels[0])));defect("null sample reason missing","HAR011",v=>delete v.panels[0].sampleNReason);defect("blocked review","HAR012",v=>v.review.color.status="block");defect("rights N/A","HAR012",v=>v.review.rights.status="not-applicable");defect("approval absent","HAR013",v=>v.approval.owner="");defect("invalid date","HAR013",v=>v.approval.date="2026-02-31");
 test("valid custom dimensions permitted",()=>{const v=copy(ready);v.target.widthMm=87;return lintProject(v,probe,{release:true}).length===0});
 test("editorial does not require scientific panels",()=>{const v=copy(ready);v.profile="editorial";v.panels=[];return lintProject(v,probe,{release:true}).length===0});
 test("N/A with rationale permitted for optional review",()=>{const v=copy(ready);v.review.evidence={status:"not-applicable",evidence:"No scientific claim"};v.profile="editorial";return lintProject(v,probe,{release:true}).length===0});
 test("invalid slug rejected",()=>{try{scaffold("figure","../bad",h);return false}catch{return true}});
 test("invalid manifest returns diagnostic",()=>lintProject(null,probe)[0].code==="HAR001");
 return cases;
}
