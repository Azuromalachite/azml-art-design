# DIAG-SEM01–04 + DIAG-CVD01–03 — scientific semantics and color-vision pilot

Experimental opt-in extension to [Figure Doctor](figure-doctor.md), stacked on the controlled-renderer pilot. No new hosted workflows, mandatory dependency, stable token or consumer code change. Grounded in [modern source register](../collections/pov-core-sources.md) S01, S03, S04, S06 and S07 and historical H10. These are AZML engineering contracts, not publisher requirements or a claim of automatic scientific validation.

## Evidence contract

Use the normal inventory-bound manifest (schemaVersion 1, exact inventorySHA256). Add optional "semantics" and "cvd" objects, each with version 1. Absent sections remain not-evaluated. All findings have declaration/simulation evidence basis; they do not infer scientific truth or recover semantics from images. Existing geometry and evidence rules remain unchanged. A minimal complete example of the new fields follows (add the existing top-level digest, units, denominator and uncertainty fields):

```json
{
  "semantics": {
    "version": 1,
    "uncertainty": [
      {"id":"slope","kind":"confidence","level":0.95,"method":"assembly-cluster bootstrap","independentUnit":"assembly","shown":true,"source":[0.2,0.8],"display":[0.2,0.8]}
    ],
    "groups": [
      {"id":"cohort","unit":"specimen","planned":10,"observed":7,"missing":1,"excluded":1,"notApplicable":1,"numerator":3,"denominator":7,"basis":"observed","proportion":0.42857142857142855}
    ],
    "keys": {
      "marks":[{"id":"m1","key":"obs","evidence":"observed","state":"measured"}],
      "legend":[{"id":"obs","label":"Observed","evidence":"observed","state":"measured"}]
    },
    "claims":[{"id":"result","evidence":"observed","intent":"descriptive","source":"local receipt ID","disclosure":"retrospective conditional estimate"}]
  },
  "cvd": {
    "version":1,
    "deltaEThreshold":10,
    "groups":[{"id":"classes","categories":[
      {"id":"a","label":"A","color":"#0072B2","cues":{"shape":"circle"}},
      {"id":"b","label":"B","color":"#D55E00","cues":{"shape":"square"}}
    ]}],
    "textPairs":[{"id":"count","foreground":"#FFFFFF","background":"#D97724"}]
  }
}
```

SEM01: interval kinds confidence, credible, prediction, sd, sem, quantile, range, none; identify level when applicable, method, independent unit, reason if not shown. For none declare shown=false and reason. Optional finite ordered source and display endpoints must agree when both supplied; displayed bounds required if source bounds supplied and interval declared shown. No calculation of confidence coverage, normality, independence or statistical validity. Disclose external/table-only intervals by reason; legitimate descriptive/individual data may have no interval.

SEM02: mutually exclusive planned categories observed/missing/excluded/notApplicable, integer count ledger, denominator basis planned/observed/eligible (eligible excludes excluded/notApplicable; includes missing), numerator is subset of observed. Proportion is a fraction not percent; null for zero denominator. Does not support weighted counts, overlapping sets, censored/complex study populations, or independent proof of eligibility. Use existing observations ledger or explicit study-specific methods for such cases.

SEM03: unique IDs for declared mark/legend rows, evidence types observed/predicted/simulated/illustrative, optional observation state matching the handbook (state must agree on each mapped pair). Reference-only legend entries may be unused. Distinct legend label strings; repeated categories with intentional alternate legend semantics need review. No OCR/artist extraction.

SEM04: explicit claim intent descriptive/comparative/equivalence/causal/prediction; source and disclosure; comparison reference; flag declaration of non-observed evidence as observed. Causal justification prompts human review, not causal inference. Equivalence requires prespecified ordered bounds, ordered interval, probability level, and named method; a declared interval outside the declared bounds is inconsistent with this contract. Does not adjudicate whether the chosen interval/method/level is appropriate.

## CVD01–03 model and interpretation

Source: Machado, Oliveira & Fernandes (2009), [A physiologically-based model for simulation of color vision deficiency](https://doi.org/10.1109/TVCG.2009.113), IEEE TVCG 15:1291–1298. Full-severity coefficients cross-checked against [palettecore R/cvd.R](https://rdrr.io/cran/palettecore/src/R/cvd.R); original author supplement URL was inaccessible in this session. Numerical constants used, original implementation written for AZML. No partial-severity interpolation claimed. Linearize sRGB, multiply by the published severity-1 matrices, clip to display gamut, encode sRGB. Grayscale uses relative luminance; not a CVD condition. Report pre-clamp gamut excursion. Pairwise distance is Euclidean CIELAB with D65 whitepoint on clipped unquantized linear RGB (not CSS D50 Lab or CIEDE2000). Reference sRGB: [W3C specification](https://www.w3.org/Graphics/Color/srgb). Threshold DeltaE76 <10 is an adjustable AZML screening heuristic, not validated recognition accuracy or a WCAG criterion. Numerical result may differ from other simulators. Text contrast 4.5:1 is also an advisory for declared opaque pairs only.

CVD01: normal, protanopia, deuteranopia, tritanopia, grayscale swatches with explicit model and colors. CVD02: all unordered pairs within each declared group; flag close colors without a distinct same-channel declared non-color cue; if cue exists retain advisory requiring visual inspection rather than passing. Supported cues shape/pattern/line/directLabel. Do not treat different cue-channel names as evidence of a distinguishing cue. CVD03: simulated contrast, local SVG swatch sheet, optional local raster previews with same report coefficients. The swatch sheet is not a simulation of the complete figure. No automatic palette replacement, accessibility certification, or proof of individual perception.

```bash
node tools/figure-doctor.mjs render-inventory.json --manifest figure-evidence.json \
  --report diagnosis.json --cvd-swatches palette-simulations.svg
python tools/figure_doctor_cvd_preview.py publication-preview.png diagnosis.json new-cvd-directory
```

Use new paths. Optional raster helper needs Pillow and NumPy in an isolated local environment; accepts only trusted hash-matched RGB PNG from rendered SVG receipt with no ICC profile, max 20M pixels, assumes sRGB, simulates opaque raster including actual rendered blending, returns four PNGs and digest receipt. Report digest records coefficient provenance as supplied; no signed attestation. Pixel gamut-clipping count uses 1e-6 tolerance; swatch excursion reports raw float. No image uploaded. Input and report can contain private evidence. Inspect final size and actual marks, text, patterns and legend; simulation changes pixels only in derived previews.

## Verified results, 2026-12-16

Five committed JS test bodies executed in a JS isolate assertion harness. Passed: clean controls, ten planted semantic mutations, valid eligible/zero-denominator controls, reference-only legend, known matrix endpoints, gamut clipping, distance symmetry/identity controls as tested, pair-specific cue behavior, contrast, optional integration and previous 22-fixture benchmark (19 detected, 0 missed, 0 extra). Native Node CLI and complete original suite not executed. New automatic rules SEM-001–005, CVD-001–003 (25 total registry rules including two prior human-review rules). No independent estimate of real-figure diagnostic accuracy.

Native Python raster CLI smoke on exact committed blob 06ed893e2970b7032d5efb0fc10a0f74e48ef25f: 12 cross-language swatch RGB values matched, four 6×1 synthetic PNGs written with matching hashes and dimensions; mismatched source digest rejected with exit 2 and no output directory. NumPy 2.3.5, Pillow 12.3.0. This is a small fixture smoke, not a real-image rendering benchmark.

Read-only palette-only audit: exact PINDR GPA Fig.8 SVG blob 3b542d5e8a390165cb366e2aff86ae283a13a080, revision 1d2e6d0d4249f03b0b81e35d3d8066a2f8d150f7. Four extracted colors A #1B7F6E, B #3D6FA8, C #D97724, D #B93B3B. For color-only hypothetical declarations, A/B close in tritanopia (DeltaE76 9.55) and grayscale (1.78), A/D grayscale (3.79), B/D grayscale (2.01). White on C contrast 3.17 normal, 3.81 protanopia, 2.86 deuteranopia, 3.21 tritanopia, 3.17 grayscale. This is not a rendered figure audit: actual cue redundancy varies by panel, A/B threshold is borderline, and no real PNG simulation or reader validation was done. No consumer change or PR comment in this bundle.

Remaining work: native Node/IO and existing suite, full real-raster simulations, actual mark/legend and contrast extraction, independent CVD models and reader tests, validated thresholds and consumer-specific data adapters. Do not use automatic findings as universal publishing gates.
