---
name: azml-design
description: Design websites, posters, illustrations, and graphics in the AZML personal visual sensibility ("rigorous systems underneath, sensual atmosphere on top") using this repository's DESIGN.md, kit tokens/templates, and curated collections. Use whenever creating or refining visual, editorial, or UI work in the AZML style.
---

# AZML Design Skill

Use this skill when building a website, poster, graphic, or visual study in the AZML style.

## 1. Load the Source of Truth

Read these files in this repository before designing:

1. `DESIGN.md` — core aesthetic, do/don't guardrails, and per-medium briefs
2. `kit/tokens.css` or `kit/tokens.json` — starting editorial colors, typography stacks, spacing, and layout measures
3. `style/visual-grammar.md`, `style/color.md` (plus `style/artistic-color.md`, `style/optical-color.md`, `style/scientific-color.md`), and `style/typography.md` — deeper taste and color-family distinctions when needed
4. `collections/artists-and-studios.md` and `collections/works.md` — visual inspiration (pay attention to selective notes, e.g., Swiss grids without canonical Swiss palettes)

For cross-repository research figures, also read `kit/federation.md` and the pinned `kit/federation.json`. Select a project-local editorial profile, use the scientific color grammar independently, and preserve evidence, units, uncertainty and missingness. Use the optional `tools/federation.mjs` adapters and figure declaration checker; inspect actual output. Do not change numerical analyses or fetch moving main during rendering.

## 2. Apply the Sensibility

- **Core instinct:** rigorous systems underneath, sensual atmosphere on top (*order, variation, and emergence*). Simple from a distance; rich on inspection.
- **Structure first:** pick one dominant focal idea and one clear organizing rule (grid, sequence, seriality, taxonomy, or permutation). Use generous whitespace, aligned baselines, and `1px` hairlines (`#C7CDC9`) instead of heavy cards or drop shadows.
- **Color & type:** start from warm paper (`#F9F8F4`) and deep ink (`#202E32`) with restrained type (`Instrument Sans`, `Libre Baskerville`, `Fragment Mono`, Thai `Kanit`, selective `Chonburi`), and adapt the palette freely whenever the subject calls for a different mood.
- **Avoid generic AI defaults:** no neon/purple SaaS gradients, glassmorphism, boxed bento clutter, faux-vintage filters, or decorative noise.

## 3. Start From Real Assets

- **Websites / interactive pages:** start from `kit/tokens.css` and `kit/templates/editorial-page.html` (check `kit/specimen.html` and `studies/living-collections.html` for live visual rhythm).
- **Posters / print graphics:** start from `kit/templates/poster-a2.svg` (keep `#grid-guides` hidden on export), or export editable millimeter `.svg` plates from the interactive studies using `node tools/azml.mjs export`.
- **Experiments inside this repo:** place new visual sketches in `studies/`; only graduate patterns into `kit/` once they prove genuinely reusable on real work.
