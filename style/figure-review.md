# Scientific figure review — reading to practice

This is AZML's working checklist, not a reproduction of Jambor's checklist or a publisher compliance standard. It applies to scientific figures, not artistic palettes. The reading collection remains [here](../collections/scientific-visualization.md).

## Modern core update (16 December 2026)

The [scientific visualization handbook](scientific-handbook.md) and [source register](../collections/pov-core-sources.md) now extend this checklist using ten supplied article PDFs. Start with message, audience and viewing context; distinguish zero, missing, excluded, non-detection and estimator refusal; record one-second and reverse feedback from a human reader. For image figures and companion websites, use the corresponding handbook modules. The access levels below are retained as a historical record, not the current access status. Existing technical checks remain unchanged.

## Source-grounded notes (15 December 2026)

| Source | What was accessible | Implication for AZML |
|---|---|---|
| [Nature figure specifications](https://research-figure-guide.nature.com/figures/preparing-figures-our-specifications/) and [building/exporting panels](https://research-figure-guide.nature.com/figures/building-and-exporting-figure-panels/) | Publisher guide and indexed excerpts: editable vector content, accessible color and text, venue-specific sizing | Preserve editable elements; check size, font and final delivery against the target venue. An SVG master is not necessarily an accepted submission format. |
| [Nature image integrity](https://research-figure-guide.nature.com/figures/image-integrity/) | Indexed guidance on retaining original gel images | Retain source images and document transformations; inspect image integrity manually. |
| [Jambor, checklist (2025)](https://www.nature.com/articles/s41556-025-01684-z) | Abstract/metadata only: clarity, accessibility and design principles | Use a human review checklist, not an automatic aesthetic score. |
| [When nothing really matters (2026)](https://www.nature.com/articles/s41592-026-03419-w) | Publisher summary: zero observations can disappear when encoded by zero-sized marks | Show measured zeros explicitly, distinguish them from absent observations. |
| [Scientists should still avoid red–green (2026)](https://www.nature.com/articles/s41592-026-03362-w) | Title/metadata only | Reading lead for color-vision accessibility; do not infer the article's detailed recommendations. |
| [Color scales and the birth of viridis (2026)](https://www.nature.com/articles/s41592-026-03114-w) | Title/metadata only | Reading lead for colormap history and selection; use established named maps as described in the existing color reference. |
| [The graphical abstract (2026)](https://www.nature.com/articles/s41592-026-03207-6) | Title/metadata only | Reading lead, not a completed extraction of the article. |

The full Nature journal article bodies were inaccessible in this review. Other Points of View columns remain reading leads, not fully reviewed sources.

## Proposed AZML inspection sequence

1. **Question and evidence:** State the claim and intended reader. Identify observed, predicted, simulated and illustrative material. Keep uncertainty and negative results visible.
2. **Encoding:** Match position, length, color and shape to the data relationship. Record units, denominators, transformations, missingness, normalization and meaningful centers. Avoid encoding ordered magnitude with artistic hue cycles.
3. **Zero vs missing:** Use explicit baseline symbols or direct labels for measured zero when a mark would disappear. Use a distinct missing/unavailable indication with a legend. Never silently replace missing data with zero.
4. **Accessibility:** Check at intended size, use non-color cues, inspect grayscale and color-vision-deficiency previews, and test digital interaction where applicable. No palette alone certifies accessibility.
5. **Composition:** Establish a reading order, reduce redundant annotation, label panels consistently, and preserve evidence-bearing detail. Test the figure with a reader who has not seen the analysis.
6. **Delivery:** Keep editable masters and source data, identify raster and vector elements, record export settings and target dimensions; verify the actual destination's requirements. Do not outline text unnecessarily.
7. **Integrity:** Inspect actual output and review any cropping, image adjustment, clipping or unavailable data. A hash records bytes, not truth.

## What to automate

Existing CLI checks already cover declared semantics, missingness description, asset hashes and dimensions. The above review sequence is printed through scientific context. Future candidates: exact SVG/XML parsing, explicit zero/missingness declarations on a real figure manifest, dimension/font inspection against a selected venue, and render-based review. Do not pretend these checks have already been implemented. Keep judgment of visual quality and scientific truth with the reviewer.
