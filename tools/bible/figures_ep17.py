"""figures_ep17.py: figures only episode 17 (Traps and failures, the Crash Museum) shows.

Most exhibits reuse figures other episodes already compute (ep02 join and trend, ep06
one-way tables, ep08 odds, ep10 overfitting, ep14 NCB and off-balance, Rohan's quote); the
arithmetic built on them is done here from the rounded figures shown.

New fits on the Small Motor Book (own-damage frequency: partial + total loss claims):
  - exposure as an ordinary variable: every policy one row, no offset, with ln(exposure)
    as a free covariate, and again with exposure itself as a covariate;
  - leakage: a flag "repair shop used" that is 1 when the policy had a partial own-damage
    claim, so it is known only after a claim. Fitted on the training policies
    (policy_id mod 5 != 0, as in episode 10), scored on training and test, then at quote
    time, when the flag is not yet known (0 for everyone).
Invented illustrations: selection bias (careful and risky drivers who accept a quote at
different rates). Standard library only; fits use glm_fit (IRLS).
"""
import math
from collections import defaultdict

import rohan
import small_book
import tiny_book
from glm_fit import fit
from small_book_sim import LEVELS

OD = ("od_partial", "od_total_loss")
MODEL = ["driver_age", "body", "location", "vehicle_age"]


def _r(v, places):
    return round(v + 0.0, places)


# ------------------------------------------------------------------ Small Motor Book rows

def _policies():
    pol, clm = small_book.data()
    od, partial = defaultdict(int), defaultdict(int)
    for c in clm:
        if c["peril"] in OD:
            od[c["policy_id"]] += 1
        if c["peril"] == "od_partial":
            partial[c["policy_id"]] += 1
    return [dict(p, claims=od.get(p["policy_id"], 0), shop="yes" if partial.get(p["policy_id"]) else "no",
                 test=(p["policy_id"] % 5 == 0)) for p in pol]


def _levels(f):
    return ["no", "yes"] if f == "shop" else LEVELS[f]


def _base(f):
    return "no" if f == "shop" else small_book.BASE[f]


def _cols(factors):
    return [(f, lv) for f in factors for lv in _levels(f) if lv != _base(f)]


def _grouped_fit(rows, factors):
    """Poisson fit on rows grouped to the factors' cells, offset ln(cell exposure)."""
    agg = {}
    for r in rows:
        a = agg.setdefault(tuple(r[f] for f in factors), {"exposure": 0.0, "claims": 0})
        a["exposure"] += r["exposure"]
        a["claims"] += r["claims"]
    keys = list(agg)
    cols = _cols(factors)
    x = [[1.0] + [1.0 if dict(zip(factors, k))[f] == lv else 0.0 for f, lv in cols] for k in keys]
    res = fit("poisson", x, [agg[k]["claims"] for k in keys], offset=[math.log(agg[k]["exposure"]) for k in keys])
    beta = res["beta"]
    coef = dict(zip(cols, beta[1:]))

    def rate(r):
        return math.exp(beta[0] + sum(coef.get((f, r[f]), 0.0) for f in factors))

    return {"rate": rate, "rel": {"%s=%s" % c: math.exp(b) for c, b in coef.items()}}


def _gini(rows, rate):
    order = sorted(rows, key=lambda r: (rate(r), r["policy_id"]))
    e_tot = sum(r["exposure"] for r in order)
    n_tot = sum(r["claims"] for r in order)
    x = y = area = 0.0
    for r in order:
        nx, ny = x + r["exposure"] / e_tot, y + r["claims"] / n_tot
        area += (nx - x) * (y + ny) / 2
        x, y = nx, ny
    return _r(1 - 2 * _r(area, 4), 3)


# ------------------------------------------------------------------ exhibit 2: exposure

def exposure_variable():
    rows = _policies()
    cols = _cols(MODEL)
    dummies = [[1.0] + [1.0 if r[f] == lv else 0.0 for f, lv in cols] for r in rows]
    y = [r["claims"] for r in rows]
    free = fit("poisson", [d + [math.log(r["exposure"])] for d, r in zip(dummies, rows)], y)
    raw = fit("poisson", [d + [r["exposure"]] for d, r in zip(dummies, rows)], y)
    right = fit("poisson", dummies, y, offset=[math.log(r["exposure"]) for r in rows])
    coef_ln, gamma = _r(free["beta"][-1], 3), _r(raw["beta"][-1], 3)
    cars = []
    for months in (1, 3, 6, 9, 12):
        share = _r(months / 12, 3)
        power = _r(gamma * (share - 1), 3)
        model = _r(math.exp(power), 3)
        cars.append({"months": months, "share": share, "power": power, "model": model,
                     "times": _r(model / share, 2), "free_ln": _r(share ** coef_ln, 3)})
    groups = []
    for lo, hi, label in ((0, 0.25, "up to 3 months"), (0.25, 0.5, "3 to 6 months"), (0.5, 0.75, "6 to 9 months"),
                          (0.75, 0.9995, "9 to 12 months"), (0.9995, 2, "a full year")):
        idx = [i for i, r in enumerate(rows) if lo < r["exposure"] <= hi]
        actual = sum(y[i] for i in idx)
        crashed = _r(sum(raw["mu"][i] for i in idx), 1)
        offset = _r(sum(right["mu"][i] for i in idx), 1)
        groups.append({"label": label, "policies": len(idx), "actual": actual, "crashed": crashed, "offset": offset,
                       "crashed_ae": _r(actual / crashed, 2), "offset_ae": _r(actual / offset, 2)})
    return {"free_ln": coef_ln, "free_ln_se": _r(free["se"][-1], 3),
            "free_ln_low": _r(coef_ln - 2 * _r(free["se"][-1], 3), 3),
            "free_ln_high": _r(coef_ln + 2 * _r(free["se"][-1], 3), 3),
            "gamma": gamma, "gamma_se": _r(raw["se"][-1], 3), "cars": cars, "groups": groups,
            "policies": len(rows)}


# ------------------------------------------------------------------ exhibit 9: leakage

def leakage():
    rows = _policies()
    train = [r for r in rows if not r["test"]]
    test = [r for r in rows if r["test"]]
    leaky = _grouped_fit(train, MODEL + ["shop"])
    honest = _grouped_fit(train, MODEL)

    def quote(r):
        return leaky["rate"](dict(r, shop="no"))

    actual = sum(r["claims"] for r in test)
    with_flag = _r(sum(leaky["rate"](r) * r["exposure"] for r in test), 1)
    at_quote = _r(sum(quote(r) * r["exposure"] for r in test), 1)
    honest_pred = _r(sum(honest["rate"](r) * r["exposure"] for r in test), 1)
    shop_train = sum(1 for r in train if r["shop"] == "yes")
    return {"train_policies": len(train), "test_policies": len(test), "shop_yes_train": shop_train,
            "shop_relativity": _r(leaky["rel"]["shop=yes"], 1),
            "young_leaky": _r(leaky["rel"]["driver_age=18-24"], 3),
            "young_honest": _r(honest["rel"]["driver_age=18-24"], 3),
            "sports_leaky": _r(leaky["rel"]["body=sports"], 3),
            "sports_honest": _r(honest["rel"]["body=sports"], 3),
            "train_gini": _gini(train, leaky["rate"]), "test_gini": _gini(test, leaky["rate"]),
            "quote_gini": _gini(test, quote), "honest_test_gini": _gini(test, honest["rate"]),
            "honest_train_gini": _gini(train, honest["rate"]),
            "test_actual": actual, "test_with_flag": with_flag, "test_at_quote": at_quote,
            "test_honest": honest_pred, "quote_ae": _r(actual / at_quote, 1),
            "quote_share": _r(at_quote / actual, 3)}


# ------------------------------------------------------------------ the arithmetic exhibits

def averaging():
    t = tiny_book.raw_figures()
    cells = t["cells"]
    freqs = [c["frequency"] for c in cells]
    simple = _r(sum(freqs) / len(freqs), 4)
    right = _r(t["total"]["claims"] / t["total"]["exposure"], 4)
    exposure = t["total"]["exposure"]
    return {"freqs": freqs, "exposures": [c["exposure"] for c in cells], "claims": [c["claims"] for c in cells],
            "freq_sum": _r(sum(freqs), 4), "simple": simple, "right": right, "exposure": exposure,
            "total_claims": t["total"]["claims"], "simple_claims": _r(simple * exposure, 1),
            "over": _r(simple / right - 1, 3)}


def trend():
    import figures_ep02
    d = figures_ep02.trend_figures()["decision"]
    pure = tiny_book.raw_figures()["total"]["pure_premium"]
    needed = _r(pure * d["factor"], 2)
    short = _r(needed - pure, 2)
    exposure = tiny_book.raw_figures()["total"]["exposure"]
    return {"data": d["data"], "data_mid": d["data_mid"], "writing": d["writing"], "accident_mid": d["accident_mid"],
            "years": d["years"], "rate": figures_ep02.TREND_RATE, "factor": d["factor"], "pure": pure,
            "needed": needed, "short": short, "short_share": _r(short / needed, 4), "exposure": exposure,
            "short_total": _r(short * exposure, 2), "two_years": _r((1 + figures_ep02.TREND_RATE) ** 2, 4),
            "loss_ratio": _r(needed / pure, 3)}


def odds():
    import figures_ep08
    t = figures_ep08.logistic_trap()
    wrong = _r(t["p0"] * t["odds_ratio"], 3)
    return {"beta": t["beta"], "one_minus_p0": t["one_minus_p0"], "p0": t["p0"], "odds0": t["odds0"], "odds_ratio": t["odds_ratio"], "odds1": t["odds1"], "p1": t["p1"],
            "prob_ratio": t["prob_ratio"], "wrong": wrong, "over": _r(wrong / t["p1"] - 1, 3),
            "half_wrong": t["half"]["wrong"], "half_right": t["half"]["p_new"]}


def ncb():
    import figures_ep14
    d = figures_ep14.double_count()
    price = figures_ep14.ncb()["price"]
    return dict(d, price=price, claimer_price=_r(price * d["factor"], 2),
                claim_free_price=_r(price * (1 - d["discount"]), 2),
                fixed_claim_free=price, fixed_claimer=_r(price * d["factor"], 2))


def selection():
    """Illustration: 1,000 quotes, 600 careful (0.10) and 400 risky (0.25) drivers; careful
    drivers find cheaper cover elsewhere, so they accept less often."""
    careful, risky = 600, 400
    f_c, f_r = 0.10, 0.25
    a_c, a_r = 0.25, 0.75
    b_c, b_r = round(careful * a_c), round(risky * a_r)
    booked = b_c + b_r
    claims_booked = _r(b_c * f_c + b_r * f_r, 1)
    claims_all = _r(careful * f_c + risky * f_r, 1)
    seen = _r(claims_booked / booked, 4)
    quoted = _r(claims_all / (careful + risky), 4)
    # the same segment after a 10% price rise: careful drivers leave first
    up_c, up_r = 0.15, 0.70
    u_c, u_r = round(careful * up_c), round(risky * up_r)
    up_claims = _r(u_c * f_c + u_r * f_r, 1)
    return {"quotes": careful + risky, "careful": careful, "risky": risky, "f_careful": f_c, "f_risky": f_r,
            "accept_careful": a_c, "accept_risky": a_r, "booked_careful": b_c, "booked_risky": b_r,
            "booked": booked, "claims_booked": claims_booked, "claims_all": claims_all, "seen": seen,
            "quoted": quoted, "over": _r(seen / quoted - 1, 3), "risky_share_quoted": _r(risky / (careful + risky), 2),
            "risky_share_booked": _r(b_r / booked, 3),
            "up": {"accept_careful": up_c, "accept_risky": up_r, "booked_careful": u_c, "booked_risky": u_r,
                   "booked": u_c + u_r, "claims": up_claims, "seen": _r(up_claims / (u_c + u_r), 4)}}


def off_balance():
    import figures_ep14
    ob = figures_ep14.off_balance()
    return {"old_total": ob["old_total"], "new_total": ob["new_total_at_old_base"], "hidden_rise": ob["hidden_rise"],
            "new_base": ob["new_base"], "old_base": ob["old_base"], "factor": ob["factor"],
            "rise_amount": _r(ob["new_total_at_old_base"] - ob["old_total"], 2), "exposure": ob["exposure"],
            "cells": [{"cell": c["cell"], "old_price": c["old_price"], "new_at_old_base": c["new_at_old_base"],
                       "new_price": c["new_price"]} for c in ob["cells"]]}


def recap():
    q = rohan.figures()
    return {"quote": q["final_price"], "technical": q["gross"], "gap": _r(q["gross"] - q["final_price"], 2),
            "pure": q["pure_premium"], "gap_share": _r((q["gross"] - q["final_price"]) / q["gross"], 3)}


def extra():
    return {"exposure": exposure_variable(), "leakage": leakage(), "averaging": averaging(), "trend": trend(),
            "odds": odds(), "ncb": ncb(), "selection": selection(), "off_balance": off_balance(),
            "recap": recap()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
