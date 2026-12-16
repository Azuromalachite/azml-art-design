# Visual foundations — AZML scientific visualization handbook supplement

FND01–10 · pilot v0.1. Based on [ten historical Points of View columns](../collections/pov-foundations-sources.md) (H01–H10), complementing the [modern handbook](scientific-handbook.md). These are original operational rules, not a publisher standard or reproduced figures. The [working laboratory](../studies/pov-foundations.html) uses synthetic fixtures only.

## FND02 — Encoding is a decoding problem (H01)

For relative magnitude, H01 Table 1 reports this order: aligned position; position on common but unaligned scales; length; angle/slope; area; volume/color saturation; hue. Prefer aligned position when quantitative comparison is the objective. The ordering describes relative-magnitude judgments in the cited framework, not all visual tasks, effect sizes, or an accessibility guarantee. Hue may be excellent for nominal categories. Area may communicate coarse magnitude if actual area, rather than radius, scales with value. Angles require a meaningful reference. Exact numerical retrieval is a different task; supply a table.

Study: three positive values represented by common-axis points, aligned bars, or proportional circles (radius proportional to square root of value). Keep values and labels fixed. Do not treat perceived area as equal to perceived length. Test relative-magnitude judgments with readers before ranking local designs.

## FND03 — Group by scientific meaning (H02)

- Similarity: repeated shape, tone, font or size can imply shared meaning. Keep unrelated quantities distinguishable.
- Proximity: smaller within-group gaps and larger between-group gaps suggest comparison families.
- Connection: a line is a strong relationship cue; label what an edge means.
- Enclosure: common region can dominate other grouping cues. Use only for meaningful membership.

Avoid encoding unrelated biological relationships by incidental layout. The same eight abstract objects can be grouped by one chosen cue in the specimen. No claim of measured grouping strength.

## FND04 — Invisible structure (H03)

Use guides to align text and graphic edges, and curvilinear paths when sequence of reading matters. The final figure need not contain the guides or surrounding boxes. Completion and continuity are useful perceptual tendencies but can also imply a nonexistent connection. Never visually bridge a missing timepoint or biological measurement merely to create harmony. Show deliberate conceptual relationships and label them. Study: repeated aligned rows and optional construction guides; a separate curve example uses ordered abstract marks, not a continuous measured trajectory.

## FND05 — Salience must follow relevance (H04)

Identify the reader's task before assigning prominence. Highlight a scientifically relevant subset, not merely the largest values or brightest colors. Contrast is relative to context: size, color, orientation, location, motion and whitespace can all compete. Keep baseline comparisons visible and avoid obscuring uncertainty. In slides, stop looping animation when attention belongs elsewhere. Use H04's distance/squint suggestion as an informal inspection, then the modern handbook's one-second and reverse-feedback tests. The same-data specimen contrasts an intended target with an irrelevant prominent mark; no actual eye-tracking or attention measurement.

## FND06 — Visual grammar and revision (H05)

Use parallel graphic treatments for comparable entities or actions. Distinguish real structural differences from stylistic variety. Remove ornament or repeated symbols that compete with the claim; retain necessary scale, evidence and accessibility cues. Prefer plain and precise terminology. Review the draft for unintended meanings in shapes, direction, connections and colors. Revise the encoding before polishing. Study: two renderings of the same abstract three-stage process and explicit revision prompts. Neither is a biological pathway or a causal result.

## FND07 — Modular composition (H06)

Plan reading order, set a construction grid, then align figures and text to the grid. Equal-size panels support comparative reading; a primary panel can establish narrative order. Rule-of-thirds/golden-section guides may help exploration but are not mandatory or tested optimal. Keep the source SVG panels and quantitative scales fixed when rearranging. Scale whole panels proportionally; verify actual label legibility at output dimensions. The specimen offers equal and narrative grid arrangements with optional guides. No outcome of human reader tests asserted.

## FND08 — Semantic spacing and type (H07–H08)

Use spacing to distinguish relationships rather than to fill a page uniformly. Study-local roles: mark-to-label 6 units; line-to-line 16; within-group 12; between-group 28; outer margin 24. These numbers are AZML experimental SVG/CSS working units, not source recommendations, final print points, or stable studio tokens. Choose margins and gutters from the actual medium and content. Make larger section gaps than within-group gaps; keep whitespace contiguous. Use a single sans-serif family with a limited size hierarchy (study 12/15/20 units). Serif may be appropriate for long text in another medium; do not generalize historical typeface advice to all reading conditions. The specimen compares uniform and semantic spacing while retaining the same text and order. No font binaries distributed.

## FND09 — Scientific navigation (H09)

Use axes when a coordinate system matters; keep the navigation layer distinguishable from observations. Prefer common scales for comparisons of absolute differences, unless a declared transformation or scale change serves the analytical question. Do not truncate bars or hide outliers for visual convenience. Use fewer ticks when a clearer unit removes repeated digits. A dense grid can imply unjustified resolution; use no grid when it adds no utility. H09 gives 0.5 pt axis weight and 15–45% grid opacity examples, dependent on medium and density. The local SVG fixture uses a fixed 0–10 scale, measured marks independent of navigation, switchable grid counts, opacity and axis stroke. Units are display coordinates, not print pt; no empirical judgment error computed.

## FND10 — Annotation planning (H10)

For points, prioritize a consistent offset from the point itself. When crowded, try explicit alternatives in a fixed order. Do not shift scientific coordinates or align labels in a way that obscures association. The experimental planner uses a fixed synthetic point fixture, estimated text bounds, a finite candidate list, deterministic selection and explicit unresolved labels. It rejects overlapping label rectangles and point exclusion boxes; it does not solve all leader crossings, real font metrics, all rotations or optimal placement. Inspect actual rendering, and use a table or separately keyed legend when placement fails. For schematic labels, use consistent capitalization, parallel short horizontal leader segments where possible, aligned text and unambiguous attachment. The specimen uses three fixed nodes and horizontal leaders; no automatic routing for arbitrary drawings. Avoid duplicate text where a clear legend suffices, but retain non-color redundancy for accessible interpretation (S06).

## Integration and release

The laboratory is experimental, kept in studies; existing tokens, scientific palettes, federation contract and prior lab remain unchanged. Native SVG shapes and live text, exact synthetic values, explicit source ID and per-view non-claim. No private research data or publisher figures. Use the modern handbook for observation states, color semantics, image integrity and delivery. Test actual layout, final-size contrast, keyboard interaction, exports and unfamiliar-reader interpretation before any consumer migration. A passing geometry test does not validate scientific meaning or perceived readability.
