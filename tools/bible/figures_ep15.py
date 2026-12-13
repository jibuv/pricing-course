"""figures_ep15.py: figures only episode 15 (The Regulator's Gate) shows.

Computed from tiny_book and rohan; the invented examples (eight customers for capping, twelve
drivers for the fairness checks, a renewal curve) are defined here and computed here.
Market rules come from design/market-facts.md, as of 2026-12, worded as there.
Rounding rule: every figure shown is computed from the rounded figures shown beside it.
"""
import math

import rohan
import tiny_book

AS_OF = "2026-12"


def _r(v, places):
    return round(v + 0.0, places)


# ------------------------------------------------------------------ dislocation (Tiny Motor Book)

def dislocation():
    """Old tariff (base 300, young 1.40, sports 1.20) against the new one (fitted relativities
    on the off-balanced base): the % change each cell's customers see."""
    old = tiny_book.OLD_TARIFF
    rel = tiny_book.fit_figures()["relativities"]
    new_base = tiny_book.off_balance_figures()["new_base"]
    names = {(0, 0): "Older, standard", (0, 1): "Older, sports", (1, 0): "Young, standard", (1, 1): "Young, sports"}
    cells = []
    for c in tiny_book.CELLS:
        o = _r(old["base"] * (old["young"] if c["a"] else 1) * (old["sports"] if c["b"] else 1), 2)
        n = _r(new_base * (rel["young"] if c["a"] else 1) * (rel["sports"] if c["b"] else 1), 2)
        cells.append({"name": names[(c["a"], c["b"])], "a": c["a"], "b": c["b"], "exposure": c["exposure"],
                      "old": o, "new": n, "ratio": _r(n / o, 4), "change": _r(n / o - 1, 4),
                      "change_pct": _r((n / o - 1) * 100, 1)})
    bins = []
    for lo in range(-15, 25, 5):
        e = sum(c["exposure"] for c in cells if lo <= c["change_pct"] < lo + 5)
        bins.append({"lo": lo, "hi": lo + 5, "exposure": e})
    total_e = sum(c["exposure"] for c in cells)
    old_total = _r(sum(c["exposure"] * c["old"] for c in cells), 2)
    new_total = _r(sum(c["exposure"] * c["new"] for c in cells), 2)
    up = sum(c["exposure"] for c in cells if c["change"] > 0)
    return {"old_tariff": old, "new_relativities": {"young": rel["young"], "sports": rel["sports"]},
            "new_base": new_base, "cells": cells, "bins": bins, "exposure": total_e,
            "old_total": old_total, "new_total": new_total, "total_change_pct": _r((new_total / old_total - 1) * 100, 2),
            "exposure_up": up, "share_up": _r(up / total_e, 4),
            "old_young_sports_factor": _r(old["young"] * old["sports"], 2),
            "new_young_sports_factor": _r(rel["young"] * rel["sports"], 3)}


# ------------------------------------------------------------------ capping

CUSTOMERS = [  # (label, old price, change the new tariff asks for)
    ("A", 620, -0.28), ("B", 410, -0.15), ("C", 530, -0.06), ("D", 350, 0.03),
    ("E", 450, 0.12), ("F", 380, 0.22), ("G", 500, 0.35), ("H", 560, 0.48),
]
CAPS = [0.05, 0.10, 0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45, 0.50]
BUDGET = 200  # the most revenue the insurer will give up across the eight customers


def clamp(old, new, c):
    return _r(max(_r(old * (1 - c), 2), min(_r(old * (1 + c), 2), new)), 2)


def capping():
    people = [{"label": l, "old": float(o), "new": _r(o * (1 + ch), 2), "change_pct": _r(ch * 100, 0)} for l, o, ch in CUSTOMERS]
    by_cap = []
    for c in CAPS:
        charged = [clamp(p["old"], p["new"], c) for p in people]
        given_up = _r(sum(max(p["new"] - ch, 0) for p, ch in zip(people, charged)), 2)
        kept = _r(sum(max(ch - p["new"], 0) for p, ch in zip(people, charged)), 2)
        by_cap.append({"c": c, "charged": charged, "given_up": given_up, "kept": kept,
                       "net": _r(given_up - kept, 2), "capped": sum(1 for p, ch in zip(people, charged) if abs(ch - p["new"]) > 0.005)})
    answer = min(b["c"] for b in by_cap if b["net"] <= BUDGET)
    ex = people[6]  # customer G, worked by hand at c = 10%
    c = 0.10
    worked = {"label": ex["label"], "old": ex["old"], "new": ex["new"], "c": c,
              "low": _r(ex["old"] * (1 - c), 2), "high": _r(ex["old"] * (1 + c), 2),
              "inner": _r(min(_r(ex["old"] * (1 + c), 2), ex["new"]), 2), "charged": clamp(ex["old"], ex["new"], c)}
    return {"customers": people, "caps": by_cap, "budget": BUDGET, "answer": answer,
            "total_old": _r(sum(p["old"] for p in people), 2), "total_new": _r(sum(p["new"] for p in people), 2),
            "worked": worked}


def years_to_target():
    """The young sports cell, from its old price to its new one, rising at most 10% a year."""
    ys = [c for c in dislocation()["cells"] if c["a"] == 1 and c["b"] == 1][0]
    c = 0.10
    ratio = _r(ys["new"] / ys["old"], 4)
    ln_ratio = _r(math.log(ratio), 4)
    ln_step = _r(math.log(1 + c), 4)
    q = _r(ln_ratio / ln_step, 3)
    n = math.ceil(q)
    path = [ys["old"]]
    while path[-1] < ys["new"]:
        path.append(_r(min(path[-1] * (1 + c), ys["new"]), 2))
    return {"old": ys["old"], "new": ys["new"], "c": c, "ratio": ratio, "ln_ratio": ln_ratio, "ln_step": ln_step,
            "quotient": q, "years": n, "path": path, "two_years": _r(ys["old"] * (1 + c) ** 2, 2)}


# ------------------------------------------------------------------ the twist

def twist():
    r = rohan.figures()
    band = r["band"]
    tech = r["after_ncb"]
    floor_step = max(tech, band["floor"])
    charged = min(floor_step, band["cap"])
    gap = _r(tech - charged, 2)
    others = 49
    return {"technical": tech, "gross": r["gross"], "floor": band["floor"], "cap": band["cap"], "cap_pct": band["cap_pct"],
            "value": r["profile"]["value"], "after_floor": floor_step, "charged": charged, "final_price": r["final_price"],
            "gap": gap, "gap_share": _r(gap / tech, 4), "book": others + 1, "others": others,
            "per_other": _r(gap / others, 2)}


# ------------------------------------------------------------------ fairness (twelve invented drivers)

DRIVERS = [  # (woman 1 / man 0, young, sports car, engine litres)
    (1, 0, 0, 1.2), (1, 0, 0, 1.4), (1, 0, 0, 1.0), (1, 0, 0, 1.2), (1, 0, 1, 1.6), (1, 1, 0, 1.4),
    (0, 0, 0, 1.6), (0, 0, 0, 2.0), (0, 0, 1, 2.4), (0, 1, 0, 1.8), (0, 1, 1, 2.0), (0, 1, 1, 2.2),
]


def _corr(xs, ys):
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sxx = sum((x - mx) ** 2 for x in xs)
    syy = sum((y - my) ** 2 for y in ys)
    return {"sxy": _r(sxy, 4), "sxx": _r(sxx, 4), "syy": _r(syy, 4), "r": _r(sxy / math.sqrt(sxx * syy), 2)}


def fairness():
    prices = {(c["a"], c["b"]): c["new"] for c in dislocation()["cells"]}
    rows = [{"woman": w, "young": y, "sports": s, "engine": e, "premium": prices[(y, s)]} for w, y, s, e in DRIVERS]
    women = [r["premium"] for r in rows if r["woman"]]
    men = [r["premium"] for r in rows if not r["woman"]]
    g = [r["woman"] for r in rows]
    corr = {k: _corr([r[k] for r in rows], g) for k in ("young", "sports", "engine")}
    corr["premium"] = _corr([r["premium"] for r in rows], g)
    return {"drivers": rows, "count": len(rows), "women": len(women), "men": len(men),
            "avg_women": _r(sum(women) / len(women), 2), "avg_men": _r(sum(men) / len(men), 2),
            "sum_women": _r(sum(women), 2), "sum_men": _r(sum(men), 2),
            "ratio": _r((sum(women) / len(women)) / (sum(men) / len(men)), 3), "corr": corr,
            "engine_women": _r(sum(r["engine"] for r in rows if r["woman"]) / len(women), 2),
            "engine_men": _r(sum(r["engine"] for r in rows if not r["woman"]) / len(men), 2)}


# ------------------------------------------------------------------ retention

A, B = 2.0, -8.0  # logit of renewing = A + B × price change (as a fraction); an invented curve


def _renew(x):
    eta = _r(A + B * x, 2)
    e = _r(math.exp(-eta), 3)
    return {"x": x, "pct": _r(x * 100, 0), "eta": eta, "e": e, "p": _r(1 / (1 + e), 3)}


def retention():
    pts = [_renew(x / 100) for x in range(-20, 45, 10)]
    p0 = [p for p in pts if p["pct"] == 0][0]["p"]
    p10 = [p for p in pts if p["pct"] == 10][0]["p"]
    rel = _r((p10 - p0) / p0, 4)
    old = 500
    rev = []
    for x in range(-10, 35, 5):
        p = _renew(x / 100)
        rev.append({"pct": p["pct"], "p": p["p"], "price": _r(old * (1 + x / 100), 2),
                    "kept": _r(100 * p["p"] * _r(old * (1 + x / 100), 2), 0)})
    return {"a": A, "b": B, "b_per_point": _r(B / 100, 2), "points": pts, "p0": p0, "p10": p10,
            "relative_change": rel, "elasticity": _r(rel * 100 / 10, 2), "old": old, "revenue": rev,
            "renewers0": _r(100 * p0, 1), "renewers10": _r(100 * p10, 1)}


# ------------------------------------------------------------------ market rules (design/market-facts.md)

def markets():
    return {
        "as_of": AS_OF,
        "india": {"detariffed_year": 2007, "od_freedom_year": 2008, "tp_since": "2022-23", "iib_year": 2009,
                  "addon_date": "5 July 2022", "addon_month": "July 2022"},
        "uae": {"decision": 30, "decision_year": 2016, "in_force": "1 January 2017", "wording_decision": 25,
                "merger_year": 2020, "decree": "Federal Decree-Law No. 25 of 2020",
                "saloon_min_aed": 1300, "saloon_max_pct": 0.05, "suv_min_aed": 2000, "suv_max_pct": 0.07,
                "tp_min_aed": 750, "tp_max_aed": 1300},
    }


def extra():
    return {"dislocation": dislocation(), "capping": capping(), "years": years_to_target(), "twist": twist(),
            "fairness": fairness(), "retention": retention(), "markets": markets()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
