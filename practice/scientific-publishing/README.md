# AZML scientific publishing system

Draft v0.1.0 | PUB-R01–08

Design is the organization of evidence. The central visual claim determines the figure, not the color palette. Preserve the distinction between measured observation, prediction, simulation, conceptual illustration and speculation. Aesthetic cohesion must never change the evidence.

## Figure grammar

- White ground, dark neutral text, compact annotations, intentional negative space; no ornamental gradients or shadows.
- Start with the scientific question and output size. Use aligned panels, consistent axes where comparison requires it, explicit units and denominators, and labels near their referents.
- Direct labels and redundant encodings (shape, dashes, patterns) precede color-only legends. Use neutral context, a highlight for the focal result, and project-specific semantic colors. No universal taxonomy palette.
- Show distributions and individual observations where appropriate; label uncertainty intervals, sample sizes, aggregation and missing data. Avoid misleading baselines, smoothing, truncation or image manipulation.
- Distinguish a conceptual diagram from a quantitative panel. Do not turn a model into an observation through presentation.
- Design at physical output size; keep text and line art editable; preserve raw image provenance and necessary scale bars.

## Modules

| ID | Deliverable |
|---|---|
| PUB-R01 | This editorial charter and evidence grammar |
| PUB-R02 | [Matplotlib style](azml.mplstyle) |
| PUB-R03 | [Figure and semantic encoding recipes](figure-recipes.md) |
| PUB-R04 | [Editable multipanel example](../../specimens/publishing/figure.svg) |
| PUB-R05 | [Graphical abstract template](../../specimens/publishing/graphical-abstract.svg) |
| PUB-R06 | [Manuscript scaffold](templates/manuscript.md) |
| PUB-R07 | [Submission and export contract](export.md) |
| PUB-R08 | [Provenance manifest](templates/figure-manifest.json) and validation |

The sample artwork uses only synthetic data and original marks. No AZML brand mark is mandatory in journal submissions. The style is a draft internal default, not a publisher-specific compliance guarantee. Journal and conference instructions override it.
