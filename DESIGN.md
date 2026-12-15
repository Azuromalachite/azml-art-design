# DESIGN.md — AZML Style Brief (for Humans & AI Tools)

Point any coding, UI, poster, or image-generation tool at this file when you want it to design in the AZML sensibility.

## Core Aesthetic

**Rigorous systems underneath, sensual atmosphere on top.**
*Order, variation, and emergence.*

Aim for work that reads cleanly from across the room and rewards closer inspection: Swiss-informed spatial clarity and alignment holding space for warmth, color-as-phenomenon, materiality, and subtle human variation.

- **Influences to channel:** Richard Paul Lohse, Karl Gerstner, Swiss grid & whitespace *(not canonical Swiss palettes)*, Catalogtree, Josef Albers, Ugo Rondinone, Terumasa Ikeda, Formafantasma, Stefanie Posavec, Jürg Lehni, natural-history specimen plates. (Full notes in [collections/artists-and-studios.md](collections/artists-and-studios.md).)

## Assets to Pull Directly

- **Design tokens (CSS):** [kit/tokens.css](kit/tokens.css)
- **Design tokens (JSON):** [kit/tokens.json](kit/tokens.json)
- **Live visual specimen:** [kit/specimen.html](kit/specimen.html)
- **Web page starter:** [kit/templates/editorial-page.html](kit/templates/editorial-page.html)
- **A2 poster starter (SVG):** [kit/templates/poster-a2.svg](kit/templates/poster-a2.svg)

## Palette Starting Points

Use these as **editorial** defaults, not a global brand palette. For scientific data choose an independent encoding by data semantics ([scientific color](style/scientific-color.md)); for art use freely chosen or generated chromatic relationships ([artistic color](style/artistic-color.md)). [Explore all three families](studies/palette-explorer.html).

- **Editorial paper & ink:** paper `#F9F8F4`, crisp white `#FFFFFF`, deep ink `#202E32`, muted slate `#526267`, hairline `#C7CDC9`, deep steel accent `#294D68`
- **Editorial illustration:** dusty blue `#A8C4D7`, warm cream `#FDF4E8`, optional soft coral `#E9A99E`
- **Muted editorial optical & material accents:** material teal `#79A69A`, spectral lavender `#A395B7`

## Typography

Keep font roles few — quiet sans + quiet serif + selective character:

- **Primary sans:** `Instrument Sans` *(fallbacks: Arial, IBM Plex Sans, Space Grotesk)*
- **Editorial serif:** `Libre Baskerville` *(fallbacks: Newsreader, Source Serif 4)*
- **Technical / metadata mono:** `Fragment Mono` *(fallbacks: DM Mono, IBM Plex Mono)*
- **Archival mono:** `Cutive Mono` *(only for deliberate archival mood)*
- **Thai sans:** `Kanit`
- **Expressive display:** `Chonburi` *(sparingly for display headlines, never body copy)*

## Do / Don't

**Do**
- Lead with one dominant visual idea or organizing rule (grid, sequence, seriality, taxonomy, permutation).
- Use generous negative space, clear asymmetric hierarchy, aligned baselines, and subtle `1px` hairline rules (`#C7CDC9`).
- For editorial layouts, pair warm paper (`#F9F8F4`) and deep ink (`#202E32`) for calm contrast; keep body measure around `60–68ch`.
- Let controlled variation, organic detail, or optical color live inside a clean container.
- Keep project freedom intact — treat this brief as a shared sensibility, not a rigid corporate template.

**Don't**
- Don't use generic SaaS aesthetics: arbitrary purple/neon gradients, heavy drop shadows, glassmorphism, glossy badges, or boxed bento card clutter.
- Don't add decorative clutter where whitespace and typography already do the job.
- Don't paste faux-vintage noise or stock science/tech clichés (glowing DNA helices, generic mesh blobs, random glitch effects).
- Don't mix more than 2–3 type roles on a single piece.

## By Medium

- **Websites & interfaces:** Start from `kit/tokens.css` and `kit/templates/editorial-page.html`. Prefer open editorial grids, hairline dividers, quiet mono labels (`12px`, subtle tracking), strong display headlines (`clamp(2rem, 5vw, 3.25rem)`), and crisp keyboard/focus states.
- **Posters & print:** Start from `kit/templates/poster-a2.svg`. Pick one unmistakable macro-form that reads from across the room, anchor it on a modular grid with generous margins, and keep metadata compact and quiet.
- **Editorial illustration & graphics:** Keep linework gentle and expressive, favor restrained palettes (such as dusty blue + warm cream + optional muted coral), and leave deliberate breathing room.
- **Generative & procedural art:** Build from one clean geometric or ecological rule (spiral, grid permutation, serial taxonomy, optical shift) and let controlled variation create richness.

## Quick Prompt Snippet for AI Tools

Copy and adapt this whenever starting a project with an AI assistant:

> Follow the visual sensibility in `DESIGN.md` and `kit/tokens.css` from `Azuromalachite/azml-art-design`: rigorous systems underneath, sensual atmosphere on top. For editorial work, start with a warm paper/ink foundation (`#F9F8F4` / `#202E32`), restrained typography (`Instrument Sans`, `Libre Baskerville`, `Fragment Mono`), generous negative space, hairline structure instead of boxed cards, and one clear focal idea — while adapting the palette and composition to fit this project.
