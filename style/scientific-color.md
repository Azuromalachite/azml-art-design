# Scientific color — reference collection

Scientific color serves the meaning of the data, independently of the editorial studio palette. This is a reading/reference page, not a publication standard or a plotting library. Prefer white grounds and quiet typography where appropriate; meaningful data colors need not be muted.

| Data relationship | Starting reference | Use |
|---|---|---|
| Categorical | Okabe–Ito | Unordered groups; add marker/line shapes or direct labels |
| Sequential | viridis, cividis | Ordered magnitude with a defined scale |
| Diverging | RdBu_r; Crameri's Scientific Colour Maps | Deviation about a scientifically meaningful reference, not an arbitrary midpoint |
| Cyclic | twilight | Phase or angle with equivalent endpoints |

Okabe–Ito colors (as commonly reproduced): `#E69F00`, `#56B4E9`, `#009E73`, `#F0E442`, `#0072B2`, `#D55E00`, `#CC79A7`, `#000000`. Yellow/light blue may have insufficient contrast on white for fine marks; use outlines or alternative encodings as appropriate. Do not assume any palette guarantees accessibility for a particular figure.

The [palette explorer](../studies/palette-explorer.html) shows nine samples of each continuous map, extracted at i/8 (i=0…8) using Matplotlib 3.10.8 and its to_hex conversion. They are **discrete previews, not replacements for full colormaps**. Use the installed library's named colormap for analysis, record version, direction, normalization, units, missing/out-of-range handling, and meaningful center where relevant. Test the actual rendering, grayscale, color-vision deficiencies and print conditions. Do not use the artistic hue generator to encode ordered scientific data.

## Reading and sources

- [Okabe and Ito — Color Universal Design](https://jfly.uni-koeln.de/color/) — categorical reference.
- [Matplotlib: Choosing Colormaps](https://matplotlib.org/stable/users/explain/colors/colormaps.html) — semantic classes and perceptual considerations.
- [Crameri — Scientific Colour Maps](https://www.fabiocrameri.ch/colourmaps/) — versioned scientific palettes; use upstream definitions and attribution.
- [Crameri, Shephard & Heron (2020), The misuse of colour in science communication](https://doi.org/10.1038/s41467-020-19160-7).

No universal categorical assignment is proposed for species, proteins or experimental conditions. Match the encoding to the analytical question.
