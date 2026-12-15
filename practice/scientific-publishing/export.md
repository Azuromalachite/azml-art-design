# Export and submission contract

Draft v0.1.0. Last external guideline check: 2026-12-15.

AZML defaults are not submission rules. Record the target venue, article type, submission stage, applicable specification URL and date before export. Nature's guidance differs even between pages/article types; do not hardcode one width across all publications. Its final-submission guide favors editable vector art and sans-serif lettering; the research figure guide discusses accessible color and editable labels. PLOS Medicine specifies different font and raster requirements. Verify the exact journal rather than applying another journal's settings.

Official sources:
- https://research-figure-guide.nature.com/figures/preparing-figures-our-specifications/
- https://www.nature.com/nature/for-authors/final-submission
- https://journals.plos.org/plosmedicine/s/figures

## Export checklist

1. Preserve source data, plotting code, input checksum, environment, transformations and figure manifest. Record all manual edits.
2. Set intended physical dimensions in the authoring source. Check font size and line width after any scaling; don't rely on zoom.
3. Keep vector labels editable; keep photographic/raster layers at source resolution and record any permitted adjustments. Check actual pixel dimensions and effective resolution at final size; increasing DPI metadata does not create detail.
4. Review contrast, grayscale, color-vision simulation, label overlap and redundant marks; verify axes, units, scale bars, data counts and caption consistency.
5. Supply required file format, fonts, raster resolution, color profile and panel labeling according to the specific venue. Keep an editable master even if a delivery copy is flattened.
6. Reopen the exported file in an independent viewer and print or proof at target size. Review by a scientist and designer; ensure no confidential data or unlicensed asset is published.

Suggested internal working export: SVG with live text or PDF vector for line art; 300 dpi preview only (not a universal acceptance criterion). A required journal format may differ.
