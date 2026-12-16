"""Shared restricted static SVG parsing, viewBox validation, and safe serialization."""
from __future__ import annotations
import math
import re
import xml.etree.ElementTree as ET
from .io_safe import need

SVG_NS = "{http://www.w3.org/2000/svg}"
MAX_SVG_BYTES = 4 * 1024 * 1024
MAX_SVG_ELEMENTS = 20000
MAX_SVG_DEPTH = 64

_UNIT_PX = {None: 1.0, "px": 1.0, "pt": 96 / 72, "mm": 96 / 25.4, "cm": 960 / 25.4, "in": 96.0}


def decode_svg_text(raw: bytes, *, forbid_comments: bool = False, forbid_cdata: bool = False) -> str:
    need(len(raw) <= MAX_SVG_BYTES, "SVG exceeds size budget")
    text = raw.decode("utf-8-sig")
    if re.search(r"<!\s*(DOCTYPE|ENTITY)\b|<\?(?!xml\s)", text, re.I):
        raise ValueError("DTD/entity or processing instruction refused")
    if forbid_comments and "<!--" in text:
        raise ValueError("Active XML or comments refused")
    if forbid_cdata and "<![CDATA[" in text:
        raise ValueError("CDATA refused")
    return text


def parse_viewbox(root: ET.Element) -> list[float]:
    need(root.tag == SVG_NS + "svg" and "viewBox" in root.attrib, "Explicit SVG viewBox required")
    vals = [float(x) for x in re.split(r"[\s,]+", root.attrib["viewBox"].strip())]
    need(len(vals) == 4 and all(map(math.isfinite, vals)) and 0 < vals[2] <= 1e7 and 0 < vals[3] <= 1e7, "Invalid viewBox")
    return vals


def parse_root_length_px(value: str) -> float:
    m = re.fullmatch(r"(\d+(?:\.\d+)?)(px|pt|mm|cm|in)?", value.strip())
    need(bool(m), "Unsupported root length")
    return float(m[1]) * _UNIT_PX[m[2]]


def iter_bounded_elements(root: ET.Element, *, max_elements: int = MAX_SVG_ELEMENTS, max_depth: int = MAX_SVG_DEPTH):
    """Iterative pre-order traversal enforcing element and nesting-depth caps."""
    stack = [(root, 0)]
    count = 0
    while stack:
        elem, depth = stack.pop()
        count += 1
        need(count <= max_elements and depth <= max_depth, "Element/depth budget exceeded")
        yield elem, depth
        stack.extend((child, depth + 1) for child in reversed(list(elem)))


def serialize_svg(root: ET.Element, *, encoding: str = "unicode"):
    ET.register_namespace("", SVG_NS[1:-1])
    return ET.tostring(root, encoding=encoding)
