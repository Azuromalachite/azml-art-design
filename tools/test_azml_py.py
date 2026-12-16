"""Unit and negative-control tests for shared tools/azml_py primitives and CLI regressions."""
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))

from azml_py.color import contrast_ratio, luminance
from azml_py.io_safe import load_json_strict, read_bounded_bytes, sha256_bytes, write_json_lf
from azml_py.svg_safe import MAX_SVG_DEPTH, decode_svg_text, iter_bounded_elements, parse_viewbox
import figure_doctor_render
import xml.etree.ElementTree as ET


class AzmlPyCommonTests(unittest.TestCase):
    def test_strict_json_rejects_duplicates_and_nonfinite(self):
        self.assertEqual(load_json_strict(b'{"a": 1}'), {"a": 1})
        with self.assertRaisesRegex(ValueError, "Duplicate JSON key"):
            load_json_strict(b'{"a": 1, "a": 2}')
        with self.assertRaisesRegex(ValueError, "Non-finite"):
            load_json_strict(b'{"a": NaN}')

    def test_bounded_read_and_lf_writer(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "data.json"
            write_json_lf(p, {"ok": True})
            raw = read_bounded_bytes(p, 1024)
            self.assertNotIn(b"\r\n", raw)
            self.assertTrue(raw.endswith(b"\n"))
            with self.assertRaisesRegex(ValueError, "Input budget exceeded"):
                read_bounded_bytes(p, 4)
            with self.assertRaises(FileExistsError):
                write_json_lf(p, {"ok": False})

    def test_svg_depth_cdata_and_viewbox_guards(self):
        deep = (
            b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
            + b"<g>" * (MAX_SVG_DEPTH + 2)
            + b'<rect x="0" y="0" width="10" height="10"/>'
            + b"</g>" * (MAX_SVG_DEPTH + 2)
            + b"</svg>"
        )
        with self.assertRaisesRegex(ValueError, "depth"):
            figure_doctor_render.prepare(deep, 100, 150)

        cdata_svg = b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style><![CDATA[text{fill:red}]]></style></svg>'
        with self.assertRaisesRegex(ValueError, "CDATA"):
            decode_svg_text(cdata_svg, forbid_cdata=True)

        root = ET.fromstring('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><rect width="10" height="10"/></svg>')
        self.assertEqual(parse_viewbox(root), [0.0, 0.0, 100.0, 50.0])
        self.assertEqual(len(list(iter_bounded_elements(root))), 2)

    def test_wcag_contrast_matches_reference(self):
        self.assertEqual(luminance("#000000"), 0.0)
        self.assertEqual(luminance("#FFFFFF"), 1.0)
        self.assertAlmostEqual(contrast_ratio("#000000", "#FFFFFF"), 21.0, places=9)
        self.assertAlmostEqual(contrast_ratio("#202E32", "#F9F8F4"), 13.189, places=2)
        with self.assertRaises(ValueError):
            luminance(123)

    def test_inventory_cli_out_writes_utf8_lf(self):
        with tempfile.TemporaryDirectory() as d:
            svg = Path(d) / "in.svg"
            out = Path(d) / "inv.json"
            svg.write_bytes(b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><text x="10" y="20" font-size="10">Hi</text></svg>')
            script = Path(__file__).resolve().parent / "figure_doctor_inventory.py"
            res = subprocess.run([sys.executable, str(script), str(svg), "--out", str(out)], capture_output=True, text=True)
            self.assertEqual(res.returncode, 0, res.stderr)
            raw = out.read_bytes()
            self.assertNotIn(b"\r\n", raw)
            self.assertEqual(json.loads(raw.decode("utf-8"))["sourceSHA256"], sha256_bytes(svg.read_bytes()))

    @unittest.skipUnless(
        importlib.util.find_spec("numpy") and importlib.util.find_spec("PIL"),
        "optional numpy/Pillow required for cvd_preview CLI test",
    )
    def test_cvd_preview_cli_refuses_null_cvd_cleanly(self):
        with tempfile.TemporaryDirectory() as d:
            preview = Path(d) / "p.png"
            preview.write_bytes(b"fake png bytes")
            report = Path(d) / "r.json"
            write_json_lf(report, {
                "kind": "svg-rendered",
                "render": {"previewSHA256": sha256_bytes(preview.read_bytes())},
                "cvd": None,
                "canvas": {"width": 10, "height": 10},
            })
            script = Path(__file__).resolve().parent / "figure_doctor_cvd_preview.py"
            res = subprocess.run([sys.executable, str(script), str(preview), str(report), str(Path(d) / "out")], capture_output=True, text=True)
            # Clean argparse refusal (exit 2) rather than AttributeError traceback (exit 1)
            self.assertEqual(res.returncode, 2)
            self.assertNotIn("AttributeError", res.stderr)
            self.assertIn("Missing supported CVD model declaration", res.stderr)


if __name__ == "__main__":
    unittest.main()
