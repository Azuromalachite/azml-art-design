# Historical Points of View — design foundations

FND01, 16 December 2026. Ten supplied one-page PDFs, read in full for their design recommendations. Together with the ten modern sources in [pov-core-sources.md](pov-core-sources.md), these constitute the twenty supplied full-text sources for the handbook. Not a complete historical collection, systematic review, or verification of all cited experiments. No publisher illustrations or PDF bytes distributed.

| ID | Article and DOI | Printed page / location | Extracted principle | AZML extension |
|---|---|---|---|---|
| H01 | Bang Wong, [Design of data figures](https://doi.org/10.1038/nmeth0910-665), Nature Methods 7 (2010) | 665, Table 1 and Fig. 1 | Prefer perceptually accurate encodings when readers compare relative magnitude; tables for exact values | Same-data encoding selector, exact values preserved |
| H02 | Bang Wong, [Gestalt principles (Part 1)](https://doi.org/10.1038/nmeth1110-863), Nature Methods 7 (2010) | 863, Figs. 1–2 | Similarity, proximity, connection and enclosure create perceived groups | Change one grouping cue in a fixed abstract fixture |
| H03 | Bang Wong, [Gestalt principles (Part 2)](https://doi.org/10.1038/nmeth1210-941), Nature Methods 7 (2010) | 941, Figs. 1–2 | Completion, continuity and alignment suggest structure without visible framing | Toggle invisible construction guides; never infer missing biological observations |
| H04 | Bang Wong, [Salience to relevance](https://doi.org/10.1038/nmeth.1762), Nature Methods 8 (2011) | 889, Figs. 1–2 | Relative prominence can guide or misdirect attention; motion competes for attention | Select relevant vs irrelevant emphasis on identical values |
| H05 | Martin Krzywinski, [Elements of visual style](https://doi.org/10.1038/nmeth.2444), Nature Methods 10 (2013) | 371, Figs. 1–3 | Comparable ideas deserve comparable forms; avoid redundant ornament; revise for clarity | Parallel mark vocabulary and revision checklist |
| H06 | Bang Wong, [Layout](https://doi.org/10.1038/nmeth.1711), Nature Methods 8 (2011) | 783, Figs. 1–2 | Guides anchor elements; hierarchy establishes reading order | Equal-weight and narrative layout fixtures; optional construction grid |
| H07 | Bang Wong, [Negative space](https://doi.org/10.1038/nmeth0111-5), Nature Methods 8 (2011) | 5, Figs. 1–2; see metadata note below | Consolidate fragmented whitespace; distinguish groups by larger between-group gaps | Experimental semantic spacing roles |
| H08 | Bang Wong, [Typography](https://doi.org/10.1038/nmeth0411-277), Nature Methods 8 (2011) | 277, Figs. 1–2 | Consistent type and meaningful paragraph spacing establish hierarchy | Study-local type sizes and hierarchical gaps |
| H09 | Martin Krzywinski, [Axes, ticks and grids](https://doi.org/10.1038/nmeth.2337), Nature Methods 10 (2013) | 183, Figs. 1–3 | Separate navigation from data; shared scales, restrained line weights and grid density | Adjustable axis/grid specimen, disclosed fixed scale |
| H10 | Martin Krzywinski, [Labels and callouts](https://doi.org/10.1038/nmeth.2405), Nature Methods 10 (2013) | 275, Figs. 1–3 | Consistent label-to-point offset, explicit placement priority, aligned schematic callouts | Deterministic conservative point-label planner and horizontal callout specimen |

## Reading boundaries

- H07: supplied PDF footer displays page 1 while DOI suffix and citation in H06 identify page 5. Retain the DOI and figure references; do not infer that the supplied page is another article. Page 5 in the table follows H06's citation, not the displayed footer.
- H01 Table 1 summarizes earlier graphical-perception work. It orders task categories, not universal accuracy or effect sizes. The primary experiments were not supplied.
- H06 discusses the golden section and rule of thirds as compositional heuristics, not verified optimal ratios.
- H08's serif/sans discussion and suggested limited type hierarchy are advice, not universal evidence of reading superiority.
- H09's 0.5 pt axis example and 15–45% grid opacity guidance are conditional starting points. They must be assessed at final size and under the actual medium; no mandatory threshold or automatic visual score.
- H10 advises removing redundancy where it adds clutter. Retain redundant non-color cues when necessary for accessibility, as in modern S06. Scatter point labels remain subordinate to their associated points; schematic label alignment is a different problem.
- Historical collected volume remains unavailable to the user. Remaining columns and their underlying research stay reading leads. No copyright license or approval inferred.

See [foundations](../style/visual-foundations.md) and [working laboratory](../studies/pov-foundations.html).
