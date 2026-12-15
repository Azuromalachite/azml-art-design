# AZML design harness — v0.1.0 draft

HAR-R02–04 implementation. Node.js 18+; standard library only, no install or network required. Commands from repository root:

```sh
node harness/cli/azml.mjs profiles
node harness/cli/azml.mjs context figure
node harness/cli/azml.mjs init scientific-portrait demo-poster ./demo-poster
node harness/cli/azml.mjs check ./demo-poster
node harness/cli/azml.mjs check ./demo-poster --release
node harness/cli/azml.mjs self-test
node harness/cli/integration-test.mjs
```

Five profiles reuse committed SVG specimens: figure, graphical-abstract, scientific-portrait, scientific-landscape, editorial. The init command requires a nonexistent destination and existing parent; it copies the editable starter, creates project.json and README, hashes the asset, and marks it placeholder/draft. It does not render, install software, create a release, or overwrite existing work. If a filesystem write fails midway, a partial new directory may remain; inspect before retrying.

Context prints the relevant identity, tokens, practice instructions, skill and critique documents. Edit project.json to describe actual intent, target, assets, evidence/panels and review. Paths are portable relative paths beneath the project; use local files, not URLs as asset paths. For any intentional asset edit recompute its SHA-256 and update the record after review (e.g. sha256sum on Linux). Delivery must be separately recorded. Review dispositions are manual attestations with evidence; a final review and explicit owner approval remain required. Draft warnings are expected; release checks fail on missing fields. Never populate approvals, rights or inspection records fictitiously. Existing project-specific constraints remain authoritative.

See [rules](constraints/rules.md), [skills](skills/README.md), [agent instructions](agent-instructions.md) and [review rubric](../critique/review-rubrics/design-review.md). No agent framework integration, generic SVG parser, auto-approval or aesthetic scoring.
