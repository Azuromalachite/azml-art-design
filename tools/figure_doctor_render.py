"""Optional controlled Chromium SVG inspection; TRUSTED local inputs only.
No external assets, scripts or active SVG. Default Chromium sandbox is required.
"""
from __future__ import annotations
import argparse
import hashlib
import importlib.metadata
import json
import math
from pathlib import Path
import re
import xml.etree.ElementTree as ET

NS = "{http://www.w3.org/2000/svg}"
TAGS = set("svg g title desc metadata style text tspan rect circle ellipse line polyline polygon path".split())
MAX_BYTES = 4 * 1024 * 1024
MAX_PIXELS = 20_000_000


def prepare(raw, width_mm, dpi):
    if len(raw) > MAX_BYTES or not math.isfinite(width_mm) or not 10 <= width_mm <= 500 or not isinstance(dpi, int) or not 72 <= dpi <= 600:
        raise ValueError("Input or publication size exceeds pilot limits")
    s = raw.decode("utf-8-sig")
    if re.search(r"<!\s*(DOCTYPE|ENTITY)\b|<\?(?!xml\s)", s, re.I):
        raise ValueError("DTD/entity or processing instruction refused")
    root = ET.fromstring(s)
    if root.tag != NS+"svg" or "viewBox" not in root.attrib:
        raise ValueError("Explicit SVG viewBox required")
    v = [float(x) for x in re.split(r"[\s,]+", root.attrib["viewBox"].strip())]
    if len(v) != 4 or not all(map(math.isfinite, v)) or not 0 < v[2] <= 1e7 or not 0 < v[3] <= 1e7:
        raise ValueError("Invalid viewBox")
    # Preserve declared aspect; refuse ambiguous physical viewport rather than silently crop.
    def length(x):
        m = re.fullmatch(r"(\d+(?:\.\d+)?)(px|pt|mm|cm|in)?", x.strip())
        if not m:
            raise ValueError("Unsupported root length")
        return float(m[1])*{None:1,"px":1,"pt":96/72,"mm":96/25.4,"cm":960/25.4,"in":96}[m[2]]
    if "width" in root.attrib and "height" in root.attrib:
        w0,h0 = length(root.attrib["width"]),length(root.attrib["height"])
        if min(w0,h0)<=0 or not math.isclose(w0/h0,v[2]/v[3],rel_tol=.002):
            raise ValueError("Source viewport/viewBox aspect mismatch")
    elif "width" in root.attrib or "height" in root.attrib:
        raise ValueError("Both source dimensions or neither required")
    n=0
    for e in root.iter():
        n+=1
        if n>20000 or not e.tag.startswith(NS) or e.tag[len(NS):] not in TAGS or (e is not root and e.tag==NS+"svg"):
            raise ValueError("Unsupported SVG element or element budget")
        for k,a in e.attrib.items():
            if k.startswith("{") or k.lower().startswith("on") or k.lower() in ("href","src","base") or re.search(r"url\s*\(|@|\\|javascript:|data:",a,re.I):
                raise ValueError("External or active attribute refused")
        if e.tag==NS+"style" and re.search(r"url\s*\(|@|\\|animation|transition|expression\s*\(",e.text or "",re.I):
            raise ValueError("Unsupported stylesheet feature")
        if e.tag in {NS+x for x in ("style","title","desc","metadata")} and len(e):
            raise ValueError("Nested metadata/stylesheet refused")
        if "style" in e.attrib and re.search(r"animation|transition|expression\s*\(",e.attrib["style"],re.I):
            raise ValueError("Dynamic inline style refused")
    w=round(width_mm*dpi/25.4)
    h=round(w*v[3]/v[2])
    if min(w,h)<1 or max(w,h)>10000 or w*h>MAX_PIXELS:
        raise ValueError("Preview exceeds pixel budget")
    root.set("width",str(w))
    root.set("height",str(h))
    root.set("style",root.get("style","")+";width:"+str(w)+"px!important;height:"+str(h)+"px!important;display:block!important;margin:0!important;")
    ET.register_namespace("",NS[1:-1])
    svg=ET.tostring(root,encoding="unicode")
    # XML serialization can escape HTML raw-text CSS; restrict CSS to static simple text.
    if "</style" in (s.lower().replace("</style>","")):
        raise ValueError("Ambiguous stylesheet")
    return svg,w,h


MEASURE = r"""() => {
 const root=document.querySelector('body > svg');
 if(!root)throw Error('SVG root not found');
 const r=root.getBoundingClientRect();
 const expected={width:innerWidth,height:innerHeight};
 if(Math.abs(r.x)>0.01||Math.abs(r.y)>0.01||Math.abs(r.width-expected.width)>0.01||Math.abs(r.height-expected.height)>0.01)throw Error('Unexpected SVG viewport');
 const texts=[],marks=[],skipped={hidden:0,complexText:0,invalid:0}, fonts=new Set();
 const visible=e=>{for(let q=e;q&&q!==document.body;q=q.parentElement){const s=getComputedStyle(q);if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)===0)return false;}const s=getComputedStyle(e);return (s.fill!=='none'&&Number(s.fillOpacity)!==0)||(s.stroke!=='none'&&Number(s.strokeOpacity)!==0);};
 const box=e=>{const b=e.getBoundingClientRect();return {x:b.x-r.x,y:b.y-r.y,w:b.width,h:b.height};};
 const valid=b=>Object.values(b).every(Number.isFinite)&&b.w>=0&&b.h>=0;
 for(const [j,e] of [...root.querySelectorAll('text,rect,circle,ellipse')].entries()){
  if(!visible(e)){skipped.hidden++;continue;}
  const b=box(e),id='element-'+(j+1);
  if(!valid(b)){skipped.invalid++;continue;}
  if(e.localName!=='text'){marks.push({id,box:b,precision:'rendered'});continue;}
  if(!e.textContent.trim())continue;
  if(e.children.length){skipped.complexText++;continue;}
  const s=getComputedStyle(e),m=e.getScreenCTM();
  if(!m){skipped.invalid++;continue;}
  // Smallest singular value of the screen transform: conservative for anisotropic scaling.
  const ss=m.a*m.a+m.b*m.b+m.c*m.c+m.d*m.d,det=m.a*m.d-m.b*m.c;
  const largest=Math.sqrt((ss+Math.sqrt(Math.max(0,ss*ss-4*det*det)))/2);
  const size=parseFloat(s.fontSize)*Math.abs(det)/largest;
  if(!Number.isFinite(size)||size<=0){skipped.invalid++;continue;}
  fonts.add(s.fontFamily);
  texts.push({id,label:e.textContent.trim().slice(0,200),box:b,size,precision:'rendered',computedFontFamily:s.fontFamily,computedFontSize:s.fontSize});
 }
 return {texts,marks,skipped,declaredFontFamilies:[...fonts].sort(),canvas:{width:r.width,height:r.height}};
}"""


def platform_fonts(context,page,data):
    """CDP reports faces actually used for glyphs; failure remains a coverage gap."""
    session=context.new_cdp_session(page)
    try:
        session.send("DOM.enable")
        session.send("CSS.enable")
        doc=session.send("DOM.getDocument")["root"]["nodeId"]
        root=session.send("DOM.querySelector",{"nodeId":doc,"selector":"body > svg"})["nodeId"]
        nodes=session.send("DOM.querySelectorAll",{"nodeId":root,"selector":"text,rect,circle,ellipse"})["nodeIds"]
        resolved=0
        for t in data["texts"]:
            index=int(t["id"].split("-")[-1])-1
            try:
                fonts=session.send("CSS.getPlatformFontsForNode",{"nodeId":nodes[index]})["fonts"]
                t["platformFonts"]=fonts
                resolved+=bool(fonts)
            except Exception:
                t["platformFonts"]=None
        return {"status":"reported","nonemptyTextRecords":resolved,"textRecords":len(data["texts"])}
    except Exception as exc:
        return {"status":"unavailable","reason":type(exc).__name__}
    finally:
        session.detach()


def inspect_rendered(raw, width_mm, dpi=300, executable=None, trusted_no_sandbox=False):
    from playwright.sync_api import sync_playwright
    svg,w,h=prepare(raw,width_mm,dpi)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=executable,headless=True,chromium_sandbox=not trusted_no_sandbox,timeout=15000)
        try:
            context=browser.new_context(viewport={"width":w,"height":h},device_scale_factor=1,offline=True,service_workers="block")
            context.route("**/*",lambda route: route.abort())
            page=context.new_page()
            page.set_default_timeout(15000)
            page.set_content('<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'none\'; base-uri \'none\'; form-action \'none\'"><style>html,body{margin:0;padding:0;background:white;overflow:hidden}</style><body>'+svg+'</body>',wait_until="load")
            page.evaluate("document.fonts.ready.then(()=>true)")
            data=page.evaluate(MEASURE)
            if len(data["texts"])>1500 or len(data["marks"])>5000:
                raise ValueError("Inventory budget exceeded")
            data["fontInspection"]=platform_fonts(context,page,data)
            preview=page.screenshot(timeout=15000,animations="disabled")
            data.update(schemaVersion=1,kind="svg-rendered",axes=[],bars=[],sourceSHA256=hashlib.sha256(raw).hexdigest(),
                render={"browser":browser.version,"playwright":importlib.metadata.version("playwright"),"dpi":dpi,
                        "requestedWidthMM":width_mm,"actualWidthMM":w*25.4/dpi,"actualHeightMM":h*25.4/dpi,
                        "sandboxRequested":not trusted_no_sandbox,"previewSHA256":hashlib.sha256(preview).hexdigest()},
                limitations=["Trusted static subset only; no external assets, paths-to-text recovery or arbitrary SVG support.",
                    "Browser axis-aligned bounds, not ink outlines, clipping, occlusion or proof of actual glyph coverage.",
                    "Computed font family is a requested stack; optional CDP platformFonts report used faces, not missing-glyph certification. Local fallback may vary.",
                    "Complex nested text skipped; selected rect/circle/ellipse only; no scientific axes/artists recovered.",
                    "Font size uses minimum linear screen scale; intended-width conversion is nominal and pixel-rounded. CSS viewport-dependent layout can vary with requested raster size.",
                    "PNG pixel count reflects requested DPI; PNG metadata and journal print calibration are not asserted."])
            return data,preview
        finally:
            browser.close()


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("svg",type=Path)
    p.add_argument("--width-mm",type=float,required=True)
    p.add_argument("--dpi",type=int,default=300)
    p.add_argument("--inventory",type=Path,required=True)
    p.add_argument("--preview",type=Path,required=True)
    p.add_argument("--chromium")
    p.add_argument("--trusted-no-sandbox",action="store_true",help="Only for trusted inputs in an already isolated execution environment")
    a=p.parse_args()
    if a.svg.stat().st_size>MAX_BYTES or a.inventory.resolve()==a.preview.resolve() or a.inventory.exists() or a.preview.exists():
        p.error("Oversize input or existing/duplicate output path")
    i,png=inspect_rendered(a.svg.read_bytes(),a.width_mm,a.dpi,a.chromium,a.trusted_no_sandbox)
    with a.inventory.open("x",encoding="utf-8") as f:
        json.dump(i,f,ensure_ascii=False,allow_nan=False,indent=2)
    with a.preview.open("xb") as f:
        f.write(png)


if __name__=="__main__":
    main()
