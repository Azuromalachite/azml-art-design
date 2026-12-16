# Repository Notes for Collaborators & AI Agents

This is a **personal art & design curation archive and lightweight studio kit** — used both to collect visual references and to pull real tokens/templates when making websites, posters, and graphics in the AZML style. It is **not** a scientific publishing repo or corporate compliance system.

## Using This Repo to Design Something

1. Read [DESIGN.md](DESIGN.md) (or load [skills/azml-design/SKILL.md](skills/azml-design/SKILL.md)) first for the one-shot aesthetic brief, do/don't rules, and medium guidance.
2. Pull concrete values from [kit/tokens.css](kit/tokens.css) or [kit/tokens.json](kit/tokens.json), and start from [kit/templates/](kit/templates/) when helpful.
3. Check [collections/artists-and-studios.md](collections/artists-and-studios.md) and [collections/works.md](collections/works.md) when you need deeper visual inspiration — pay attention to the nuances (for example, Swiss grids without canonical Swiss palettes, or Damien Hirst's seriality/specimen display specifically).
4. Use the optional Node 20+ CLI in [tools/](tools/) (`node tools/azml.mjs`) when you want local preview, medium context, or editable millimeter SVG exports from `studies/`.

For shared research figures, consult the opt-in [federation pilot](kit/federation.md). Keep project-specific accents editorial, scientific encodings semantic, and consumer mappings local. Pin reviewed commits; no automatic updates or new hosted CI. Run `node --test tools/federation.test.mjs` when changing federation code or contract.

## Editing This Repo

- **Stay lightweight and practical.** Keep `collections/` and `style/` as clean Markdown, keep `kit/` limited to stable reusable assets (tokens, live specimen, clean starters), and put experimental visual sketches in `studies/` — only promote a study into `kit/` after real usage, and don't add empty placeholder stubs or heavy frameworks.
- **Keep tokens and tools in sync.** If you change a color, font stack, or spacing value, update `kit/tokens.json`, `kit/tokens.css`, and the notes in `style/` together. When touching `tools/` or shared study geometry, run `node tools/run-tests.mjs` and `python -m unittest discover -s tools -p "test_*.py" -v`.
- **Public repo hygiene.** Link out to external artworks, archives, and Google Fonts rather than committing copyrighted images, font binaries, or private personal notes.
- **Multi-session Git hygiene.** Stage explicit file paths (never `git add -A` or `git add .`) and check `git diff --cached --stat` before committing; batch commits per logical change rather than one commit per file; check open PRs and retarget any stacked child PRs onto `main` before merging and deleting a parent branch.
