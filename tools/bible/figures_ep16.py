"""figures_ep16.py: figures for episode 16, Beyond GLMs (The Research Lab).

Computed from the Tiny Motor Book (tiny_book), the Small Motor Book (small_book) and the
Lab's guide outputs (tools/reference/guide_outputs.json). Invented examples (one-year
driver ages for the smooth curve, the telematics mileages) are labelled as such in the
scenes and computed here, never typed into a scene.

Rounding rule: a figure shown beside rounded figures is computed from those rounded figures.
"""
import json
import math
import os
import random
import re
from itertools import combinations

import tiny_book
from linalg import solve
from small_book import cells, data
from small_book_sim import LEVELS

HERE = os.path.dirname(os.path.abspath(__file__))
OD = ["od_partial", "od_total_loss"]
FACTORS = ["driver_age", "body", "location", "vehicle_age", "value_band"]


def _r(v, places):
    return round(v + 0.0, places)


# ------------------------------------------------------------------ GAM: a smooth age curve

GAM_AGES = list(range(18, 81))
GAM_LAMBDAS = [1, 100, 10000, 1000000, 100000000]


def _gam_truth(age):
    """The invented true frequency by age: high for the young, a dip in mid-life, a gentle rise."""
    return 0.055 + 0.09 * math.exp(-(age - 18) / 6.0) + 0.00001 * max(0, age - 45) ** 2


def _gam_exposure(age):
    """Invented car-years at each age: most drivers are 25 to 60."""
    return round(360 + 2520 * math.exp(-((age - 42) / 16.0) ** 2))


def _poisson(rng, lam):
    limit, k, p = math.exp(-lam), 0, rng.random()
    while p > limit:
        k += 1
        p *= rng.random()
    return k


def _gam_data():
    rng = random.Random(1616)
    expo = [_gam_exposure(a) for a in GAM_AGES]
    year1 = [_poisson(rng, e * _gam_truth(a)) for a, e in zip(GAM_AGES, expo)]
    year2 = [_poisson(rng, e * _gam_truth(a)) for a, e in zip(GAM_AGES, expo)]
    return expo, year1, year2


def _poisson_dev(y, mu):
    return 2 * sum((yi * math.log(yi / mi) if yi > 0 else 0.0) - (yi - mi) for yi, mi in zip(y, mu))


def _bends(eta):
    return [eta[i + 2] - 2 * eta[i + 1] + eta[i] for i in range(len(eta) - 2)]


def _gam_fit(expo, y, lam):
    """Minimise deviance + lam × Σ bends² over one log-frequency per age (Newton steps)."""
    n = len(y)
    total = sum(y) / sum(expo)
    eta = [math.log(total)] * n
    pen = [[0.0] * n for _ in range(n)]  # DᵀD for second differences
    for i in range(n - 2):
        idx, w = [i, i + 1, i + 2], [1.0, -2.0, 1.0]
        for a in range(3):
            for b in range(3):
                pen[idx[a]][idx[b]] += w[a] * w[b]
    for _ in range(100):
        mu = [e * math.exp(t) for e, t in zip(expo, eta)]
        a = [[lam * pen[i][j] + (mu[i] if i == j else 0.0) for j in range(n)] for i in range(n)]
        b = [mu[i] * eta[i] + (y[i] - mu[i]) for i in range(n)]
        new = solve(a, b)
        step = max(abs(p - q) for p, q in zip(new, eta))
        eta = new
        if step < 1e-11:
            break
    return eta


def gam():
    expo, year1, year2 = _gam_data()
    fits = []
    for lam in GAM_LAMBDAS:
        eta = _gam_fit(expo, year1, lam)
        mu = [e * math.exp(t) for e, t in zip(expo, eta)]
        fits.append({"lam": lam, "curve": [_r(math.exp(t), 4) for t in eta],
                     "deviance": _r(_poisson_dev(year1, mu), 1),
                     "wiggliness": _r(sum(b * b for b in _bends(eta)), 4),
                     "next_year": _r(_poisson_dev(year2, mu), 1)})
    best = min(range(len(fits)), key=lambda i: fits[i]["next_year"])
    # one bend shown by hand, on the best curve at ages 20, 21, 22, from rounded log-frequencies
    c = fits[best]["curve"]
    i = GAM_AGES.index(20)
    logs = [_r(math.log(c[i + k]), 3) for k in range(3)]
    bend = {"ages": [20, 21, 22], "freq": c[i:i + 3], "log": logs,
            "first": _r(logs[1] - logs[0], 3), "second": _r(logs[2] - logs[1], 3)}
    bend["bend"] = _r(bend["second"] - bend["first"], 3)
    bend["squared"] = _r(bend["bend"] ** 2, 6)
    bands = []
    for lo, hi, name in ((18, 24, "18-24"), (25, 39, "25-39"), (40, 59, "40-59"), (60, 80, "60+")):
        e = sum(x for a, x in zip(GAM_AGES, expo) if lo <= a <= hi)
        k = sum(x for a, x in zip(GAM_AGES, year1) if lo <= a <= hi)
        bands.append({"band": name, "lo": lo, "hi": hi, "exposure": e, "claims": k, "frequency": _r(k / e, 4)})
    return {"ages": GAM_AGES, "exposure": expo, "claims": year1, "bands": bands,
            "raw": [_r(n / e, 4) for n, e in zip(year1, expo)],
            "total_exposure": sum(expo), "total_claims": sum(year1), "next_claims": sum(year2),
            "truth": [_r(_gam_truth(a), 4) for a in GAM_AGES],
            "lambdas": GAM_LAMBDAS, "fits": fits, "best": best, "bend": bend}


# ------------------------------------------------------------------ a decision tree

def _partitions(levels):
    """Every way to split a factor's levels into two non-empty groups (each split once)."""
    first, rest = levels[0], levels[1:]
    out = []
    for k in range(0, len(rest) + 1):
        for combo in combinations(rest, k):
            left = [first] + list(combo)
            if len(left) == len(levels):
                continue
            out.append((left, [lv for lv in levels if lv not in left]))
    return out


def _reduction(n_l, m_l, n_r, m_r):
    """Drop in Poisson deviance when one group (N claims, M expected) splits into two.

    With fitted frequency N ÷ M in each group, the deviance falls by
    2 × [N_L ln(f_L ÷ f) + N_R ln(f_R ÷ f)], where f = N ÷ M for the whole group."""
    n, m = n_l + n_r, m_l + m_r
    f = n / m
    term = lambda nn, mm: nn * math.log((nn / mm) / f) if nn > 0 else 0.0
    return 2 * (term(n_l, m_l) + term(n_r, m_r))


def _best_splits(rows, base_key="exposure"):
    """For each factor, its best two-group split of the rows by deviance reduction."""
    out = []
    for fac in FACTORS:
        best = None
        for left, right in _partitions(LEVELS[fac]):
            n_l = sum(r["claims"] for r in rows if r[fac] in left)
            m_l = sum(r[base_key] for r in rows if r[fac] in left)
            n_r = sum(r["claims"] for r in rows if r[fac] in right)
            m_r = sum(r[base_key] for r in rows if r[fac] in right)
            if min(m_l, m_r) <= 0:
                continue
            red = _reduction(n_l, m_l, n_r, m_r)
            if best is None or red > best["reduction"]:
                best = {"factor": fac, "left": left, "right": right, "reduction": red,
                        "n_l": n_l, "m_l": m_l, "n_r": n_r, "m_r": m_r}
        if best is not None:
            out.append(best)
    out.sort(key=lambda s: -s["reduction"])
    return out


def _node(rows, key="exposure"):
    n = sum(r["claims"] for r in rows)
    e = sum(r[key] for r in rows)
    return {"claims": n, "exposure": _r(e, 1), "frequency": _r(n / e, 4)}


def _show_split(s):
    return {"factor": s["factor"], "left": s["left"], "right": s["right"], "reduction": _r(s["reduction"], 1)}


def _by_hand(left, right, root, exact):
    """2 × [N_L ln(f_L ÷ f) + N_R ln(f_R ÷ f)] from rounded frequencies (claims per 1,000 car-years)."""
    for places in (2, 3, 4):
        f = _r(1000 * root["claims"] / root["exposure"], places)
        fl = _r(1000 * left["claims"] / left["exposure"], places)
        fr = _r(1000 * right["claims"] / right["exposure"], places)
        ln_l, ln_r = _r(math.log(fl / f), 5), _r(math.log(fr / f), 5)
        t_l, t_r = _r(left["claims"] * ln_l, 2), _r(right["claims"] * ln_r, 2)
        total = _r(2 * (t_l + t_r), 1)
        if total == _r(exact, 1):
            break
    return {"places": places, "f": f, "f_l": fl, "f_r": fr, "ln_l": ln_l, "ln_r": ln_r,
            "term_l": t_l, "term_r": t_r, "sum": _r(t_l + t_r, 2), "total": total}


def tree():
    rows = cells(OD)
    root = _node(rows)
    root_cands = _best_splits(rows)
    top = root_cands[0]
    left_rows = [r for r in rows if r[top["factor"]] in top["left"]]
    right_rows = [r for r in rows if r[top["factor"]] in top["right"]]
    kids = []
    for side, sub in (("left", left_rows), ("right", right_rows)):
        cands = _best_splits(sub)
        b = cands[0]
        leaves = [_node([r for r in sub if r[b["factor"]] in b["left"]]),
                  _node([r for r in sub if r[b["factor"]] in b["right"]])]
        kids.append({"side": side, "node": _node(sub), "candidates": [_show_split(c) for c in cands],
                     "split": _show_split(b), "leaves": leaves})
    # the reduction by hand for the first split, with enough decimals that it rounds as shown
    by_hand = _by_hand(kids[0]["node"], kids[1]["node"], root, top["reduction"])
    return {"root": root, "candidates": [_show_split(c) for c in root_cands], "split": _show_split(top),
            "children": kids, "by_hand": by_hand}


def tree_vs_glm():
    """The young-sports leaf against what a main-effects GLM gives the same drivers."""
    import small_book
    m = small_book.figures()["od_frequency"]["model"]
    rows = cells(OD)
    ys = [r for r in rows if r["driver_age"] == "18-24" and r["body"] == "sports"]
    actual = _node(ys)
    young = [r for r in rows if r["driver_age"] == "18-24"]
    mult_young_sports = _r(m["relativities"]["body=sports"]["fitted"], 3)
    young_node = _node(young)
    others = _node([r for r in young if r["body"] != "sports"])
    ratio = _r(actual["frequency"] / others["frequency"], 3)
    return {"actual": actual, "others": others, "ratio": ratio, "glm_sports": mult_young_sports, "young": young_node}


# ------------------------------------------------------------------ gradient descent on λ

def gradient_descent():
    """Step downhill on error(λ) = λ − f ln λ, minus the Tiny Book log-likelihood per car-year."""
    raw = tiny_book.figures()["raw"]["total"]
    n, e = raw["claims"], raw["exposure"]
    f = _r(n / e, 4)
    start = 0.30
    runs = []
    for rate, verdict in ((0.02, "small"), (0.1, "right"), (0.25, "big")):
        lam, steps = start, []
        for _ in range(8):
            slope = _r(1 - f / lam, 4)
            move = _r(rate * slope, 4)
            new = _r(lam - move, 4)
            steps.append({"lam": lam, "slope": slope, "move": move, "next": new})
            lam = new
        runs.append({"rate": rate, "verdict": verdict, "steps": steps, "path": [start] + [s["next"] for s in steps]})
    curve = [{"lam": _r(x / 100, 2), "error": _r(x / 100 - f * math.log(x / 100), 4)} for x in range(4, 37)]
    return {"claims": n, "exposure": e, "f": f, "start": start, "runs": runs, "curve": curve,
            "error_at_top": _r(f - f * math.log(f), 4)}


# ------------------------------------------------------------------ gradient boosting

def _split_cells(parity):
    pol, clm = data()
    counts = {}
    for c in clm:
        if c["peril"] in OD:
            counts[c["policy_id"]] = counts.get(c["policy_id"], 0) + 1
    agg = {}
    for p in pol:
        if p["policy_id"] % 2 != parity:
            continue
        key = tuple(p[f] for f in FACTORS)
        row = agg.setdefault(key, dict(zip(FACTORS, key), exposure=0.0, claims=0))
        row["exposure"] += p["exposure"]
        row["claims"] += counts.get(p["policy_id"], 0)
    return agg


def _apply_tree(t, row):
    fac, left = t["factor"], t["left"]
    kid = t["kids"][0] if row[fac] in left else t["kids"][1]
    if "factor" in kid:
        return _apply_tree(kid, row)
    return kid["value"]


def _grow(rows, depth, rate):
    """A depth-limited tree on 'what is still wrong': exposure replaced by expected claims."""
    n = sum(r["claims"] for r in rows)
    m = sum(r["expected"] for r in rows)
    if depth == 0 or len(rows) < 2:
        return {"value": rate * math.log(max(n, 0.5) / m)}
    s = _best_splits(rows, "expected")[0]
    left = [r for r in rows if r[s["factor"]] in s["left"]]
    right = [r for r in rows if r[s["factor"]] in s["right"]]
    return {"factor": s["factor"], "left": s["left"], "kids": [_grow(left, depth - 1, rate), _grow(right, depth - 1, rate)]}


def boosting(rounds=60, rate=0.3):
    train = list(_split_cells(1).values())
    test_map = _split_cells(0)
    n, e = sum(r["claims"] for r in train), sum(r["exposure"] for r in train)
    start = math.log(n / e)
    score = {tuple(r[f] for f in FACTORS): start for r in train}
    for key in test_map:
        score.setdefault(key, start)
    trees, path = [], []
    ys_key = lambda r: r["driver_age"] == "18-24" and r["body"] == "sports"

    def snapshot(k):
        for r in train:
            r["expected"] = r["exposure"] * math.exp(score[tuple(r[f] for f in FACTORS)])
        dev_tr = _poisson_dev([r["claims"] for r in train], [r["expected"] for r in train])
        test = list(test_map.values())
        mu_te = [r["exposure"] * math.exp(score[tuple(r[f] for f in FACTORS)]) for r in test]
        dev_te = _poisson_dev([r["claims"] for r in test], mu_te)
        ys = [r for r in train if ys_key(r)]
        path.append({"trees": k, "train": _r(dev_tr, 1), "test": _r(dev_te, 1),
                     "young_sports": _r(sum(r["expected"] for r in ys) / sum(r["exposure"] for r in ys), 4)})

    snapshot(0)
    for k in range(1, rounds + 1):
        t = _grow(train, 2, rate)
        trees.append(t)
        for key in score:
            row = dict(zip(FACTORS, key))
            score[key] += _apply_tree(t, row)
        snapshot(k)
    ys = [r for r in train if ys_key(r)]
    first = trees[0]
    return {"rate": rate, "rounds": rounds, "path": path,
            "actual_young_sports": _r(sum(r["claims"] for r in ys) / sum(r["exposure"] for r in ys), 4),
            "start": _r(math.exp(start), 4), "first_split": first["factor"],
            "best_test": min(path, key=lambda p: p["test"])["trees"]}


# ------------------------------------------------------------------ real data: the Lab's guide 10

def lab_gini():
    with open(os.path.join(HERE, "..", "reference", "guide_outputs.json")) as handle:
        text = json.load(handle)["g10"]
    boost = float(re.search(r"([0-9]+\.[0-9]+)", text).group(1))
    with open(os.path.join(HERE, "..", "reference", "fremtpl2_answers.json")) as handle:
        glm = json.load(handle)["test_gini"]
    return {"boosting": boost, "glm": glm, "gain": _r(boost - glm, 3), "gain_pct": _r((boost / glm - 1) * 100, 0)}


# ------------------------------------------------------------------ Shapley values

def shapley():
    """Share a young sports driver's predicted frequency (Tiny Book model) between age and body.

    Each cell's prediction is the model's frequency as shown before (base × factors, 4 decimals),
    here per 1,000 car-years; a coalition's value is the exposure-weighted average prediction
    over the drivers matching what is known."""
    fit = tiny_book.figures()["fit"]
    raw = tiny_book.figures()["raw"]["cells"]
    per = 1000
    pred = {c["cell"]: _r(per * c["frequency_shown"], 1) for c in fit["cells"]}
    expo = {c["cell"]: c["exposure"] for c in raw}

    def avg(names):
        return _r(sum(pred[n] * expo[n] for n in names) / sum(expo[n] for n in names), 1)
    v_none = avg(list(pred))
    v_age = avg(["young_standard", "young_sports"])
    v_body = avg(["older_sports", "young_sports"])
    v_both = pred["young_sports"]
    age_first, age_second = _r(v_age - v_none, 1), _r(v_both - v_body, 1)
    body_first, body_second = _r(v_body - v_none, 1), _r(v_both - v_age, 1)
    age = _r((age_first + age_second) / 2, 2)
    body = _r((body_first + body_second) / 2, 2)
    return {"per": per, "cells": pred, "exposure": expo, "average": v_none, "age_only": v_age, "body_only": v_body,
            "both": v_both, "age_first": age_first, "age_second": age_second, "body_first": body_first,
            "body_second": body_second, "age": age, "body": body, "sum": _r(age + body, 2), "gap": _r(v_both - v_none, 1)}


# ------------------------------------------------------------------ telematics (illustration)

def telematics():
    """Invented: the same car priced per kilometre instead of per car-year."""
    per_10k = 0.06  # claims per 10,000 km, illustration
    drivers = []
    for name, km in (("Low mileage", 4000), ("Average", 12000), ("High mileage", 25000)):
        drivers.append({"name": name, "km": km, "units": _r(km / 10000, 1), "claims": _r(km / 10000 * per_10k, 3)})
    return {"per_10k": per_10k, "drivers": drivers}


def extra():
    return {"gam": gam(), "tree": tree(), "tree_glm": tree_vs_glm(), "descent": gradient_descent(),
            "boost": boosting(), "lab": lab_gini(), "shapley": shapley(), "telematics": telematics()}


if __name__ == "__main__":
    out = extra()
    out["gam"] = {k: v for k, v in out["gam"].items() if k in ("fits", "best", "bend", "total_exposure", "total_claims")}
    for f in out["gam"]["fits"]:
        f.pop("curve")
    print(json.dumps(out, indent=1))
