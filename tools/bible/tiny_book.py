"""tiny_book.py: the Tiny Motor Book, the course's pencil-and-paper running example.

One year of an invented portfolio: 2 driver ages (older, young) × 2 body types (standard,
sports) = 4 cells. Every figure the course shows about it is computed here.

Rounding rule: a figure shown beside other rounded figures is computed from those rounded
figures (see the *_shown values), so a learner checking the arithmetic gets the same answer.
"""
import math

from glm_fit import bailey, fit, poisson_loglik

AGES = ["older", "young"]
BODIES = ["standard", "sports"]
CELLS = [  # a = age level, b = body level
    {"a": 0, "b": 0, "exposure": 2000, "claims": 160, "cost": 400000},
    {"a": 0, "b": 1, "exposure": 500, "claims": 52, "cost": 166400},
    {"a": 1, "b": 0, "exposure": 600, "claims": 72, "cost": 194400},
    {"a": 1, "b": 1, "exposure": 400, "claims": 77, "cost": 277200},
]
OLD_TARIFF = {"base": 300, "young": 1.40, "sports": 1.20}  # the tariff before the new model


def _name(c):
    return "%s_%s" % (AGES[c["a"]], BODIES[c["b"]])


def cells(scale=1):
    """The book, optionally with every exposure and count multiplied (the 10× lesson)."""
    return [dict(c, exposure=c["exposure"] * scale, claims=c["claims"] * scale,
                 cost=c["cost"] * scale) for c in CELLS]


def model(book):
    """Main-effects Poisson fit: base × age factor × body factor, offset ln exposure."""
    x = [[1, c["a"], c["b"]] for c in book]
    return fit("poisson", x, [c["claims"] for c in book],
               offset=[math.log(c["exposure"]) for c in book])


def raw_figures():
    rows = []
    for c in CELLS:
        rows.append({"cell": _name(c), "age": AGES[c["a"]], "body": BODIES[c["b"]],
                     "exposure": c["exposure"], "claims": c["claims"], "cost": c["cost"],
                     "frequency": round(c["claims"] / c["exposure"], 4),
                     "severity": round(c["cost"] / c["claims"], 2),
                     "pure_premium": round(c["cost"] / c["exposure"], 2)})
    e, n, k = (sum(c[f] for c in CELLS) for f in ("exposure", "claims", "cost"))
    total = {"exposure": e, "claims": n, "cost": k, "frequency": round(n / e, 4),
             "severity": round(k / n, 2), "pure_premium": round(k / e, 2),
             "simple_mean_of_cell_frequencies": round(sum(c["claims"] / c["exposure"] for c in CELLS) / 4, 4)}
    return {"cells": rows, "total": total}


def lr_test(book):
    """Main effects against the saturated model (age × body interaction): deviance drop, p, AIC."""
    r = model(book)
    y = [c["claims"] for c in book]
    aic_main = -2 * poisson_loglik(y, r["mu"]) + 2 * 3
    aic_int = -2 * poisson_loglik(y, [float(v) for v in y]) + 2 * 4
    return {"deviance_drop": round(r["deviance"], 2), "df": 1, "critical_5pct": 3.84,
            "p_value": round(math.erfc(math.sqrt(r["deviance"] / 2)), 4),
            "aic_main": round(aic_main, 2), "aic_interaction": round(aic_int, 2)}


def fit_figures():
    r = model(CELLS)
    base, young, sports = (math.exp(b) for b in r["beta"])
    shown = {"base": round(base, 4), "young": round(young, 3), "sports": round(sports, 3)}
    per_cell = []
    for c, mu in zip(CELLS, r["mu"]):
        f_shown = shown["base"] * (shown["young"] if c["a"] else 1) * (shown["sports"] if c["b"] else 1)
        per_cell.append({"cell": _name(c), "actual": c["claims"], "fitted": round(mu, 1),
                         "a_over_e": round(c["claims"] / mu, 3),
                         "pearson": round((c["claims"] - mu) / math.sqrt(mu), 2),
                         "frequency_shown": round(f_shown, 4)})
    margins = []
    for label, test in (("older", lambda c: c["a"] == 0), ("young", lambda c: c["a"] == 1),
                        ("standard", lambda c: c["b"] == 0), ("sports", lambda c: c["b"] == 1)):
        idx = [i for i, c in enumerate(CELLS) if test(c)]
        margins.append({"group": label, "actual": sum(CELLS[i]["claims"] for i in idx),
                        "fitted": round(sum(r["mu"][i] for i in idx), 1)})
    ci = {}
    for key, i in (("young", 1), ("sports", 2)):
        b, se = r["beta"][i], r["se"][i]
        ci[key] = {"beta": round(b, 3), "se": round(se, 3),
                   "low": round(math.exp(b - 1.96 * se), 2), "high": round(math.exp(b + 1.96 * se), 2)}
    ys = per_cell[3]
    return {"relativities": shown, "beta": {"base": round(r["beta"][0], 3), "young": ci["young"]["beta"],
            "sports": ci["sports"]["beta"]}, "cells": per_cell, "margins": margins, "intervals": ci,
            "interaction_factor": round(ys["actual"] / r["mu"][3], 3),
            "bailey": [{k: round(v, 5 if k == "base" else 4) for k, v in h.items()}
                       for h in bailey([dict(c) for c in CELLS], 12)]}


def gini_figures():
    r = model(CELLS)
    order = sorted(range(4), key=lambda i: r["mu"][i] / CELLS[i]["exposure"])
    e_tot, n_tot = sum(c["exposure"] for c in CELLS), sum(c["claims"] for c in CELLS)
    x = y = 0.0
    points = [{"exposure_share": 0.0, "claims_share": 0.0}]
    for i in order:
        x, y = x + CELLS[i]["exposure"] / e_tot, y + CELLS[i]["claims"] / n_tot
        points.append({"exposure_share": round(x, 4), "claims_share": round(y, 4)})
    area = sum((q["exposure_share"] - p["exposure_share"]) * (q["claims_share"] + p["claims_share"]) / 2
               for p, q in zip(points, points[1:]))  # from the rounded points shown
    return {"order": [_name(CELLS[i]) for i in order], "points": points,
            "area": round(area, 4), "gini": round(1 - 2 * area, 3)}


def off_balance_figures():
    rel = fit_figures()["relativities"]
    old = sum(c["exposure"] * OLD_TARIFF["base"] * (OLD_TARIFF["young"] if c["a"] else 1)
              * (OLD_TARIFF["sports"] if c["b"] else 1) for c in CELLS)
    new = sum(c["exposure"] * OLD_TARIFF["base"] * (rel["young"] if c["a"] else 1)
              * (rel["sports"] if c["b"] else 1) for c in CELLS)
    return {"old_tariff": OLD_TARIFF, "old_total": round(old, 2), "new_total_at_old_base": round(new, 2),
            "new_base": round(OLD_TARIFF["base"] * old / new, 2)}


def figures():
    return {"raw": raw_figures(), "fit": fit_figures(), "gini": gini_figures(),
            "lr_test": {"x1": lr_test(cells(1)), "x10": lr_test(cells(10))},
            "off_balance": off_balance_figures()}
