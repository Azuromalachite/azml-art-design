# Figure recipes and semantic roles

The same visual grammar can support different evidence structures. Choose based on the data, not the visual novelty.

| Evidence | Preferred starting point | Critical checks |
|---|---|---|
| Distributions | ECDF, histogram, jittered observations, box/violin with raw data when appropriate | Bin width, sample count, density normalization, dependence |
| Group comparison | Dot/interval or paired observations | Meaning of interval, units, pairing, group denominators |
| Relationship | Scatter with visible observations | Transformations, overlap, correlation versus causation |
| Trend | Line plus marker, uncertainty only if justified | Actual sampling positions, missing values, interval definition |
| Composition | Bars with meaningful common baseline | Denominator and missing categories |
| Matrix | Ordered heatmap with color scale | Center if meaningful; explicit missing-value encoding |
| Phylogeny | Branch-length-aware tree with aligned metadata | Rooting, support and branch units; avoid unjustified interpretations |
| Molecular illustration | Evidence-labeled diagram or model | Source, representation, confidence; distinguish predicted and observed |
| Atlas | Small multiples with consistent scales | Identical mappings and units, coverage and selection criteria |

Use the foundation ink and action color for focal marks. A secondary series may use neutral ink with open markers and dashed lines. Palette swatches in the identity library are not guaranteed categorical or color-vision-safe; validate chosen encodings separately. For sequential/diverging scales select a documented perceptual map appropriate to the data and report the limits; no rainbow-by-default. Separate missing values from zero. Do not force plot color into an unrelated brand palette.

Suggested layout profiles: single-column 90 mm or double-column 180 mm working widths; these are internal starting dimensions, not universal journal requirements. Use consistent panel letters, margins and readable labels at final size. Prefer captions external to panels in manuscripts. Preserve editable source and underlying data.
