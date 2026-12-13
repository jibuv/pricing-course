"""figures_ep11.py: figures for episode 11, Better rating factors (The Tuning Shop).

Computed from the Small Motor Book (small_book), Rohan's quote (rohan) and the Tiny Motor
Book (tiny_book). Invented examples (fine age bands, five areas in a row, an area's own
frequency) are labelled as such in the scenes and computed here, never typed into a scene.

Rounding rule: a figure shown beside rounded figures is computed from those rounded figures.
"""
import math

from glm_fit import fit
from linalg import solve
from small_book import BASE, cells, data, design
from small_book_sim import LEVELS, TRUE

OD = ["od_partial", "od_total_loss"]
OD_FACTORS = ["driver_age", "body", "location", "vehicle_age"]


def _young_sports(row):
    return row["driver_age"] == "18-24" and row["body"] == "sports"


def interaction():
    """Main effects against main effects + young × sports, on own-damage frequency."""
    rows = cells(OD)
    x, _ = design(rows, OD_FACTORS)
    y = [r["claims"] for r in rows]
    off = [math.log(r["exposure"]) for r in rows]
    main = fit("poisson", x, y, offset=off)
    x2 = [xi + [1.0 if _young_sports(r) else 0.0] for xi, r in zip(x, rows)]
    full = fit("poisson", x2, y, offset=off)
    groups = []
    for young in (False, True):
        for sports in (False, True):
            idx = [i for i, r in enumerate(rows)
                   if (r["driver_age"] == "18-24") == young and (r["body"] == "sports") == sports]
            actual = sum(y[i] for i in idx)
            expected = round(sum(main["mu"][i] for i in idx), 1)
            groups.append({"young": young, "sports": sports, "actual": actual, "expected": expected,
                           "a_over_e": round(actual / expected, 3)})
    drop = main["deviance"] - full["deviance"]
    b, se = full["beta"][-1], full["se"][-1]
    t = TRUE["od_freq"]
    return {"groups": groups, "deviance_drop": round(drop, 2), "df": 1, "critical_5pct": 3.84,
            "p_value": round(math.erfc(math.sqrt(drop / 2)), 4),
            "beta": round(b, 3), "low": round(math.exp(b - 1.96 * se), 2), "high": round(math.exp(b + 1.96 * se), 2),
            "true_age": t["driver_age"][0], "true_sports": round(t["body"][3] / t["body"][1], 2),
            "true_interaction": t["young_sports"],
            "true_combined": round(t["driver_age"][0] * t["body"][3] * t["young_sports"], 3),
            "levels_age": len(LEVELS["driver_age"]), "levels_body": len(LEVELS["body"]),
            "full_df": (len(LEVELS["driver_age"]) - 1) * (len(LEVELS["body"]) - 1)}


def combined(rohan_figs):
    """Young × sports combined relativity, with and without the term, from the rounded factors."""
    w = rohan_figs["od_frequency"]["factors"]
    wo = rohan_figs["od_frequency_without_interaction"]["factors"]
    with_term = round(w["driver_age=18-24"] * w["body=sports"] * w["young_x_sports"], 3)
    without = round(wo["driver_age=18-24"] * wo["body=sports"], 3)
    return {"with": with_term, "without": without}


# Invented fine age bands (an illustration, not the Small Motor Book): exposure and claims.
AGE_BANDS = [("18-20", 120, 18), ("21-24", 900, 99), ("25-39", 6000, 390),
             ("40-59", 5000, 280), ("60-74", 1800, 117), ("75+", 60, 9)]


def banding():
    bands = [{"band": b, "exposure": e, "claims": n, "frequency": round(n / e, 4)} for b, e, n in AGE_BANDS]

    def merge(a, b):
        ra, rb = bands[a], bands[b]
        e, n = ra["exposure"] + rb["exposure"], ra["claims"] + rb["claims"]
        simple = round((ra["frequency"] + rb["frequency"]) / 2, 4)
        return {"bands": [ra["band"], rb["band"]], "exposure": e, "claims": n,
                "frequency": round(n / e, 4), "simple_average": simple}
    return {"bands": bands, "young": merge(0, 1), "old": merge(4, 5), "wrong": merge(0, 5)}


def spline():
    """Own-damage frequency by driver age: a straight line and a line with a hinge at the knot,
    fitted to the four Small Book age bands placed at a typical age for each band."""
    ages = {"18-24": 21, "25-39": 32, "40-59": 50, "60+": 70}
    knot = 40
    pol, clm = data()
    counts = {}
    for c in clm:
        if c["peril"] in OD:
            counts[c["policy_id"]] = counts.get(c["policy_id"], 0) + 1
    rows = []
    for lv in LEVELS["driver_age"]:
        e = sum(p["exposure"] for p in pol if p["driver_age"] == lv)
        n = sum(counts.get(p["policy_id"], 0) for p in pol if p["driver_age"] == lv)
        rows.append({"band": lv, "age": ages[lv], "exposure": round(e, 1), "claims": n, "frequency": round(n / e, 4)})
    off = [math.log(r["exposure"]) for r in rows]
    y = [r["claims"] for r in rows]
    line = fit("poisson", [[1.0, r["age"]] for r in rows], y, offset=off)
    hinge = fit("poisson", [[1.0, r["age"], max(0.0, r["age"] - knot)] for r in rows], y, offset=off)
    a, b, c = round(hinge["beta"][0], 3), round(hinge["beta"][1], 4), round(hinge["beta"][2], 4)
    la, lb = round(line["beta"][0], 3), round(line["beta"][1], 4)
    curve = [{"age": g, "line": round(math.exp(la + lb * g), 4),
              "hinge": round(math.exp(a + b * g + c * max(0, g - knot)), 4)} for g in range(18, 81, 2)]
    example_age = 60
    eta = a + b * example_age + c * max(0, example_age - knot)
    return {"knot": knot, "rows": rows, "line": {"a": la, "b": lb, "deviance": round(line["deviance"], 1)},
            "hinge": {"a": a, "b": b, "c": c, "deviance": round(hinge["deviance"], 1),
                      "slope_after": round(b + c, 4)},
            "curve": curve, "example": {"age": example_age, "eta": round(eta, 3), "frequency": round(math.exp(round(eta, 3)), 4)}}


def aliasing():
    pol, _ = data()
    xs = [1.0 if p["body"] == "sports" else 0.0 for p in pol]
    ys = [1.0 if p["value_band"] == "over_40k" else 0.0 for p in pol]
    n = len(pol)
    mx, my = sum(xs) / n, sum(ys) / n
    cov = sum((a - mx) * (b - my) for a, b in zip(xs, ys)) / n
    sx = math.sqrt(sum((a - mx) ** 2 for a in xs) / n)
    sy = math.sqrt(sum((b - my) ** 2 for b in ys) / n)
    sports = sum(xs)
    both = sum(1 for a, b in zip(xs, ys) if a and b)
    over = sum(ys)
    return {"corr_sports_over40k": round(cov / (sx * sy), 2), "sports_cars": int(sports),
            "sports_over40k": both, "over40k_cars": int(over),
            "share_of_over40k_that_are_sports": round(both / over, 3),
            "share_of_sports_over40k": round(both / sports, 3)}


def credibility():
    z_needed, tol = 1.645, 0.05
    full_exact = (z_needed / tol) ** 2
    full = round(full_exact)
    own, book = 0.0950, 0.0683
    table = []
    for n in (50, 100, 271, 500, 1082, 1500):
        z = round(min(1.0, math.sqrt(n / full)), 2)
        table.append({"n": n, "z": z, "blend": round(z * own + (1 - z) * book, 4)})
    ex = next(t for t in table if t["n"] == 271)
    k = 400
    return {"z_value": z_needed, "tolerance": tol, "ratio": round(z_needed / tol, 1), "full_exact": round(full_exact, 2),
            "full": full, "own": own, "book": book, "table": table, "example": ex,
            "sd_example": {"n": 400, "sd": 20, "band": round(z_needed * 20, 1), "share": round(z_needed * 20 / 400, 4)},
            "buhlmann": {"k": k, "n": 271, "z": round(271 / (271 + k), 3)}}


# Five invented neighbouring areas in a row: exposure and claims.
AREAS = [("A", 900, 54), ("B", 1200, 66), ("C", 150, 18), ("D", 1100, 77), ("E", 800, 48)]


def territory():
    areas = [{"area": a, "exposure": e, "claims": n, "frequency": round(n / e, 4)} for a, e, n in AREAS]
    for i, row in enumerate(areas):
        nb = [areas[j] for j in (i - 1, i + 1) if 0 <= j < len(areas)]
        top = row["claims"] + 0.5 * sum(r["claims"] for r in nb)
        bottom = row["exposure"] + 0.5 * sum(r["exposure"] for r in nb)
        row["smoothed"] = round(top / bottom, 4)
        row["top"], row["bottom"] = top, bottom
    return {"neighbour_weight": 0.5, "areas": areas}


def _bi_rows(fold=None, keep=True):
    """Bodily-injury cells by driver age and location, for policies in (or out of) a fold."""
    pol, clm = data()
    counts = {}
    for c in clm:
        if c["peril"] == "tp_injury":
            counts[c["policy_id"]] = counts.get(c["policy_id"], 0) + 1
    agg = {}
    for p in pol:
        if fold is not None and ((p["policy_id"] % 5 == fold) != keep):
            continue
        key = (p["driver_age"], p["location"])
        row = agg.setdefault(key, {"driver_age": key[0], "location": key[1], "exposure": 0.0, "claims": 0})
        row["exposure"] += p["exposure"]
        row["claims"] += counts.get(p["policy_id"], 0)
    return list(agg.values())


def penalised_fit(rows, lam, kind="ridge", iters=60):
    """Poisson GLM (log link, offset ln exposure) minimising deviance + penalty.

    ridge: penalty lam × Σβ² ; lasso: lam × Σ|β| (the intercept is never penalised).
    Each IRLS step replaces the deviance by its quadratic approximation Σ w (z − xβ)²; ridge then
    solves (XᵀWX + lam·P) β = XᵀWz, lasso updates one β at a time with soft-thresholding."""
    x, names = design(rows, ["driver_age", "location"])
    y = [r["claims"] for r in rows]
    off = [math.log(r["exposure"]) for r in rows]
    p = len(names)
    beta = [math.log(sum(y) / sum(r["exposure"] for r in rows))] + [0.0] * (p - 1)
    for _ in range(iters):
        eta = [sum(a * b for a, b in zip(xi, beta)) + o for xi, o in zip(x, off)]
        mu = [math.exp(e) for e in eta]
        w = mu
        z = [e - o + (yi - m) / m for e, o, yi, m in zip(eta, off, y, mu)]
        if kind == "ridge":
            a = [[sum(w[k] * x[k][i] * x[k][j] for k in range(len(y))) + (lam if i == j and i > 0 else 0.0)
                  for j in range(p)] for i in range(p)]
            rhs = [sum(w[k] * x[k][i] * z[k] for k in range(len(y))) for i in range(p)]
            beta = solve(a, rhs)
        else:
            for _sweep in range(50):
                for j in range(p):
                    r = [z[k] - sum(x[k][m] * beta[m] for m in range(p) if m != j) for k in range(len(y))]
                    num = sum(w[k] * x[k][j] * r[k] for k in range(len(y)))
                    den = sum(w[k] * x[k][j] ** 2 for k in range(len(y)))
                    if j == 0:
                        beta[j] = num / den
                    else:
                        beta[j] = math.copysign(max(abs(num) - lam / 2, 0.0), num) / den
    return dict(zip(names, beta))


def _deviance(rows, beta):
    dev = 0.0
    for r in rows:
        eta = beta["intercept"] + beta.get("driver_age=" + r["driver_age"], 0.0) + beta.get("location=" + r["location"], 0.0)
        mu = r["exposure"] * math.exp(eta)
        y = r["claims"]
        dev += 2 * ((y * math.log(y / mu) if y > 0 else 0.0) - (y - mu))
    return dev


def regularisation():
    rows = _bi_rows()
    lams = [0, 5, 10, 25, 50, 100, 200, 400]
    names = ["driver_age=18-24", "driver_age=60+", "location=metro", "location=rural"]
    ridge = []
    for lam in lams:
        b = penalised_fit(rows, lam)
        ridge.append({"lam": lam, "rel": {n: round(math.exp(b[n]), 3) for n in names},
                      "beta_young": round(b["driver_age=18-24"], 3)})
    lasso = []
    for lam in (0, 10, 20, 40, 80):
        b = penalised_fit(rows, lam, "lasso")
        lasso.append({"lam": lam, "rel": {n: round(math.exp(b[n]), 3) for n in names}})
    cv = []
    for lam in lams:
        total = 0.0
        for fold in range(5):
            b = penalised_fit(_bi_rows(fold, keep=False), lam)
            total += _deviance(_bi_rows(fold, keep=True), b)
        cv.append({"lam": lam, "deviance": round(total, 1)})
    best = min(cv, key=lambda c: c["deviance"])
    t = TRUE["bi_freq"]
    true = {"driver_age=18-24": t["driver_age"][0], "driver_age=60+": t["driver_age"][3],
            "location=metro": t["location"][0], "location=rural": t["location"][2]}
    return {"claims": sum(r["claims"] for r in rows), "lams": lams, "ridge": ridge, "lasso": lasso,
            "cv": cv, "best_lam": best["lam"], "true": true, "folds": 5}


def extra():
    import rohan
    return {"interaction": interaction(), "combined": combined(rohan.figures()), "banding": banding(),
            "spline": spline(), "aliasing": aliasing(), "credibility": credibility(),
            "territory": territory(), "regularisation": regularisation()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
