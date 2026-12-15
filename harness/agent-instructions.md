# AZML agent design instructions — HAR-R01

Draft v0.1.0. This is the shared human-readable production workflow, complemented by the repository-local CLI and skill recipes described in README.md; not an installed agent integration or mandatory enforcement layer.

## 1. Resolve context before making

Read identity/charter.md, identity/visual-grammar.md and the relevant practice module. Read the applicable critique rubric and source notes only as needed. Establish audience, medium, intended physical/display dimensions, primary claim or experience, evidence source, rights, project constraints, and deliverable. Ask only if missing constraints prevent a useful safe draft; otherwise record assumptions. Preserve user-specified exclusions.

Distinguish non-negotiables (truth, rights, accessibility, explicit brief, venue constraints) from preferences (composition, typography, atmosphere) and proposed defaults (palette, tagline, token scales). Current draft identity is not ratified. Never silently generalize a one-off preference to every practice.

## 2. Compose before decorating

Write a compact design intent: one sentence of purpose, intended reading order, dominant organizing rule, semantic/material color behavior, and the focal visual. Use the practice profile and smallest appropriate set of tokens. For science, choose encodings based on analytical task and data; do not invent values, uncertainty, results, citations, sample counts or image details. For expressive work, allow experiments with justified deviations. Avoid stock biotech imagery and generic decorative UI patterns when they do not serve the brief.

Study references for transferable principles, not exact copying. Use source IDs and record what is adopted, reproduced, extended, challenged or parked. No third-party asset use without appropriate permission. Keep confidential input out of public repos and external services.

## 3. Produce and inspect

Generate an editable artifact and a reproducible source when appropriate. Pin tool versions, data and export dimensions. Consider meaningfully different alternatives when the brief warrants it, not arbitrary variants. Inspect the actual rendered artifact at target size and at reduced scale; use relevant checks (alignment, text overflow, contrast, CVD, units, evidence integrity, accessibility, font fallback, print or browser). Do not substitute a schematic preview for checking the exported file. Report actual checks and unexecuted checks separately.

## 4. Critique independently

Review the brief against the artifact, not the generator's explanation. Use critique/review-rubrics/design-review.md. Preserve negative findings. Give a specific location, observed defect, consequence, suggested revision and verification criterion. For iterative work, compare before/after and preserve accepted choices; avoid changes without a reason. A technical pass is necessary where applicable, not evidence of artistry.

## 5. Close and learn

Supply source and outputs, version, limitations, and decisions requiring review. Apply public-repository rules. No automatic merge or release. Record recurring defects as candidates for executable rules only after the pattern is understood; propose a positive and negative test and check false positives. Preserve exceptions for deliberate creative experiments; never gate aesthetic quality on a numeric score.

## Practice dispatch

| Brief | Read first |
|---|---|
| Scientific figure or publication | practice/scientific-publishing/README.md, figure-recipes.md and export.md (same directory) |
| Scientific or editorial poster | practice/posters/README.md, layout.md and production.md (same directory) |
| Identity, illustration, materials, generative work | identity/practice-profiles.md and visual-grammar.md; project-specific brief |
| Design references and research | knowledge/README.md and reading-list.tsv |
| Review and refinement | critique/review-rubrics/design-review.md and anti-patterns/register.md |

If a path is unavailable in a downstream project, explicitly say which context is missing; do not invent a standard.

HAR-R02–04 now have an initial implementation in [the harness](README.md). Use the relevant profile; its checks are opt-in, scoped to metadata and file integrity, and remain candidates pending real-project pilots.
