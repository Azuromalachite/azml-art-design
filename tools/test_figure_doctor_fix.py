"""Native structural/receipt tests using authored inventories, not renderer proof."""
import copy
import tempfile
import unittest
from pathlib import Path
import subprocess
import sys

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
from figure_doctor_fix import dump, sha, propose, verify, review, tree

SVG=b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 160"><rect x="20" y="70" width="60" height="50" fill="#D97724"/><text x="10" y="20" font-size="7" fill="#202E32">Response (%)</text><text x="50" y="95" font-size="12" fill="#FFFFFF">10</text><text x="150" y="25" font-size="12" fill="#202E32">Control</text></svg>'
EVIDENCE=b'{"observed":[10],"units":"%"}\n'
BEFORE=b'before preview fixture bytes'
AFTER=b'after preview fixture bytes'
KEYS=("EVD-001","EVD-002","EVD-003","ENC-001","ENC-003","COL-001","COL-002","COL-003","NAV-001","IMG-001")

def fixtures(raw=SVG,after=False,preview=None):
    preview=preview if preview is not None else (AFTER if after else BEFORE)
    render={"dpi":300,"actualWidthMM":89.0,"actualHeightMM":47.46666666666667,"browser":"fixture","playwright":"fixture","sandboxRequested":True,"previewSHA256":sha(preview)}
    width=89*300/25.4
    h=width*160/300
    def text(id,label,size,x,y,w,ht):
        return {"id":id,"label":label,"size":size*width/300,"box":{"x":x,"y":y,"w":w,"h":ht}}
    i={"schemaVersion":1,"kind":"svg-rendered","sourceSHA256":sha(raw),"canvas":{"width":width,"height":h},"render":render,"texts":[text("element-2","Response (%)",8.4 if after else 7,30,30,100,30 if after else 25),text("element-3","10",12,100,300,30,40),text("element-4","Control",12,500,40,90,40)],"marks":[{"id":"element-1","box":{"x":70,"y":250,"w":210,"h":175}}],"skipped":{"hidden":0,"complexText":0,"invalid":0}}
    ib=dump(i)
    r={"kind":i["kind"],"sourceSHA256":sha(raw),"inventorySHA256":sha(ib),"render":render,"canvas":i["canvas"],"finalWidthMM":89.0,"minTextPt":7,"coverage":{k:{"status":"not-evaluated"} for k in KEYS},"findings":[] if after else [{"rule":"TYP-001","message":"element-2 estimated final size 5.89 pt below selected 7 pt","number":1}],"semantics":None,"cvd":None}
    return ib,dump(r)

def policy(raw=SVG,targets=None):
    return dump({"version":1,"sourceSHA256":sha(raw),"evidenceSHA256":sha(EVIDENCE),"targets":targets if targets is not None else [
        {"id":"element-2","label":"Response (%)","role":"neutral-text","action":"font-size"},
        {"id":"element-3","label":"10","role":"neutral-text","action":"contrast","background":"#D97724"}]})

class FixTests(unittest.TestCase):
    def setUp(self):
        self.ib,self.rb=fixtures()
        self.pb=policy()
        self.c,self.p=propose(SVG,self.ib,self.rb,self.pb,EVIDENCE)
        self.ab,self.ar=fixtures(self.c,True)

    def verification(self,**changes):
        d=dict(raw=SVG,candidate=self.c,plan_bytes=dump(self.p),inventory_bytes=self.ib,report_bytes=self.rb,policy_bytes=self.pb,evidence=EVIDENCE,after_bytes=self.ab,after_report_bytes=self.ar,before_png=BEFORE,after_png=AFTER)
        d.update(changes)
        return verify(**d)

    def test_two_changes_and_protected_content(self):
        self.assertEqual(len(self.p["changes"]),2)
        _,n=tree(self.c)
        self.assertGreater(float(n[1].get("font-size")),7)
        self.assertEqual(n[2].get("fill"),"#000000")
        self.assertEqual(n[0].get("fill"),"#D97724")
        self.assertEqual(n[2].text,"10")
        self.assertEqual(self.p["sourceSHA256"],sha(SVG))
        self.assertEqual(self.p["evidenceSHA256"],sha(EVIDENCE))
        self.assertEqual(self.p["status"],"proposal-not-approved")
        self.assertGreater(self.p["changes"][1]["afterRatio"],4.5)

    def test_ready_and_review_is_not_apply(self):
        v=self.verification()
        self.assertEqual(v["status"],"ready-for-human-review")
        self.assertEqual(v["beforeCounts"],{"TYP-001":1})
        self.assertEqual(v["afterCounts"],{})
        a=review(dump(v),"fixture-reviewer","synthetic attestation only")
        self.assertEqual(a["status"],"human-review-recorded-not-applied")
        self.assertEqual(a["candidateSHA256"],sha(self.c))
        with self.assertRaises(ValueError):review(dump(v),"","no")

    def test_source_evidence_and_candidate_tampering_refused(self):
        for kwargs in ({"candidate":self.c.replace(b">10<",b">11<")},{"candidate":self.c.replace(b'width="60"',b'width="61"')},{"evidence":b"different"},{"before_png":b"different"},{"plan_bytes":dump(dict(self.p,status="approved"))}):
            with self.subTest(kwargs=list(kwargs)),self.assertRaises(ValueError):self.verification(**kwargs)
        with self.assertRaises(ValueError):propose(SVG+b" ",self.ib,self.rb,self.pb,EVIDENCE)

    def test_new_overlap_blocks_even_if_typography_improves(self):
        import json
        r=json.loads(self.ar)
        r["findings"]=[{"rule":"GEO-001","message":"element-2 overlaps element-4","number":1}]
        v=self.verification(after_report_bytes=dump(r))
        self.assertEqual(v["status"],"blocked")
        self.assertIn("GEO-001",v["blockers"][0])
        with self.assertRaises(ValueError):review(dump(v),"reviewer","no")

    def test_refuse_untrusted_role_css_and_arbitrary_action(self):
        for target in ({"id":"element-1","label":"data mark","role":"neutral-text","action":"contrast","background":"#FFFFFF"},{"id":"element-2","label":"wrong","role":"neutral-text","action":"font-size"},{"id":"element-2","label":"Response (%)","role":"neutral-text","action":"axis-limit"}):
            with self.subTest(target=target),self.assertRaises(ValueError):propose(SVG,self.ib,self.rb,policy(targets=[target]),EVIDENCE)
        for raw in (SVG.replace(b'<text x=',b'<text class="a" x=',1),SVG.replace(b'<rect',b'<!-- comment --><rect',1),SVG.replace(b'<rect',b'<script>1</script><rect',1)):
            with self.subTest(raw=raw[:120]),self.assertRaises(ValueError):tree(raw)

    def test_cli_never_overwrites(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for name,content in (("source.svg",SVG),("inventory.json",self.ib),("report.json",self.rb),("policy.json",self.pb),("evidence.json",EVIDENCE)):
                (root/name).write_bytes(content)
            cmd=[sys.executable,str(Path(__file__).with_name("figure_doctor_fix.py")),"propose",*[str(root/k) for k in ("source.svg","inventory.json","report.json","policy.json","evidence.json","new")]]
            self.assertEqual(subprocess.run(cmd,capture_output=True).returncode,0)
            self.assertEqual((root/"new/candidate.svg").read_bytes(),self.c)
            self.assertNotEqual(subprocess.run(cmd,capture_output=True).returncode,0)
            self.assertEqual((root/"source.svg").read_bytes(),SVG)
            self.assertEqual((root/"evidence.json").read_bytes(),EVIDENCE)

if __name__=="__main__":
    unittest.main()
