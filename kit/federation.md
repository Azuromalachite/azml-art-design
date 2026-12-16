# AZML research federation — pilot 0.1.0

Shared design language, individual project voices. This is an opt-in extension of the existing studio kit, not a brand manual, scientific publishing system, or replacement for project-level judgment. The existing tokens, studies, CLI and editorial/scientific/artistic color separation remain unchanged.

## FED01 — Version and adoption contract

The machine-readable source is [federation.json](federation.json). Its version identifies the federation contract, not the entire AZML repository. Pilot status is deliberate: no stable release or license grant is implied. Pin an exact reviewed Git commit and record the contract SHA-256 in consumer documentation. Keep the version, digest, explicit profile, and intentional overrides together. Never fetch moving main during figure rendering. On a version upgrade, inspect diffs, regenerate a small representative figure, and review before changing established figures. Breaking changes require a new major contract version after pilot; additive compatible defaults a minor version; corrections a patch. During 0.x changes may still break consumers; pin bytes.

Keep the source of truth here, consumer-specific settings in their own repositories, and historical rendered evidence immutable. Do not copy private project names, data, unpublished findings, or private source paths into this public-facing studio. Confirm permission and distribution terms before redistributing assets; this document grants none.

## FED02 — Scientific visualization grammar

| Evidence or data | Preferred encoding | Guardrail |
|---|---|---|
| Categories | Explicit categorical colors plus shapes/labels | Stable mapping within a figure series; no implied order |
| Ordered magnitude | Position/length; named sequential map when useful | Units, normalization, direction, legend |
| Signed deviations | Diverging map around meaningful reference | Declare center, scaling and clipping |
| Phase/angle | Cyclic map | Declare period, origin, units and endpoint equivalence |
| Distribution | Show observations or density with justified binning | Denominator, sample unit, zeros and exclusions |
| Uncertainty | Interval, band or transparent separate layer | State estimand, interval meaning, independent unit; no decorative fog |
| Tree/network | Topology, explicit edge meaning, scale where applicable | Layout distances not automatically biological distances |
| Embedding | Points, measured overlays, method/metric labels | 2D positions not original-space distances or density |
| Structural chemistry | Explicit molecular representation and annotation | Observed versus predicted, scale and uncertainty; no invented molecular features |
| Missing/refused | Gray cross, hollow symbol or separate missing row, direct label | Distinguish measured zero, excluded, missing, refused and unavailable |

These are AZML design recommendations based on the existing [scientific color](../style/scientific-color.md) and [figure review](../style/figure-review.md) notes, not new journal standards or literature findings. Scientific scales remain independent of identity. Use full named colormaps in the plotting library, not the nine-point artistic previews. Map category colors explicitly; add non-color encodings and inspect contrast at final size.

## FED03 — Editorial profile choices

Each profile adds an accent and quiet wash for headings, covers, navigation and editorial annotation. It does not assign data colors or redefine project findings.

| Profile | Accent | Wash | Suitable for |
|---|---|---|---|
| reference-atlas | #236B61 | #E4F0EB | Taxonomy and biological reference atlases |
| geometric-methods | #294D68 | #E6EEF4 | Geometry and representation research |
| statistical-inference | #6A527E | #F0EAF4 | Inference and measurement limits |
| community-systems | #646B32 | #F0F1E4 | Ecological interactions |
| scaling-dynamics | #89512D | #F6EBE2 | Scaling, spatial organization, time |
| structural-chemistry | #854A63 | #F5E8EE | Structure and chemical mechanisms |
| general | #294D68 | #E6EEF4 | Mixed or unassigned projects |

Proposed identities, not finalized project brands. Choose one locally or override with reason. White grounds, ink typography, restrained labels, asymmetric open grids and hairlines are shared defaults. The figure typography defaults are working sizes at final dimensions, not a universal publisher requirement. Font availability and embedding must be checked at delivery. No font files distributed.

## FED04 — Portable style adapters

From a reviewed local checkout, Node 20+ (no npm install, no network, no automatic writes):

```bash
node tools/federation.mjs list
node tools/federation.mjs style geometric-methods css
node tools/federation.mjs style geometric-methods matplotlib
node --test tools/federation.test.mjs
```

Save stdout to an explicit consumer-local destination if desired. Load generated CSS after existing studio tokens. For Matplotlib, use the generated JSON with a scoped rc_context, not a global environment mutation:

```python
import json
import matplotlib as mpl

with open("azml-figure-style.json", encoding="utf-8") as f:
    style = json.load(f)
with mpl.rc_context(style):
    # Render the project's own figure with explicit semantic colors.
    pass
```

The adapters are real style output, not a new plotting framework. They intentionally omit axes.prop_cycle and image.cmap; the caller chooses explicit colors and records the named map/version. Matplotlib SVG text stays editable (fonttype none); portability requires available fonts or an appropriate delivery export. No claim of actual Matplotlib rendering or font compatibility until tested in a consumer. Plot components remain project-local until demonstrated reusable; do not move experimental studies into kit just for uniformity.

## FED05 — Figure declarations and human review

Use a small optional JSON sidecar per scientific figure. Read actual version and SHA-256 from list. Example (replace the digest and all source/measurement text with real declarations):

```json
{
  "schemaVersion": 1,
  "federationVersion": "0.1.0",
  "federationSHA256": "REPLACE_WITH_LIST_SHA256",
  "profile": "geometric-methods",
  "medium": "scientific",
  "status": "draft",
  "figureId": "example",
  "question": "Which illustrative points are zero or unavailable?",
  "source": "Synthetic demonstration, not biological results",
  "evidence": "illustrative",
  "units": "arbitrary units",
  "denominator": "three illustrative rows",
  "uncertainty": "none; demonstration only",
  "zeroTreatment": "open baseline marker",
  "missingTreatment": "separate gray cross with label",
  "widthMM": 90,
  "heightMM": 65,
  "encoding": {"relationship": "none", "reason": "position and marker shape only"},
  "review": {}
}
```

For mixed evidence, supply evidenceKey identifying each layer. When color encodes data, specify encoding.relationship, map, version, normalization, direction, units, missing and outOfRange; categorical adds redundantEncoding, diverging numeric center, cyclic positive period and numeric origin. Record real review decisions for evidence, encoding, zeroMissing, accessibility, composition, delivery and integrity. Draft accepts unreviewed states as notes; --release requires release-candidate and human pass declarations plus reviewer/date/notes. This checks declarations, not their truth, identities, file bytes or visual quality. Pair with existing azml-project.json and azml check/review for asset hashes, rights and review fingerprint. Do not substitute sidecar checks for scientific review, accessibility inspection, or venue requirements. Use the existing [production governance](../tools/governance.md).

```bash
node tools/federation.mjs check figure.json
node tools/federation.mjs check figure.json --release
```

## FED06 — Consumer migration, one project at a time

1. Choose a single active figure family and preserve its prior version/source/receipt. Inspect the consumer's AGENTS.md and current plotting code. Select a generic profile locally, not a central private-project directory.
2. Record reviewed commit, version and contract digest; generate the CSS or Matplotlib adapter and add a short local design note. Do not modify research calculations or numerical receipts for visual consistency.
3. Render one existing figure from immutable verified evidence. Compare before/after at intended display and print size. Verify numerical labels, axes, legend, uncertainty, missingness and accessible non-color cues.
4. Use figure sidecar and existing asset integrity checks; review actual artifact. Commit only explicit paths on one draft PR. Follow the consumer's CI budget and required checks; no new hosted workflow, remote dependency or automatic multi-repo update.
5. Adopt other figures only after pilot acceptance. Keep project-specific exceptions, rollback pin and original editable master. Promote shared components only after real reuse.

Suggested first consumer: a geometry or reference-atlas figure with a verified existing receipt. Next: one statistical uncertainty figure, one time series and one structural plate. No consumer changes made in this PR. No automatic migration, design scores, permission certification or release.
