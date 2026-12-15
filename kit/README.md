# Studio Kit

Reusable assets for building websites, posters, and graphics in the AZML style — or pointing AI tools at concrete values.

- [tokens.json](tokens.json) — machine-readable colors, font stacks, spacing, type sizes, and layout measures
- [tokens.css](tokens.css) — drop-in CSS custom properties matching `tokens.json`
- [specimen.html](specimen.html) — open locally in a browser to see palettes (click to copy hex), typography (including Thai), and spacing rhythm live
- [templates/editorial-page.html](templates/editorial-page.html) — clean responsive editorial web page starter
- [templates/poster-a2.svg](templates/poster-a2.svg) — editable A2 (420×594 mm) modular poster starter for Figma, Illustrator, Inkscape, or browser

## Small practical notes

- The specimen requests fonts from Google Fonts; the editorial starter uses locally installed faces and system fallbacks by default. Opt in to web fonts if appropriate for the destination project's privacy and deployment requirements. No fonts are bundled.
- If clipboard access is denied (including some local-file contexts), select and copy the visible hex manually.
- The A2 starter's grid-guides group is hidden by default. Show it in an editor when composing; hide it again before export. Check font substitution and dimensions in the destination editor and printer workflow.
- Copy the linked stylesheet alongside the web template, retaining the relative path or updating the link. Public visibility does not establish a reuse licence; check with the owner before distributing assets outside the intended projects.
