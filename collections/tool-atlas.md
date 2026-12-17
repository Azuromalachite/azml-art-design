# Tool Atlas — external capabilities

Curate broadly, benchmark selectively, integrate sparingly. Snapshot 2026-12-18. 57 references in 10 problem-oriented categories. [Interactive directory](../studies/tool-atlas.html) · [Evaluation and governance](tool-reuse.md).

`docs-reviewed` means inspected documentation or publication metadata, not runtime tested; `reference` is a curated lead with unverified current terms/maintenance. `evaluate` proposes a local trial, not an adopted dependency. No remote content or code imported, no license certification. License notes are upstream claims or pending checks, not grants. All use outside AZML needs separate rights and privacy review.

## Plotting

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [Matplotlib](https://matplotlib.org/) | Scientific plotting and native figure objects | reference / demonstrate | Matplotlib license; check distribution; Explicit artist/data mapping required |
| [ggplot2](https://ggplot2.tidyverse.org/) | Grammar of graphics for statistical plots | reference / curate | Review upstream license; R workflow |
| [Altair](https://altair-viz.github.io/) | Declarative Vega-Lite charts | reference / curate | Review upstream license; Specification-level scope |
| [Observable Plot](https://observablehq.com/plot/) | Exploratory web charts | reference / curate | Review upstream license; JavaScript workflow |
| [Plotly](https://plotly.com/python/) | Interactive charts | reference / curate | Review library versus hosted-service terms; Separate local library from service |
| [seaborn](https://seaborn.pydata.org/) | Statistical visualization | reference / curate | Review upstream license; Inspect aggregation and interval defaults |
| [Datashader](https://datashader.org/) | Large-point-cloud aggregation | reference / curate | Review upstream license; Binning changes displayed quantity |
| [UpSetPlot](https://upsetplot.readthedocs.io/) | Set intersections | reference / curate | Review upstream license; Declare set membership and denominators |

## Layout

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [dartwork-mpl](https://github.com/dartworklabs/dartwork-mpl) | Matplotlib geometry, layout and validation | docs-reviewed / evaluate | MIT (PyPI metadata); Check mutation, dependency size and warning coverage |
| [journalfig](https://aatila.com/journalfig/) | Journal-sourced widths, themes and checks | docs-reviewed / evaluate | MIT (repository metadata); Verify primary destination journal; no universal compliance |
| [adjustText](https://adjusttext.readthedocs.io/en/stable/) | Iterative point-label positioning | docs-reviewed / evaluate | MIT (package metadata); Measure displaced label associations and collisions |
| [textalloc](https://github.com/ckjellson/textalloc) | Candidate-based label allocation | docs-reviewed / evaluate | MIT (pyproject); Record labels not placed; preserve source points |
| [Inkscape](https://inkscape.org/) | Editable vector graphics and export | reference / curate | Review application and asset licenses; Inspect final fonts and exports |
| [Figma](https://www.figma.com/) | Collaborative vector composition | reference / curate | Service terms and asset rights; Cloud/privacy review before private inputs |

## Color

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [Color Buddy](https://github.com/mcnuttandrew/color-buddy) | Palette linting and proposed fixes | docs-reviewed / evaluate | BSD-3-Clause (repository metadata); Audit individual lint package and rules before installation |
| [Colorspacious](https://colorspacious.readthedocs.io/en/latest/) | Color spaces and Machado CVD simulation | docs-reviewed / evaluate | MIT (setup.py); Match linearization, gamut policy and severity |
| [DaltonLens Python](https://github.com/DaltonLens/DaltonLens-Python) | Model-based raster CVD simulation | docs-reviewed / evaluate | MIT (repository metadata); Different simulation models need not agree |
| [colorblindcheck](https://github.com/Nowosad/colorblindcheck) | Pairwise palette distance screening | reference / curate | Review upstream license; No recognition threshold guarantee |
| [Scientific Colour Maps](https://www.fabiocrameri.ch/colourmaps/) | Scientific continuous and categorical maps | reference / curate | Check specific release license and citation; Record version, direction and normalization |
| [ColorBrewer](https://colorbrewer2.org/) | Categorical, sequential and diverging palettes | reference / curate | Check palette/software terms; Filter by task, not one universal map |
| [Colour Science](https://www.colour-science.org/) | Colorimetric transformations | reference / curate | Review upstream license; Specify observer/whitepoint and assumptions |
| [OKLCH Color Picker](https://oklch.com/) | Perceptual color exploration | reference / curate | Review upstream license; Check display gamut |

## Validation

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [VizLinter](https://doi.org/10.1109/TVCG.2021.3114804) | Detect and repair Vega-Lite chart flaws | docs-reviewed / curate | Paper link; implementation rights not assessed; Research prototype, not arbitrary figure validation |
| [Draco 2](https://idl.uw.edu/papers/draco2) | Formal visualization constraints and recommendations | docs-reviewed / curate | Paper link; implementation rights not assessed; Specification constraints not scientific claims |
| [vislint_mpl](https://github.com/mcnuttandrew/vislint_mpl) | Matplotlib linting research prototype | reference / curate | Review upstream license; Historical prototype |
| [VisuaLint](https://doi.org/10.1111/cgf.13975) | In-place chart error annotations | reference / curate | Paper link; implementation rights not assessed; Use annotation ideas, not copied artwork |
| [pytest-mpl](https://matplotlib.org/pytest-mpl/latest/) | Matplotlib baseline image regression | docs-reviewed / evaluate | BSD-2-Clause (pyproject); Pin fonts/backend; reviewed baseline is not ground truth |
| [FigureReady](https://figureready.chapalab.com/en/) | Submission-oriented technical checks | reference / curate | Service terms not assessed; Check data transfer and current journal requirements |
| [Surfacing Visualization Mirages](https://www.tableau.com/research/publications/surfacing-visualization-mirages) | Metamorphic visualization tests | docs-reviewed / curate | Paper link; no code imported; Research method, not a ready universal test |

## Biology

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [BioIcons](https://bioicons.com/) | Scientific illustration assets | docs-reviewed / curate | Asset-specific CC/MIT terms; attribution; Record individual author, license and modifications |
| [PhyloPic](https://www.phylopic.org/articles/image-usage) | Organism silhouettes | docs-reviewed / curate | Asset-specific attribution and reuse terms; Check commercial and derivative rights per image |
| [BioRender](https://www.biorender.com/) | Scientific illustration and composition | reference / curate | Subscription/publication terms; Verify export rights and private input handling |
| [iTOL](https://itol.embl.de/) | Phylogenetic trees and annotation tracks | reference / curate | Review service/export terms; Preserve branch scale and metadata |
| [ETE Toolkit](https://etetoolkit.org/) | Programmatic phylogenetic trees | reference / curate | Review upstream license; Check tree rooting and support semantics |
| [Cytoscape](https://cytoscape.org/) | Biological networks | reference / curate | Review upstream and app licenses; Layout distance is not an edge weight |
| [JBrowse](https://jbrowse.org/) | Genome browsing | reference / curate | Review upstream license; Preserve reference assembly and coordinates |
| [DNA Features Viewer](https://edinburgh-genome-foundry.github.io/DnaFeaturesViewer/) | Sequence-feature diagrams | reference / curate | Review upstream license; Declare coordinate convention and direction |
| [clinker](https://github.com/gamcil/clinker) | Gene-cluster comparisons | reference / curate | Review upstream license; Disclose homology threshold and orientation |
| [Mol*](https://molstar.org/) | Molecular structure visualization | reference / curate | Review upstream license; Distinguish experiment versus prediction |
| [ChimeraX](https://www.rbvi.ucsf.edu/chimerax/) | Molecular structure inspection and figures | reference / curate | Check academic/commercial license; Record structure accession and representation |
| [molart](https://github.com/martin-steinegger/molart) | Artist-inspired browser and CLI molecular structure rendering | docs-reviewed / curate | MIT (repository metadata); Coordinates untouched in Science mode; Art mode reshapes display ribbons — separate editorial from analytical figures |
| [Fiji](https://fiji.sc/) | Microscopy image analysis | reference / curate | Check application and plugin licenses; Retain raw data and processing parameters |
| [napari](https://napari.org/) | Multidimensional image exploration | reference / curate | Check application and plugin licenses; Record scale, axes and processing |

## Provenance

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [GoFigr](https://www.gofigr.io/) | Figure versioning and provenance | reference / curate | Service terms not assessed; No private upload before review |
| [ReproFig](https://github.com/Jay2owe/ReproFig) | Embedded figure evidence and portable records | docs-reviewed / evaluate | BSD-3-Clause (repository metadata); Audit publication-safe derivative for embedded private data |
| [RO-Crate](https://www.researchobject.org/ro-crate/) | Research object metadata and packaging | reference / curate | Review specification and implementations; Metadata does not prove validity |

## Typography

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [Typst](https://typst.app/) | Programmable document typesetting | reference / curate | Review compiler and service terms; Check font embedding and export |
| [Google Fonts](https://fonts.google.com/) | Typeface discovery | reference / curate | Font-specific license; Do not redistribute fonts without rights review |
| [FontTools](https://fonttools.readthedocs.io/) | Font inspection and manipulation | reference / curate | Review software and font licenses; Font modification rights distinct from tool license |

## Generative

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [Processing](https://processing.org/) | Creative coding | reference / curate | Review upstream license; Record parameters and randomness |
| [p5.js](https://p5js.org/) | Browser creative coding | reference / curate | Review upstream license; Record seed and version |
| [Blender](https://www.blender.org/) | 3D modeling and procedural graphics | reference / curate | Review software and asset rights; Illustrative geometry is not measurement |

## Spatial

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [QGIS](https://qgis.org/) | Geospatial analysis and maps | reference / curate | Review software and map-data licenses; Declare CRS and source data |
| [GeoPandas](https://geopandas.org/) | Programmatic spatial data | reference / curate | Review upstream license; Area/distance depend on CRS |

## Interactive

| Resource | Task | Review / proposed engagement | Rights and caveat |
|---|---|---|---|
| [Quarto](https://quarto.org/) | Reproducible companion documents and sites | reference / curate | Review upstream and extension licenses; Freeze publication snapshot |
| [Observable](https://observablehq.com/) | Interactive data exploration | reference / curate | Review library/service terms; Check publication and data-transfer settings |
| [D3](https://d3js.org/) | Custom browser data visualization | reference / curate | Review upstream license; Keep accessible static alternatives |

## Literature to practice

- [Scientific figure review](../style/figure-review.md) → journalfig, pytest-mpl, dartwork-mpl, VizLinter.
- [Scientific color](../style/scientific-color.md) and [color context](../studies/color-context.html) → Color Buddy, Colorspacious, DaltonLens, Scientific Colour Maps.
- [Typography](../style/typography.md) and [visual grammar](../style/visual-grammar.md) → FontTools, Typst, adjustText, textalloc.
- [Rule atlas](../studies/rule-atlas.html) → Processing, p5.js, D3.
- [Scientific visualization readings](scientific-visualization.md) → Draco, VisuaLint, Visualization Mirages; see evaluation crosswalk.
