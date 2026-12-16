# Studio Studies

A visual sandbox for original, editable experiments — separate from `kit/` so you can sketch freely and only graduate things into reusable assets once they feel right.

- [identity-directions.svg](identity-directions.svg) — three monochrome AZML mark sketches (`A–Z fragment`, `Interval`, and `Field`), each shown with a wordmark pairing and small-scale preview.
- [poster-intervals.svg](poster-intervals.svg) — A2 portrait composition exploring thirty-six rows of slowly phase-shifting line segments.
- [poster-between-surfaces.svg](poster-between-surfaces.svg) — A2 portrait color-interaction study placing identical translucent paper-colored bars across four palette fields.

All three are self-contained, editable SVGs with live text. Open them in a browser to preview, or pull them into Figma, Illustrator, or Inkscape to remix, scale, and iterate.

## Interactive studies

- [The grammar of seeing](pov-foundations.html) — historical Points of View foundations: encoding, grouping, alignment, salience, graphic vocabulary, composition, semantic spacing/type, navigation and annotation; ten editable SVG views. See [study notes](pov-foundations.md).
- [Scientific figure laboratory](pov-lab.html) — chart selection, observation states, relative luminance, and multipanel composition; fixed synthetic inputs, exact tables and editable SVG downloads. See [study notes](pov-lab.md) and the [scientific handbook](../style/scientific-handbook.md). No new hosted CI.
- [Scientific figure studio](pov-figure-studio.html) — concise paired examples contrasting measured zeros vs unavailable states and equal means vs distributions, with exact input tables.
- [Tool Atlas](tool-atlas.html) — searchable directory of external design and scientific visualization capabilities, with static Markdown fallback and explicit evaluation status.

- [From rule to form](from-rule-to-form.html) — four stages (1, 12, 48, 144 marks) and an adjustable angular increment, plus independent artistic palette, phase, mechanism and ground controls; explore how local rules create global form. A geometric artwork inspired by phyllotaxis, not a biological simulation.
- [A rule atlas](rule-atlas.html) — four distinct geometric rules: modular permutation (150 cells), phase-shifting intervals (144 segments), recursive branching (63 segments), and a two-source mathematical field (640 samples). Change one geometric parameter per rule; Permutation and Fields also expose independent chromatic controls.
- [Color in context](color-context.html) — identical opaque marks on different grounds, compared with translucent marks and approximate digital composite values. Swap or match backgrounds to isolate context; no claim of calibrated perception or physical optical mixing.
- [Chromatic worlds](palette-explorer.html) — editorial, scientific and artistic swatches with side-by-side artistic palette and generated hue comparison.
- [Light as material](light-as-material.html) — single-film, multilayer and diffraction spectra; parameter/angle fields and approximate sRGB colors. See [optical assumptions](../style/optical-color.md).
- [Living collections](living-collections.html) — real native segmented views, filters, empty states, a table and disclosure, using the existing studio tokens.

Open these HTML files locally with the repository's directory structure intact. No build step, network or package installation is required; fonts use the existing local/system fallback stacks. The interactive studies have static content when JavaScript is off. They share `interaction.css` within this sandbox, with `rule-series.css` and `chromatic.js` for the new color experiments; no new component framework is proposed.

## Ideas to Explore Next

- Use [tools/](../tools/) (`node tools/azml.mjs`) to preview studies locally and export editable millimeter SVG plates for print or vector refinement.
- Apply `DESIGN.md` and `kit/` to a real website, poster, or illustration series; promote only what proves genuinely reusable into `kit/`.
- Networks are parked. Explore further distinct rules (cellular automata, packing or tiling, for example), and compare which forms are worth developing into original artworks. Try color studies on a calibrated display or as physical swatches before drawing perceptual conclusions.
- Review the original identity and poster studies, develop Thai–Latin typography specimens and original project art direction. Compare independent AI designs with and without the brief and kit on a real task.
