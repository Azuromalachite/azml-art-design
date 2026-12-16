"""Local adapter tests: python -m unittest discover -s tools -p 'test_figure_doctor*.py'."""
import hashlib
from pathlib import Path
import sys
import unittest

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
from figure_doctor_inventory import inspect_svg, inspect_figure


class SVGTests(unittest.TestCase):
    def test_static_coordinates_and_source_digest(self):
        s=b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 20 100 80"><text x="30" y="40" font-size="10">AB</text><rect x="100" y="25" width="20" height="10"/><circle cx="50" cy="50" r="5"/></svg>'
        r=inspect_svg(s)
        self.assertEqual(r["sourceSHA256"],hashlib.sha256(s).hexdigest())
        self.assertEqual(r["canvas"],{"width":100,"height":80})
        self.assertEqual(r["texts"][0]["box"],{"x":20,"y":12,"w":12,"h":10})
        self.assertEqual(r["texts"][0]["precision"],"estimated")
        self.assertEqual(r["texts"][0]["label"],"AB")
        self.assertEqual(r["marks"][0]["box"],{"x":90,"y":5,"w":20,"h":10})
        self.assertEqual(len(r["marks"]),2)

    def test_unsupported_geometry_skipped(self):
        s=b'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"><g transform="translate(10 10)"><text x="20" y="20" font-size="10">AB</text></g><image href="https://invalid.example/never-fetch.png"/><text x="30" y="30" font-size="10">OK</text></svg>'
        r=inspect_svg(s)
        self.assertEqual(len(r["texts"]),1)
        self.assertIn("2 unsupported",r["limitations"][-1])
        styled=b'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"><style>text{display:none}</style><text x="20" y="20" font-size="10">AB</text></svg>'
        self.assertEqual(inspect_svg(styled)["texts"],[])

    def test_unsafe_or_invalid_xml_refused(self):
        with self.assertRaises(ValueError):
            inspect_svg(b'<!DOCTYPE svg [<!ENTITY x SYSTEM "file:///etc/passwd">]><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10">&x;</svg>')
        with self.assertRaises(ValueError):
            inspect_svg(b'<svg xmlns="http://www.w3.org/2000/svg" width="0" height="10"/>')
        with self.assertRaises(ValueError):
            inspect_svg(b'<html/>')

    def test_anchor_and_hidden_subtree(self):
        s=b'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="80"><text x="50" y="30" font-size="10" text-anchor="middle">ABCD</text><g opacity="0"><rect x="0" y="0" width="100" height="80"/></g></svg>'
        r=inspect_svg(s)
        self.assertEqual(r["texts"][0]["box"]["x"],38)
        self.assertEqual(r["marks"],[])


class MatplotlibTests(unittest.TestCase):
    def test_real_agg_bar_inventory_and_canvas_restore(self):
        try:
            from matplotlib.figure import Figure
        except ImportError:
            self.skipTest("Optional Matplotlib is not installed")
        fig=Figure(figsize=(4,3),dpi=100)
        before=fig.canvas
        a,b=fig.subplots(1,2)
        a.bar([0,1],[6,8])
        a.set_ylim(4,10)
        a.set_ylabel("Value (a.u.)")
        a.text(.2,5,"Alpha")
        b.barh([0],[3],left=2)
        r=inspect_figure(fig)
        self.assertIs(fig.canvas,before)
        self.assertEqual(r["kind"],"matplotlib-rendered")
        self.assertEqual(r["canvas"],{"width":400,"height":300})
        self.assertEqual(r["axes"][0]["ylim"],[4,10])
        self.assertEqual([v["extent"] for v in r["bars"]],[6,8,3])
        self.assertEqual([v["start"] for v in r["bars"]],[0,0,2])
        self.assertEqual(r["bars"][2]["dimension"],"x")
        self.assertTrue(any(t["label"]=="Alpha" and t["precision"]=="rendered" for t in r["texts"]))
        self.assertTrue(all(t["box"]["w"]>=0 for t in r["texts"]))


if __name__=="__main__":
    unittest.main()
