# Tool reuse — evaluation and integration governance

REUSE01–10 / ATLAS08. Snapshot 2026-12-16. The [Tool Atlas](tool-atlas.md) is a reference collection, not a dependency list. Curation can be merged independently of the experimental Figure Doctor PR stack. Existing custom components are reference implementations until comparable external evidence justifies replacement.

## Decision register

| Work | Candidate / inspected source | Decision now | Acceptance before integration |
|---|---|---|---|
| REUSE01 | [Tool Atlas](tool-atlas.md) | 56 links; nine local-evaluation candidates; no imports | Verify exact release license, version, security, dependencies and local execution |
| REUSE02 | [dartwork-mpl](https://github.com/dartworklabs/dartwork-mpl), [documentation](https://mpl.dartwork.io/) | First geometry candidate; native Figure/Axes and validator documented | Planted/clean geometry controls, raw warning mapping, side effects, runtime, dependency footprint |
| REUSE03 | [journalfig](https://aatila.com/journalfig/api/), [specifications](https://aatila.com/journalfig/specifications/) | Candidate for publisher format profiles; documented source dates | Check primary venue requirements, exact widths/font/export, rcParams restoration, unsupported journal behavior |
| REUSE04 | [Color Buddy](https://github.com/mcnuttandrew/color-buddy), [paper](https://idl.uw.edu/papers/color-buddy) | Prefer reusable palette-lint package over custom generic linting | Inspect package API/license/version, synthetic palettes, rule mapping, offline privacy; no npm package imported |
| REUSE05 | [Colorspacious](https://colorspacious.readthedocs.io/en/latest/reference.html), [DaltonLens](https://github.com/DaltonLens/DaltonLens-Python) | Cross-validate existing Machado endpoint swatches; consider delegating simulation | Match severity/model, sRGB linearization/clipping/rounding, compare tolerance; independent models are sensitivity tests, not expected identical |
| REUSE06 | [adjustText](https://adjusttext.readthedocs.io/en/stable/), [textalloc](https://github.com/ckjellson/textalloc) | Prefer upstream allocation over growing six-candidate educational planner | Preserve all labels or report refusals, source-point association, source coordinates/limits, overlap, occlusion, displacement, runtime and reproducibility |
| REUSE07 | [ReproFig](https://github.com/Jay2owe/ReproFig) | Interoperability candidate; separate public artifact from private evidence | Round-trip IDs/zero/missing/intervals, hashes and plotted mapping, inspect every embedded field and redaction; never execute embedded producer automatically |
| REUSE08 | [pytest-mpl](https://matplotlib.org/pytest-mpl/latest/usage.html) | Adopt opt-in visual regression convention after baseline review | Pin renderer/font/library versions, reviewed baselines, detect planted visual change; no auto baseline regeneration |
| REUSE09 | [VizLinter](https://doi.org/10.1109/TVCG.2021.3114804), [Draco 2](https://idl.uw.edu/papers/draco2), [Visualization Mirages](https://www.tableau.com/research/publications/surfacing-visualization-mirages) | Research-method crosswalk, not runtime import | Specification-native adapters only where appropriate, domain-specific metamorphic tests with predeclared invariants |
| REUSE10 | [Figure Doctor stack through PR #25](https://github.com/Azuromalachite/azml-art-design/pull/25) | Freeze expansion of generic replacement engines, retain fixtures and existing code | Demonstrated equivalent/better coverage, reviewed licensing, regressions, rollback, scientific invariants; remove only in separate reviewed PR |

Documentation/metadata review, not an executed external comparison. Dartwork-mpl, journalfig, Color Buddy, Colorspacious, DaltonLens, textalloc, adjustText, pytest-mpl, ReproFig are nine proposed evaluation candidates; source evidence is listed in the directory. No assertion that newest releases work together, no adoption claims. For additional reference entries, current availability/license/maintenance are unverified.

## Rule crosswalk and ownership

| Problem | External capability to evaluate | AZML responsibility |
|---|---|---|
| GEO/TYP/NAV geometry and physical size | dartwork-mpl, journalfig, native Matplotlib | Normalize findings and provenance, venue context, no hidden data changes |
| COL/CVD palette and color calculation | Color Buddy, Colorspacious, DaltonLens | Scientific color task, evidence-state separation, pair-specific cue declarations |
| Label placement | adjustText, textalloc | Protect association and original values; review placement and unresolved labels |
| ENC graphical specification | VizLinter, Draco | Map only supported specification semantics; preserve limits and purpose |
| SEM/EVD observation and claim semantics | ReproFig offers data/statistic provenance | Reconcile scientific receipts and explicit domain-specific missing/refusal/evidence policies; don't claim unique novelty |
| FIX and regression | Upstream fixers, pytest-mpl | Digest-bound proposal, verify source meaning, human review; not a general safety guarantee |
| Metamorphic testing | Visualization Mirages | Preregister domain transformations and expected scientific invariants; a real sensitivity change is not necessarily a defect |

Retain AZML design language, handbook, rule provenance, local static specimens and scientific contracts. Keep optional external engines outside the core kit. No mandatory package install, external service, MCP or paid CI. No provider code, images, fonts or libraries copied in this bundle. Software license does not grant all content or data rights; check BioIcons/PhyloPic individual asset terms, fonts, hosted-service privacy and scientific release restrictions. New imports require version/hash-pinned environments, license review, documented failure/unsupported states, small trusted fixture runs and explicit human adoption. Avoid downloading/installing packages automatically in agent or consumer pipelines.

## Execution follow-up

See [REUSE-EXEC01–09 execution receipt](tool-reuse-execution.md): exact native baseline reproduced, all nine external comparisons still blocked by acquisition. The [SCIVIS pilot](../tools/scivis.md) separately tests descriptive scientific invariants without adding plotting dependencies.

## Local evaluation

The optional `tools/tool-reuse-probes.py` provides a tiny shared synthetic fixture, version inventory, and opt-in probes. It never installs packages. Use a separately prepared environment with reviewed exact versions. Run one engine per process, without private data or network. The documented candidate APIs may change; a probe failure is recorded, not converted into a pass.

```bash
python tools/tool-reuse-probes.py
python tools/tool-reuse-probes.py --engine dartwork-mpl
python tools/tool-reuse-probes.py --engine journalfig
python tools/tool-reuse-probes.py --engine colorspacious
python tools/tool-reuse-probes.py --engine DaltonLens
python tools/tool-reuse-probes.py --engine adjustText
python tools/tool-reuse-probes.py --engine textalloc
python tools/tool-reuse-probes.py --engine reprofig
```

Baseline: six synthetic points, 180 mm, 150 DPI, 9 pt labels, fixed 0–1 axes. Record per-engine labels, pair intersections >1 square pixel, out-of-axis text boxes, source coordinates/axis limits/width, raw validation output and timing. No actual ink, leader-line or point-occlusion score. Compare multiple independently authored cases before adoption, including intentional overlap and deliberately impossible labeling. A single time measurement is not a speed benchmark. Color probe compares seven original colors and 21 endpoint outputs already recorded in AZML #24; tolerance one 8-bit code value per channel is an engineering check, not perceptual validity. ReproFig probe only checks a tiny source table (not carrier/export privacy); journalfig probe only checks width/style smoke, not compliance. Color Buddy, ReproFig carrier/redaction and pytest-mpl need their own reviewed fixtures. The pytest-mpl example is opt-in:

```bash
# in an isolated env with pytest-mpl installed, use new local baseline directory
python -m pytest tools/test_tool_reuse_visual.py --mpl-generate-path=local-reviewed-baseline
# inspect and approve the actual baseline before comparison
python -m pytest tools/test_tool_reuse_visual.py --mpl --mpl-baseline-path=local-reviewed-baseline
```

Never approve a baseline from the candidate being evaluated without independent inspection. Store fixture receipt and package versions separately; do not commit private data, locally generated baselines or fonts. 

## Executed / not executed

Read-back committed directory code: three test bodies passed in a JavaScript assertion harness (schema/unique IDs and review tiers; combined query/facets/empty result; all 56 static links represented). Seven HTML IDs unique; literal UI ID lookups present. Initial search for color simulation omitted Colorspacious; its task wording corrected in both representations. Actual browser DOM interactions, native Node test runner and existing full core suite not executed. The optional Python probe script itself and pytest-mpl fixture have not been executed end-to-end; baseline reproduced independently as described below.

On 2026-12-16, independent native Matplotlib 3.10.8 / NumPy 2.3.5 baseline reproduction gave 6/6 labels, 5 intersecting pairs, 0 outside axes, 180.0 mm width. This is a baseline fixture sanity check, not executed upstream engine comparison. All eight candidate Python modules absent in the available environment (dartwork_mpl, journalfig, colorspacious, daltonlens, adjustText, textalloc, reprofig, pytest_mpl). Configured pip source could not resolve Colorspacious in a no-dependency download attempt. No dependency installs or package downloads succeeded. Color Buddy not installed or exercised. Probe scripts authored against inspected docs, runtime compatibility pending; no external engine promoted, custom implementation removed, or new CI dispatched. Next: run the probes on a reviewed environment, expand controls, inspect candidate reports, then decide separate adoption PRs.

## Literature leads

- [Linting for Visualization (2018)](https://github.com/mcnuttandrew/vislint_mpl) — historical Matplotlib prototype.
- [VisuaLint](https://doi.org/10.1111/cgf.13975) — localized graphical error annotation.
- [VizLinter](https://doi.org/10.1109/TVCG.2021.3114804) — Vega-Lite diagnosis and fixes.
- [Draco 2](https://idl.uw.edu/papers/draco2) — representation of visualization design knowledge.
- [Surfacing Visualization Mirages](https://arxiv.org/abs/2001.02316) — metamorphic testing applied to visual conclusions.
- [Color Buddy](https://idl.uw.edu/papers/color-buddy) — interactive palette linting and rule explanations.

Publication metadata/abstracts and project descriptions examined; not a full-text review or novelty search. Link from [scientific visualization readings](scientific-visualization.md) and [figure review](../style/figure-review.md).
