# AZML POV visual laboratory 0.1

Open [the laboratory](pov-lab.html) locally, retaining the repository directory structure. No installation, build step or hosted CI. This is an original experimental study, not a stable kit promotion. Builds on the [handbook](../style/scientific-handbook.md) and its [source register](../collections/pov-core-sources.md). The 2015 collected historical volume remains unavailable to the user; individual articles remain reading leads. No historical full-text claims added.

| Bundle | Working specimen | Source rationale | Review |
|---|---|---|---|
| LAB01 | Five selectable views: distribution, mean-only summary, irregular time, paired association, planned-denominator counts | S01–S03, CORE03 | Match the question to graphical encoding; exact input tables; same group data in both summary and distribution |
| LAB02 | Nine synthetic records: measured positive/zero, missing, below limit, refused, excluded, not applicable, rounded and predicted | S04, CORE04; refusal is AZML extension | Numeric availability and evidence type are separate; explicit limit arrow, separate off-axis labels; reasons and counts |
| LAB03 | Three nine-sample ramps with original RGB and luminance-matched grayscale | S05–S06, CORE05 | Relative sRGB luminance and number of downward steps, not a perceptual uniformity metric; original source RGB and displayed RGB visible |
| LAB04 | Two three-panel compositions; identical embedded charts | S01–S03, CORE02–03 | Compare equal emphasis against narrative emphasis. A larger panel changes attention, not its numerical values |

## Implementation

Local classic scripts allow direct file opening without module-server or external dependency requirements. Core data, encoding functions and SVG generators are separated from DOM wiring; core also exports via CommonJS for the Node test runner. All graphics are synthetic and generated from declared values. No private dataset or publisher illustration is copied. Chart samples are fixed and cannot be mistaken for imported biological data. SVG downloads serialize the actual displayed native shapes and live text. Their pixel dimensions/viewBox are not a verified physical size, and fonts remain dependent on the destination. Preserve the exact input tables and source register alongside exported art; no publication manifest or automatic release approval is asserted.

The ordered ramp contains illustrative sampled viridis hex values, not the full official lookup table or a production palette version. Hue sweep is a deliberately illustrative sequence, not a named rainbow map. Relative luminance uses standard linearized sRGB channel weights; grayscale conversion rounds to 8-bit RGB. Luminance reversal counts are computed only at the nine sampled points, do not quantify perceptual uniformity or chromatic discriminability, and do not simulate color-vision deficiency. Final-size CVD inspection, redundant category cues and reader testing remain necessary. The state component uses a small fixed nonnegative example range; not a generic plotting API. Review no-JavaScript fallback descriptions and the previous static figure studio.

## Local verification

```bash
node --test studies/pov-lab.test.cjs
node --test tools/core.test.mjs
```

Five focused test groups cover data invariance, missing gaps/denominators, state validity, luminance and identical embedded panels. Test source and generated SVG structure before local browser inspection. For human review record the one-second response and reverse feedback with the intended display size, layout, source version and revision decision. Check keyboard operation, downloads, actual desktop/mobile and print rendering, grayscale and relevant CVD simulations. No claim of reader-study evidence, calibrated display, browser inspection, venue compliance, or new stable component. No consumer repo migration or new CI. 
