"""figures_ep10.py: figures only episode 10 (Diagnostics, the Inspection Bay) shows.

Tiny Motor Book: raw, Pearson and deviance residuals per cell, computed from the rounded
fitted counts shown beside them; the Lorenz curve's trapezium strips.
Small Motor Book (own-damage claim frequency, own-damage partial + total loss claims):
  - a test set chosen by policy ID (policy_id mod 5 == 0), never by a random draw;
  - the "new model" (driver age, body, location, vehicle age) and a "current tariff"
    (driver age and body only), both fitted on the training policies;
  - Pearson chi-square over residual degrees of freedom (the overdispersion check);
  - actual versus expected by groups in and not in each model;
  - lift chart and double lift by deciles of equal exposure on the test set;
  - Lorenz curve and Gini, training against test;
  - overfitting: the new model plus a needless factor (the second-last digit of policy_id).
Standard library only; the fits use glm_fit (IRLS).
"""
import math
from collections import defaultdict

import small_book
import tiny_book
from glm_fit import fit
from small_book_sim import LEVELS

OD = ("od_partial", "od_total_loss")
NEW = ["driver_age", "body", "location", "vehicle_age"]
CURRENT = ["driver_age"]
DIGITS = [str(d) for d in range(10)]


def _unit_dev(y, mu):
    return 2.0 * ((y * math.log(y / mu) if y > 0 else 0.0) - (y - mu))


# ------------------------------------------------------------------ Tiny Motor Book

def tiny_residuals():
    fit_cells = tiny_book.fit_figures()["cells"]
    rows = []
    for c in fit_cells:
        y, mu = c["actual"], c["fitted"]  # the rounded fitted count shown on screen
        raw = round(y - mu, 1)
        root = round(math.sqrt(mu), 2)
        pearson = round(raw / root, 2)
        ratio = round(y / mu, 5)
        ln_ratio = round(math.log(ratio), 5)
        y_ln = round(y * ln_ratio, 3)
        inside = round(2 * (y_ln - raw), 3)
        dev = round(math.copysign(math.sqrt(inside), raw), 2)
        rows.append({"cell": c["cell"], "actual": y, "fitted": mu, "raw": raw, "root_fitted": root,
                     "pearson": pearson, "ratio": ratio, "ln_ratio": ln_ratio, "y_ln": y_ln,
                     "half_inside": round(y_ln - raw, 3), "unit_deviance": inside,
                     "deviance_residual": dev, "a_over_e": round(y / mu, 2),
                     "pearson_x10": round(pearson * math.sqrt(10), 2)})
    return {"cells": rows,
            "pearson_chi2": round(sum(r["pearson"] ** 2 for r in rows), 2),
            "deviance": round(sum(r["deviance_residual"] ** 2 for r in rows), 2),
            "sqrt10": round(math.sqrt(10), 2),
            "exact_deviance": tiny_book.lr_test(tiny_book.cells(1))["deviance_drop"]}


def tiny_lorenz():
    g = tiny_book.gini_figures()
    pts = g["points"]
    strips = []
    for p, q in zip(pts, pts[1:]):
        width = round(q["exposure_share"] - p["exposure_share"], 4)
        mean_h = round((p["claims_share"] + q["claims_share"]) / 2, 4)
        strips.append({"width": width, "left": p["claims_share"], "right": q["claims_share"],
                       "mean_height": mean_h, "area": round(width * mean_h, 4)})
    raw = tiny_book.raw_figures()["cells"]
    order_cells = []
    fitted = {c["cell"]: c["frequency_shown"] for c in tiny_book.fit_figures()["cells"]}
    for name in g["order"]:
        c = next(r for r in raw if r["cell"] == name)
        order_cells.append({"cell": name, "predicted_frequency": fitted[name], "exposure": c["exposure"],
                            "claims": c["claims"]})
    return {"strips": strips, "strip_total": round(sum(s["area"] for s in strips), 4),
            "two_area": round(2 * g["area"], 4), "order_cells": order_cells}


# ------------------------------------------------------------------ Small Motor Book

def _policies():
    pol, clm = small_book.data()
    counts = defaultdict(int)
    for c in clm:
        if c["peril"] in OD:
            counts[c["policy_id"]] += 1
    out = []
    for p in pol:
        row = dict(p, claims=counts.get(p["policy_id"], 0), digit=str((p["policy_id"] // 10) % 10),
                   test=(p["policy_id"] % 5 == 0))
        out.append(row)
    return out


def _levels(f):
    return DIGITS if f == "digit" else LEVELS[f]


def _base(f):
    return "0" if f == "digit" else small_book.BASE[f]


def _fit(rows, factors):
    """Poisson fit on training rows grouped to the factors' cells; returns a predictor."""
    agg = {}
    for r in rows:
        key = tuple(r[f] for f in factors)
        a = agg.setdefault(key, {"exposure": 0.0, "claims": 0})
        a["exposure"] += r["exposure"]
        a["claims"] += r["claims"]
    keys = list(agg)
    cols = [(f, lv) for f in factors for lv in _levels(f) if lv != _base(f)]
    x = [[1.0] + [1.0 if dict(zip(factors, k))[f] == lv else 0.0 for f, lv in cols] for k in keys]
    res = fit("poisson", x, [agg[k]["claims"] for k in keys], offset=[math.log(agg[k]["exposure"]) for k in keys])
    beta = res["beta"]
    coef = {c: b for c, b in zip(cols, beta[1:])}

    def rate(r):
        return math.exp(beta[0] + sum(coef.get((f, r[f]), 0.0) for f in factors))

    pearson = sum((agg[k]["claims"] - m) ** 2 / m for k, m in zip(keys, res["mu"]))
    return {"rate": rate, "params": len(beta), "cells": len(keys), "pearson_chi2": pearson,
            "df_resid": res["df_resid"], "cell_deviance": res["deviance"],
            "rel": {"%s=%s" % c: math.exp(b) for c, b in coef.items()}, "base": math.exp(beta[0])}


def _deviance(rows, model):
    return sum(_unit_dev(r["claims"], model["rate"](r) * r["exposure"]) for r in rows)


def _ae(rows, model, factor):
    out = []
    for lv in _levels(factor):
        sub = [r for r in rows if r[factor] == lv]
        a = sum(r["claims"] for r in sub)
        e = sum(model["rate"](r) * r["exposure"] for r in sub)
        out.append({"level": lv, "actual": a, "expected": round(e, 1), "a_over_e": round(a / round(e, 1), 2)})
    return out


def _deciles(rows, key):
    """Sort by key (ties by policy_id), cut into 10 groups of equal exposure."""
    order = sorted(rows, key=lambda r: (key(r), r["policy_id"]))
    total = sum(r["exposure"] for r in order)
    groups, acc = [[] for _ in range(10)], 0.0
    for r in order:
        k = min(9, int((acc + r["exposure"] / 2) / total * 10))
        groups[k].append(r)
        acc += r["exposure"]
    return groups


def _lorenz(rows, model):
    order = sorted(rows, key=lambda r: (model["rate"](r), r["policy_id"]))
    e_tot = sum(r["exposure"] for r in order)
    n_tot = sum(r["claims"] for r in order)
    x = y = area = 0.0
    curve = [(0.0, 0.0)]
    for r in order:
        nx, ny = x + r["exposure"] / e_tot, y + r["claims"] / n_tot
        area += (nx - x) * (y + ny) / 2
        x, y = nx, ny
        curve.append((x, y))
    # a thinned copy of the curve for drawing: 20 points at every 5% of exposure
    pts, j = [{"x": 0.0, "y": 0.0}], 0
    for k in range(1, 21):
        while j < len(curve) - 1 and curve[j][0] < k / 20 - 1e-12:
            j += 1
        pts.append({"x": round(k / 20, 2), "y": round(curve[j][1], 4)})
    return {"area": round(area, 4), "gini": round(1 - 2 * round(area, 4), 3), "points": pts}


def small_figures():
    rows = _policies()
    train = [r for r in rows if not r["test"]]
    test = [r for r in rows if r["test"]]
    new, cur = _fit(train, NEW), _fit(train, CURRENT)
    over = _fit(train, NEW + ["digit"])
    full = _fit(rows, NEW)  # the whole book, for residuals, A/E and the dispersion check
    full_cur = _fit(rows, CURRENT)

    split = {"policies": len(rows), "train_policies": len(train), "test_policies": len(test),
             "train_exposure": round(sum(r["exposure"] for r in train), 1),
             "test_exposure": round(sum(r["exposure"] for r in test), 1),
             "train_claims": sum(r["claims"] for r in train), "test_claims": sum(r["claims"] for r in test)}

    ratio = round(full["pearson_chi2"], 1) / full["df_resid"]
    dispersion = {"pearson_chi2": round(full["pearson_chi2"], 1), "df_resid": full["df_resid"],
                  "cells": full["cells"], "params": full["params"], "ratio": round(ratio, 2),
                  "illustration_ratio": 1.8, "illustration_se_factor": round(math.sqrt(1.8), 2)}

    # Pearson residual cloud: the whole book's cells by the four model factors
    agg = {}
    for r in rows:
        key = tuple(r[f] for f in NEW)
        a = agg.setdefault(key, {"exposure": 0.0, "claims": 0})
        a["exposure"] += r["exposure"]
        a["claims"] += r["claims"]
    cloud = []
    for key, a in agg.items():
        d = dict(zip(NEW, key))
        mu = full["rate"](d) * a["exposure"]
        cloud.append({"fitted": round(mu, 1), "pearson": round((a["claims"] - mu) / math.sqrt(mu), 2),
                      "young_sports": d["driver_age"] == "18-24" and d["body"] == "sports"})
    cloud.sort(key=lambda c: c["fitted"])
    ys = [c["pearson"] for c in cloud if c["young_sports"]]
    ys_rows = [r for r in rows if r["driver_age"] == "18-24" and r["body"] == "sports"]
    ys_a = sum(r["claims"] for r in ys_rows)
    ys_e = round(sum(full["rate"](r) * r["exposure"] for r in ys_rows), 1)

    ae = {"new_by_driver_age": _ae(rows, full, "driver_age"),
          "new_by_value_band": _ae(rows, full, "value_band"),
          "current_by_driver_age": _ae(rows, full_cur, "driver_age"),
          "current_by_location": _ae(rows, full_cur, "location"),
          "current_by_body": _ae(rows, full_cur, "body"),
          "young_sports": {"actual": ys_a, "expected": ys_e, "a_over_e": round(ys_a / ys_e, 2)}}

    # lift chart: deciles of the new model's predicted frequency on the test set
    lift = []
    for g in _deciles(test, new["rate"]):
        e = sum(r["exposure"] for r in g)
        a = sum(r["claims"] for r in g)
        p = sum(new["rate"](r) * r["exposure"] for r in g)
        lift.append({"exposure": round(e, 1), "actual": a, "predicted": round(p, 1),
                     "actual_freq": round(a / e, 4), "predicted_freq": round(p / e, 4)})
    lift_ratio = round(lift[9]["actual_freq"] / lift[0]["actual_freq"], 2)

    # double lift: deciles of new ÷ current on the test set, each series ÷ its own test average
    t_e = sum(r["exposure"] for r in test)
    t_a = sum(r["claims"] for r in test) / t_e
    t_new = sum(new["rate"](r) * r["exposure"] for r in test) / t_e
    t_cur = sum(cur["rate"](r) * r["exposure"] for r in test) / t_e
    double = []
    for g in _deciles(test, lambda r: new["rate"](r) / cur["rate"](r)):
        e = sum(r["exposure"] for r in g)
        a = sum(r["claims"] for r in g) / e
        pn = sum(new["rate"](r) * r["exposure"] for r in g) / e
        pc = sum(cur["rate"](r) * r["exposure"] for r in g) / e
        double.append({"actual": round(a / t_a, 2), "new": round(pn / t_new, 2), "current": round(pc / t_cur, 2),
                       "ratio": round((pn / t_new) / (pc / t_cur), 2)})

    def scores(m):
        lt, lte = _lorenz(train, m), _lorenz(test, m)
        return {"params": m["params"], "train_deviance": round(_deviance(train, m), 1),
                "test_deviance": round(_deviance(test, m), 1), "train_gini": lt["gini"], "test_gini": lte["gini"],
                "train_area": lt["area"], "test_area": lte["area"]}

    models = {"current": scores(cur), "new": scores(new), "overfit": scores(over)}
    for k in ("train_deviance", "test_deviance"):
        models["overfit"][k + "_change"] = round(models["overfit"][k] - models["new"][k], 1)
    lorenz = {"train": _lorenz(train, new)["points"], "test": _lorenz(test, new)["points"]}

    return {"split": split, "dispersion": dispersion, "cloud": cloud,
            "cloud_young_sports_mean": round(sum(ys) / len(ys), 2), "ae": ae,
            "lift": lift, "lift_ratio": lift_ratio, "double_lift": double, "models": models,
            "lorenz": lorenz,
            "new_relativities": {k: round(v, 3) for k, v in new["rel"].items()},
            "current_relativities": {k: round(v, 3) for k, v in cur["rel"].items()}}


def extra():
    return {"tiny": {"residuals": tiny_residuals(), "lorenz": tiny_lorenz()}, "small": small_figures()}


if __name__ == "__main__":
    import json
    out = extra()
    out["small"]["cloud"] = len(out["small"]["cloud"])
    out["small"]["lorenz"] = {k: v[:3] for k, v in out["small"]["lorenz"].items()}
    print(json.dumps(out, indent=1))
