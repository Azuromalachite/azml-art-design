import copy
import json
from pathlib import Path
import sys
import unittest

if str(Path(__file__).resolve().parent) not in sys.path:
    sys.path.insert(0, str(Path(__file__).resolve().parent))
from scivis import audit, compute, metamorphic, sha


def raw(x):
    return json.dumps(x, allow_nan=False, sort_keys=True).encode()


def fixture():
    def row(id, group, state, evidence, value):
        return dict(id=id, group=group, state=state, evidence=evidence, value=value)
    source = {"version": 1, "unit": "bp", "rows": [
        row("a", "A", "measured", "observed", 0),
        row("b", "A", "measured", "observed", 6),
        row("c", "A", "measured", "observed", 6),
        row("d", "A", "estimator_refused", "observed", None),
        row("p", "A", "measured", "predicted", 100),
        row("e", "B", "measured", "observed", 2),
        row("f", "B", "missing", "observed", None),
        row("g", "C", "below_detection", "observed", None)]}
    def claim(id, op, group, **extra):
        return dict(id=id, op=op, group=group, evidence="observed", **extra)
    claims = [claim("mean", "mean", "A"), claim("diff", "mean_difference", "A", other="B"),
              claim("rate", "fraction_ge", "A", threshold=6), claim("top", "max_ids", "A"),
              claim("empty", "fraction_ge", "C", threshold=6)]
    def group(g, ids, measured, missing=0, refused=0, below=0):
        return dict(group=g, evidence="observed", cohortIds=ids, contributorIds=measured,
                    stateCounts=dict(measured=len(measured), missing=missing, estimator_refused=refused,
                                     below_detection=below, excluded=0, not_applicable=0))
    a=group("A",list("abcd"),list("abc"),refused=1)
    b=group("B",list("ef"),["e"],missing=1)
    c=group("C",["g"],[],below=1)
    display=[dict(id=id,value=value,unit=unit,groups=groups) for id,value,unit,groups in [
        ("mean",4,"bp",[a]),("diff",2,"bp",[a,b]),("rate",2/3,"fraction",[a]),
        ("top",["b","c"],"ids",[a]),("empty",None,"fraction",[c])]]
    return source,claims,display


def bind(s,c,d):
    sr=raw(s); cr=raw(dict(version=1,sourceSHA256=sha(sr),claims=c))
    dr=raw(dict(version=1,sourceSHA256=sha(sr),contractSHA256=sha(cr),claims=d))
    return sr,cr,dr


class ClaimTests(unittest.TestCase):
    def test_manual_expected_values_and_zero_vs_missing(self):
        r=audit(*bind(*fixture()))
        self.assertEqual(r["status"],"declarations-reconciled")
        self.assertEqual(r["expected"]["rate"]["value"],2/3)
        self.assertIsNone(r["expected"]["empty"]["value"])
        self.assertEqual(r["expected"]["top"]["value"],["b","c"])

    def test_planted_claim_defects(self):
        for index,key,value in [(0,"value",5),(1,"unit","kb"),(2,"value",.5),(3,"value",["b"]),(4,"value",0)]:
            s,c,d=fixture();d[index][key]=value
            self.assertEqual(audit(*bind(s,c,d))["status"],"mismatch")
        s,c,d=fixture();d[0]["groups"][0]["cohortIds"].remove("d")
        self.assertEqual(audit(*bind(s,c,d))["status"],"mismatch")
        s,c,d=fixture();d.pop()
        self.assertEqual(audit(*bind(s,c,d))["status"],"mismatch")

    def test_malformed_and_stale_refusal(self):
        s,c,d=fixture();sr,cr,dr=bind(s,c,d)
        with self.assertRaises(ValueError): audit(sr+b" ",cr,dr)
        with self.assertRaises(ValueError): audit(sr,cr,dr,b"unbound figure")
        s["rows"][3]["value"]=0
        with self.assertRaises(ValueError): audit(*bind(s,c,d))
        s,c,d=fixture();s["rows"].append(s["rows"][0])
        with self.assertRaises(ValueError): audit(*bind(s,c,d))

    def test_permutation_and_independent_scaling(self):
        s,c,d=fixture();base=bind(s,c,d)
        s["rows"].reverse()
        self.assertEqual(metamorphic(base,bind(s,c,d),"permutation")["status"],"declared-invariants-hold")
        s["unit"]="scaled bp"
        for r in s["rows"]:
            if r["value"] is not None:r["value"]*=2
        for q in c:
            if q["op"]=="fraction_ge":q["threshold"]*=2
        for r in d:
            if r["unit"]=="bp":r["unit"]="scaled bp";r["value"]*=2
        self.assertEqual(metamorphic(base,bind(s,c,d),"positive-unit-scale",2)["status"],"declared-invariants-hold")
        # Decimal unit conversion (bp -> kb, factor 0.001) must tolerate IEEE-754 rounding.
        s2,c2,d2=fixture()
        s2["unit"]="kb"
        for r in s2["rows"]:
            if r["value"] is not None:r["value"]=round(r["value"]*0.001,12)
        for q in c2:
            if q["op"]=="fraction_ge":q["threshold"]=round(q["threshold"]*0.001,12)
        for r in d2:
            if r["unit"]=="bp":r["unit"]="kb";r["value"]=round(r["value"]*0.001,12)
        self.assertEqual(metamorphic(base,bind(s2,c2,d2),"positive-unit-scale",0.001)["status"],"declared-invariants-hold")
        d[0]["value"]+=1
        with self.assertRaises(ValueError):metamorphic(base,bind(s,c,d),"positive-unit-scale",2)

    def test_mean_precision_seven_ones(self):
        src={"version":1,"unit":"u","rows":[{"id":f"r{i}","group":"g","evidence":"observed","state":"measured","value":1.0} for i in range(7)]}
        con={"version":1,"sourceSHA256":sha(raw(src)),"claims":[{"id":"m","op":"mean","group":"g","evidence":"observed"}]}
        self.assertEqual(compute(src,con)["m"]["value"],1.0)

    def test_changed_cohort_is_not_invariance(self):
        s,c,d=fixture();base=bind(s,c,d)
        s["rows"].pop(3)
        # Regenerated receipt only to test refusal after reconciliation, not independent correctness evidence.
        sr=raw(s); d=list(compute(s,dict(version=1,sourceSHA256=sha(sr),claims=c)).values())
        with self.assertRaisesRegex(ValueError,"Cohort changed"):metamorphic(base,bind(s,c,d),"permutation")

if __name__=="__main__": unittest.main()
