# Scientific Figures — Compositional Instincts

How the AZML sensibility (*rigorous systems underneath, sensual atmosphere on top*) translates into scientific figures, structural plates, multi-panel atlases, and workflow diagrams.

This is a companion to [visual grammar](visual-grammar.md), [scientific color](scientific-color.md), and the [scientific visualization handbook](scientific-handbook.md). **Evidence, honest encoding, and accessibility always come first** — visual restraint serves clarity and never overrides quantitative accuracy, contrast, or explicit uncertainty and missingness.

## Core Principles

- **Matte, ink-outlined 3D over plastic gloss.** Render molecular structures and 3D assemblies with flat or softly ambient-occluded shading and crisp dark contour lines instead of glossy specular highlights. Dense 3D forms should read like calm editorial print drawings that sit naturally beside 2D plots and type.
- **Quiet neutral ground, surgical color.** Push background context — reference structures, flanking loci, non-focal sequence positions, inactive regions — into pale warm gray or soft parchment first. Reserve saturated or darker hues strictly for what carries the argument, pairing a quiet monochrome ramp with at most one deliberate focal accent when appropriate, while respecting task-appropriate colormaps ([scientific color](scientific-color.md)).
- **Honest stillness for zero and missing data.** Keep measured zero, non-detection, and unavailable observations visibly distinct and calm (explicit white or neutral gray cells, labeled baseline marks, or quiet dashes) rather than letting them vanish or bleed into the quantitative color scale.
- **Explicit geometric bridges across scales.** Never make the reader mentally hunt for how Panel A connects to Panel D. Align shared coordinates along a single vertical or horizontal axis, pair 3D zooms directly beside matching plots, and use subtle linking geometry — translucent perspective zoom cones, faint vertical highlight bands, or crisp numbered hairline frames — to connect macro views to micro detail.
- **Natural-history plate taxonomy and seriality.** Organize comparative collections (homologs, views, mutagenesis matrices, fold catalogs) in disciplined hairline grids with generous breathing room so subtle structural or quantitative variation emerges through alignment rather than heavy borders.
- **Frosted optical layers and direct pill labels.** Where depth or grouping helps, float soft translucent envelopes over crisp linework instead of opaque heavy shapes. Label directly on or next to features with understated color-matched pills or short horizontal leaders so the eye rarely bounces back and forth to a distant legend — keeping text contrast and non-color redundancy intact.
- **Diagrams as architectural systems, not box-and-arrow clutter.** Draw protocols, pipelines, and evolutionary transitions like transit maps, quiet layered cards, or horizontal era bands with clear station nodes and breathing room rather than heavy bordered flowchart boxes.
- **A quiet touch of human craft.** When a small schematic or physical metaphor clarifies a mechanism, a gentle, disciplined editorial line drawing can sit comfortably alongside rigorous data — warm and authored, never decorative or cartoonish.

## What to Watch Out For

| Instead of... | Try... |
|---|---|
| Glossy, high-specular 3D renders with harsh highlights | Flat or softly shaded 3D with crisp dark silhouettes |
| Assigning bright competing colors to every background element | Pale neutral context plus a focused tonal ramp or single earned accent |
| Disconnected panels linked only by prose in the caption | Shared axes, 1-to-1 vertical pairing, translucent zoom cones, or numbered frames |
| Heavy black boxes and thick arrows for every workflow step | Parallel transit-style tracks, whisper-quiet layered cards, or open aligned columns |
| Distant legends forcing constant eye travel | Direct, legible color-matched pills or clean parallel leaders (with non-color cues) |
| Letting missing data look like zero or low signal | Distinct neutral or labeled states separated cleanly from the data scale |

## Quick Pre-Export Check

Before calling a figure finished (alongside [figure review](figure-review.md)):

1. **Context first:** If you squint, does background anatomy recede into calm neutral tones while the key finding stands out immediately?
2. **Scale continuity:** Can an unfamiliar reader trace every inset, zoom, and multi-track slice without reading the caption?
3. **Palette discipline:** Is every active hue earning its keep — and does the figure still hold up in grayscale and color-vision-deficiency checks at final print size?
4. **Line and label calm:** Are hairlines crisp, labels direct and uncrowded, and unnecessary boxes or gloss removed?

## Reference Studies to Appreciate

Published papers whose figures exemplify these principles in practice. Links point directly to the publisher via DOI so you can inspect the original figures at the source — no third-party figures are copied into this repository (DOIs verified 18 December 2026).

| Study | Focus | What to appreciate |
|---|---|---|
| [Nayfach et al., *Nature Biotechnology* (2026)](https://doi.org/10.1038/s41587-025-02995-0) | Phylogenetic tree & rings | Semicircular black-ink phylogeny with subtle gray clade wedges framed by crisp concentric PAM rings and generous white space. |
| [Faure et al., *Science* (2025)](https://doi.org/10.1126/science.adv9789) | Structures, contacts & discovery | Matte ink-outlined cryo-EM structures, frosted pastel surface overlays, color-matched pill labels, symmetrical base-pair contact plates, and quiet discovery workflows. |
| [Yu et al., *Nature Ecology & Evolution* (2025)](https://doi.org/10.1038/s41559-025-02895-1) | Structure + strip plots | Ghosted pale-gray protein context mapping data selectively onto functional residues, paired directly beside matching minimalist strip plots. |
| [Vaysset et al., *Nature Microbiology* (2025)](https://doi.org/10.1038/s41564-024-01889-2) | Phylogeny & domain evolution | Soft pastel clade wedges paired with crisp ink-outlined domain arrows and a horizontal era-banded evolutionary transition diagram. |
| [Yamaguchi et al., *Nature* (2026)](https://doi.org/10.1038/s41586-026-10135-0) | Multi-scale operon to mechanism | Neutral gray flanking genes against vivid focal genes, aligned sequence logos, ghost-surface dimers, boxed active-site zooms, and flat mechanism schematics. |
| [Wilkinson et al., *Science* (2024)](https://doi.org/10.1126/science.adq3977) | Structure & editorial craft | Warm cel-shaded ink-outlined RNP structure paired with an understated hand-drawn editorial metaphor beside rigorous structural data. |
| [Downes & Zanetti, *Nature Reviews Molecular Cell Biology* (2025)](https://doi.org/10.1038/s41580-025-00839-y) | Molecular landscape & specimen grid | Ink-outlined cel-shaded macromolecular coats, circular zoom loupes, orientation compasses, and taxonomic multi-view specimen grids. |
| [Baretić et al., *Nature Structural & Molecular Biology* (2025)](https://doi.org/10.1038/s41594-025-01715-1) | Structural comparison & conservation | Single neutral-gray reference against one pink query, monochrome white-to-magenta conservation maps, and a single bright orange ligand accent. |
| [Rochette et al., *Nature Biotechnology* (2026)](https://doi.org/10.1038/s41587-026-03078-4) | Mutagenesis codon matrix | Three-tier nested 64-codon hairline grid on a single monochrome sage scale (white = 0), tiny burgundy reference dots, and a hairline stop-codon frame. |
| [Rix et al., *Science* (2024)](https://doi.org/10.1126/science.adm9073) | Directed-evolution composite | Cross-panel alignment from mutation table to boxplots and 4×4 substitution tiles (explicit white `n.d.` cells), linked by translucent perspective zoom cones. |
| [VanInsberghe & van Oudenaarden, *Nature Reviews Molecular Cell Biology* (2025)](https://doi.org/10.1038/s41580-024-00822-z) | Protocol workflow map | Parallel color-coded transit-map tracks branching and converging through crisp circular station nodes inside light dashed phase frames. |
| [Tobiasson et al., *Nature* (2026)](https://doi.org/10.1038/s41586-025-09960-6) | Pipeline & embedding/tree pairing | Whisper-quiet monochrome gray layered-card pipeline, plus square UMAP embeddings stacked 1-to-1 above matching phylogenies in a restrained three-hue palette. |
| [Ricca et al., *Nature Communications* (2025)](https://doi.org/10.1038/s41467-025-63379-1) | Multi-modal experimental plate | Tube photos, streamline physics schematics, and clean ink beakers aligned vertically above matching cryo-EM micrographs and flat topology diagrams. |
| [Hocher et al., *Nature Microbiology* (2023)](https://doi.org/10.1038/s41564-023-01492-x) | Comparative logos & assembly ramp | Sequence logos with non-focal residues faded to pale gray and conserved columns tied by translucent ribbons, plus an ink-outlined monochrome blue dimer ramp. |
| [Wells et al., *Nature Chemistry* (2026)](https://doi.org/10.1038/s41557-026-02163-0) | Multi-track atlas & 3D zoom matrix | Shared residue axis sliced by numbered black frames, explicit gray for unavailable data, clean small-multiple distributions, and a 3×3 matrix pairing bars beside 3D zooms. |
| [Fer et al., *Trends in Genetics* (2025)](https://doi.org/10.1016/j.tig.2025.02.004) | Taxonomic fold atlas | Domain-of-life protein fold cabinet (ochre, forest green, slate blue) linked by a tiny cladogram and paired directly above a crisp numbered dot-matrix fold table. |
| [Kim et al., *Nature Structural & Molecular Biology* (2026)](https://doi.org/10.1038/s41594-025-01708-0) | 3D genomics & multi-track locus | Split-triangle contact maps, loop arcs, ChIP-seq peaks, and single-molecule fragment threads bound vertically by translucent pastel highlight ribbons. |
