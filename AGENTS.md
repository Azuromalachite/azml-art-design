# AZML repository guidance

Read identity/charter.md, identity/visual-grammar.md and docs/foundation-status.md before changing identity defaults. Preserve the owner's ability to review subjective design choices. Explicit preferences outrank proposed defaults; project briefs and accessibility requirements outrank decoration. Do not silently turn a draft tagline or palette into a ratified identity.

Public repository: do not publish private correspondence, personal stories, unpublished research, restricted artwork, third-party font binaries or assets without verified permission. Preserve source attribution and licence for any external assets; do not assume public access implies reuse rights. Do not change repository licence or visibility without owner direction.

For scientific graphics, keep evidence truthful: never alter data for aesthetics; use redundant encodings, units, provenance and legibility at intended size. Respect journal requirements. Separate scientific roles from atmospheric palettes.

For tokens run node tools/check-tokens.mjs; technical verification does not judge artistic quality. Report actual checks, blockers, and pending visual QA. Maintain editable assets, versioning and human review. No automatic merge authorization.

For production work, follow [harness/agent-instructions.md](harness/agent-instructions.md); use [the critique rubric](critique/review-rubrics/design-review.md) and report actual checks. Consult [knowledge/README.md](knowledge/README.md) for source status and avoid elevating literature leads or suggested preferences to binding rules. Run node tools/check-knowledge.mjs when editing the register. These draft instructions do not replace project constraints or owner review.

For a scoped publishing or poster brief, use [harness/README.md](harness/README.md) and `node harness/cli/azml.mjs context PROFILE`. The draft CLI checks declared metadata and file integrity only; use the actual rendered artifact and review rubric for design judgments. Do not fabricate rights attestations or owner approvals. The release-metadata check is opt-in and never authorizes publishing. No automatic merge.
