# Studio Kit

Reusable assets for building websites, posters, and graphics in the AZML style — or pointing AI tools at concrete values.

- [tokens.json](tokens.json) — machine-readable colors, font stacks, spacing, type sizes, and layout measures
- [tokens.css](tokens.css) — drop-in CSS custom properties matching `tokens.json`
- [specimen.html](specimen.html) — open locally in a browser to see palettes (click to copy hex), typography (including Thai), and spacing rhythm live
- [templates/editorial-page.html](templates/editorial-page.html) — clean responsive editorial web page starter
- [templates/poster-a2.svg](templates/poster-a2.svg) — editable A2 (420×594 mm) modular poster starter for Figma, Illustrator, Inkscape, or browser

## Practical Notes

- **Fonts:** `specimen.html` loads Google Fonts for live preview; `editorial-page.html` uses local/system fallbacks by default so you can opt in to web fonts per project. No font binaries are bundled.
- **Local clipboard:** If a browser blocks clipboard access on `file://`, `specimen.html` falls back gracefully so you can copy the displayed hex directly.
- **Poster guides:** The `#grid-guides` layer in `poster-a2.svg` is hidden by default (`display="none"`). Unhide it while composing in Figma/Illustrator/Inkscape, and hide it again before exporting.
- **Using the web starter:** Copy `tokens.css` alongside `editorial-page.html` (or update the `<link>` path).

## Related experiments

The [living interface study](../studies/living-collections.html) and [From rule to form](../studies/from-rule-to-form.html) use these tokens without adding dependencies. They live in `studies/` until real use justifies promoting a pattern into the kit.
