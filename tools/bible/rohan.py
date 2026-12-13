"""rohan.py: Rohan's quote, rebuilt from the Small Motor Book's models.

Rohan is 22 (driver_age 18-24), drives a four-year-old sports car (vehicle_age 3-7) worth
EUR 24,000 (value_band 15k-40k) in a metro area, and has no claim-free years yet.
Episode 1 shows the final price as a hook; episode 14 rebuilds it line by line.

Rounding rule: every line is computed from the rounded figures shown before it.
"""
import math

from glm_fit import fit
from small_book import BASE, cells, data, design

PROFILE = {"driver_age": "18-24", "body": "sports", "location": "metro", "vehicle_age": "3-7",
           "value_band": "15k-40k", "value": 24000, "ncb_years": 0}
SALVAGE = 0.20
LARGE_CAP = 100000
EXPENSES = {"fixed": 60, "variable": 0.20, "profit": 0.05}
NCB_SCALE = [0.0, 0.20, 0.25, 0.35, 0.45, 0.50]  # discount by claim-free years (illustration)
BAND = {"floor": 300, "cap_pct": 0.05}  # illustration shaped like the UAE saloon band: a fixed minimum, a maximum of 5% of value


def _factor(names, beta, name):
    return round(math.exp(beta[names.index(name)]), 3) if name in names else 1.0


def _keys(factors):
    return ["%s=%s" % (f, PROFILE[f]) for f in factors if PROFILE[f] != BASE[f]]


def frequency(perils, factors, interaction=False):
    rows = cells(perils)
    x, names = design(rows, factors)
    if interaction:
        names = names + ["young_x_sports"]
        x = [r + [1.0 if (row["driver_age"] == "18-24" and row["body"] == "sports") else 0.0]
             for r, row in zip(x, rows)]
    r = fit("poisson", x, [row["claims"] for row in rows], offset=[math.log(row["exposure"]) for row in rows])
    base = round(math.exp(r["beta"][0]), 4)
    used = _keys(factors) + (["young_x_sports"] if interaction else [])
    factors_shown = {k: _factor(names, r["beta"], k) for k in used}
    value = base
    for v in factors_shown.values():
        value *= v
    return {"base": base, "factors": factors_shown, "frequency": round(value, 4)}


def od_severity():
    pol, clm = data()
    by_id = {p["policy_id"]: p for p in pol}
    od = [dict(by_id[c["policy_id"]], tl=1 if c["peril"] == "od_total_loss" else 0, cost=c["cost"])
          for c in clm if c["peril"] in ("od_partial", "od_total_loss")]
    x, names = design(od, ["vehicle_age", "value_band", "body"])
    r = fit("binomial", x, [o["tl"] for o in od])
    eta = r["beta"][0] + sum(r["beta"][names.index(k)] for k in _keys(["vehicle_age", "value_band", "body"]))
    p_tl = round(1.0 / (1.0 + math.exp(-eta)), 4)
    part = [o for o in od if not o["tl"]]
    xs, ns = design(part, ["body", "value_band", "vehicle_age"])
    g = fit("gamma", xs, [o["cost"] for o in part])
    base_sev = round(math.exp(g["beta"][0]), 0)
    sev_factors = {k: round(math.exp(g["beta"][ns.index(k)]), 3) for k in _keys(["body", "value_band", "vehicle_age"])}
    partial = base_sev
    for v in sev_factors.values():
        partial *= v
    partial = round(partial, 0)  # from the rounded base and relativities shown
    tl_cost = round(PROFILE["value"] * (1 - SALVAGE), 0)
    return {"p_total_loss": p_tl, "eta": round(eta, 3), "total_loss_cost": tl_cost, "partial_severity": partial,
            "partial_base": base_sev, "partial_factors": sev_factors,
            "severity": round(p_tl * tl_cost + (1 - p_tl) * partial, 0)}


def portfolio_bits():
    pol, clm = data()
    e = sum(p["exposure"] for p in pol)
    pd_costs = [c["cost"] for c in clm if c["peril"] == "tp_property"]
    bi_costs = [c["cost"] for c in clm if c["peril"] == "tp_injury"]
    return {"pd_severity": round(sum(pd_costs) / len(pd_costs), 0),
            "bi_to_pd_ratio": round(len(bi_costs) / len(pd_costs), 4),
            "bi_capped_severity": round(sum(min(c, LARGE_CAP) for c in bi_costs) / len(bi_costs), 0),
            "large_loss_load": round(sum(max(c - LARGE_CAP, 0) for c in bi_costs) / e, 2),
            "bi_claims_over_cap": sum(1 for c in bi_costs if c > LARGE_CAP)}


def quote():
    od_f = frequency(["od_partial", "od_total_loss"], ["driver_age", "body", "location", "vehicle_age"], interaction=True)
    od_f_main = frequency(["od_partial", "od_total_loss"], ["driver_age", "body", "location", "vehicle_age"])
    sev = od_severity()
    pd_f = frequency(["tp_property"], ["driver_age", "location"])
    bits = portfolio_bits()
    bi_freq = round(pd_f["frequency"] * bits["bi_to_pd_ratio"], 5)
    lines = {
        "own_damage": round(od_f["frequency"] * sev["severity"], 2),
        "tp_property": round(pd_f["frequency"] * bits["pd_severity"], 2),
        "tp_injury": round(bi_freq * bits["bi_capped_severity"], 2),
        "large_loss_load": bits["large_loss_load"],
    }
    pure = round(sum(lines.values()), 2)
    gross = round((pure + EXPENSES["fixed"]) / (1 - EXPENSES["variable"] - EXPENSES["profit"]), 2)
    ncb = NCB_SCALE[PROFILE["ncb_years"]]
    after_ncb = round(gross * (1 - ncb), 2)
    floor, cap = float(BAND["floor"]), round(BAND["cap_pct"] * PROFILE["value"], 2)
    final = round(min(max(after_ncb, floor), cap), 0)
    return {"profile": PROFILE, "od_frequency": od_f, "od_frequency_without_interaction": od_f_main,
            "od_severity": sev, "tp_property_frequency": pd_f, "tp_injury_frequency": bi_freq,
            "portfolio": bits, "lines": lines, "pure_premium": pure, "expenses": EXPENSES, "gross": gross,
            "ncb_scale": NCB_SCALE, "ncb_discount": ncb, "after_ncb": after_ncb,
            "band": {"floor": floor, "cap": cap, "cap_pct": BAND["cap_pct"]}, "final_price": final}


def figures():
    return quote()
