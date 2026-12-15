# AZML — Art & Design

*Order, variation and emergence.*

An independent creative practice exploring science, visual culture, information and material.

**Identity foundation v0.1.0 — draft.** Rigorous systems underneath, sensual atmosphere on top. A shared design language, not a single prescribed style.

## Explore

- [Identity charter](identity/charter.md)
- [Visual grammar and composition](identity/visual-grammar.md)
- [Typography](identity/typography.md)
- [Color grammar](identity/color.md)
- [Practice profiles](identity/practice-profiles.md)
- [Visual reference register](references/index.md)
- [Design tokens (JSON)](library/design-tokens/tokens.json) and [CSS](library/design-tokens/tokens.css)
- [Foundation specimen](specimens/foundation.html) — open locally in a browser
- [Roadmap and review ledger](docs/foundation-status.md)
- [Technical validation receipt](docs/token-validation.md)

## Practice

Posters · Visual identity · Scientific publishing · Molecular art · Generative design · Editorial illustration · Digital experiences · Material research.

## Review

This foundation is proposed, not a finalized brand identity. Project-specific design choices, artistic freedom and accessibility remain essential. No finalized logo, third-party artwork or font files are included.

Technical token checks: `node tools/check-tokens.mjs` (Node 18+). Aesthetic decisions require human review.

## Practice pilots — v0.1.0 draft

- [Scientific publishing system](practice/scientific-publishing/README.md): figure recipes, Matplotlib style, multipanel figure, graphical abstract, manuscript scaffold and export contract.
- [Poster system](practice/posters/README.md): scientific A0 portrait/landscape and editorial A2 portrait templates, layout and print checklist.
- [Practice verification receipt](docs/pub-pst-validation.md): deterministic SVG generation and geometry checks. Visual and production QA remain pending.

## Knowledge and creative production — v0.1.0 draft

- [Design knowledge base](knowledge/README.md) and [reading register](knowledge/reading-list.tsv)
- [Agent design workflow](harness/agent-instructions.md)
- [Critique and anti-patterns](critique/README.md)
- [Bundle status](docs/kb-har-crt-status.md) and [verification receipt](docs/kb-har-crt-validation.md)

## Design harness — v0.1.0 draft

- [CLI quick start](harness/README.md) — five profiles, scaffold, context and metadata review.
- [Context-specific skills](harness/skills/README.md) and [candidate constraints](harness/constraints/rules.md).
- [Harness verification receipt](docs/har-r02-r04-validation.md). Run `node harness/cli/azml.mjs self-test` and `node harness/cli/integration-test.mjs` on a checkout.
