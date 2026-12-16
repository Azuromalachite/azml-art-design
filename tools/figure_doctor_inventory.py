"""Read-only inventory adapters for Figure Doctor (Python 3.10+).

SVG: restricted static XML subset, no rendering, no external references fetched.
Matplotlib: call inspect_figure only on a trusted in-memory Figure in your own
plotting process. The CLI never loads or executes plot scripts or pickle files.
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
from azml_py.io_safe import read_bounded_bytes, sha256_bytes, write_json_lf
from azml_py.svg_safe import MAX_SVG_BYTES as MAX_BYTES, MAX_SVG_DEPTH, MAX_SVG_ELEMENTS, SVG_NS as NS

NUMBER = re.compile(r"[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?(?:px)?\Z")


def number(s):
    if not isinstance(s, str) or not NUMBER.fullmatch(s.strip()):
        raise ValueError("Unsupported SVG length")
    v = float(s.strip().removesuffix("px"))
    if not math.isfinite(v):
        raise ValueError("Nonfinite SVG length")
    return v


def bbox(x, y, w, h):
    vals = [float(v) for v in (x, y, w, h)]
    if not all(math.isfinite(v) for v in vals) or w < 0 or h < 0:
        raise ValueError("Invalid bounds")
    return dict(zip(("x", "y", "w", "h"), vals))


def base(kind, w, h):
    if not all(math.isfinite(v) and 0 < v <= 1e7 for v in (w, h)):
        raise ValueError("Invalid canvas size")
    return {"schemaVersion": 1, "kind": kind,
            "canvas": {"width": w, "height": h}, "texts": [], "marks": [],
            "axes": [], "bars": [], "limitations": []}


def inspect_svg(raw):
    if len(raw) > MAX_BYTES:
        raise ValueError("SVG exceeds size budget")
    s = raw.decode("utf-8-sig", errors="strict")
    # Reject declarations before parsing; do not allow non-UTF-8 declarations.
    if re.search(r"<!\s*(?:DOCTYPE|ENTITY)\b", s, re.I):
        raise ValueError("DTD/entity declarations not supported")
    enc = re.match(r'\s*<\?xml[^>]*encoding\s*=\s*["\']([^"\']+)["\']', s, re.I)
    if enc and enc.group(1).lower() not in ("utf-8", "utf8"):
        raise ValueError("Only UTF-8 SVG supported")
    root = ET.fromstring(s)
    if root.tag != NS + "svg":
        raise ValueError("Expected SVG namespace and root")
    if "viewBox" in root.attrib:
        vals = [number(v) for v in re.split(r"[\s,]+", root.attrib["viewBox"].strip())]
        if len(vals) != 4:
            raise ValueError("Invalid viewBox")
        ox, oy, w, h = vals
    else:
        ox = oy = 0
        w, h = number(root.attrib.get("width")), number(root.attrib.get("height"))
    out = base("svg-estimate", w, h)
    out["sourceSHA256"] = sha256_bytes(raw)
    out["limitations"] = [
        "No SVG rendering; simple ASCII text widths and baseline are approximate, not font metrics.",
        "No CSS cascade, transformations, clipping, paths, strokes, filters, font substitution or scientific artist recovery.",
        "Bounds use viewBox coordinates; physical size and viewport aspect ratio are not verified.",
    ]
    # XML processing instructions are ignored by ElementTree. Refuse geometry
    # when style information can affect the entire tree.
    if re.search(r"<\?xml-stylesheet\b", s, re.I) or any(
        e.tag == NS + "style" for e in root.iter()
    ):
        out["limitations"].append("Stylesheet present: all SVG geometry skipped.")
        return out
    blocked = {"transform", "style", "class", "clip-path", "mask", "filter",
               "opacity", "display", "visibility", "font-size", "font-family",
               "font-weight", "font-style", "text-anchor"}
    skipped = 0
    visited = 0

    def walk(e, depth=0):
        nonlocal skipped, visited
        visited += 1
        if depth > MAX_SVG_DEPTH or visited > MAX_SVG_ELEMENTS:
            raise ValueError("SVG traversal budget exceeded")
        tag = e.tag
        a = e.attrib
        if tag in (NS+"svg", NS+"g"):
            # Root viewBox is handled above; nested viewport is not.
            if (depth and tag == NS+"svg") or blocked.intersection(a):
                skipped += 1
                return
            for child in e:
                walk(child, depth+1)
            return
        if tag in (NS+"title", NS+"desc", NS+"metadata", NS+"defs"):
            return
        # Do not interpret embedded images, links, use, foreignObject, scripts,
        # animation, paths or nested text. No URL is opened.
        if tag not in (NS+"text", NS+"rect", NS+"circle", NS+"ellipse"):
            skipped += 1
            return
        if len(e) or (blocked - {"font-size", "font-family", "text-anchor"}).intersection(a):
            skipped += 1
            return
        if any(k.startswith("on") or "href" in k or k in ("dx","dy","rotate","textLength","lengthAdjust","writing-mode","dominant-baseline","alignment-baseline","baseline-shift") for k in a):
            skipped += 1
            return
        try:
            if tag == NS+"text":
                t = e.text or ""
                if not t.strip() or not t.isascii() or "\n" in t or len(t)>200:
                    skipped += 1
                    return
                if a.get("fill") == "none":
                    return
                x,y,size = number(a.get("x")),number(a.get("y")),number(a.get("font-size"))
                if size<=0:
                    raise ValueError("Nonpositive font size")
                width = .6*size*len(t)
                anchor = a.get("text-anchor","start")
                if anchor not in ("start","middle","end"):
                    raise ValueError("Unsupported anchor")
                x -= {"start":0,"middle":width/2,"end":width}[anchor]
                out["texts"].append({"id":f"text-{visited}","box":bbox(x-ox,y-oy-.8*size,width,size),
                                     "size":size,"precision":"estimated","label":t[:200]})
            else:
                if a.get("fill")=="none" and a.get("stroke","none")=="none":
                    return
                if tag == NS+"rect":
                    x,y=number(a.get("x","0")),number(a.get("y","0"))
                    rw,rh=number(a.get("width")),number(a.get("height"))
                else:
                    cx,cy=number(a.get("cx","0")),number(a.get("cy","0"))
                    rx=number(a.get("r") if tag==NS+"circle" else a.get("rx"))
                    ry=rx if tag==NS+"circle" else number(a.get("ry"))
                    x,y,rw,rh=cx-rx,cy-ry,2*rx,2*ry
                out["marks"].append({"id":f"shape-{visited}","box":bbox(x-ox,y-oy,rw,rh),"precision":"estimated"})
        except ValueError:
            skipped += 1
        if len(out["texts"])>1500 or len(out["marks"])>5000:
            raise ValueError("Inventory budget exceeded")

    walk(root)
    out["limitations"].append(f"{skipped} unsupported element/subtree roots skipped; count is not total omitted descendants.")
    return out


def inspect_figure(fig):
    """Inspect a trusted Matplotlib Figure via Agg at current canvas dimensions.

    Drawing can update layout, tick locators and artist state. Original canvas
    restored in finally. No external plotting script is accepted by CLI.
    """
    import matplotlib
    from matplotlib.backends.backend_agg import FigureCanvasAgg
    from matplotlib.container import BarContainer
    from matplotlib.colors import to_rgba

    previous = fig.canvas
    canvas = FigureCanvasAgg(fig)
    try:
        canvas.draw()
        renderer = canvas.get_renderer()
        w,h = float(fig.bbox.width),float(fig.bbox.height)
        out = base("matplotlib-rendered",w,h)
        out["matplotlibVersion"] = matplotlib.__version__
        out["dpi"] = float(fig.dpi)
        out["limitations"] = [
            "Agg draw of trusted in-memory figure; layout may update. Inspect final export separately.",
            "Selected visible figure/axis texts, ticks, legends and BarContainer rectangles only; not all artists, masks, legends or image data.",
            "Axis-aligned extent is not actual ink outline; overlapping boxes and intentional clipping need review.",
            "Bar extents are artist values, not independently verified source values.",
        ]

        def top(b):
            return bbox(b.x0,h-b.y1,b.width,b.height)

        seen = set()

        def add_text(t):
            if id(t) in seen or not t.get_visible() or not str(t.get_text()).strip() or t.get_alpha()==0:
                return
            seen.add(id(t))
            try:
                b=top(t.get_window_extent(renderer=renderer))
                size=float(t.get_fontsize())*fig.dpi/72
                if not math.isfinite(size) or size<=0:
                    raise ValueError("Invalid text size")
                out["texts"].append({"id":f"text-{len(out['texts'])+1}","box":b,"size":size,"precision":"rendered","label":str(t.get_text())[:200]})
            except (ValueError,TypeError,OverflowError):
                out["limitations"].append("A text artist had unsupported extent/size.")

        for t in fig.texts:
            add_text(t)
        for legend in fig.legends:
            if legend.get_visible():
                for t in [legend.get_title(),*legend.get_texts()]:
                    add_text(t)
        for index,ax in enumerate(fig.axes):
            if not ax.get_visible():
                continue
            aid=f"axis-{index+1}"
            a={"id":aid,"xlim":list(map(float,ax.get_xlim())),"ylim":list(map(float,ax.get_ylim())),
               "xscale":ax.get_xscale(),"yscale":ax.get_yscale(),"box":top(ax.get_window_extent(renderer))}
            def visible_ticks(axis, minor=False):
                lo,hi=sorted(map(float,axis.get_view_interval()))
                ticks=axis.get_minor_ticks() if minor else axis.get_major_ticks()
                return [t for t in ticks if lo-1e-10<=t.get_loc()<=hi+1e-10]

            grids=[t.gridline for axis in (ax.xaxis,ax.yaxis) if axis.get_visible()
                   for t in visible_ticks(axis) if t.gridline.get_visible() and t.gridline.get_alpha()!=0] if ax.axison else []
            alphas=[float(to_rgba(g.get_color(),g.get_alpha())[3]) for g in grids]
            a["grid"]={"visible":len(grids),"maxAlpha":max(alphas,default=0)}
            out["axes"].append(a)
            for t in [ax.title,ax._left_title,ax._right_title,*ax.texts]:
                add_text(t)
            if ax.axison:
                for axis in (ax.xaxis,ax.yaxis):
                    if axis.get_visible():
                        for t in [axis.label,axis.get_offset_text()]:
                            add_text(t)
                        for tick in visible_ticks(axis)+visible_ticks(axis,minor=True):
                            add_text(tick.label1)
                            add_text(tick.label2)
            legend=ax.get_legend()
            if legend is not None and legend.get_visible():
                for t in [legend.get_title(),*legend.get_texts()]:
                    add_text(t)
            for ci,c in enumerate(ax.containers):
                if not isinstance(c,BarContainer) or c.orientation not in ("horizontal","vertical"):
                    continue
                dim="y" if c.orientation=="vertical" else "x"
                for bi,p in enumerate(c.patches):
                    if not p.get_visible() or p.get_alpha()==0:
                        continue
                    start,extent=(p.get_y(),p.get_height()) if dim=="y" else (p.get_x(),p.get_width())
                    start,extent=float(start),float(extent)
                    if not all(map(math.isfinite,(start,extent))):
                        out["limitations"].append("A nonfinite bar artist was skipped.")
                        continue
                    try:
                        b=top(p.get_window_extent(renderer))
                    except (ValueError,TypeError,OverflowError):
                        b=None
                    out["bars"].append({"id":f"{aid}-container-{ci+1}-bar-{bi+1}","axis":aid,"dimension":dim,"start":start,"extent":extent,"box":b})
        if len(out["texts"])>1500 or len(out["axes"])>1500 or len(out["bars"])>5000:
            raise ValueError("Inventory budget exceeded")
        return out
    finally:
        fig.set_canvas(previous)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("svg",type=Path)
    p.add_argument("--out",type=Path,help="Optional new output JSON path (written UTF-8 LF)")
    args=p.parse_args()
    try:
        raw=read_bounded_bytes(args.svg,MAX_BYTES)
    except ValueError as exc:
        p.error(str(exc))
    inv=inspect_svg(raw)
    if args.out:
        try:
            write_json_lf(args.out,inv)
        except FileExistsError:
            p.error("Output path already exists")
    else:
        print(json.dumps(inv,allow_nan=False,indent=2))


if __name__=="__main__":
    main()
