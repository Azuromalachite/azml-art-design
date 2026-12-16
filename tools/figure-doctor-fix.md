# DIAG-FIX01–04 — reversible correction proposals

Experimental local extension to [Figure Doctor](figure-doctor.md), stacked on the semantic/CVD pilot. Fix is deliberately narrower than diagnose. Only presentation changes to explicitly selected neutral text are supported; the original SVG and evidence receipt are never overwritten. It is not a general SVG editor, scientific data repair tool, or automatic release gate.

| Package | Implementation |
|---|---|
| FIX01 | Explicit policy, exact source/inventory/report/evidence digests, bounded proposal rules |
| FIX02 | Separate editable candidate SVG and before/after publication-size renders through existing renderer |
| FIX03 | Deterministic replay, protected XML digest, unchanged text identities and simple mark geometry, targeted improvement and new-geometry-finding checks |
| FIX04 | Blocked or ready-for-human-review state, explicit operator review receipt, no automatic application |

## Supported corrections

- Font-size: an exact TYP-001 finding on selected plain text with an explicit numeric font-size attribute. Increase toward selected final-size threshold plus 0.05 pt (round up to .001 SVG units), refusing increases above 2x. Recompose manually when necessary.
- Neutral text contrast: explicit hex fill and analyst-declared opaque flat background, opaque unstroked text. If normal contrast is below 4.5:1, choose black or white maximizing the declared ratio. Category colors and data marks cannot be targets. This is **declared normal contrast**, not a rendered/CVD contrast guarantee.
- Manual only: all changes to scientific values, labels, units, axis limits/transforms, uncertainty, data-mark geometry, category/evidence encodings, interpolation, observations, denominators, layout/label moves, and opacity of plot/grid marks. No automatic palette replacement or scientific repair.

Trusted static SVG subset only: explicit viewBox, no CSS classes/stylesheets/inline styles, comments, complex nested text, images, external assets, active SVG, clipping/masks/filters or unsupported tags. Root/group inheritance may exist; select only plain neutral text whose explicit attributes are eligible. Original byte stream remains immutable; candidate XML is reserialized and need not be byte-identical except for the protected structural content. Source tree element order, tag names, text, tails and all attributes except exact authorized attribute pairs are hashed. The caller attests neutral text role and background; those claims are not inferred from pixels. No universal safe-edit claim.

## Workflow

Use a reviewed local checkout. First render at intended physical width, then produce a **geometry-only** diagnostic report (no manifest; separately run semantic/CVD checks as needed).

```bash
python tools/figure_doctor_render.py figure.svg --width-mm 89 --dpi 300 \
  --inventory before.json --preview before.png
node tools/figure-doctor.mjs before.json --report before-report.json
```

Select exact renderer text IDs and complete labels from before.json. Create policy.json (version 1). Replace digest placeholders with SHA-256 of exact original SVG and evidence receipt bytes. The evidence may be an immutable local scientific receipt; for a synthetic fixture label it synthetic. The tool binds bytes, not their truth. One action per target per proposal.

```json
{
  "version": 1,
  "sourceSHA256": "REPLACE_WITH_SOURCE_DIGEST",
  "evidenceSHA256": "REPLACE_WITH_EVIDENCE_DIGEST",
  "targets": [
    {"id":"element-2","label":"Response (%)","role":"neutral-text","action":"font-size"},
    {"id":"element-3","label":"10","role":"neutral-text","action":"contrast","background":"#D97724"}
  ]
}
```

```bash
python tools/figure_doctor_fix.py propose figure.svg before.json before-report.json \
  policy.json evidence.json proposal/
python tools/figure_doctor_render.py proposal/candidate.svg --width-mm 89 --dpi 300 \
  --inventory after.json --preview after.png
node tools/figure-doctor.mjs after.json --report after-report.json
python tools/figure_doctor_fix.py verify figure.svg proposal/candidate.svg proposal/plan.json \
  before.json before-report.json policy.json evidence.json \
  after.json after-report.json before.png after.png verification.json
```

Output directories and files must be new. Plan is replayed deterministically to reject altered candidate, policy, evidence, original or plan. Verification requires matching source/inventory/report/preview digests, same physical size, DPI, browser and declared sandbox/Playwright environment, same selected coverage, identical text IDs/labels and simple mark boxes, unchanged unselected text sizes/bounds. It checks selected font-size improvements, declared contrast improvements and newly reported GEO-001/GEO-002 identity pairs. A new geometric issue or changed coverage blocks review. Existing collisions that worsen without changing the diagnostic identity are not fully detected; strokes, actual ink, mark occlusion, unsupported artists, font fallback and all semantic claims remain review tasks. Compare the actual before/after PNGs at final width, inspect every unresolved/refused item, and rerun scientific and CVD checks with independently reviewed declarations bound to each new inventory. Do not blindly copy stale contrast declarations.

If the result is ready-for-human-review and a human actually reviews it, record the decision:

```bash
python tools/figure_doctor_fix.py review verification.json "Reviewer name" \
  "Compared final-size previews, verified data receipt and checked remaining findings" review.json
```

A blocked candidate cannot receive this review receipt. The receipt binds the verification digest, candidate digest and evidence digest; it is an operator attestation, not authentication, a signed certificate, or application of a correction. Human decides whether to adopt the candidate and independently verifies that the intended bytes match the reviewed digest. No command overwrites the original, updates the plotting code, or publishes an output. Retain original and candidate; rollback means retaining/reusing original, not trying to reverse serialization. Reports and previews may contain private data; keep local.

## Validation (2026-12-16)

Six native Python structural/receipt tests passed on exact committed blobs: correction module 977d967fb1ba6e7f53bcb1b8062ede7adbc7725e and test module 276418ecefdaf99b83535069f31f83e9ba261d6c. Tests use authored inventories and placeholder preview bytes; verify two changes, original data and evidence preservation, tampered candidate/plan/source/evidence/preview refusal, new overlap blocking, unsupported roles/CSS/actions refused, and native proposal CLI non-overwrite.

Independent local trusted synthetic Chromium 144.0.7559.96 smoke (not the pinned renderer or native Node CLI): actual before/after browser bounds at nominal 89 mm/300 DPI, 1051 x 561 pixels. Reproduced selected TYP and pairwise text-overlap thresholds independently to create bound reports. Exact committed fix module proposed font-size 7 -> 8.385 SVG units, measured effective size 5.886 -> 7.050 pt, and white -> black on declared #D97724, normal contrast 3.1748 -> 6.6145. Unchanged simple mark boxes and text labels, no new pairwise overlap, one small-text finding -> zero. Verification ready-for-human-review; no approval recorded for real data. After preview visually inspected. Trusted test input in isolated environment with sandbox disabled; production renderer default remains enabled. No research figures modified.

```bash
python -m unittest discover -s tools -p 'test_figure_doctor_fix.py' -v
AZML_CHROMIUM=/path/to/chromium python -m unittest discover -s tools -p 'test_figure_doctor_fix_browser.py' -v
node --test tools/core.test.mjs
```

The optional full native integration test exercises the actual pinned renderer and Node diagnostic CLI; authored but not executed in this pass. Full existing Node core suite not run (complete checkout not present locally). Native integration, real-figure correction pilot, full visual QA and independent review remain open. No new mandatory dependencies or hosted CI, no stable-token edits, no automatic merge or consumer rollout.
