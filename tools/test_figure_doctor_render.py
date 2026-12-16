"""Opt-in real browser test: set AZML_CHROMIUM; sandbox enabled by default."""
import hashlib
import os
from pathlib import Path
import struct
import sys
import unittest

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
from figure_doctor_render import prepare, inspect_rendered

SVG = b'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100" viewBox="0 0 200 100"><style>.label {font-size:10px;fill:#123456} .hide {display:none}</style><g font-family="sans-serif" transform="translate(10 5)"><text class="label" x="10" y="20">Alpha &#946; &#8212; 0</text><text class="label" transform="translate(100 30) rotate(-90)">Rotate</text><text class="hide" x="0" y="20">hidden</text><text class="label" x="1" y="80"><tspan>Nested</tspan></text></g><rect x="190" y="80" width="20" height="10"/></svg>'


class RenderTests(unittest.TestCase):
    def test_dimensions_and_namespace(self):
        svg,w,h=prepare(SVG,180,300)
        self.assertTrue(svg.startswith('<svg xmlns='))
        self.assertEqual((w,h),(2126,1063))
        self.assertIn('rotate(-90)',svg)
        self.assertIn('β',svg)

    def test_active_and_external_inputs_refused(self):
        def wrap(s):
            return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'+s+'</svg>').encode()
        for s in ['<script>1</script>','<image href="https://example.com/a.png"/>',
                  '<rect onclick="alert(1)"/>','<style>@import "a.css";</style>',
                  '<style>text{fill:url(a)}</style>','<foreignObject/>',
                  '<svg viewBox="0 0 1 1"/>','<title><style>body{color:red}</style></title>']:
            with self.subTest(s=s),self.assertRaises(ValueError):
                prepare(wrap(s),89,300)
        with self.assertRaises(ValueError):
            prepare(b'<!DOCTYPE svg>'+SVG,89,300)

    def test_invalid_size_and_aspect_refused(self):
        for width,dpi in [(0,300),(89,0),(500,600)]:
            with self.subTest(width=width,dpi=dpi),self.assertRaises(ValueError):
                prepare(SVG,width,dpi)
        with self.assertRaises(ValueError):
            prepare(SVG.replace(b'height="100"',b'height="200"'),89,300)

    @unittest.skipUnless(os.getenv("AZML_CHROMIUM"),"set AZML_CHROMIUM for optional browser smoke")
    def test_css_unicode_transform_and_preview(self):
        r,png=inspect_rendered(SVG,180,300,os.environ["AZML_CHROMIUM"],
                               os.getenv("AZML_TRUSTED_NO_SANDBOX")=="1")
        self.assertEqual(r["kind"],"svg-rendered")
        self.assertEqual(len(r["texts"]),2)
        self.assertEqual(r["texts"][0]["label"],"Alpha β — 0")
        self.assertEqual(r["skipped"]["hidden"],1)
        self.assertEqual(r["skipped"]["complexText"],1)
        for t in r["texts"]:
            self.assertEqual(t["computedFontSize"],"10px")
            self.assertAlmostEqual(t["size"],106.3,places=3)
        self.assertGreater(r["texts"][1]["box"]["h"],r["texts"][1]["box"]["w"])
        self.assertEqual(r["render"]["previewSHA256"],hashlib.sha256(png).hexdigest())
        self.assertEqual(r["sourceSHA256"],hashlib.sha256(SVG).hexdigest())
        self.assertEqual(struct.unpack(">II",png[16:24]),(2126,1063))
        self.assertGreater(r["marks"][0]["box"]["x"]+r["marks"][0]["box"]["w"],r["canvas"]["width"])
        self.assertEqual(r["fontInspection"]["nonemptyTextRecords"],2)


if __name__=="__main__":
    unittest.main()
