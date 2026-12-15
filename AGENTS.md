# Repository Notes for Collaborators & AI Agents

This is a **personal art & design curation archive and lightweight studio kit** — used both to collect visual references and to pull real tokens/templates when making websites, posters, and graphics in the AZML style. It is **not** a scientific publishing repo or corporate compliance system.

## Using This Repo to Design Something

1. Read [DESIGN.md](DESIGN.md) (or load [skills/azml-design/SKILL.md](skills/azml-design/SKILL.md)) first for the one-shot aesthetic brief, do/don't rules, and medium guidance.
2. Pull concrete values from [kit/tokens.css](kit/tokens.css) or [kit/tokens.json](kit/tokens.json), and start from [kit/templates/](kit/templates/) when helpful.
3. Check [collections/artists-and-studios.md](collections/artists-and-studios.md) when you need deeper visual inspiration — pay attention to the nuances (for example, Swiss grids without canonical Swiss palettes, or Damien Hirst's seriality/specimen display specifically).

## Editing This Repo

- **Stay lightweight and practical.** Keep `collections/` and `style/` as clean Markdown, keep `kit/` limited to stable reusable assets (tokens, live specimen, clean starters), and put experimental visual sketches in `studies/` — only promote a study into `kit/` after real usage, and don't add empty placeholder stubs, validation receipts, planted-defect scripts, tracking bundle IDs, or scientific-publishing boilerplate.
- **Keep tokens in sync.** If you change a color, font stack, or spacing value, update `kit/tokens.json`, `kit/tokens.css`, and the notes in `style/` together.
- **Public repo hygiene.** Link out to external artworks, archives, and Google Fonts rather than committing copyrighted images, font binaries, or private personal notes.
- **Multi-session Git hygiene.** Stage explicit file paths (never `git add -A` or `git add .`) and check `git diff --cached --stat` before committing; batch commits per logical change rather than one commit per file; check open PRs and retarget any stacked child PRs onto `main` before merging and deleting a parent branch.
