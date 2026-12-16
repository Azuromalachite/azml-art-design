# AZML Scientific Visualization Handbook

Version 0.1 · Modern core · 16 December 2026

A practical companion to [DESIGN.md](../DESIGN.md), [scientific color](scientific-color.md), and [figure review](figure-review.md). Read the [source register](../collections/pov-core-sources.md) for article titles, DOIs, reviewed locations and limitations. S01–S10 below refer to that register. This is AZML's original synthesis and working advice, not a publisher's checklist, scientific certification, or the complete historical Points of View collection.

**Evidence → message → audience → encoding → composition → review → delivery.**

The [visual foundations supplement](visual-foundations.md) extends this modern core with ten historical Points of View columns and a [working perception and composition laboratory](../studies/pov-foundations.html). The combined source register covers twenty supplied full-text articles; the collected historical volume remains unavailable. Visual identity is a separate layer; it must not change the evidence.

## CORE01 — From literature to practice

Read the source at the level of a concrete design decision. Record the source ID and page/figure, the underlying principle, the proposed implementation, and how to inspect it. Distinguish author recommendations from AZML extensions. Prefer a small working specimen to a new library; promote a component only after real reuse. Human review is essential. Do not assume that source advice has demonstrated an optimal design for every dataset.

## CORE02 — Communication context

S02, pp. 825–827, Box 1 and Fig. 1: decide the finding, audience, time and interaction before choosing a chart. S01, pp. 879–880: know the audience and test vocabulary. S03, pp. 1921–1922: proximity to the reader can support engagement. AZML working modes (qualitative, not measured time budgets):

| Mode | Reading conditions | Design consequence |
|---|---|---|
| Lab meeting | Shared expertise, questions and discussion | Detailed evidence, diagnostics and raw-level context |
| Oral presentation | Brief viewing, limited questions | One takeaway per view; reveal complexity progressively |
| Poster | Self-paced or presenter-assisted | Visible narrative and overview at distance; detail at close range |
| Manuscript | Self-paced, no live explanation | Self-contained labels, units, uncertainty, source and complete evidence |
| Public communication | Limited assumed technical vocabulary | Explain the biological object and why the finding matters; avoid implying more certainty |
| Interactive supplement | Self-paced, exploration possible | Overview, filter/zoom, precise details and accessible fallback |

Before designing, write the claim in one sentence, specify audience and medium, state what should be noticed first, and what evidence is needed to evaluate it. Reuse a verified data receipt, not necessarily the same composition. Keep omitted details accessible and disclose filtering. Never change inference to suit a medium.

### Engagement without overclaiming

S03's seven proximity dimensions and our proposed uses:

| Dimension (S03) | AZML use |
|---|---|
| Credibility | Visible observations, uncertainty, n, provenance |
| Plausibility | Familiar biological conventions; indicate uncertain mechanisms |
| Importance | Relate result to the reader's research question |
| Temporal proximity | Legible time origin and direction; distinguish earlier and later states |
| Spatial proximity | Locate measurements in tissue, organism, map or specimen |
| Individual-level focus | Preserve relevant individual cells, specimens or samples |
| Anticipation of consequence | Separate observed trajectories from forecast and its uncertainty |

The article's figures illustrate these principles; they are not empirical effect sizes for the design choices. No claim that attractiveness substitutes for truth.

## CORE03 — Graph choice, visual hierarchy and reader feedback

S01 pp. 879–883, Figs. 1–3 and S02 pp. 826–827: choose according to the analytical relationship, familiar conventions and cognitive effort. The following are AZML starting points, not universal restrictions.

| Question | First candidate | Inspect |
|---|---|---|
| Which groups differ? | Dot or interval plot on a common scale | Independent unit, n, interval definition, shared axes |
| How are measurements distributed? | Dot/strip plot, histogram, violin with points where appropriate | Bin width or smoothing, rare modes, overplotting, small n |
| How does a quantity change with time? | Line with points or small multiples | Time spacing, missing gaps, repeated units, no false interpolation |
| Is there an association? | Scatter plot, density or faceted plot | Units, sample count, clipping, transformation, no implied causation |
| What proportion or count? | Aligned bars/dots with explicit denominator | Zero visibility, measured versus planned n, ordering |
| What are exact values? | Table | Precision, missing codes, units, readable ordering |
| How do multiple variables compare? | Small multiples on shared scales, linked views | Comparable axes and normalization, clear group keys |
| How are biological entities connected? | Tree/network or schematic | Edge semantics, topology vs layout distance, observed vs hypothetical |
| How is a high-dimensional space represented? | Projection plus original-space diagnostics | Metric, projection, fidelity; displayed density is not automatically source density |

Use a grid for alignment and meaningful whitespace for group boundaries; labels horizontal where practical. Direct labels can reduce legend lookup; retain necessary scale, axes, units and reference information. Remove decorative frames, excessive colors and unnecessary tick marks, not evidence. Unusual axis transformations may require more guidance. Preserve visible observations behind summaries where feasible. If a figure does not expose a pattern more clearly than a table, use a table.

**Human review protocol (S01 pp. 881–883):** show early draft briefly to an unfamiliar reader and record what drew attention first (one-second test). Then ask them to interpret the figure without explanation (reverse feedback). Ask about axes, units, groups, uncertainty and conclusion; record their interpretation before clarifying. Revise and repeat if the conclusion or uncertainty was misread. This tests communication, not statistical validity. S01 treats beauty as an opportunity after clarity, not an automatic score. AZML allows harmonious editorial colors, deliberate composition and visual motifs provided they do not obscure data. The [original specimen](../studies/pov-figure-studio.html) illustrates chart redesign without reproducing publisher figures.

## CORE04 — Observation state is not magnitude

S04, PDF pp. 1–2, Figs. 1–2: zero can disappear when encoded by length, area or angle. Retain a marker, category, label or visible heatmap cell; distinguish zero from missingness. Show reference and uncertainty for differences. Do not equate an interval spanning zero with equivalence; if equivalence is the claim, show justified prespecified bounds and the appropriate interval. For non-detection, indicate the limit and preserve different limits. For count zero, report denominator and appropriate upper confidence bound when applicable.

AZML local state vocabulary; not the source's own schema:

| State | Numeric semantics | Suggested mark |
|---|---|---|
| measured | Finite value including actual zero | Point/line/cell on quantitative scale; explicit zero mark |
| rounded_or_thresholded | Recorded value affected by stated resolution or threshold | Recorded point plus disclosed transformation |
| below_detection | Censored; threshold, not an exact zero | Limit marker with direction and legend |
| missing | Measurement unavailable | Separate gray symbol or labeled cell; no numeric value |
| excluded | Excluded by declared QC rule | Distinct status and reason, preserve denominator |
| not_applicable | Quantity undefined for this case | Distinct dash/status with explanation |
| estimator_refused | AZML extension: mathematical applicability failed | Distinct marker plus refusal reason, no numeric value |
| predicted | Numeric prediction is possible, but not an observed value | Separate styling and evidence key |

Prediction is an evidence type orthogonal to availability; use it alongside the appropriate observation state rather than as a missing-data code. Reference difference zero is a measured/estimated value with a named reference, not its own availability state. Never treat a refused or missing observation as zero; retain planned, measured, excluded and missing counts; state which denominator enters each statistic. For time series, leave gaps, or identify justified interpolation. For heatmaps, reserve separate missing/refusal markings rather than a value on the continuous scale. In a bubble plot a zero symbol must not acquire a fake positive area.

## CORE05 — Color follows the task

S05, pp. 1071–1072: classical rainbow scales can create false boundaries and unequal visual steps. For continuous magnitude prefer a tested monotonic-lightness, perceptually ordered map such as viridis. S05 also discusses hue nameability and meaningful banding; specific region identification tasks can justify an alternate map. That is not a blanket endorsement of rainbow for quantitative comparison. No single map suits all tasks.

S06, pp. 2306–2307: essential distinctions need redundancy (shape, line, labels, patterns or grayscale channels), and the finished figure must be inspected under alternate vision conditions. Use accessible starting palettes (Okabe–Ito, ColorBrewer, Scientific Colour Maps, appropriate named library maps); record the chosen version, direction, scale, missing and clipping rules. For microscopy separate channels in grayscale and use accessible merge where needed. Simulations are model-dependent. Palette checks and text contrast cannot guarantee figure-level accessibility.

AZML keeps editorial accents, scientific encodings and artistic colors independent. Test the actual marks at final size, grayscale and relevant CVD simulations; note faint thin marks on white, distinguishability, background, legend and non-color cues. Use descriptive labels rather than referring only to red or green lines in captions. For private evidence prefer local inspection tools rather than uploading images to external simulators. Record tools/model and limitations. No new palette or accessibility claims in this bundle.

## CORE06 — Image figures and analysis

S07, Figs. 2–3 and pp. 171–177, establishes minimal, recommended and ideal levels. Apply the primary checklist for publication; this summary does not replace it. Preserve originals. Use representative examples, locate an inset in its parent, separate distinct fields, disclose crop/rotation/processing, use a physical scale rather than objective magnification alone, identify channels, and explain all annotations without obscuring data. For quantitative comparisons apply identical processing and display adjustments; record settings and avoid misleading clipping. Quantify from suitable data before display transformations. Show individual grayscale channels for detail; explain LUT and intensity range, especially nonlinear/pseudocolor. Distinguish availability of original, processed and presented images; report practical storage limitations. Prefer accessible lossless data and appropriate repositories when feasible.

| Workflow type | Core reproducibility questions (AZML synthesis of S07) |
|---|---|
| Established | What workflow/version/platform, key settings, manual ROI, input/output example? |
| New | Which components and order, version/settings, code or pipeline, example data, ROI, rationale and limitations? |
| ML | Which method and model, training/retraining provenance, independent validation examples, settings, limitations and access? |

Recommended/ideal additions depend on workflow type (all settings, public examples, tutorials, easy installation, standardized formats); do not label them universally mandatory. Link to the source's actual printable checklists in the register.

S08, Figs. 1–4 and restoration discussion: a multiscale optical plate can connect overview, acquisition geometry, closeups and timepoints; label scale and time at each level. Distinguish native and expanded physical scales. A conceptual acquisition trade-off schematic should be marked schematic; prospective smart imaging is not measured performance. Reconstruction may hallucinate detail; preserve observed vs reconstructed status and validate quantitative conclusions. Uncertainty methods themselves need assessment. These are AZML applications of a technical review, not new microscope design requirements.

## CORE07 — Graphical abstract and visual storytelling

S09, pp. 1664–1665, Fig. 1 and Table 1: the central narrative matters more than a particular graphic style. Start with the one-sentence message; choose the minimum objects and relationships to make it intelligible. Build a thumbnail-readable master, test small-scale legibility, preserve an editable version, then adapt for slide/poster/social use. Avoid unsupported causal arrows and unlabeled speculation. Mark illustrative elements; keep quantitative claims linked to evidence.

Manual vector assembly provides flexibility and control; template platforms can reduce design effort while imposing style/export/license constraints. Check asset-specific rights and journal delivery conditions. S09 lists BioIcons, HealthIcons, BioArt, PhyloPic and BioRender; these are resources, not a license grant. Record source, creator, license, modification and attribution per asset. No third-party icon copied here. Visual abstraction can expose ambiguities in scientific reasoning; discuss with collaborators before polishing. S09 does not establish universal communication-metric benefits.

## CORE08 — Interactive companion websites

S10, pp. 2113–2114, Fig. 1: static paper remains the central evidence narrative; a companion site can host useful interactive visualizations, 3D models, animation and exploratory resources. Markdown and lightweight web components can be enough; GitHub Pages is one example. Complement rather than duplicate the paper. Keep files modest, support low bandwidth, maintain publication quality and document updates.

AZML implementation proposal:
1. Publication overview: concise claim, study version, links to paper/data/code, static fallback.
2. Explore: one task per view; show legend/units, active filters, denominators, original-vs-projected meaning, keyboard and non-color alternatives.
3. Details: exact table/export, data/receipt identity, analysis method, caveats and figure source.
4. Archive: freeze a reviewed publication snapshot; pin code/data versions, record update date and readable change log. Corrections are versioned, not silent replacements. Maintain archival copies independent of hosting where feasible.

Keep private/unpublished data out of public hosting until release approved. Do not load moving upstream analysis code or external data during rendering by default. An interactive supplement does not replace permanent data/analysis archives. No site deployed in this bundle.

## Putting this into practice

Use this handbook with the existing [figure review](figure-review.md) and [production governance](../tools/governance.md). Record decisions, not scores: message, context, graph, evidence status and denominator, color semantics, source/rights, review feedback and delivery. Keep human judgment for actual readability and scientific integrity. The first synthetic specimen tests the communication choices, not biological models. Existing tokens and CLI contracts are unchanged; federation integration can follow review of its separate pilot. Historical Points of View extraction, empirical reader testing, actual print/browser accessibility checks, reusable components and repository-specific figure migrations remain follow-up work.
