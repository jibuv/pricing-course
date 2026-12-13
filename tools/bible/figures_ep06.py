"""figures_ep06.py: figures only episode 6 (Frequency Street) shows.

Computed from small_book, tiny_book, rohan and glm_fit; nothing is typed in except the
invented examples (a half-year car, a second car to price, a two-by-two for Simpson's paradox).
Rounding rule: every product shown is computed from the rounded numbers shown beside it.
"""
import math

import rohan
import small_book
import tiny_book
from glm_fit import fit
from small_book_sim import LEVELS

OD = ["od_partial", "od_total_loss"]
MAIN = ["driver_age", "body", "location", "vehicle_age"]


def _r(v, places):
    return round(v + 0.0, places)


def offset_example():
    """A car insured half a year expects half the claims: two halves add up to a whole year."""
    rate = rohan.figures()["od_frequency_without_interaction"]["frequency"]
    half = _r(rate * 0.5, 4)
    return {"rate": rate, "exposure": 0.5, "expected": half, "two_halves": _r(half * 2, 4),
            "ln_half": _r(math.log(0.5), 3), "ln_one": 0.0, "nine_months": _r(rate * 0.75, 4)}


def rohan_prediction():
    f = rohan.figures()["od_frequency_without_interaction"]
    base = f["base"]
    age, body, loc = (f["factors"][k] for k in ("driver_age=18-24", "body=sports", "location=metro"))
    steps = [base]  # running products, shown to 5 decimals so the last rounds as the bible does
    for v in (age, body, loc):
        steps.append(_r(steps[-1] * v, 5))
    return {"base": base, "age": age, "body": body, "location": loc, "steps": steps,
            "frequency": f["frequency"], "exposure": 1.0}


def second_car():
    """An invented car to price: driver 40-59, SUV, rural, 8+ years old, insured 6 months."""
    m = small_book.figures()["od_frequency"]["model"]
    rel = m["relativities"]
    keys = ["driver_age=40-59", "body=suv", "location=rural", "vehicle_age=8+"]
    factors = [rel[k]["fitted"] for k in keys]
    rate = m["base_frequency"]
    for v in factors:
        rate *= v
    rate = _r(rate, 4)
    exposure = 0.5
    expected = _r(exposure * rate, 4)
    # wrong answers the decision offers
    no_exposure = rate
    sum_factors = _r(exposure * m["base_frequency"] * sum(factors), 4)
    return {"keys": keys, "factors": factors, "base": m["base_frequency"], "rate": rate,
            "exposure": exposure, "expected": expected, "forgot_exposure": no_exposure,
            "added_factors": sum_factors}


def rebasing():
    """Make hatchback the base body: divide every body relativity by hatchback's, multiply the base."""
    m = small_book.figures()["od_frequency"]["model"]
    rel = m["relativities"]
    old = {"hatchback": rel["body=hatchback"]["fitted"], "sedan": 1.0,
           "suv": rel["body=suv"]["fitted"], "sports": rel["body=sports"]["fitted"]}
    k = old["hatchback"]
    new = {b: _r(v / k, 3) for b, v in old.items()}
    base_old = m["base_frequency"]
    base_new = _r(base_old * k, 5)
    pred_old = {b: _r(base_old * v, 4) for b, v in old.items()}
    pred_new = {b: _r(base_new * v, 4) for b, v in new.items()}
    return {"divide_by": k, "old": old, "new": new, "base_old": base_old, "base_new": base_new,
            "pred_old": pred_old, "pred_new": pred_new,
            "forgot_base": _r(base_old * new["sports"], 4), "forgot_relativity": _r(base_new * old["sports"], 4),
            "agree": all(abs(pred_old[b] - pred_new[b]) < 5e-5 for b in old)}


def tiny_confounding():
    """The Tiny Motor Book: young drivers own more sports cars, so one-way tables double count."""
    cells = tiny_book.cells()
    def tot(pred):
        e = sum(c["exposure"] for c in cells if pred(c))
        n = sum(c["claims"] for c in cells if pred(c))
        return e, n
    e_old, n_old = tot(lambda c: c["a"] == 0)
    e_young, n_young = tot(lambda c: c["a"] == 1)
    e_std, n_std = tot(lambda c: c["b"] == 0)
    e_sp, n_sp = tot(lambda c: c["b"] == 1)
    f = {k: _r(n / e, 4) for k, (e, n) in {"older": (e_old, n_old), "young": (e_young, n_young),
                                           "standard": (e_std, n_std), "sports": (e_sp, n_sp)}.items()}
    ow_young = _r(f["young"] / f["older"], 3)
    ow_sports = _r(f["sports"] / f["standard"], 3)
    r = tiny_book.model(cells)
    m_young, m_sports = _r(math.exp(r["beta"][1]), 3), _r(math.exp(r["beta"][2]), 3)
    cell = {(c["a"], c["b"]): c for c in cells}
    sports_share = {"older": _r(cell[(0, 1)]["exposure"] / e_old, 2), "young": _r(cell[(1, 1)]["exposure"] / e_young, 2)}
    actual = _r((cell[(1, 1)]["claims"] / cell[(1, 1)]["exposure"]) / (cell[(0, 0)]["claims"] / cell[(0, 0)]["exposure"]), 3)
    return {"exposure": {"older": e_old, "young": e_young, "standard": e_std, "sports": e_sp},
            "claims": {"older": n_old, "young": n_young, "standard": n_std, "sports": n_sp},
            "frequency": f, "one_way": {"young": ow_young, "sports": ow_sports},
            "model": {"young": m_young, "sports": m_sports},
            "one_way_product": _r(ow_young * ow_sports, 3), "model_product": _r(m_young * m_sports, 3),
            "actual_young_sports": actual, "sports_share": sports_share}


def simpson():
    """An invented two-by-two: car A looks worse overall, yet is better within each age group."""
    cells = {"A": {"young": (800, 120), "older": (200, 14)}, "B": {"young": (200, 32), "older": (800, 60)}}
    out = {}
    for car, groups in cells.items():
        row = {g: {"exposure": e, "claims": n, "frequency": _r(n / e, 4)} for g, (e, n) in groups.items()}
        e = sum(v[0] for v in groups.values())
        n = sum(v[1] for v in groups.values())
        row["all"] = {"exposure": e, "claims": n, "frequency": _r(n / e, 4)}
        row["young_share"] = _r(groups["young"][0] / e, 2)
        out[car] = row
    out["ratio_all"] = _r(out["A"]["all"]["frequency"] / out["B"]["all"]["frequency"], 3)
    out["ratio_young"] = _r(out["A"]["young"]["frequency"] / out["B"]["young"]["frequency"], 3)
    out["ratio_older"] = _r(out["A"]["older"]["frequency"] / out["B"]["older"]["frequency"], 3)
    return out


def small_mix():
    """In the Small Motor Book, age and body are unrelated, but body and value band are linked."""
    pol, _ = small_book.data()
    def share(pred, cond):
        sel = [p for p in pol if cond(p)]
        return _r(sum(p["exposure"] for p in sel if pred(p)) / sum(p["exposure"] for p in sel), 3)
    sports_by_age = {a: share(lambda p: p["body"] == "sports", lambda p, a=a: p["driver_age"] == a)
                     for a in LEVELS["driver_age"]}
    over40_by_body = {b: share(lambda p: p["value_band"] == "over_40k", lambda p, b=b: p["body"] == b)
                      for b in LEVELS["body"]}
    return {"sports_share_by_age": sports_by_age, "over_40k_share_by_body": over40_by_body}


def five_factor():
    """Add value band as a fifth factor: its one-way table says 'more claims'; the model says no."""
    five = small_book.frequency_model(OD, MAIN + ["value_band"])
    four = small_book.figures()["od_frequency"]["model"]
    ow = small_book.one_way(OD, "value_band")
    vb = {k.split("=")[1]: v for k, v in five["relativities"].items() if k.startswith("value_band=")}
    return {"one_way_value_band": ow, "value_band": vb, "base_frequency": five["base_frequency"],
            "sports_five": five["relativities"]["body=sports"]["fitted"],
            "sports_four": four["relativities"]["body=sports"]["fitted"],
            "young_five": five["relativities"]["driver_age=18-24"]["fitted"]}


def grouped_vs_policy():
    """The same Poisson model fitted to 50,000 policy rows and to the grouped rating cells."""
    pol, clm = small_book.data()
    counts = {}
    for c in clm:
        if c["peril"] in OD:
            counts[c["policy_id"]] = counts.get(c["policy_id"], 0) + 1
    x, names = small_book.design(pol, MAIN)
    r = fit("poisson", x, [counts.get(p["policy_id"], 0) for p in pol],
            offset=[math.log(p["exposure"]) for p in pol])
    rows = small_book.cells(OD)
    xg, _ = small_book.design(rows, MAIN)
    g = fit("poisson", xg, [row["claims"] for row in rows], offset=[math.log(row["exposure"]) for row in rows])
    pick = ["intercept", "driver_age=18-24", "body=sports", "location=metro"]
    def show(res, n):
        b = res["beta"][names.index(n)]
        return _r(math.exp(b), 4) if n == "intercept" else _r(math.exp(b), 3)
    return {"policy_rows": len(pol), "cell_rows": len(rows),
            "policy": {n: show(r, n) for n in pick}, "grouped": {n: show(g, n) for n in pick},
            "max_beta_gap": max(abs(a - b) for a, b in zip(r["beta"], g["beta"]))}


def plant():
    od = small_book.figures()["od_frequency"]
    rel, true = od["model"]["relativities"], od["true"]
    inside = sum(1 for k in true if rel[k]["low"] <= true[k] <= rel[k]["high"])
    out = {k: {"fitted": rel[k]["fitted"], "low": rel[k]["low"], "high": rel[k]["high"], "true": true[k],
               "gap_pct": _r((rel[k]["fitted"] / true[k] - 1) * 100, 1)}
           for k in ("body=sports", "driver_age=18-24")}
    return dict(out, inside=inside, total=len(true))


def extra():
    return {"offset": offset_example(), "rohan": rohan_prediction(), "second_car": second_car(),
            "rebasing": rebasing(), "tiny": tiny_confounding(), "simpson": simpson(),
            "mix": small_mix(), "five": five_factor(), "grouped": grouped_vs_policy(), "plant": plant()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
