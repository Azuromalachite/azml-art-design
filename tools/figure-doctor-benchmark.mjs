/* Deterministic planted-defect benchmark for the normalized diagnostic core.
   One fixture per automatically evaluated rule, plus clean and coverage controls.
   These are authored inventories, not independent rendered biological plots. */
import {diagnose,overlay,rules} from "./figure-doctor.mjs";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";

const DIGEST="a".repeat(64);
const b=(x,y,w,h)=>({x,y,w,h});
export function fixture(){
 const i={schemaVersion:1,kind:"synthetic",canvas:{width:600,height:400},limitations:["Planted synthetic inventory, not a rendered plot."],
  texts:[{id:"a",box:b(30,10,80,20),size:18,precision:"rendered"},{id:"b",box:b(140,10,70,20),size:18,precision:"rendered"}],
  marks:[{id:"shape",box:b(60,60,10,10),precision:"estimated"}],
  axes:[{id:"ax1",box:b(40,50,240,290),xlim:[0,10],ylim:[0,10],xscale:"linear",yscale:"linear",grid:{visible:3,maxAlpha:.3}},
        {id:"ax2",box:b(320,50,240,290),xlim:[0,10],ylim:[0,10],xscale:"linear",yscale:"linear",grid:{visible:3,maxAlpha:.3}}],
  bars:[{id:"bar1",axis:"ax1",dimension:"y",start:0,extent:6,box:b(65,166,20,174)}]};
 const rows=[{id:"A",state:"measured",value:6,evidence:"observed"},{id:"B",state:"measured",value:0,evidence:"observed"},{id:"C",state:"missing",value:null,evidence:"observed"}];
 const m={schemaVersion:1,inventorySHA256:DIGEST,units:"a.u.",denominator:"3 planned records",uncertainty:"Synthetic values only; no inferential interval",
  palette:{relationship:"sequential",colors:["#222222","#888888","#EEEEEE"],direction:"increasing"},
  textPairs:[{id:"a",foreground:"#202E32",background:"#FFFFFF"}],
  comparisonGroups:[{dimension:"y",axes:["ax1","ax2"]}],
  areaMarks:[{id:"p1",value:2,area:10},{id:"p2",value:5,area:25}],
  observations:{source:structuredClone(rows),display:structuredClone(rows),planned:3,observedNumeric:2},
  expectedBars:[{id:"bar1",extent:6}],imagePanel:true,physicalScale:"10 um scale declared in fixture",imageProcessing:"Synthetic fixture"};
 return {i,m,options:{inventorySHA256:DIGEST,widthMM:100}};
}
const cases=[
 ["clean",[],()=>{}],
 ["label-overlap",["GEO-001"],({i})=>{i.texts[1].box=b(70,15,70,20)}],
 ["off-canvas-shape",["GEO-002"],({i})=>{i.marks[0].box=b(595,100,20,20)}],
 ["tiny-text",["TYP-001"],({i})=>{i.texts[0].size=5}],
 ["ordered-reversal",["COL-001"],({m})=>{m.palette.colors=["#222222","#EEEEEE","#888888"]}],
 ["red-green-only",["COL-002"],({m})=>{m.palette={relationship:"categorical",colors:["#DD0000","#00AA00"],redundantEncoding:false}}],
 ["weak-contrast",["COL-003"],({m})=>{m.textPairs[0].foreground="#BBBBBB"}],
 ["unequal-axis",["NAV-001"],({i})=>{i.axes[1].ylim=[0,12]}],
 ["grid-prominence",["NAV-002"],({i})=>{i.axes[0].grid={visible:8,maxAlpha:.8}}],
 ["area-mismatch",["ENC-001"],({m})=>{m.areaMarks[1].area=125}],
 ["truncated-bar",["ENC-002"],({i})=>{for(const a of i.axes)a.ylim=[4,10]}],
 ["missing-as-zero",["ENC-003"],({m})=>{m.observations.source[2].value=0;m.observations.display[2].value=0}],
 ["lost-record",["EVD-001"],({m})=>{m.observations.display.pop()}],
 ["missing-units",["EVD-002"],({m})=>{delete m.units}],
 ["bar-mismatch",["EVD-003"],({m})=>{m.expectedBars[0].extent=9}],
 ["image-scale",["IMG-001"],({m})=>{delete m.physicalScale}],
 ["redundant-red-green-control",[],({m})=>{m.palette={relationship:"categorical",colors:["#DD0000","#00AA00"],redundantEncoding:true}}],
 ["decreasing-map-control",[],({m})=>{m.palette.direction="decreasing";m.palette.colors.reverse()}],
 ["floating-bar-control",[],({i})=>{i.bars[0].start=4;for(const a of i.axes)a.ylim=[4,10]}],
 ["log-bar-control",[],({i})=>{for(const a of i.axes){a.ylim=[.1,10];a.yscale="log"}}],
 ["estimate-overlap",["GEO-001"],({i})=>{i.kind="svg-estimate";i.texts[1].precision="estimated";i.texts[1].box=b(70,15,70,20)}],
 ["joint",["GEO-001","ENC-002","EVD-003"],({i,m})=>{i.texts[1].box=b(70,15,70,20);for(const a of i.axes)a.ylim=[4,10];m.expectedBars[0].extent=9}]
];
export function benchmark(){
 const records=[];
 for(const [name,expected,plant] of cases){
  const f=fixture();plant(f);
  const report=diagnose(f.i,f.m,f.options);
  const actual=[...new Set(report.findings.map(x=>x.rule))].sort();
  records.push({name,expected,actual,tp:actual.filter(x=>expected.includes(x)).length,
   fp:actual.filter(x=>!expected.includes(x)).length,fn:expected.filter(x=>!actual.includes(x)).length,
   findings:report.findings});
 }
 const totals=records.reduce((a,r)=>({tp:a.tp+r.tp,fp:a.fp+r.fp,fn:a.fn+r.fn}),{tp:0,fp:0,fn:0});
 return {schemaVersion:1,fixtureCount:records.length,cleanControls:records.filter(r=>!r.expected.length).length,
  rulesPlanted:[...new Set(records.flatMap(r=>r.expected))].sort(),totals,records,
  nonClaim:"Authored, normalized fixture sanity checks only. No independent estimate of accuracy, sensitivity, specificity or production figure coverage."};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const r=benchmark();console.log(JSON.stringify(r,null,2));if(r.totals.fp||r.totals.fn)process.exitCode=1;
}
