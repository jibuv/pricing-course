"""small_book.py: figures from the Small Motor Book (five factors, four perils).

The data come from small_book_sim.py (seeded). Models are fitted with glm_fit.py and set
beside the TRUE relativities, so episodes can show what a model recovers and what noise does.
"""
import math
from collections import defaultdict

from glm_fit import fit
from small_book_sim import LEVELS, TRUE, simulate

FACTORS = ["driver_age", "body", "location", "vehicle_age", "value_band"]
BASE = {"driver_age": "25-39", "body": "sedan", "location": "other_urban",
        "vehicle_age": "3-7", "value_band": "15k-40k"}
PERILS = ["od_partial", "od_total_loss", "tp_property", "tp_injury"]
_DATA = None


def data():
    global _DATA
    if _DATA is None:
        _DATA = simulate()
    return _DATA


def design(rows, factors):
    """Intercept plus a dummy for every non-base level; returns (matrix, column names)."""
    names = ["intercept"] + ["%s=%s" % (f, lv) for f in factors for lv in LEVELS[f] if lv != BASE[f]]
    x = [[1.0] + [1.0 if r[f] == lv else 0.0 for f in factors for lv in LEVELS[f] if lv != BASE[f]]
         for r in rows]
    return x, names


def cells(perils):
    """Aggregate policies to rating cells: exposure and claim counts for the given perils."""
    pol, clm = data()
    counts = defaultdict(int)
    for c in clm:
        if c["peril"] in perils:
            counts[c["policy_id"]] += 1
    agg = {}
    for p in pol:
        key = tuple(p[f] for f in FACTORS)
        row = agg.setdefault(key, dict(zip(FACTORS, key), exposure=0.0, claims=0))
        row["exposure"] += p["exposure"]
        row["claims"] += counts.get(p["policy_id"], 0)
    return list(agg.values())


def _relativities(result, names):
    out = {}
    for n, b, se in zip(names[1:], result["beta"][1:], result["se"][1:]):
        out[n] = {"fitted": round(math.exp(b), 3), "low": round(math.exp(b - 1.96 * se), 3),
                  "high": round(math.exp(b + 1.96 * se), 3)}
    return out


def frequency_model(perils, factors, offset_rows=None):
    rows = cells(perils)
    x, names = design(rows, factors)
    off = [math.log(r["exposure"]) for r in rows]
    r = fit("poisson", x, [r["claims"] for r in rows], offset=off)
    return {"base_frequency": round(math.exp(r["beta"][0]), 4), "relativities": _relativities(r, names),
            "deviance": round(r["deviance"], 1), "df_resid": r["df_resid"]}


def one_way(perils, factor):
    rows = cells(perils)
    out = []
    for lv in LEVELS[factor]:
        e = sum(r["exposure"] for r in rows if r[factor] == lv)
        n = sum(r["claims"] for r in rows if r[factor] == lv)
        out.append({"level": lv, "exposure": round(e, 1), "claims": n, "frequency": round(n / e, 4)})
    base = next(o for o in out if o["level"] == BASE[factor])["frequency"]
    for o in out:
        o["relativity"] = round(o["frequency"] / base, 3)
    return out


def true_od_freq():
    t = TRUE["od_freq"]
    return {"%s=%s" % (f, lv): t[f][i] / t[f][LEVELS[f].index(BASE[f])]
            for f in ("driver_age", "body", "location", "vehicle_age") for i, lv in enumerate(LEVELS[f])
            if lv != BASE[f]}


def total_loss_model():
    pol, clm = data()
    by_id = {p["policy_id"]: p for p in pol}
    od = [dict(by_id[c["policy_id"]], tl=1 if c["peril"] == "od_total_loss" else 0)
          for c in clm if c["peril"] in ("od_partial", "od_total_loss")]
    x, names = design(od, ["vehicle_age", "value_band", "body"])
    r = fit("binomial", x, [o["tl"] for o in od])
    rate = {lv: round(sum(o["tl"] for o in od if o["vehicle_age"] == lv)
                      / sum(1 for o in od if o["vehicle_age"] == lv), 4) for lv in LEVELS["vehicle_age"]}
    return {"claims": len(od), "total_losses": sum(o["tl"] for o in od), "rate_by_vehicle_age": rate,
            "intercept": round(r["beta"][0], 3),
            "odds_ratios": {n: round(math.exp(b), 3) for n, b in zip(names[1:], r["beta"][1:])}}


def partial_severity_model():
    pol, clm = data()
    by_id = {p["policy_id"]: p for p in pol}
    rows = [dict(by_id[c["policy_id"]], cost=c["cost"]) for c in clm if c["peril"] == "od_partial"]
    x, names = design(rows, ["body", "value_band", "vehicle_age"])
    r = fit("gamma", x, [row["cost"] for row in rows])
    return {"claims": len(rows), "base_severity": round(math.exp(r["beta"][0]), 0),
            "relativities": _relativities(r, names), "phi": round(r["phi"], 3)}


def portfolio():
    pol, clm = data()
    e = sum(p["exposure"] for p in pol)
    out = {"policies": len(pol), "exposure": round(e, 1), "perils": {}}
    for per in PERILS:
        costs = [c["cost"] for c in clm if c["peril"] == per]
        out["perils"][per] = {"claims": len(costs), "frequency": round(len(costs) / e, 4),
                              "severity": round(sum(costs) / len(costs), 0),
                              "pure_premium": round(sum(costs) / e, 2), "largest": round(max(costs), 0)}
    out["pure_premium_total"] = round(sum(v["pure_premium"] for v in out["perils"].values()), 2)
    return out


def body_value_mix():
    pol, _ = data()
    out = {}
    for b in LEVELS["body"]:
        n = sum(1 for p in pol if p["body"] == b)
        out[b] = {v: round(sum(1 for p in pol if p["body"] == b and p["value_band"] == v) / n, 3)
                  for v in LEVELS["value_band"]}
    return out


def figures():
    od = ["od_partial", "od_total_loss"]
    return {"base_levels": BASE, "portfolio": portfolio(),
            "od_frequency": {"one_way_driver_age": one_way(od, "driver_age"),
                             "one_way_body": one_way(od, "body"),
                             "model": frequency_model(od, ["driver_age", "body", "location", "vehicle_age"]),
                             "true": {k: round(v, 3) for k, v in true_od_freq().items()}},
            "total_loss": total_loss_model(), "od_partial_severity": partial_severity_model(),
            "tp_injury": frequency_model(["tp_injury"], ["driver_age", "location"]),
            "tp_property": frequency_model(["tp_property"], ["driver_age", "location"]),
            "body_value_mix": body_value_mix()}
