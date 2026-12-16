"""Unit and negative-control tests for shared tools/azml_py primitives and CLI regressions."""
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))

from azml_py.color import contrast_ratio, luminance
from azml_py.io_safe import dump_json, load_json_strict, read_bounded_bytes, sha256_bytes, write_json_lf
from azml_py.svg_safe import (
    MAX_SVG_BYTES,
    MAX_SVG_DEPTH,
    decode_svg_text,
    iter_bounded_elements,
    parse_bounded_svg,
    parse_root_length_px,
    parse_viewbox,
    serialize_svg,
)
import figure_doctor_render


class AzmlPyCommonTests(unittest.TestCase):
    def test_strict_json_rejects_duplicates_nonfinite_and_deep_nesting(self):
        self.assertEqual(load_json_strict(b'{"a": 1}'), {"a": 1})
        self.assertEqual(dump_json({"b": 1, "a": 2}), b'{\n  "a": 2,\n  "b": 1\n}\n')
        with self.assertRaisesRegex(ValueError, "Duplicate JSON key"):
            load_json_strict(b'{"a": 1, "a": 2}')
        with self.assertRaisesRegex(ValueError, "Non-finite"):
            load_json_strict(b'{"a": NaN}')
        deep = b'{"a":' * 1500 + b"1" + b"}" * 1500
        with self.assertRaisesRegex(ValueError, "nesting depth"):
            load_json_strict(deep)

    def test_bounded_read_limits_empty_file_and_lf_writer(self):
        with tempfile.TemporaryDirectory() as d:
            empty = Path(d) / "empty.bin"
            empty.write_bytes(b"")
            self.assertEqual(read_bounded_bytes(empty, 0), b"")

            p = Path(d) / "data.json"
            write_json_lf(p, {"ok": True})
            raw = read_bounded_bytes(p, len(p.read_bytes()))
            self.assertNotIn(b"\r\n", raw)
            self.assertTrue(raw.endswith(b"\n"))
            with self.assertRaisesRegex(ValueError, "Input budget exceeded"):
                read_bounded_bytes(p, 4)
            with self.assertRaisesRegex(ValueError, "Invalid byte limit"):
                read_bounded_bytes(p, -2)
            with self.assertRaisesRegex(ValueError, "Invalid byte limit"):
                read_bounded_bytes(p, True)
            with self.assertRaises(FileExistsError):
                write_json_lf(p, {"ok": False})

    def test_svg_decode_streaming_parse_viewbox_lengths_and_serialize(self):
        # BOM + valid UTF-8 xml declaration accepted
        bom_svg = b'\xef\xbb\xbf<?xml version="1.0" encoding="utf-8"?><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50"><g id="a"><rect id="b" width="10" height="10"/></g><text id="c" x="1" y="2">hi</text></svg>'
        root = parse_bounded_svg(bom_svg, forbid_comments=True, forbid_cdata=True)
        self.assertEqual(parse_viewbox(root), [0.0, 0.0, 100.0, 50.0])
        ids = [e.attrib.get("id") for e, _d in iter_bounded_elements(root) if "id" in e.attrib]
        self.assertEqual(ids, ["a", "b", "c"])

        # serialize_svg works without mutating global ET._namespace_map
        before_ns = dict(ET._namespace_map)
        out_str = serialize_svg(root, encoding="unicode")
        out_bytes = serialize_svg(root, encoding="utf-8")
        self.assertTrue(out_str.startswith('<svg xmlns="http://www.w3.org/2000/svg"'))
        self.assertTrue(out_bytes.startswith(b'<svg xmlns="http://www.w3.org/2000/svg"'))
        self.assertEqual(dict(ET._namespace_map), before_ns)

        # Reject non-UTF-8 encoding, DOCTYPE, ENTITY, stylesheet PI, comments, CDATA, size cap
        with self.assertRaisesRegex(ValueError, "UTF-8"):
            decode_svg_text(b'<?xml version="1.0" encoding="ISO-8859-1"?><svg/>')
        with self.assertRaisesRegex(ValueError, "DTD/entity"):
            decode_svg_text(b'<!DOCTYPE svg><svg/>')
        with self.assertRaisesRegex(ValueError, "Processing instruction"):
            decode_svg_text(b'<?xml-stylesheet href="a.css"?><svg/>')
        with self.assertRaisesRegex(ValueError, "comments"):
            decode_svg_text(b'<svg><!-- comment --></svg>', forbid_comments=True)
        with self.assertRaisesRegex(ValueError, "CDATA"):
            decode_svg_text(b'<svg><style><![CDATA[text{}]]></style></svg>', forbid_cdata=True)
        with self.assertRaisesRegex(ValueError, "size budget"):
            decode_svg_text(b" " * (MAX_SVG_BYTES + 1))

        # Streaming element and depth caps
        deep = (
            b'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">'
            + b"<g>" * (MAX_SVG_DEPTH + 2)
            + b'<rect x="0" y="0" width="10" height="10"/>'
            + b"</g>" * (MAX_SVG_DEPTH + 2)
            + b"</svg>"
        )
        with self.assertRaisesRegex(ValueError, "depth"):
            figure_doctor_render.prepare(deep, 100, 150)
        with self.assertRaisesRegex(ValueError, "Element/depth"):
            parse_bounded_svg(bom_svg, max_elements=2)

        # Underscore token refused in viewBox; root lengths validated
        bad_vb = ET.fromstring('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1_000 50"/>')
        with self.assertRaisesRegex(ValueError, "viewBox"):
            parse_viewbox(bad_vb)
        self.assertAlmostEqual(parse_root_length_px("72pt"), 96.0)
        self.assertAlmostEqual(parse_root_length_px("25.4mm"), 96.0)
        self.assertAlmostEqual(parse_root_length_px("2.54cm"), 96.0)
        self.assertAlmostEqual(parse_root_length_px("1in"), 96.0)
        for bad_len in ("0", "10em", "9" * 400 + "px", 42):
            with self.assertRaises(ValueError):
                parse_root_length_px(bad_len)

    def test_wcag_contrast_matches_reference(self):
        self.assertEqual(luminance("#000000"), 0.0)
        self.assertEqual(luminance("#FFFFFF"), 1.0)
        self.assertAlmostEqual(contrast_ratio("#000000", "#FFFFFF"), 21.0, places=9)
        self.assertAlmostEqual(contrast_ratio("#202E32", "#F9F8F4"), 13.189, places=2)
        with self.assertRaises(ValueError):
            luminance(123)
        with self.assertRaises(ValueError):
            luminance("#000000\n")

    def test_inventory_cli_out_writes_utf8_lf_and_refuses_overwrite(self):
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
            # Second run to same --out must fail cleanly via argparse (exit 2)
            res2 = subprocess.run([sys.executable, str(script), str(svg), "--out", str(out)], capture_output=True, text=True)
            self.assertEqual(res2.returncode, 2)
            self.assertIn("already exists", res2.stderr)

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
            self.assertEqual(res.returncode, 2)
            self.assertNotIn("AttributeError", res.stderr)
            self.assertIn("Missing supported CVD model declaration", res.stderr)


if __name__ == "__main__":
    unittest.main()
