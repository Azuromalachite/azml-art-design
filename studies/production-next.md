# Production tools — proposed next direction

The archive remains a place for creative exploration. Formal governance and a CLI are important when reusable assets and real workflows emerge; they should enable craft rather than standardize taste. This is a proposal for review, not a new mandatory process.

## First production harness

- **Context:** one command to gather the relevant style brief, palette family, references, reusable assets and project-specific intent. Preserve editorial/scientific/artistic distinctions.
- **Preview:** a local browser or static server entry point for studies; use actual rendered output, not only source checks.
- **Export:** deterministic editable SVG output with dimensions, model/settings and provenance; do not silently flatten text or misrepresent simulated colors.
- **Check:** objective checks for token agreement, links, dimensions, parseability, missing assets, declared source/rights and relevant accessibility/encoding constraints. Warnings must not masquerade as certification.
- **Review:** explicit owner review for creative decisions; record deviations as useful context rather than defects. A release can require technical completeness without requiring a fixed palette or aesthetic score.

Start with the smallest command set that helps the current optical/color studies. Reuse useful ideas from the earlier closed harness PR, but do not restore its entire infrastructure or impose scientific publishing boilerplate. Keep release checks distinct from exploratory sketches. The first optional implementation is in [tools/](../tools/). General SVG export and independent browser/rendering checks remain future work; technical checks do not certify aesthetics.

Useful reading: [scientific visualization](../collections/scientific-visualization.md) and [Books & Talks](../collections/books-and-talks.md), especially Katie Dill's discussion of encoding intent while preserving creative judgment.
