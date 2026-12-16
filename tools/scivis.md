# SCIVIS01–06 — descriptive scientific claim reconciliation pilot

An optional local study, distinct from generic plotting/geometry/color engines. The prior Figure Doctor semantics contracts check declared ledgers. This experiment recomputes a small set of descriptive claims from an explicit source ledger and checks exact supporting identities against independently produced display declarations. It does not need third-party dependencies. No consumer changes, automatic scientific conclusions, or mandatory publication gate.

## Scope (chosen for this pilot)

| Bundle | Implemented capability | Boundary |
|---|---|---|
| SCIVIS01 | Source/claim/display SHA-256 binding, optional figure byte binding | Not authenticating the producer or proving actual artist/pixel mapping |
| SCIVIS02 | Recompute mean, difference of two group means, fraction >= declared threshold, all tied maximum IDs | Unweighted descriptive operations only, not model fitting, inferential tests or uncertainty |
| SCIVIS03 | Exact cohort/contributor IDs and state counts, evidence-kind isolation, numeric zero distinct from unavailable | Six states, one global source unit; no censored estimation or thresholded numeric state support |
| SCIVIS04 | Independently supplied row permutation and positive unit scaling receipts | Exact declared transforms only, not automatic variant production or sensitivity inference |
| SCIVIS05 | Changed cohort refusal, domain-specific use-case recipes | Real producer/artist adapters not implemented, no real research claim adjudicated |
| SCIVIS06 | Native tests with independently authored expected claims and planted defects, local CLI | Small synthetic sanity checks, not independent accuracy estimates |

## Contract

Source JSON: version 1, unit (nonempty string), rows (1–10,000); each row has exactly id, group, state, evidence, value. IDs unique. State measured requires finite numeric value (zero valid). Other states missing, excluded, not_applicable, below_detection, estimator_refused require null. For below_detection this pilot preserves the unavailable state only; quantitative detection limits or censoring models remain outside scope. Evidence observed/predicted/simulated/illustrative is selected explicitly for each claim. A measured value in predicted evidence means numeric model output, not experimental evidence. No automatic pooling across kinds. Group/evidence cohorts must exist; a cohort with no numeric contributors yields null, not zero.

Contract JSON: version 1, sourceSHA256 (exact source bytes), claims (1–100), each with id, op, group, evidence. For mean_difference add other (second group; first minus second); for fraction_ge add finite threshold in source units. For max_ids all exact ties returned in sorted ID order. A group with no numeric contributors produces null for any operation. Numeric means are arithmetic means and fraction denominator is the count of numeric contributors in the declared evidence-kind cohort; do not apply to weighted or planned-denominator questions. For fraction_ge the numerator is count of values meeting inclusive threshold. No automatic threshold search or significance tests.

Display JSON: version 1, sourceSHA256, contractSHA256, claims: array of id, value (scalar, sorted IDs or null), unit (source unit, fraction, or ids), groups (list in claim order of group, evidence, sorted cohortIds, sorted contributorIds and stateCounts for all six states). Optional figureSHA256 binds exact figure bytes when --figure is provided. Independent producer must emit these declarations; never call compute to create the display ledger being audited, since doing so would make the test circular. Actual plotting code/artist link still needs independent inspection. Numeric tolerances 1e-9 relative / 1e-12 absolute for declared values; use study-specific precision review. Claim and row keys strict, no arbitrary code evaluation. JSON duplicate keys/nonfinite constants rejected. For actual figure receipts, keep raw source and declarations private and inspect all derived metadata before publication.

```bash
python tools/scivis.py source.json claims.json display.json --figure figure.svg
```

Without --figure, only declaration bytes are bound. CLI outputs recomputed expected values and mismatched claim IDs; exit 1 for mismatch, malformed/stale input raises an error. The fixture in tools/test_scivis.py supplies hand-authored values and cohort ledgers and can generate a local synthetic example:

```bash
PYTHONPATH=tools python - <<'PY'
from pathlib import Path
from test_scivis import fixture, bind
for path, data in zip(["source.json","claims.json","display.json"],bind(*fixture())):
    with Path(path).open("xb") as f:
        f.write(data)
PY
python tools/scivis.py source.json claims.json display.json
python -m unittest discover -s tools -p 'test_scivis.py' -v
```

## Metamorphic checks

Call metamorphic(base, variant, "permutation") with two independently generated source/contract/display byte triples. Both must reconcile. It verifies unchanged IDs, row values and claim definitions regardless of source row order. For "positive-unit-scale", pass factor (positive finite) and require exact scaling of every numeric row and threshold, unchanged state/group/evidence IDs, changed unit; means/differences scale, fractions and maximum identities stay fixed. Comparison of computed invariants uses the same small numerical tolerance. Floating-point tie/threshold changes can legitimately fail; inspect precision. This is a test of a prescribed representation transform, not a claim about unit dimensional correctness or scientific validity. No subset invariance: changed cohort raises an explicit refusal. Downsampling, weighting, new null models or alternative feature selections are distinct sensitivity experiments and need declared estimands, independently computed receipts and appropriate statistics.

## Domain recipes, not executed consumer adapters

- Foldometry: isolate numeric dimension estimates from refusal/missing and simulation versus natural evidence; compare exact cohort IDs. Stratification by rank/depth/metric must be explicit; unequal sampling depth is sensitivity, not row permutation. No new intrinsic-dimension estimator.
- Motif-limits: count above a predeclared score threshold among a specified evidence cohort; unavailable predictions not incorrect predictions. Coverage, precision and test split require separate domain denominators; fraction_ge is not a precision estimator.
- PINDR: keep cohort/observation IDs and numeric zero; only use this fraction when denominator is the numeric contributor set. Planned/eligible and overlapping taxonomic sets are out of scope.
- Plasmid scaling: descriptive summary of slope estimates only when scientific intent supports that summary; do not average heterogeneous fitted slopes to infer pooled scaling. Bootstrap intervals and fitted-line artist binding need specialized validation.
- Chi: tied maximum motif identities among a declared complete candidate universe; changing null/strand model is sensitivity, not invariance.
- CYP: observed and predicted structural metric values use separate evidence kinds. Repeated chains/structures are not independent replicates merely because they have distinct IDs.

These are recipes for future producer adapters. No research source data copied, model runs performed or scientific claims asserted.

## Executed validation

Exact committed local blobs: tools/scivis.py 951024cc71fe5b12666268aab75cceb65a02fbf9; tools/test_scivis.py 7b8c3eaed0340cde733cc0bad5a50c5d536b5510. Python 3.13.5: 5 native unittest groups passed. Seven planted declaration defects detected: wrong mean, wrong unit, wrong fraction, lost tied winner, undefined fraction replaced by zero, lost cohort ID, missing claim. Refused stale digest, unbound figure, numeric refusal, duplicate ID, changed-cohort invariance and corrupted transformed receipt. Hand-authored expected values: A mean 4 bp, A-B difference 2 bp, A fraction >=6 is 2/3, maximum IDs b/c, unavailable group fraction null. Native CLI on fixture returned declarations-reconciled. Permutation and exact 2x scaling passed. Not a real figure/artist audit; no independent benchmark, full core suite or consumer integration. No new dependencies or CI.

Next: consumer-specific independent producer receipts with exact mark IDs, artist-level extraction via reviewed existing tools (e.g. ReproFig), externally validated uncertainty and domain-specific sensitivity experiments. No generic renderer or palette algorithm added.
