# HAR-R04 — candidate executable constraints

Draft, opt-in CLI, not a mandatory CI gate. Synthetic fixture evidence only; no real-project defect recurrence established. Rules are intentionally limited to explicit metadata and file integrity.

| Rule | Checks | Related anti-pattern |
|---|---|---|
| HAR001 | Schema version, slug, profile and status | AP16 |
| HAR002 | Explicit release-candidate status | AP16 |
| HAR003 | Declared design intent | AP02 (metadata only) |
| HAR004 | Positive physical dimensions, format and stated venue constraints | AP04/AP10 (metadata only) |
| HAR005 | Explicit placeholder flag; release blocks declared placeholders | AP16 |
| HAR006 | Explicit evidence category and limitations | AP08 |
| HAR007 | Safe unique relative asset paths, roles and one editable master | AP12/AP14 |
| HAR008 | Existing regular nonsymlink asset and matching SHA-256 | AP14 |
| HAR009 | Source, rights status and documented basis | AP12 |
| HAR010 | Declared delivery file with requested extension | AP14 |
| HAR011 | Scientific panel metadata, sample count rationale, declared source data where applicable | AP06/AP07 |
| HAR012 | Review dispositions and evidence; unresolved blocks | AP14 |
| HAR013 | Explicit owner approval record and date | AP16 |

Draft mode tolerates incomplete metadata as warnings; structural/file defects and explicit blocks remain errors. Release mode promotes missing metadata to errors. No action publishes, merges or releases. Exit 0 indicates no errors from this scoped check, not artistic quality or factual certification; 1 indicates validation errors, 2 CLI/input/filesystem errors. Approval and rights entries are attestations, not independently verified permissions. Delivery extension is not file-format verification; dimensions are declared, not measured from the file. No SVG parsing, rendered text fit, CVD, contrast, scientific truth, accessibility, or aesthetic score is inferred. Never waive a failed integrity check for artistic reasons; change metadata/source legitimately and recheck. No universal palette, type size or layout rule.

The HAR003–013 checks are provisional; evaluate false positives against real pilots before requiring them. Existing token/knowledge/specimen validators remain separate. The CLI never executes commands stored in manifests, and never follows symlinks inside project asset paths. Local filesystem use only; not a sandbox for hostile concurrent modifications.
