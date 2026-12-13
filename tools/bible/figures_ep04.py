"""figures_ep04.py: figures only episode 4 shows (From regression to GLM, The Translator).

Least squares by hand on four points, the straight line that predicts a negative claim count,
why counts and claim sizes break the equal-spread assumption, dummy variables and the
parameter count for the Small Motor Book, its design matrix rows, the log link as
multiplication, a continuous variable on the log scale, and the variance function.

Rounding rule: anything shown beside other rounded figures is computed from those.
"""
import math

import small_book
import tiny_book  # noqa: F401  (the Tiny Motor Book fit is read from bibleFigures.tiny)
from rohan import PROFILE
from small_book_sim import LEVELS


def _least_squares(points):
    n = len(points)
    xbar = sum(p[0] for p in points) / n
    ybar = sum(p[1] for p in points) / n
    sxy = sum((p[0] - xbar) * (p[1] - ybar) for p in points)
    sxx = sum((p[0] - xbar) ** 2 for p in points)
    syy = sum((p[1] - ybar) ** 2 for p in points)
    m = sxy / sxx
    return {"xbar": xbar, "ybar": ybar, "sxy": sxy, "sxx": sxx, "syy": syy, "m": m, "c": ybar - m * xbar}


def line_fit():
    """Four cars: value (in EUR 10,000s) and repair bill (in EUR 1,000s)."""
    points = [[1, 2], [2, 3], [3, 5], [4, 6]]
    ls = _least_squares(points)
    slopes = [round(0.6 + 0.2 * k, 1) for k in range(9)]  # 0.6 ... 2.2, the slider's stops

    def sse(m):
        c = ls["ybar"] - m * ls["xbar"]
        return sum((y - (m * x + c)) ** 2 for x, y in points)

    m, c = round(ls["m"], 2), round(ls["c"], 2)
    errors = [round(y - (m * x + c), 2) for x, y in points]
    return {
        "points": points, "xbar": ls["xbar"], "ybar": ls["ybar"], "sxy": ls["sxy"], "sxx": ls["sxx"],
        "syy": ls["syy"], "m": m, "c": c,
        "fitted": [round(m * x + c, 2) for x, _ in points], "errors": errors,
        "squares": [round(e * e, 2) for e in errors], "sse": round(sum(e * e for e in errors), 2),
        "slopes": [{"m": s, "c": round(ls["ybar"] - s * ls["xbar"], 2), "sse": round(sse(s), 2)} for s in slopes],
        "start": 0.6,
    }


def negative_line():
    """Claims per 100 car-years by years since licence; the straight line goes below zero."""
    points = [[0, 20], [3, 12], [6, 7], [9, 4]]
    ls = _least_squares(points)
    m, c = round(ls["m"], 2), round(ls["c"], 1)
    at = 12
    return {"points": points, "m": m, "c": c, "at": at, "prediction": round(c + m * at, 2),
            "per_year_ratio": [round(points[i + 1][1] / points[i][1], 2) for i in range(3)]}


def counts():
    """1,000 drivers at the Tiny Motor Book's base frequency: how many have 0, 1, 2 claims."""
    lam = 0.0780
    drivers = 1000
    p = [math.exp(-lam) * lam ** k / math.factorial(k) for k in range(3)]
    n = [round(drivers * q) for q in p]
    return {"lambda": lam, "drivers": drivers, "zero": n[0], "one": n[1], "two": drivers - n[0] - n[1]}


def spread():
    """Claim sizes: the spread grows with the mean (Gamma, CV 0.7, so phi = 0.49)."""
    cv = 0.7
    phi = round(cv * cv, 2)
    small, big = 2000, 4000
    return {"cv": cv, "phi": phi, "small_mean": small, "big_mean": big,
            "small_sd": round(math.sqrt(phi * small ** 2)), "big_sd": round(math.sqrt(phi * big ** 2)),
            "small_var": round(phi * small ** 2), "big_var": round(phi * big ** 2),
            "poisson": [{"mu": 0.08, "var": 0.08}, {"mu": 0.12, "var": 0.12}]}


def dummies():
    """Levels, base levels (most exposure) and the parameter count for the Small Motor Book."""
    pol, _ = small_book.data()
    factors = []
    for f in small_book.FACTORS:
        expo = {lv: 0.0 for lv in LEVELS[f]}
        for p in pol:
            expo[p[f]] += p["exposure"]
        base = max(expo, key=expo.get)
        assert base == small_book.BASE[f], (f, base)
        factors.append({"factor": f, "levels": LEVELS[f], "k": len(LEVELS[f]), "dummies": len(LEVELS[f]) - 1,
                        "base": base, "exposure": {lv: round(v, 1) for lv, v in expo.items()}})
    params = 1 + sum(x["dummies"] for x in factors)
    return {"factors": factors, "parameters": params, "all_levels": 1 + sum(x["k"] for x in factors)}


def design_rows():
    """Rohan's row and two other Small Motor Book policies, as 0/1 dummy columns."""
    pol, _ = small_book.data()
    _, names = small_book.design([PROFILE], small_book.FACTORS)
    picks = [dict(PROFILE, name="Rohan")]
    wanted = [("40-59", "hatchback"), ("60+", "suv")]
    for age, body in wanted:
        p = next(q for q in pol if q["driver_age"] == age and q["body"] == body and q["location"] != "metro")
        picks.append(dict({f: p[f] for f in small_book.FACTORS}, name="Policy %d" % p["policy_id"]))
    rows = []
    for p in picks:
        x, _ = small_book.design([p], small_book.FACTORS)
        rows.append({"name": p["name"], "profile": {f: p[f] for f in small_book.FACTORS}, "x": [int(v) for v in x[0]]})
    return {"columns": names, "rows": rows}


def log_link():
    """The showpiece: a sum of coefficients becomes a product of relativities."""
    beta = 0.405
    rel = round(math.exp(beta), 2)
    base_freq = 0.08
    sports_rel = 1.3
    sports_beta = round(math.log(sports_rel), 3)
    base_price = 400
    small = []
    for b in [0.01, 0.05, 0.10, 0.20, 0.405]:
        small.append({"beta": b, "rel": round(math.exp(b), 4), "pct": round((math.exp(b) - 1) * 100, 1)})
    eta0 = round(math.log(base_freq), 3)
    steps = [{"eta": round(eta0 + k * beta, 3), "mu": round(base_freq * rel ** k, 2)} for k in range(4)]
    return {
        "steps": steps, "eta0": eta0,
        "beta": beta, "exact": round(math.exp(beta), 4), "rel": rel, "base_freq": base_freq,
        "new_freq": round(base_freq * rel, 4),
        "base_price": base_price, "sports_rel": sports_rel, "sports_beta": sports_beta,
        "price": round(base_price * rel * sports_rel, 2),
        "added_pct": round(base_price * (1 + (rel - 1) + (sports_rel - 1)), 2),
        "added_beta": round(base_price * (1 + beta + sports_beta), 2),
        "small": small,
    }


def tiny_tariff():
    """The Tiny Motor Book fit as a tariff, from the rounded figures shown."""
    fit = tiny_book.figures()["fit"]
    b = fit["beta"]
    r = fit["relativities"]
    eta = round(b["base"] + b["young"] + b["sports"], 3)
    cells = {
        "older_standard": r["base"],
        "older_sports": round(r["base"] * r["sports"], 4),
        "young_standard": round(r["base"] * r["young"], 4),
        "young_sports": round(r["base"] * r["young"] * r["sports"], 4),
    }
    return {"eta_young_sports": eta, "e_eta": round(math.exp(eta), 3), "cells": cells}


def continuous():
    """A continuous variable: e^(beta x) per unit, and ln(value) giving a power law."""
    beta = -0.05
    per_year = round(math.exp(beta), 3)
    years = 4
    value_beta = 0.6
    ratio = 2
    return {"beta": beta, "per_year": per_year, "years": years, "after": round(per_year ** years, 3),
            "value_beta": value_beta, "low": 20000, "high": 40000, "ratio": ratio,
            "power": round(ratio ** value_beta, 3)}


def extra():
    return {
        "line": line_fit(), "negative": negative_line(), "counts": counts(), "spread": spread(),
        "dummies": dummies(), "design": design_rows(), "log_link": log_link(), "tiny_tariff": tiny_tariff(),
        "continuous": continuous(),
    }


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
