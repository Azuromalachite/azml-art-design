# Harness validation receipt — 2026-12-15

Core functions executed in JavaScript runtime before commit: 32 named tests passed. Includes complete conceptual fixture, incomplete draft, missing/incorrect hash, invalid path, missing science metadata, pending rights, false release, invalid owner approval, permitted custom dimensions and non-scientific exceptions. Fixture approvals are synthetic test values only.

- PASS — five profiles dispatch
- PASS — valid draft has no errors and warnings
- PASS — draft not releasable
- PASS — complete conceptual fixture passes release metadata
- PASS — invalid schema
- PASS — draft status
- PASS — missing purpose
- PASS — negative dimensions
- PASS — unknown format
- PASS — placeholder flagged
- PASS — unknown evidence type
- PASS — traversal rejected
- PASS — duplicate path
- PASS — two editable masters
- PASS — hash mismatch
- PASS — missing file
- PASS — pending rights
- PASS — no rights evidence
- PASS — wrong delivery extension
- PASS — observed data missing
- PASS — missing units
- PASS — duplicate panel
- PASS — null sample reason missing
- PASS — blocked review
- PASS — rights N/A
- PASS — approval absent
- PASS — invalid date
- PASS — valid custom dimensions permitted
- PASS — editorial does not require scientific panels
- PASS — N/A with rationale permitted for optional review
- PASS — invalid slug rejected
- PASS — invalid manifest returns diagnostic

Replay: node harness/cli/azml.mjs self-test. This executes the core tests. The Node CLI filesystem wrapper, checkout replay and actual agent/platform loading have not yet been independently executed in this environment. No claim of production readiness. A filesystem integration replay is supplied at harness/cli/integration-test.mjs: run `node harness/cli/integration-test.mjs` on a checkout. It covers init/check, modified files, symlink and overwrite refusal, profile/context resolution and exit codes; it is not yet executed. Windows skips the symlink test. No real design pilot or visual QA has been performed. No CI enforcement added.
