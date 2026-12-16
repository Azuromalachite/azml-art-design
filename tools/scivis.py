"""Experimental descriptive figure-claim audit. No OCR, fitting or inference."""
import argparse
import hashlib
import json
import math
import os
from pathlib import Path
import stat

STATES = {"measured", "missing", "excluded", "not_applicable", "below_detection", "estimator_refused"}
EVIDENCE = {"observed", "predicted", "simulated", "illustrative"}
OPS = {"mean", "mean_difference", "fraction_ge", "max_ids"}


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def need(ok, msg):
    if not ok:
        raise ValueError(msg)


def finite(v):
    return type(v) in (int, float) and math.isfinite(v)


def name(v):
    return isinstance(v, str) and bool(v.strip())


def load(raw):
    need(len(raw) <= 8 * 1024 * 1024, "Input budget exceeded")
    def pairs(items):
        out = {}
        for k, v in items:
            need(k not in out, "Duplicate JSON key")
            out[k] = v
        return out
    def constant(v):
        raise ValueError("Nonfinite JSON constant: " + v)
    return json.loads(raw, object_pairs_hook=pairs, parse_constant=constant)


def ledger(source):
    need(isinstance(source, dict) and set(source) == {"version", "unit", "rows"} and source.get("version") == 1 and name(source.get("unit")), "Source version/unit required")
    rows = source.get("rows")
    need(isinstance(rows, list) and 0 < len(rows) <= 10000, "Invalid source row budget")
    out = {}
    for r in rows:
        need(isinstance(r, dict) and set(r) == {"id", "group", "state", "evidence", "value"}, "Invalid source row fields")
        need(name(r["id"]) and r["id"] not in out and name(r["group"]), "Duplicate or invalid identity/group")
        need(r["state"] in STATES and r["evidence"] in EVIDENCE, "Unknown state/evidence")
        need(finite(r["value"]) if r["state"] == "measured" else r["value"] is None, "Unavailable state must not carry numeric value")
        out[r["id"]] = r
    return out


def compute(source, contract):
    rows = ledger(source)
    need(isinstance(contract, dict) and set(contract) == {"version", "sourceSHA256", "claims"} and contract["version"] == 1, "Invalid contract")
    claims = contract["claims"]
    need(isinstance(claims, list) and 0 < len(claims) <= 100, "Invalid claim budget")
    results = {}
    def group(g, evidence):
        need(name(g) and evidence in EVIDENCE, "Explicit group and evidence kind required")
        cohort = sorted((r for r in rows.values() if r["group"] == g and r["evidence"] == evidence), key=lambda r: r["id"])
        need(cohort, "Unknown or empty cohort")
        obs = [r for r in cohort if r["state"] == "measured"]
        return {"group": g, "evidence": evidence, "cohortIds": [r["id"] for r in cohort],
                "contributorIds": [r["id"] for r in obs], "stateCounts": {s: sum(r["state"] == s for r in cohort) for s in sorted(STATES)}}, obs
    def mean(obs):
        return math.fsum(r["value"] for r in obs) / len(obs) if obs else None
    for c in claims:
        need(isinstance(c, dict) and c.get("op") in OPS and name(c.get("id")) and c["id"] not in results, "Invalid claim identity/operation")
        op = c["op"]
        required = {"id", "op", "group", "evidence"} | ({"other"} if op == "mean_difference" else {"threshold"} if op == "fraction_ge" else set())
        need(set(c) == required, "Unexpected claim fields")
        g, obs = group(c["group"], c["evidence"])
        groups = [g]
        unit = source["unit"]
        if op == "mean":
            value = mean(obs)
        elif op == "mean_difference":
            need(c["group"] != c["other"], "Contrast groups must differ")
            h, other = group(c["other"], c["evidence"])
            groups.append(h)
            a, b = mean(obs), mean(other)
            value = a - b if a is not None and b is not None else None
        elif op == "fraction_ge":
            need(finite(c["threshold"]), "Threshold must be finite")
            unit = "fraction"
            value = sum(r["value"] >= c["threshold"] for r in obs) / len(obs) if obs else None
        else:
            unit = "ids"
            maximum = max((r["value"] for r in obs), default=None)
            value = sorted(r["id"] for r in obs if r["value"] == maximum) if obs else None
        need(value is None or isinstance(value, list) or finite(value), "Nonfinite result")
        results[c["id"]] = {"id": c["id"], "value": value, "unit": unit, "groups": groups}
    return results


def same(a, b):
    if finite(a) and finite(b):
        return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-12)
    if type(a) is not type(b):
        return False
    if isinstance(a, dict):
        return a.keys() == b.keys() and all(same(a[k], b[k]) for k in a)
    if isinstance(a, list):
        return len(a) == len(b) and all(same(x, y) for x, y in zip(a, b))
    return a == b


def audit(source_raw, contract_raw, display_raw, figure_raw=None):
    s, c, d = map(load, (source_raw, contract_raw, display_raw))
    need(c.get("sourceSHA256") == sha(source_raw), "Stale contract/source digest")
    need(d.get("version") == 1 and d.get("sourceSHA256") == sha(source_raw) and d.get("contractSHA256") == sha(contract_raw), "Stale display receipt")
    expected = compute(s, c)
    actual = {}
    need(isinstance(d.get("claims"), list) and len(d["claims"]) <= 100, "Invalid display claims")
    for r in d["claims"]:
        need(isinstance(r, dict) and name(r.get("id")) and r["id"] not in actual, "Duplicate display identity")
        actual[r["id"]] = r
    findings = []
    for k in sorted(expected.keys() | actual.keys()):
        if k not in expected or k not in actual:
            findings.append({"claim": k, "reason": "Unknown or missing displayed claim"})
        elif not same(expected[k], actual[k]):
            findings.append({"claim": k, "reason": "Declared result, units or exact cohort/support ledger mismatch"})
    if figure_raw is not None:
        need(d.get("figureSHA256") == sha(figure_raw), "Stale figure digest")
    return {"status": "mismatch" if findings else "declarations-reconciled", "findings": findings,
            "sourceSHA256": sha(source_raw), "contractSHA256": sha(contract_raw), "displaySHA256": sha(display_raw),
            "figureSHA256": sha(figure_raw) if figure_raw is not None else None, "expected": expected,
            "nonClaim": "Descriptive declaration reconciliation only; no proof of pixel/artist binding, provenance authenticity or statistical inference."}


def metamorphic(base, variant, mode, factor=None):
    """Compare independently supplied source/contract/display triples; no variant generator."""
    a, b = audit(*base), audit(*variant)
    need(a["status"] == b["status"] == "declarations-reconciled", "Both independent receipts must reconcile first")
    sa, ca = map(load, base[:2]); sb, cb = map(load, variant[:2])
    ra, rb = ledger(sa), ledger(sb)
    need(ra.keys() == rb.keys(), "Cohort changed; this is sensitivity analysis, not invariance")
    aa, bb = {k: v for k, v in ca.items() if k != "sourceSHA256"}, {k: v for k, v in cb.items() if k != "sourceSHA256"}
    if mode == "permutation":
        need(sa["unit"] == sb["unit"] and ra == rb and aa == bb, "Not a pure row permutation")
    elif mode == "positive-unit-scale":
        need(finite(factor) and factor > 0 and sa["unit"] != sb["unit"], "Explicit positive scale and new unit required")
        for k, r in ra.items():
            expected = dict(r, value=r["value"] * factor if r["value"] is not None else None)
            need(same(expected, rb[k]), "Variant rows not scaled source")
        aa = {**aa, "claims": [{**c, **({"threshold": c["threshold"] * factor} if c["op"] == "fraction_ge" else {})} for c in aa["claims"]]}
        need(same(aa, bb), "Claim changed beyond allowed threshold transformation")
    else:
        raise ValueError("Unsupported transformation")
    ops = {c["id"]: c["op"] for c in ca["claims"]}
    failures = []
    for k, x in a["expected"].items():
        y = b["expected"][k]
        expected = x
        if mode == "positive-unit-scale" and ops[k] in {"mean", "mean_difference"}:
            expected = dict(x, unit=sb["unit"], value=x["value"] * factor if x["value"] is not None else None)
        if not same(expected, y):
            failures.append(k)
    return {"mode": mode, "status": "invariant-violation" if failures else "declared-invariants-hold", "failures": failures,
            "base": a["displaySHA256"], "variant": b["displaySHA256"],
            "nonClaim": "Only named transformation on supplied triples; not a sensitivity test of scientific conclusions or an independent rendering check."}


def read_bounded(path, limit=8 * 1024 * 1024):
    with Path(path).open("rb") as f:
        st = os.fstat(f.fileno())
        need(stat.S_ISREG(st.st_mode), "Regular file required")
        data = f.read(limit + 1)
    need(len(data) <= limit, "Input budget exceeded")
    return data


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("source", type=Path); p.add_argument("contract", type=Path); p.add_argument("display", type=Path)
    p.add_argument("--figure", type=Path)
    args = p.parse_args()
    r = audit(read_bounded(args.source), read_bounded(args.contract), read_bounded(args.display),
              read_bounded(args.figure, 32 * 1024 * 1024) if args.figure else None)
    print(json.dumps(r, indent=2, allow_nan=False))
    if r["findings"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
