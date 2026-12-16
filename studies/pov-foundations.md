# Foundations laboratory — verification and use

Open [pov-foundations.html](pov-foundations.html) from a reviewed local checkout, with sibling files and kit directory intact. No npm install, network, hosted CI, or new framework. Read the [historical source register](../collections/pov-foundations-sources.md) and [foundations guide](../style/visual-foundations.md). The source PDFs are not distributed.

Nine interactive studies plus a schematic callout plate, ten editable SVG export targets. All inputs are fixed synthetic examples; SVGs contain native shapes and live text, display-coordinate sizes rather than verified physical print dimensions. FND01 is the source register, FND02–10 are the corresponding study sections. Core functions are independent of browser DOM; classic scripts allow direct local opening. No publisher art or private project data. Existing tokens and modern lab remain intact.

## Validation

```bash
node --test studies/pov-foundations.test.cjs
node --test studies/pov-lab.test.cjs
node --test tools/core.test.mjs
```

Seven focused groups cover value and area invariance, grouping membership, primary text, preserved panel SVGs, typography wording, navigation mark invariance, and deterministic label bounds and refusal. The label planner uses estimated rectangles and fixed exclusion boxes; font-specific metrics, ID label widths, leader crossings, alternate orientations, and global optimization are not solved. Unresolved points retain IDs and exact labels in the companion table. Use a keyed legend or human placement if necessary. The naïve policy deliberately permits overlaps.

Check the actual browser at desktop and mobile widths; toggle every control, keyboard-focus each control, save the ten SVGs, compare the exported SVGs with the visible versions, inspect print and final-size text. Confirm axis ticks, legend and source data. Run reader feedback with the real communication task; no automatic perception score or CVD claim. The specimen is intentionally not promoted into kit or any consumer repo before review and demonstrated reuse.
