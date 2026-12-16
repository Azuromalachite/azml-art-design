"""Optional full local integration, requires Node, Playwright and Chromium.
Run with AZML_CHROMIUM set. Default OS sandbox remains enabled.
"""
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
from figure_doctor_render import inspect_rendered
from figure_doctor_fix import dump, propose, verify
from test_figure_doctor_fix import SVG, EVIDENCE, policy


@unittest.skipUnless(os.getenv("AZML_CHROMIUM"),"set AZML_CHROMIUM for optional end-to-end smoke")
class FixBrowserTests(unittest.TestCase):
    def test_native_render_diagnose_propose_verify(self):
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            def inspect(raw,name):
                i,png=inspect_rendered(raw,89,300,os.environ["AZML_CHROMIUM"],
                    os.getenv("AZML_TRUSTED_NO_SANDBOX")=="1")
                ib=dump(i)
                path=root/(name+".json")
                path.write_bytes(ib)
                result=subprocess.run(["node",str(Path(__file__).with_name("figure-doctor.mjs")),str(path)],capture_output=True,check=True)
                return ib,result.stdout,png
            ib,rb,png=inspect(SVG,"before")
            candidate,plan=propose(SVG,ib,rb,policy(),EVIDENCE)
            ab,ar,after=inspect(candidate,"after")
            v=verify(SVG,candidate,dump(plan),ib,rb,policy(),EVIDENCE,ab,ar,png,after)
            self.assertEqual(v["status"],"ready-for-human-review")
            self.assertEqual(v["beforeCounts"].get("TYP-001"),1)
            self.assertEqual(v["afterCounts"].get("TYP-001",0),0)
            self.assertEqual(len(plan["changes"]),2)


if __name__=="__main__":
    unittest.main()
