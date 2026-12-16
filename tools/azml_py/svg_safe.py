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
_XML_DECL = re.compile(r"\A\s*<\?xml\s+([^?>]*)\?>")


def decode_svg_text(raw: bytes, *, forbid_comments: bool = False, forbid_cdata: bool = False) -> str:
    need(len(raw) <= MAX_SVG_BYTES, "SVG exceeds size budget")
    text = raw.decode("utf-8-sig", errors="strict")
    if re.search(r"<!\s*(DOCTYPE|ENTITY)\b", text, re.I):
        raise ValueError("DTD/entity declaration refused")
    # Permit only a lowercase <?xml ...?> declaration at document start, and only UTF-8.
    m = _XML_DECL.match(text)
    rest = text[m.end():] if m else text
    if "<?" in rest:
        raise ValueError("Processing instruction refused")
    if m:
        enc = re.search(r'encoding\s*=\s*["\']([^"\']+)["\']', m.group(1), re.I)
        if enc and enc.group(1).lower() not in ("utf-8", "utf8"):
            raise ValueError("Only UTF-8 SVG supported")
    if forbid_comments and "<!--" in text:
        raise ValueError("Active XML or comments refused")
    if forbid_cdata and "<![CDATA[" in text:
        raise ValueError("CDATA refused")
    return text


class _BoundedTreeBuilder(ET.TreeBuilder):
    def __init__(self, max_elements: int, max_depth: int):
        super().__init__()
        self._max_elements = max_elements
        self._max_depth = max_depth
        self._count = 0
        self._depth = -1

    def start(self, tag, attrs):
        self._depth += 1
        self._count += 1
        if self._count > self._max_elements or self._depth > self._max_depth:
            raise ValueError("Element/depth budget exceeded")
        return super().start(tag, attrs)

    def end(self, tag):
        elem = super().end(tag)
        self._depth -= 1
        return elem


def parse_bounded_svg(
    raw: bytes,
    *,
    forbid_comments: bool = False,
    forbid_cdata: bool = False,
    max_elements: int = MAX_SVG_ELEMENTS,
    max_depth: int = MAX_SVG_DEPTH,
) -> ET.Element:
    """Decode and parse SVG while enforcing element and nesting-depth caps during parse."""
    text = decode_svg_text(raw, forbid_comments=forbid_comments, forbid_cdata=forbid_cdata)
    parser = ET.XMLParser(target=_BoundedTreeBuilder(max_elements, max_depth))
    try:
        parser.feed(text)
        root = parser.close()
    except ET.ParseError as exc:
        raise ValueError(f"Malformed SVG XML: {exc}") from exc
    need(isinstance(root, ET.Element), "Missing SVG root element")
    return root


def parse_viewbox(root: ET.Element) -> list[float]:
    need(root.tag == SVG_NS + "svg" and "viewBox" in root.attrib, "Explicit SVG viewBox required")
    tokens = re.split(r"[\s,]+", root.attrib["viewBox"].strip())
    need(len(tokens) == 4 and all("_" not in tok for tok in tokens), "Invalid viewBox")
    vals = [float(x) for x in tokens]
    need(all(map(math.isfinite, vals)) and 0 < vals[2] <= 1e7 and 0 < vals[3] <= 1e7, "Invalid viewBox")
    return vals


def parse_root_length_px(value: str) -> float:
    need(isinstance(value, str), "Unsupported root length")
    m = re.fullmatch(r"(\d+(?:\.\d+)?)(px|pt|mm|cm|in)?", value.strip())
    need(bool(m), "Unsupported root length")
    px = float(m[1]) * _UNIT_PX[m[2]]
    need(math.isfinite(px) and px > 0, "Unsupported root length")
    return px


def iter_bounded_elements(root: ET.Element, *, max_elements: int = MAX_SVG_ELEMENTS, max_depth: int = MAX_SVG_DEPTH):
    """Iterative pre-order DFS traversal enforcing element and nesting-depth caps."""
    stack = [(root, 0)]
    count = 0
    while stack:
        elem, depth = stack.pop()
        count += 1
        need(count <= max_elements and depth <= max_depth, "Element/depth budget exceeded")
        yield elem, depth
        stack.extend((child, depth + 1) for child in reversed(list(elem)))


def serialize_svg(root: ET.Element, *, encoding: str = "unicode"):
    uri = SVG_NS[1:-1]
    prev = ET._namespace_map.get(uri)
    ET.register_namespace("", uri)
    try:
        return ET.tostring(root, encoding=encoding)
    finally:
        if prev is None:
            ET._namespace_map.pop(uri, None)
        else:
            ET._namespace_map[uri] = prev
