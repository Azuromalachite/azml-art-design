# AZML Figure Doctor — experimental pilot v0.1

A local, read-only diagnostic companion to the [scientific handbook](../style/scientific-handbook.md), [visual foundations](../style/visual-foundations.md), and existing production checks. It identifies specific risks, records evidence and limitations, and proposes reversible remedies. It neither assigns an aesthetic score nor certifies publication readiness. No additional hosted CI, dependencies for SVG/core, or automatic corrections. Python 3.10+ and Node 20+; Matplotlib optional and already installed in the plotting environment.

## Optional rendered SVG pilot (DIAG-RENDER01–03)

See [controlled SVG rendering](figure-doctor-render.md) for trusted static SVGs with computed CSS, Unicode, transforms, browser text bounds, platform font reports and a nominal publication-size PNG preview. The restricted non-rendering adapter below remains the default for simple static inspection; the optional renderer has its own input and isolation boundaries.

## Optional semantics and color-vision pilot (DIAG-SEM01–04 + DIAG-CVD01–03)

See [scientific semantics and color-vision diagnostics](figure-doctor-semantics-cvd.md) for optional inventory-bound interval, count, legend and claim checks, Machado endpoint simulations, categorical pairwise screening and local PNG preview generation. Absent declarations remain not-evaluated. No statistical or accessibility certification is claimed.

## Optional correction proposals (DIAG-FIX01–04)

See [review-only correction proposals](figure-doctor-fix.md) for selected neutral-text font-size/contrast changes, separately rendered candidate previews, digest-bound structural and geometry verification, and explicit operator review receipts. The original figure and scientific evidence are never overwritten. Unsupported or scientific changes remain manual.

## Start with the evidence you have

For a simple static SVG (no browser, no execution of the SVG):

```bash
python tools/figure_doctor_inventory.py figure.svg --out inventory.json
node tools/figure-doctor.mjs inventory.json --width-mm 90 --report diagnosis.json --overlay issues.svg [--cvd-swatches swatches.svg]
```

Use new output paths; report and overlay writes refuse existing paths. The inventory contains local text snippets, coordinates and other potentially unpublished information. Keep it local unless disclosure is approved. The overlay is a transparent, numbered coordinate map, not a copy of the source figure. Align its viewBox with the original in a trusted editor. Unlocated findings remain in JSON; overlapping annotations may require separate inspection. Do not open unknown SVG in an active renderer merely for diagnosis. The source file is never modified.

Static SVG support is deliberately narrow: UTF-8 XML, SVG namespace, simple viewBox or unitless/px canvas, untransformed ASCII text with explicit font size and coordinates, simple rect/circle/ellipse bounds. DTD/entities refused. Unsupported subtrees (including CSS stylesheets, transforms, nested viewports, masks, filters, paths, complex text and images) are skipped, not interpreted or fetched. The geometry is approximate. Typical Matplotlib SVG exports contain features outside this subset; use the Matplotlib adapter instead. Arbitrary SVG/PDF/PNG rendering or OCR is not implemented.

For a figure you create in your trusted Python plotting process, make the AZML tools directory importable (e.g. local PYTHONPATH), then:

```python
import json
from pathlib import Path
from figure_doctor_inventory import inspect_figure

# fig is your already-created Matplotlib Figure, before or after saving.
inventory = inspect_figure(fig)
with Path("inventory.json").open("x", encoding="utf-8") as f:
    json.dump(inventory, f, allow_nan=False, indent=2)
```

The adapter draws with Agg, restores the previous canvas, and reads selected visible texts, current axes/limits/scales, major gridlines and BarContainer rectangles. Drawing can update layout, locators or other artist state; use only a trusted figure, preferably a disposable copy of your workflow output. No CLI script or pickle execution. Final exported geometry may differ (especially tight bounding boxes, different renderer, fonts or DPI). Text bounds are axis-aligned extents, not ink outlines. Scatter/line artists, error bars, raster images, arbitrary annotations and every nested artist are not comprehensively audited.

## Scientific evidence manifest (optional)

Bind declarations to the exact inventory bytes, not just the filename. Compute SHA-256 locally, e.g. Python hashlib.sha256(Path("inventory.json").read_bytes()).hexdigest(). Save a separate JSON declaration with that digest. Example minimal manifest; replace the placeholder with actual information:

```json
{
  "schemaVersion": 1,
  "inventorySHA256": "REPLACE_WITH_64_HEX_DIGEST",
  "units": "arbitrary units",
  "denominator": "3 planned observations",
  "uncertainty": "Illustrative data; no inferential interval"
}
```

```bash
node tools/figure-doctor.mjs inventory.json --manifest figure-evidence.json --width-mm 90 --min-text-pt 7
```

Additional optional fields (see the executable benchmark fixture for complete examples):

- palette: relationship, colors (#RRGGBB array), direction (increasing/decreasing for sequential) or redundantEncoding (boolean for categorical). Diverging/cyclic/none are not numerically audited by this pilot. This is a declared palette, not extracted pixels.
- textPairs: id, foreground, background, each explicit opaque RGB. No alpha compositing or inferred background.
- comparisonGroups: dimension x/y, axes array of actual inventory axis IDs. Only declared comparable axes are tested. Ordered limits and scale type checked, not custom transformations.
- areaMarks: id, value (nonnegative), area (nonnegative). Checks ratios in the declaration, not inferred circle radii from SVG.
- observations: source and display arrays with unique id, state, evidence and value (finite number or null), plus limit for below_detection; planned and observedNumeric integer counts. Explicit complete one-to-one ledger including missing/excluded/refused records is required for this particular rule. It does not handle aggregates or approved filtering; do not coerce these to a one-to-one representation. Observed numeric excludes predicted numeric and censored rows. See CORE04 states. No independent proof that the display ledger corresponds to pixels.
- expectedBars: id (actual inventory bar ID), extent (expected signed artist width/height, not endpoint). Mapping and units are supplied by the analyst; no inference of source values.
- imagePanel: true, physicalScale, imageProcessing: disclosure presence only.

No manifest is required to obtain geometry findings. Missing evidence leaves rules not evaluated; no implicit pass. A digest binds the input declaration to an inventory, not the truth of its claims. Keep real data provenance and figure source separately.

## DIAG01–10: rule inventory and coverage

Source IDs H01–H10 and S01–S10 refer to the [historical register](../collections/pov-foundations-sources.md) and [modern register](../collections/pov-core-sources.md). Exact thresholds are pilot engineering decisions, not Nature Methods standards. They are intended to trigger review, not to establish perceptual performance.

| Rule | Inspected quantity / evidence | Classification |
|---|---|---|
| GEO-001 (H10) | Selected text box intersection >1 square unit and >5% of smaller box | Warning for rendered; advisory for estimate |
| GEO-002 (H06) | Selected text/shape bounds outside canvas, excluding small tolerance | Warning for rendered text; advisory for estimate/shape |
| TYP-001 (H08) | Uniform scale to user-selected final width, below configurable 7 pt starting threshold | Advisory |
| COL-001 (S05) | Luminance direction reversals in declared ordered RGB samples | Warning; not perceptual uniformity |
| COL-002 (S06) | Simple red/green RGB dominance heuristic without declared redundant cue | Warning; not CVD simulation |
| COL-003 (S06) | Declared opaque text/background contrast <4.5:1 | Advisory; not final-render accessibility |
| NAV-001 (H09) | Explicit comparison group differs in scale/limits | Warning; not all axis transforms |
| NAV-002 (H09) | At least five major gridlines and max alpha >0.45 | Advisory heuristic; no contrast model |
| ENC-001 (H01) | Declared area/value ratio inconsistency | Error in declarations |
| ENC-002 (H01/S01) | Linear zero-origin bar has zero outside visible axis range | Warning; log/floating bars excluded |
| ENC-003 (S04) | Declared unavailable state contains numeric value, numeric state lacks finite value, or censoring limit missing | Error in declarations |
| EVD-001 (S01/S04) | Declared complete source/display ID, state, value, limit, evidence or denominator mismatch | Error in declarations |
| EVD-002 (S01/S03) | Units, denominator or uncertainty disclosure missing | Advisory |
| EVD-003 (S01) | Explicit expected bar extent differs from artist inventory | Error conditional on declared mapping |
| IMG-001 (S07) | Declared image panel lacks physical scale or processing disclosure | Advisory |
| SAL-001 (H04/S02) | Reader task, salience and relevance | Human review only |
| LAY-001 (H06/H07) | Reading order, whitespace, alignment and layout | Human review only |
| SEM-001 (S01/S03/S04) | Declared uncertainty interval kind, level, construction, independent unit, or omission reason | Warning in declarations |
| SEM-002 (S04) | Declared group counts, numerator, denominator, and proportion arithmetic | Error in declarations |
| SEM-003 (S01/S03/S06/H10) | Declared mark-to-legend key mapping, evidence kind, and unavailable states | Warning in declarations |
| SEM-004 (S03/S04/S07) | Declared claim source, evidence kind isolation, and comparison reference | Warning in declarations |
| SEM-005 (S04) | Declared equivalence bounds, interval, and decision method | Warning in declarations |
| CVD-001 (S06; Machado2009) | Full-severity Machado endpoint & grayscale D65 CIELAB screening distance | Warning in declarations |
| CVD-002 (S06) | Pair-specific non-color cue declarations for close color pairs | Advisory in declarations |
| CVD-003 (S06; Machado2009) | Simulated foreground/background WCAG contrast under CVD conditions | Advisory in declarations |

Every finding has rule ID, numbered message, level, evidence basis, source, remedy and optional location. Coverage explicitly separates evaluated-with-limits, not-evaluated and human-review. There is no automatic clean bill of health. Report exit status: 0 no error-level findings (warnings/advisories may remain), 1 error-level findings, 2 invalid input/IO failure. Inspect JSON in all cases. Input budgets: SVG 4 MiB, JSON 8 MiB, 1,500 text/axis records, 5,000 marks/bars, 1,000 findings; inspect smaller panels when budget exceeded. Pairwise geometry is quadratic in bounded text count. Output overlay excludes the original SVG, external assets or active content.

## Verification and limitations

```bash
node --test tools/figure-doctor.test.mjs
node tools/figure-doctor-benchmark.mjs
python -m unittest discover -s tools -p 'test_figure_doctor*.py'
node --test tools/core.test.mjs
```

The deterministic benchmark contains 22 authored normalized inventories, five clean/legitimate-exception controls, and 19 planted rule occurrences across 15 automatic rules (including joint defects). Read-back core and benchmark functions executed in a JS isolate: 19 detected, zero missed, zero extra rule occurrences. Five committed JS test bodies passed in an assertion harness (not native Node CLI/IO integration). Fixture cases are deliberately aligned with the rule definitions; not independent detection accuracy, sensitivity/specificity or biological-figure validation.

Five native Python tests passed using exact committed adapter and test blob copies (adapter 32b2e34a713a8b13c62861fb23d98badbc35c5d4; tests c547524abb0cd90e7731b5ad23cdedca377548be). Matplotlib 3.10.8 Agg exercised actual vertical and horizontal bars, limits, text and original canvas restoration. Tests include unsupported SVG geometry, hidden subtree, UTF-8 XML bounds and DTD rejection. Native Node CLI/IO, full existing suite, final rendered overlays, real journal figures, reader interpretation and independent false-positive benchmarks remain unverified.

Next: native end-to-end smoke, actual figure-family pilot, safe full-render geometry adapter in a controlled environment, independent corpus with human adjudication, rule-specific error analysis. Do not promote thresholds or optional tooling into mandatory consumer CI. Recommendations remain manual and reversible; no data, axes, source code or scientific inference silently changed.
