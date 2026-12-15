# Production governance

The goal is to protect craft and trust, not force a house aesthetic. Applies to work being packaged for reuse or release; exploratory sketches may remain incomplete.

| Area | Checkable now | Human responsibility |
|---|---|---|
| Source and rights | Declared asset source, hash, rights status, attribution fields | Verify permission/license and distribution terms; never assume public means licensed |
| Integrity | Token agreement, safe declared paths, file hashes, SVG root mm dimensions | Open in actual editor, verify XML/rendering, typography and print proof |
| Scientific encoding | Data relationship, declared normalization, center/period and missing/out-of-range treatment | Validate values, units, semantics, legend, CVD/grayscale, zero vs missing, evidence |
| Optical studies | Reproduce model-derived field and metadata from pinned source digest | Review model assumptions, clipping, approximate colorimetry, no measured-material claims |
| Accessibility | Review declaration and explanation where inapplicable | Inspect keyboard, focus, contrast, text alternatives, responsive behavior; no automatic certification |
| Creative review | Named reviewer, review notes, current fingerprint and explicit exceptions | Judge intent, originality, composition, palette and appropriate deviations |

Drafts can be incomplete. Release candidates need resolved rights, render/rights/creative review passes, applicable accessibility and scientific/model review, a named reviewer, date and notes. For accessibility and scientific review, not-applicable needs a reason; scientific or optical projects require scientific review. Review states describe human claims, not verified outcomes. A digest detects changed manifest declarations and asset hashes, not reviewer identity. There is no numerical aesthetics score.

Sources for judgment: [Nature visualization readings](../collections/scientific-visualization.md), [scientific color](../style/scientific-color.md), [optical assumptions](../style/optical-color.md), [style brief](../DESIGN.md). Preserve project freedom; record an exception's decision and reason, never use an exception to waive file integrity or truthfulness. Review the actual artifacts before merging. Keep tool changes separate from stable tokens and from the skill/hygiene work.

For scientific work, use the [figure review sequence](../style/figure-review.md) as a human checklist. Generated study plates are artistic assets and carry separate source/settings replay metadata; no automatic scientific compliance or visual judgment is implied.
