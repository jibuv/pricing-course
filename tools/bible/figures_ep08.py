"""figures_ep08.py: figures only episode 8 shows (perils, total loss, logistic regression).

Computed from the Small Motor Book (small_book, small_book_sim), Rohan's quote (rohan) and the
plain-Python GLM fitter (glm_fit). Rounding rule: a figure computed from figures shown beside it
is computed from their rounded values.

Market rules (India's IDV schedule and the 75% constructive-total-loss line) are from
design/market-facts.md, facts 2 and 3.
"""
import math

import glm_fit
import rohan
import small_book
from small_book_sim import LEVELS, TRUE

TL_FACTORS = ["vehicle_age", "value_band", "body"]
SEV_FACTORS = ["body", "value_band", "vehicle_age"]
SALVAGE = rohan.SALVAGE  # 20% of value: the course's salvage share
CTL_LINE = 0.75          # India: repair above 75% of IDV is a constructive total loss
# India's IDV depreciation schedule (market-facts.md, fact 2): age band and depreciation.
IDV_SCHEDULE = [("up to 6 months", 0.05), ("6 months to 1 year", 0.15), ("1 to 2 years", 0.20),
                ("2 to 3 years", 0.30), ("3 to 4 years", 0.40), ("4 to 5 years", 0.50)]
LISTED_PRICE = 20000     # an invented car for the salvage yard
REPAIR_BILL = 9500       # the same repair, whatever the car's age


def r(x, places):
    return round(x + 0.0, places)


def sigmoid(eta):
    return 1.0 / (1.0 + math.exp(-eta))


def peril_split():
    """Each peril's frequency (5 decimals) and severity, and pure premium = their product."""
    port = small_book.portfolio()
    e = port["exposure"]
    rows = []
    for name in small_book.PERILS:
        p = port["perils"][name]
        f = r(p["claims"] / e, 5)
        rows.append({"peril": name, "claims": p["claims"], "frequency": f, "severity": p["severity"],
                     "pure_premium": r(f * p["severity"], 2)})
    return {"exposure": e, "rows": rows, "total": r(sum(x["pure_premium"] for x in rows), 2),
            "claims": sum(x["claims"] for x in rows),
            "od_claims": rows[0]["claims"] + rows[1]["claims"]}


def salvage_yard():
    """IDV by age, the 75% line, and where a fixed repair bill crosses it."""
    stops = []
    for label, dep in IDV_SCHEDULE:
        idv = r(LISTED_PRICE * (1 - dep), 0)
        line = r(CTL_LINE * idv, 0)
        net = r(idv - SALVAGE * idv, 0)
        stops.append({"age": label, "depreciation": dep, "idv": idv, "line": line,
                      "salvage": r(SALVAGE * idv, 0), "net_total_loss": net,
                      "repair_share": r(REPAIR_BILL / idv, 3), "total_loss": REPAIR_BILL > line})
    first = next(i for i, s in enumerate(stops) if s["total_loss"])
    return {"listed_price": LISTED_PRICE, "repair": REPAIR_BILL, "ctl_line": CTL_LINE, "salvage_share": SALVAGE,
            "stops": stops, "first_total_loss": first}


def logistic_trap():
    """eta = -2.4, then add beta = 0.9: odds ratio versus the ratio of probabilities."""
    eta0, beta = -2.4, 0.9
    eta1 = r(eta0 + beta, 1)
    p0, p1 = r(sigmoid(eta0), 3), r(sigmoid(eta1), 3)
    e0, e1 = r(math.exp(-eta0), 3), r(math.exp(-eta1), 3)
    odds0, odds1 = r(p0 / (1 - p0), 4), r(p1 / (1 - p1), 4)
    # at an even chance: p = 0.5, same beta
    half_eta = 0.0
    e_half = r(math.exp(-(half_eta + beta)), 3)
    p_half = r(1 / (1 + e_half), 3)
    odds_ratio = r(math.exp(beta), 2)
    return {"eta0": eta0, "beta": beta, "eta1": eta1, "exp_neg_eta0": e0, "exp_neg_eta1": e1,
            "p0": p0, "p1": p1, "odds0": odds0, "odds1": odds1, "odds_ratio": odds_ratio,
            "one_minus_p0": r(1 - p0, 3), "log_odds0": r(math.log(odds0), 2), "odds0_one_in": r(1 / odds0, 0),
            "odds_ratio_check": r(odds1 / odds0, 2), "prob_ratio": r(p1 / p0, 2),
            "half": {"p": 0.5, "odds": 1.0, "new_odds": odds_ratio, "p_new": r(odds_ratio / (1 + odds_ratio), 3),
                     "exp_neg": e_half, "p_new_from_eta": p_half, "wrong": r(0.5 * odds_ratio, 2),
                     "prob_ratio": r(r(odds_ratio / (1 + odds_ratio), 3) / 0.5, 2)},
            "curve": [{"eta": x / 2, "p": r(sigmoid(x / 2), 4)} for x in range(-12, 13)]}


def _od_rows():
    pol, clm = small_book.data()
    by_id = {p["policy_id"]: p for p in pol}
    return [dict(by_id[c["policy_id"]], tl=1 if c["peril"] == "od_total_loss" else 0, cost=c["cost"])
            for c in clm if c["peril"] in ("od_partial", "od_total_loss")]


def _base_eta_true():
    t = TRUE["tl_logit"]
    base = small_book.BASE
    return t["intercept"] + t["vehicle_age"][LEVELS["vehicle_age"].index(base["vehicle_age"])] \
        + t["value_band"][LEVELS["value_band"].index(base["value_band"])]


def true_odds_ratios():
    t = TRUE["tl_logit"]
    base = small_book.BASE
    out = {}
    for f in ("vehicle_age", "value_band"):
        b0 = t[f][LEVELS[f].index(base[f])]
        for i, lv in enumerate(LEVELS[f]):
            if lv != base[f]:
                out["%s=%s" % (f, lv)] = r(math.exp(t[f][i] - b0), 3)
    for lv in LEVELS["body"]:
        if lv != base["body"]:
            out["body=%s" % lv] = r(math.exp(t["sports"]) if lv == "sports" else 1.0, 3)
    return {"intercept": r(_base_eta_true(), 3), "odds_ratios": out}


def total_loss_fit():
    od = _od_rows()
    x, names = small_book.design(od, TL_FACTORS)
    res = glm_fit.fit("binomial", x, [o["tl"] for o in od])
    return od, x, names, res


def roc_and_calibration():
    """ROC points (one per distinct predicted probability), AUC by the trapezium rule,
    and calibration in ten equal groups of claims sorted by predicted probability."""
    od, _, _, res = total_loss_fit()
    pairs = sorted(zip(res["mu"], [o["tl"] for o in od], range(len(od))), key=lambda t: (-t[0], t[2]))
    pos = sum(t[1] for t in pairs)
    neg = len(pairs) - pos
    points, tp, fp, i = [{"fpr": 0.0, "tpr": 0.0}], 0, 0, 0
    while i < len(pairs):
        j = i
        while j < len(pairs) and abs(pairs[j][0] - pairs[i][0]) < 1e-12:
            tp += pairs[j][1]
            fp += 1 - pairs[j][1]
            j += 1
        points.append({"fpr": r(fp / neg, 4), "tpr": r(tp / pos, 4)})
        i = j
    auc = sum((b["fpr"] - a["fpr"]) * (a["tpr"] + b["tpr"]) / 2 for a, b in zip(points, points[1:]))
    # ten equal groups, lowest predictions first
    asc = list(reversed(pairs))
    n = len(asc)
    groups = []
    for g in range(10):
        part = asc[g * n // 10:(g + 1) * n // 10]
        pred = sum(t[0] for t in part) / len(part)
        act = sum(t[1] for t in part) / len(part)
        groups.append({"group": g + 1, "claims": len(part), "predicted": r(pred, 4), "actual": r(act, 4),
                       "total_losses": sum(t[1] for t in part), "expected": r(pred * len(part), 1)})
    halved = [{"group": g["group"], "predicted": r(g["predicted"] / 2, 4), "actual": g["actual"]} for g in groups]
    # a worked trapezium: the first strip after the origin
    a, b = points[0], points[1]
    return {"positives": pos, "negatives": neg, "points": points, "auc": r(auc, 3),
            "first_strip": {"width": r(b["fpr"] - a["fpr"], 4), "heights": [a["tpr"], b["tpr"]],
                            "mean_height": r((a["tpr"] + b["tpr"]) / 2, 4),
                            "area": r(r(b["fpr"] - a["fpr"], 4) * r((a["tpr"] + b["tpr"]) / 2, 4), 5)},
            "calibration": groups, "halved": halved,
            "mean_predicted": r(sum(res["mu"]) / n, 4), "mean_halved": r(r(sum(res["mu"]) / n, 4) / 2, 4), "mean_actual": r(pos / n, 4)}


def _gamma_fit():
    od = [o for o in _od_rows() if not o["tl"]]
    x, names = small_book.design(od, SEV_FACTORS)
    return names, glm_fit.fit("gamma", x, [o["cost"] for o in od])


def two_cars():
    """OD severity for a new EUR 20k car and an old EUR 8k car (both sedans, rounded betas)."""
    _, _, names, res = total_loss_fit()
    beta = {n: r(b, 3) for n, b in zip(names, res["beta"])}
    gnames, g = _gamma_fit()
    base_sev = r(math.exp(g["beta"][0]), 0)
    rel = {n: r(math.exp(b), 3) for n, b in zip(gnames, g["beta"])}
    cars = []
    for label, value, va, vb in (("new", 20000, "0-2", "15k-40k"), ("old", 8000, "8+", "under_15k")):
        terms = [("intercept", beta["intercept"])]
        for f, lv in (("vehicle_age", va), ("value_band", vb)):
            if lv != small_book.BASE[f]:
                terms.append(("%s=%s" % (f, lv), beta["%s=%s" % (f, lv)]))
        eta = r(sum(t[1] for t in terms), 3)
        e_neg = r(math.exp(-eta), 3)
        p = r(1 / (1 + e_neg), 4)
        rels = [rel["%s=%s" % (f, lv)] for f, lv in (("vehicle_age", va), ("value_band", vb))
                if lv != small_book.BASE[f]]
        partial = base_sev
        for x in rels:
            partial *= x
        partial = r(partial, 0)
        tl_cost = r(value * (1 - SALVAGE), 0)
        tl_part = r(p * tl_cost, 0)
        partial_part = r((1 - p) * partial, 0)
        cars.append({"car": label, "value": value, "vehicle_age": va, "value_band": vb, "terms": terms,
                     "eta": eta, "exp_neg_eta": e_neg, "p_total_loss": p, "base_severity": base_sev,
                     "severity_relativities": rels, "partial": partial, "salvage": r(value * SALVAGE, 0),
                     "total_loss_cost": tl_cost, "tl_part": tl_part, "partial_part": partial_part,
                     "severity": tl_part + partial_part})
    return {"cars": cars}


def rohan_check():
    s = rohan.od_severity()
    p, tl, part = s["p_total_loss"], s["total_loss_cost"], s["partial_severity"]
    return {"tl_part": r(p * tl, 0), "partial_part": r((1 - p) * part, 0), "one_minus_p": r(1 - p, 4),
            "exp_neg_eta": r(math.exp(-s["eta"]), 3), "value": rohan.PROFILE["value"],
            "salvage": r(rohan.PROFILE["value"] * SALVAGE, 0)}


def small_tl():
    """Fitted log-odds (3 dp) beside the fitted odds ratios, and the base probability."""
    _, _, names, res = total_loss_fit()
    fitted = small_book.total_loss_model()
    base_p = r(sigmoid(fitted["intercept"]), 4)
    true = true_odds_ratios()
    return {"fitted_betas": {n: r(b, 3) for n, b in zip(names[1:], res["beta"][1:])},
            "base_p": base_p, "exp_neg_intercept": r(math.exp(-fitted["intercept"]), 3), "true": true, "true_base_p": r(sigmoid(true["intercept"]), 4),
            "overall_rate": r(fitted["total_losses"] / fitted["claims"], 4)}


def extra():
    return {"perils": peril_split(), "yard": salvage_yard(), "trap": logistic_trap(), "tl": small_tl(),
            "two_cars": two_cars(), "rohan": rohan_check(), "checks": roc_and_calibration()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
