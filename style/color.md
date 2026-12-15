# Color & Palettes

I like thinking of color as a **phenomenon** — light, refraction, iridescence, paper, pigment, and atmosphere — rather than a rigid set of brand colors.

These are favorite starting swatches for editorial work, not permanent limits. Every piece gets to choose its own chromatic world.

## Three independent families

- **Editorial:** curated atmosphere, narrative and readability. The stable studio tokens below are editorial starting points.
- **Scientific:** data semantics, accuracy and accessibility; see [scientific color](scientific-color.md). White grounds and quiet typography are useful defaults, not a requirement for every figure.
- **Artistic:** expressive, rule-generated and material-inspired color; see [artistic color](artistic-color.md). Saturation and darkness are freely chosen for the piece.

[Chromatic worlds](../studies/palette-explorer.html) compares these families and their visual relationships. A common composition language does not require a common color palette.

## Paper & Ink Base

A calm, warm editorial ground instead of stark pure-black-on-white.

| Swatch | Hex | Role |
|---|---|---|
| Warm Paper | `#F9F8F4` | Default page / canvas ground |
| Crisp White | `#FFFFFF` | Clean highlight or bright print ground |
| Deep Ink | `#202E32` | Primary text and strong dark mark |
| Muted Slate | `#526267` | Secondary text and quiet captions |
| Hairline | `#C7CDC9` | Subtle dividers and grid lines |
| Deep Steel | `#294D68` | Quiet accent / interactive links |

## Editorial Illustration Palette

Gentle, understated warmth — good for character, narrative, and light humor.

| Swatch | Hex | Feel |
|---|---|---|
| Dusty Blue | `#A8C4D7` | Calm cool anchor |
| Warm Cream | `#FDF4E8` | Soft paper warmth |
| Soft Coral | `#E9A99E` | Optional muted coral / terracotta lift |

## Muted Editorial Optical & Material Accents

Atmospheric hues that pair well with paper/ink or shift into monochrome, duotone, and spectral studies.

| Swatch | Hex | Feel |
|---|---|---|
| Material Teal | `#79A69A` | Mineral, quiet botanical / patina tone |
| Spectral Lavender | `#A395B7` | Soft optical / atmospheric tint |

## Quick CSS Snippet

Handy starting point for personal web sketches:

```css
:root {
  --paper: #F9F8F4;
  --white: #FFFFFF;
  --ink: #202E32;
  --muted: #526267;
  --line: #C7CDC9;
  --accent: #294D68;

  --dusty-blue: #A8C4D7;
  --cream: #FDF4E8;
  --soft-coral: #E9A99E;
  --material-teal: #79A69A;
  --spectral-lavender: #A395B7;
}
```
