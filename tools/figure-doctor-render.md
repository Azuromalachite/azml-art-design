# DIAG-RENDER01–03 — controlled SVG rendering pilot

Optional local extension to [Figure Doctor](figure-doctor.md). No new mandatory dependency, hosted CI, stable token, consumer repo or scientific result change. Requires Python 3.10+, Playwright and a compatible local Chromium. Tested with Playwright 1.57.0 / Chromium 144.0.7559.96. Use your own trusted static SVG, not an arbitrary uploaded file. The default Chromium OS sandbox is required; if unavailable, stop or use an already isolated execution environment with explicit trusted-input opt-out. The restricted parser, offline browser context, request aborts and CSP are defense in depth, not a security certification or a general SVG sanitizer.

## Run

```bash
python tools/figure_doctor_render.py figure.svg --width-mm 180 --dpi 300 \
  --inventory render-inventory.json --preview publication-preview.png
node tools/figure-doctor.mjs render-inventory.json --report diagnosis.json --overlay issues.svg
```

Optional `--chromium /path/to/chromium` selects a compatible installed browser; otherwise Playwright uses its configured browser. Install the optional browser dependencies in an isolated local environment, not mandatory research CI. Output paths must be new. Source bytes unchanged. No file upload/network asset fetching. Inventory and preview can contain unpublished information; keep local. The renderer changes the outer viewport to the requested size, preserves source viewBox and aspect (refuses conflicting declared aspect), and rounds to integer raster pixels. At 180 mm/300 DPI width is 2126 px, equivalent to 180.0013 mm. The core uses the actual width from the receipt by default, or an explicitly supplied alternative width for an estimated uniform rescaling. Re-render for other intended widths if layout is viewport-dependent. PNG is a nominal pixel-size proof, not certified physical print or embedded DPI metadata; view/print at explicitly specified physical width. No automatic data correction.

## Coverage

| Bundle | Implemented | Boundary |
|---|---|---|
| RENDER01 | Computed CSS styles and inherited font properties, screen-coordinate transformed AABB for selected text and rect/circle/ellipse | Static trusted subset; unsupported tags/resources refused; no arbitrary CSS security guarantee, clip/mask/filter/defs/use/image or nested SVG support |
| RENDER02 | Unicode plain text, rotated/transformed bounding boxes, font-size times minimum singular screen scale, optional Chromium CDP platform font/glyph-count records | Not true ink bounds, no missing-glyph certification; complex nested text skipped, local font fallback environment-dependent |
| RENDER03 | Explicit width/DPI raster preview, source and preview SHA-256, actual rounded physical dimensions, inventory and diagnostic map | No print proof, CVD or occlusion/contrast certification; scientific axes and data not inferred |

The restricted input is UTF-8 with explicit viewBox, supported static shapes, groups, simple stylesheet/inline styles, plain text and tspan (nested text rendered but not measured). External refs, scripts, events, DTD, processing instructions other than XML declaration, animation-related stylesheet features and unsupported elements refused. Font paths are not inspected. Browser bounding boxes are axis-aligned and may overlap without actual ink collision; strokes, clipping, occlusion, hidden descendants and visual hierarchy need human review. Counts for hidden, complex and invalid selected nodes are explicit; not a census of every SVG feature. A font record may be absent if CDP fails; no implicit pass. Geometry and thresholds use raster coordinate units (small absolute tolerance changes with DPI). Avoid comparing different DPI receipts as if identical. CSS viewport-dependent layout can change with raster size.

## Executed validation (2026-12-16)

- Native Python: four test cases passed, including actual browser CSS/Unicode/rotation/hidden-text/off-canvas fixture, pixel dimensions and digests; tested source blobs `d3c68ba86311f23b50f456555be369eebe5d986f` (adapter) and `6815637d1fd1fc087076020aa490053ea8f0acf1` (tests) matched local copies. The default sandbox could not start in the isolated root-run environment; used explicit trusted-no-sandbox for local trusted fixtures only. Initial namespace serialization failure fixed; a batch timeout split the seven-plate replay into two batches.
- Exact committed core read-back in JS isolate: rendered receipt width default and malformed-width refusal passed; existing 22-case authored benchmark remains 19 expected detected, zero extra/missed occurrences. Native Node CLI/IO and full existing core suite not run; no claim of end-to-end native CLI integration.
- Real read-only pilot: seven retained Foldometry OBS-R10 SVGs from workflow artifact 16904284942, all source SHA-256 matched its receipt. At 180 mm/300 DPI each preview 2126×1503 px, all 21 texts per plate recovered (147/147, versus 133/147 in the old restricted adapter); CDP returned nonempty font records for all 147. Independently applied existing text-box overlap and size thresholds to measured geometry: zero pairwise overlaps flagged, 140/147 below 7 pt. One actual preview visually inspected. This confirms typography risk but not full journal readiness; no source replay or scientific changes. No private source figures or previews committed to AZML. The other three consumer figures from DIAG-REAL remain unrendered in this bundle; CSS/rotation support tested on synthetic fixture, not those exact SVGs.

```bash
AZML_CHROMIUM=/path/to/chromium python -m unittest discover -s tools -p 'test_figure_doctor_render.py' -v
node --test tools/figure-doctor.test.mjs
node --test tools/core.test.mjs
```

Without AZML_CHROMIUM, browser test is explicitly skipped; preflight tests still run. Only within an independently isolated execution environment for known trusted input can an operator set AZML_TRUSTED_NO_SANDBOX=1 for the test or pass --trusted-no-sandbox for the CLI; do not use it for arbitrary files. Remaining work: native complete CLI smoke, broader real-figure validation, complex SVG/clip support under a reviewed security model, verified print layout, independent human evaluation. No promotion or consumer deployment.
