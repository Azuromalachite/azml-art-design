"""Review-only SVG presentation corrections. Trusted static inputs, no in-place edits."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import xml.etree.ElementTree as ET

NS="{http://www.w3.org/2000/svg}"
TAGS=set("svg g title desc metadata text rect circle ellipse line polyline polygon path".split())
HEX=re.compile(r"#[0-9a-fA-F]{6}\Z")
ID=re.compile(r"element-([1-9][0-9]*)\Z")

def sha(b):
    return hashlib.sha256(b).hexdigest()

def need(ok,msg):
    if not ok:
        raise ValueError(msg)

def read(path,limit=32*1024*1024):
    p=Path(path)
    need(p.stat().st_size<=limit,"Input budget exceeded")
    return p.read_bytes()

def dump(o):
    return (json.dumps(o,ensure_ascii=False,allow_nan=False,sort_keys=True,indent=2)+"\n").encode()

def load_json_strict(raw):
    def pairs(items):
        out={}
        for k,v in items:
            need(k not in out,"Duplicate JSON key: "+k)
            out[k]=v
        return out
    def reject_const(c):
        raise ValueError("Non-finite JSON constant refused: "+c)
    return json.loads(raw.decode("utf-8"),object_pairs_hook=pairs,parse_constant=reject_const)

def tree(raw):
    need(len(raw)<=4*1024*1024,"SVG budget exceeded")
    s=raw.decode("utf-8-sig")
    need(not re.search(r"<!\s*(DOCTYPE|ENTITY)\b|<!--|<\?(?!xml\s)",s,re.I),"Active XML or comments refused")
    root=ET.fromstring(s)
    need(root.tag==NS+"svg" and "viewBox" in root.attrib,"Explicit SVG viewBox required")
    nodes=[]
    stack=[(root,0)]
    total=0
    while stack:
        e,depth=stack.pop()
        total+=1
        need(total<=20000 and depth<=64,"Element/depth budget exceeded")
        stack.extend((child,depth+1) for child in reversed(list(e)))
        need(e.tag.startswith(NS) and e.tag[len(NS):] in TAGS and (e is root or e.tag!=NS+"svg"),"Unsupported SVG element")
        need(not any(k.startswith("{") or k.lower().startswith("on") or k.lower() in ("style","class","href","src","filter","mask","clip-path") or re.search(r"url\s*\(|javascript:|data:|\\",v,re.I) for k,v in e.attrib.items()),"CSS, active or complex SVG refused")
        if e.tag in {NS+x for x in ("text","rect","circle","ellipse")}:
            nodes.append(e)
    return root,nodes

def ratio(a,b):
    def lum(h):
        need(isinstance(h,str) and HEX.fullmatch(h),"Expected opaque #RRGGBB")
        c=[int(h[i:i+2],16)/255 for i in (1,3,5)]
        c=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
        return sum(x*w for x,w in zip(c,(.2126,.7152,.0722)))
    x,y=lum(a),lum(b)
    return (max(x,y)+.05)/(min(x,y)+.05)

def protected(root,nodes,changes):
    # Compare all element attributes, text, tails and order except exact authorized pairs.
    skip={(id(nodes[int(c["id"].split("-")[-1])-1]),c["attribute"]) for c in changes}
    def encode(e):
        return [e.tag,sorted((k,v) for k,v in e.attrib.items() if (id(e),k) not in skip),e.text,e.tail,[encode(c) for c in e]]
    return sha(dump(encode(root)))

def bound_inventory(raw,inventory_bytes,report_bytes):
    i=load_json_strict(inventory_bytes);r=load_json_strict(report_bytes)
    need(i.get("kind")=="svg-rendered" and i.get("sourceSHA256")==sha(raw),"Rendered inventory/source digest mismatch")
    need(r.get("kind")==i["kind"] and r.get("sourceSHA256")==sha(raw) and r.get("inventorySHA256")==sha(inventory_bytes),"Report/inventory digest mismatch")
    need(r.get("canvas")==i.get("canvas") and r.get("render")==i.get("render"),"Render/report mismatch")
    w=i["render"]["actualWidthMM"];dpi=i["render"]["dpi"]
    need(math.isfinite(w) and w>0 and math.isfinite(dpi) and dpi>0 and abs(w-i["canvas"]["width"]*25.4/dpi)<1e-6,"Invalid physical width")
    need(abs(r["finalWidthMM"]-w)<1e-6,"Report must use actual rendered width")
    # Do not mistake changed declaration contents for verified evidence. Fix uses geometry-only reports.
    need(r.get("semantics") is None and r.get("cvd") is None and all(r["coverage"].get(k,{}).get("status")=="not-evaluated" for k in ("EVD-001","EVD-002","EVD-003","ENC-001","ENC-003","COL-001","COL-002","COL-003","NAV-001","IMG-001")),"Use geometry-only reports; review scientific manifests separately")
    return i,r

def propose(raw,inventory_bytes,report_bytes,policy_bytes,evidence):
    i,r=bound_inventory(raw,inventory_bytes,report_bytes)
    p=load_json_strict(policy_bytes)
    need(isinstance(p,dict) and p.get("version")==1 and p.get("sourceSHA256")==sha(raw) and p.get("evidenceSHA256")==sha(evidence),"Policy/source/evidence digest mismatch")
    targets=p.get("targets")
    need(isinstance(targets,list) and 0<len(targets)<=100,"Explicit bounded target list required")
    root,nodes=tree(raw)
    parents={child:parent for parent in root.iter() for child in parent}
    texts={t["id"]:t for t in i["texts"]}
    changes=[];refused=[];seen=set()
    for t in targets:
        need(isinstance(t,dict),"Target entry must be an object")
        key=t.get("id","");m=ID.fullmatch(key) if isinstance(key,str) else None
        need(m and int(m[1])<=len(nodes) and key not in seen,"Invalid or duplicate target ID")
        seen.add(key);e=nodes[int(m[1])-1];record=texts.get(key)
        need(t.get("role")=="neutral-text" and e.tag==NS+"text" and not len(e) and record and (e.text or "").strip()==t.get("label")==record.get("label"),"Target must be explicitly declared plain neutral text with matching full label")
        need(len(t["label"])<=200,"Truncated target label refused")
        action=t.get("action")
        if action=="font-size":
            old=e.get("font-size","")
            need(re.fullmatch(r"\d+(?:\.\d+)?",old) and float(old)>0,"Explicit numeric font-size required")
            pt=record["size"]/i["canvas"]["width"]*i["render"]["actualWidthMM"]*72/25.4
            threshold=r["minTextPt"]
            need(math.isfinite(pt) and pt>0 and math.isfinite(threshold) and 0<threshold<=100,"Invalid typography evidence")
            if not any(f["rule"]=="TYP-001" and f["message"].startswith(key+" ") for f in r["findings"]) or pt>=threshold:
                refused.append({"id":key,"reason":"No matching small-text finding"});continue
            factor=(threshold+.05)/pt
            if factor>2:
                refused.append({"id":key,"reason":"Increase exceeds 2x; recompose manually"});continue
            attr="font-size";new=str(math.ceil(float(old)*factor*1000)/1000)
        elif action=="contrast":
            old=e.get("fill","");background=t.get("background")
            # Ancestor opacity can change appearance; check every ancestor in the tree.
            q=e
            while q is not None:
                need(all(q.get(k,"1")=="1" for k in ("opacity","fill-opacity")) and q.get("stroke","none")=="none","Only opaque unstroked text supported")
                q=parents.get(q)
            before=ratio(old,background)
            if before>=4.5:
                refused.append({"id":key,"reason":"Declared normal contrast already meets advisory threshold"});continue
            attr="fill";new=max(("#000000","#FFFFFF"),key=lambda c:ratio(c,background))
        else:
            refused.append({"id":key,"reason":"Unsupported action; manual scientific/design review"});continue
        changes.append({"id":key,"label":t["label"],"action":action,"attribute":attr,"old":old,"new":new,**({"background":background,"beforeRatio":before,"afterRatio":ratio(new,background)} if action=="contrast" else {})})
    need(changes,"No eligible correction; no candidate written")
    before=protected(root,nodes,changes)
    for c in changes:
        nodes[int(c["id"].split("-")[-1])-1].set(c["attribute"],c["new"])
    need(protected(root,nodes,changes)==before,"Protected SVG content changed")
    ET.register_namespace("",NS[1:-1])
    candidate=ET.tostring(root,encoding="utf-8")
    rr,nn=tree(candidate)
    need(protected(rr,nn,changes)==before,"Serialization changed protected SVG content")
    plan={"version":1,"status":"proposal-not-approved","sourceSHA256":sha(raw),"candidateSHA256":sha(candidate),"inventorySHA256":sha(inventory_bytes),"reportSHA256":sha(report_bytes),"policySHA256":sha(policy_bytes),"evidenceSHA256":sha(evidence),"protectedSHA256":before,"changes":changes,"refused":refused,"manualFindings":[f["number"] for f in r["findings"] if not (f["rule"]=="TYP-001" and any(c["action"]=="font-size" and f["message"].startswith(c["id"]+" ") for c in changes))],"nonClaim":"Only authorized SVG attributes changed. Scientific semantics, declared background and visual readability require human review."}
    return candidate,plan

def verify(raw,candidate,plan_bytes,inventory_bytes,report_bytes,policy_bytes,evidence,after_bytes,after_report_bytes,before_png,after_png):
    expected,plan=propose(raw,inventory_bytes,report_bytes,policy_bytes,evidence)
    need(candidate==expected and load_json_strict(plan_bytes)==plan,"Candidate or plan differs from deterministic proposal")
    a,ar=bound_inventory(raw,inventory_bytes,report_bytes)
    b,br=bound_inventory(candidate,after_bytes,after_report_bytes)
    need(a["canvas"]==b["canvas"] and all(a["render"][k]==b["render"][k] for k in ("dpi","actualWidthMM","actualHeightMM","browser","playwright","sandboxRequested")),"Incomparable render environments")
    need(ar["minTextPt"]==br["minTextPt"],"Different typography thresholds")
    need(sha(before_png)==a["render"]["previewSHA256"] and sha(after_png)==b["render"]["previewSHA256"],"Preview digest mismatch")
    need(a.get("skipped")==b.get("skipped"),"Selected renderer coverage changed")
    need([(t["id"],t.get("label")) for t in a["texts"]]==[(t["id"],t.get("label")) for t in b["texts"]],"Rendered text inventory changed")
    need(a.get("marks")==b.get("marks"),"Rendered simple mark bounds changed")
    aa={t["id"]:t for t in a["texts"]};bb={t["id"]:t for t in b["texts"]}
    blockers=[]
    if ar["coverage"]!=br["coverage"]:
        blockers.append("Diagnostic coverage changed")
    for c in plan["changes"]:
        if c["action"]=="font-size":
            pt=bb[c["id"]]["size"]*72/b["render"]["dpi"]
            if pt<br["minTextPt"] or bb[c["id"]]["size"]<=aa[c["id"]]["size"]:
                blockers.append(c["id"]+": font-size target not achieved")
        elif c["afterRatio"]<4.5 or c["afterRatio"]<=c["beforeRatio"]:
            blockers.append(c["id"]+": declared contrast target not achieved")
    def geo(r):
        return {(f["rule"],f["message"]) for f in r["findings"] if f["rule"] in ("GEO-001","GEO-002")}
    for rule,msg in sorted(geo(br)-geo(ar)):
        blockers.append(rule+": "+msg)
    targeted={c["id"] for c in plan["changes"]}
    for key in aa.keys()-targeted:
        if aa[key]["box"]!=bb[key]["box"] or aa[key]["size"]!=bb[key]["size"]:
            blockers.append(key+": unselected text geometry changed")
    def counts(r):
        return {k:sum(f["rule"]==k for f in r["findings"]) for k in sorted({f["rule"] for f in r["findings"]})}
    return {"version":1,"status":"blocked" if blockers else "ready-for-human-review","blockers":blockers,"planSHA256":sha(plan_bytes),"candidateSHA256":sha(candidate),"sourceSHA256":sha(raw),"evidenceSHA256":sha(evidence),"beforePreviewSHA256":sha(before_png),"afterPreviewSHA256":sha(after_png),"beforeReportSHA256":sha(report_bytes),"afterReportSHA256":sha(after_report_bytes),"beforeCounts":counts(ar),"afterCounts":counts(br),"coverageChanged":ar["coverage"]!=br["coverage"],"nonClaim":"Protected XML and selected renderer checks only; contrast background is declared, not measured. Review every diagnostic, cue, caption and scientific receipt before adoption."}

def review(verification,reviewer,note):
    v=load_json_strict(verification)
    need(v.get("status")=="ready-for-human-review" and not v.get("blockers") and not v.get("coverageChanged"),"Blocked or incomparable verification")
    need(reviewer.strip() and note.strip(),"Reviewer and rationale required")
    return {"version":1,"status":"human-review-recorded-not-applied","reviewer":reviewer,"note":note,"verificationSHA256":sha(verification),"candidateSHA256":v["candidateSHA256"],"evidenceSHA256":v["evidenceSHA256"],"nonClaim":"Operator attestation only, not authentication or automatic application."}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    sub=p.add_subparsers(dest="cmd",required=True)
    q=sub.add_parser("propose")
    for k in ("source","inventory","report","policy","evidence","out"):q.add_argument(k)
    q=sub.add_parser("verify")
    for k in ("source","candidate","plan","inventory","report","policy","evidence","after_inventory","after_report","before_png","after_png","out"):q.add_argument(k)
    q=sub.add_parser("review")
    for k in ("verification","reviewer","note","out"):q.add_argument(k)
    a=p.parse_args()
    if a.cmd=="propose":
        candidate,plan=propose(*(read(getattr(a,k)) for k in ("source","inventory","report","policy","evidence")))
        out=Path(a.out);out.mkdir(exist_ok=False)
        (out/"candidate.svg").write_bytes(candidate);(out/"plan.json").write_bytes(dump(plan))
    elif a.cmd=="verify":
        v=verify(*(read(getattr(a,k)) for k in ("source","candidate","plan","inventory","report","policy","evidence","after_inventory","after_report","before_png","after_png")))
        with Path(a.out).open("xb") as f:f.write(dump(v))
        if v["status"]=="blocked":raise SystemExit(1)
    else:
        v=review(read(a.verification),a.reviewer,a.note)
        with Path(a.out).open("xb") as f:f.write(dump(v))

if __name__=="__main__":
    main()
