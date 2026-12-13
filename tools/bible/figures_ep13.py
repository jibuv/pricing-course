"""figures_ep13.py: figures for episode 13, Pure premium and Tweedie (The Mixing Room).

Computed from the Small Motor Book (small_book), Rohan's quote (rohan) and the stored freMTPL2
guide outputs (tools/reference). Nothing is typed in except two labelled assumptions: the
coefficient of variation of one own-damage claim in Rohan's compound Poisson example, and the
grid of variance powers tried.

Rounding rule: a figure shown beside rounded figures is computed from those rounded figures.
"""
import json
import math
import os
from collections import defaultdict

import rohan
import small_book
from linalg import matvec, solve
from small_book import FACTORS, design

HERE = os.path.dirname(os.path.abspath(__file__))
CV_ASSUMED = 1.0                     # assumption: one own-damage claim's coefficient of variation
P_GRID = [1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9]
CAP = rohan.LARGE_CAP                # costs capped at EUR 100,000 for the Tweedie fits
BINS = [(0, 1000), (1000, 2000), (2000, 3000), (3000, 4000), (4000, 5000), (5000, 6000),
        (6000, 7000), (7000, 8000), (8000, 9000), (9000, 10000)]


def _r(v, places):
    return round(v + 0.0, places)


def combine():
    """Frequency relativity x partial-damage severity relativity, and the same on the log scale."""
    sm = small_book.figures()
    fm = sm["od_frequency"]["model"]
    sv = sm["od_partial_severity"]
    keys = ["body=hatchback", "body=suv", "body=sports", "vehicle_age=0-2", "vehicle_age=8+",
            "driver_age=18-24", "location=metro", "value_band=over_40k"]
    rows = []
    for k in keys:
        f = fm["relativities"][k]["fitted"] if k in fm["relativities"] else 1.0
        s = sv["relativities"][k]["fitted"] if k in sv["relativities"] else 1.0
        lf, ls = _r(math.log(f), 4), _r(math.log(s), 4)
        total = _r(lf + ls, 4)
        rows.append({"key": k, "frequency": f, "severity": s, "pure_premium": _r(f * s, 3),
                     "ln_f": lf, "ln_s": ls, "ln_sum": total, "exp_sum": _r(math.exp(total), 3),
                     "in_frequency": k in fm["relativities"], "in_severity": k in sv["relativities"]})
    base_f, base_s = fm["base_frequency"], sv["base_severity"]
    base_pp = _r(base_f * base_s, 2)
    sports = next(r for r in rows if r["key"] == "body=sports")
    return {"base_frequency": base_f, "base_severity": base_s, "base_pp": base_pp,
            "ln_base_f": _r(math.log(base_f), 4), "ln_base_s": _r(math.log(base_s), 4),
            "ln_base_sum": _r(_r(math.log(base_f), 4) + _r(math.log(base_s), 4), 4),
            "exp_base_sum": _r(math.exp(_r(math.log(base_f), 4) + _r(math.log(base_s), 4)), 2),
            "rows": {r["key"]: r for r in rows}, "order": keys,
            "sports_pp": _r(base_pp * sports["pure_premium"], 2),
            "wrong_add": _r(sports["frequency"] + sports["severity"], 3),
            "wrong_mean": _r((sports["frequency"] + sports["severity"]) / 2, 3)}


def perils():
    """Each peril's frequency (5 decimals) x severity, and their sum (recap of episode 8)."""
    port = small_book.portfolio()
    e = port["exposure"]
    rows = []
    for name in small_book.PERILS:
        p = port["perils"][name]
        f = _r(p["claims"] / e, 5)
        rows.append({"peril": name, "claims": p["claims"], "frequency": f, "severity": p["severity"],
                     "pure_premium": _r(f * p["severity"], 2)})
    return {"exposure": e, "rows": rows, "total": _r(sum(x["pure_premium"] for x in rows), 2),
            "book_total": port["pure_premium_total"]}


def rohan_compound():
    """Rohan's own-damage year as a compound Poisson: mean, variance, chance of no claim."""
    q = rohan.figures()
    lam = q["od_frequency"]["frequency"]
    mu = q["od_severity"]["severity"]
    sigma = _r(CV_ASSUMED * mu, 0)
    mu2, s2 = _r(mu * mu, 0), _r(sigma * sigma, 0)
    ex2 = _r(mu2 + s2, 0)
    var = _r(lam * ex2, 0)
    sd = _r(math.sqrt(var), 0)
    mean = _r(lam * mu, 2)
    probs = [_r(math.exp(-lam) * lam ** n / math.factorial(n), 4) for n in range(3)]
    probs.append(_r(1 - sum(probs), 4))
    # what the book's own mix implies (shown as a check on the assumption)
    sv = q["od_severity"]
    phi = small_book.figures()["od_partial_severity"]["phi"]
    pt, tl, part = sv["p_total_loss"], sv["total_loss_cost"], sv["partial_severity"]
    ex2_mix = pt * tl * tl + (1 - pt) * part * part * (1 + phi)
    cv_mix = math.sqrt(ex2_mix - mu * mu) / mu
    lines = q["lines"]
    return {"lambda": lam, "mu": mu, "cv": CV_ASSUMED, "sigma": sigma, "mu2": mu2, "sigma2": s2,
            "ex2": ex2, "var": var, "sd": sd, "mean": mean, "sd_over_mean": _r(sd / mean, 1),
            "p_n": probs, "e_neg_lambda": probs[0], "cv_mix": _r(cv_mix, 2),
            "conditional": [_r(n * mu, 0) for n in range(4)],
            "line_od": lines["own_damage"], "lines": lines, "pure_premium": q["pure_premium"],
            "lines_sum": _r(sum(lines.values()), 2)}


def _yearly_costs():
    pol, clm = small_book.data()
    cost = defaultdict(float)
    for c in clm:
        cost[c["policy_id"]] += c["cost"]
    return pol, clm, cost


def lump():
    """Yearly cost of every full-year policy: the lump at zero and the skewed rest."""
    pol, clm, cost = _yearly_costs()
    e = sum(p["exposure"] for p in pol)
    lam = _r(len(clm) / e, 4)
    full = [cost[p["policy_id"]] for p in pol if p["exposure"] == 1.0]
    n = len(full)
    zero = sum(1 for v in full if v == 0)
    pos = sorted(v for v in full if v > 0)
    bins = [{"lo": lo, "hi": hi, "count": sum(1 for v in pos if lo < v <= hi)} for lo, hi in BINS]
    over = sum(1 for v in pos if v > BINS[-1][1])
    for b in bins:
        b["share"] = _r(b["count"] / n, 4)
    return {"claims": len(clm), "exposure": _r(e, 1), "lambda": lam, "e_neg_lambda": _r(math.exp(-lam), 4),
            "policies": n, "zero": zero, "zero_share": _r(zero / n, 4), "claimed": n - zero,
            "claimed_share": _r((n - zero) / n, 4), "bins": bins, "over": over, "over_share": _r(over / n, 4),
            "over_from": BINS[-1][1], "median_claimed": _r(pos[len(pos) // 2], 0),
            "mean_claimed": _r(sum(pos) / len(pos), 0), "largest": _r(pos[-1], 0),
            "mean_all": _r(sum(full) / n, 2)}


def _tweedie_cells():
    pol, _, cost = _yearly_costs()
    fac = FACTORS
    cells = {}
    for p in pol:
        if p["exposure"] != 1.0:
            continue
        key = tuple(p[f] for f in fac)
        c = cells.setdefault(key, dict(zip(fac, key), n=0, s=0.0, ys=[]))
        y = min(cost[p["policy_id"]], CAP)
        c["n"] += 1
        c["s"] += y
        if y > 0:
            c["ys"].append(y)
    rows = list(cells.values())
    x, names = design(rows, fac)
    return rows, x, names


def _tweedie_fit(rows, x, p):
    """Tweedie GLM, log link, by IRLS on rating cells (the score only needs cell totals)."""
    beta = [0.0] * len(x[0])
    beta[0] = math.log(sum(r["s"] for r in rows) / sum(r["n"] for r in rows))
    for _ in range(60):
        eta = matvec(x, beta)
        mu = [math.exp(v) for v in eta]
        w = [r["n"] * m ** (2 - p) for r, m in zip(rows, mu)]
        z = [v + (r["s"] / r["n"] - m) / m for r, v, m in zip(rows, eta, mu)]
        k = len(beta)
        a = [[sum(w[i] * x[i][j] * x[i][l] for i in range(len(rows))) for l in range(k)] for j in range(k)]
        b = [sum(w[i] * x[i][j] * z[i] for i in range(len(rows))) for j in range(k)]
        new = solve(a, b)
        done = max(abs(u - v) for u, v in zip(new, beta)) < 1e-10
        beta = new
        if done:
            break
    return beta, [math.exp(v) for v in matvec(x, beta)]


def _log_density(y, mu, phi, p):
    """log f(y) for y > 0: a Poisson number of Gamma claims, summed around the biggest term."""
    lam = mu ** (2 - p) / (phi * (2 - p))
    a = (2 - p) / (p - 1)
    th = phi * (p - 1) * mu ** (p - 1)
    ly, ll, lt = math.log(y), math.log(lam), math.log(th)

    def term(n):
        return n * ll - math.lgamma(n + 1) + (n * a - 1) * ly - y / th - math.lgamma(n * a) - n * a * lt
    top = max(1, int(round(y ** (2 - p) / (phi * (2 - p)))))
    tm, s = term(top), 0.0
    n = top
    while n >= 1:
        v = term(n) - tm
        s += math.exp(v)
        if v < -37:
            break
        n -= 1
    n = top + 1
    while True:
        v = term(n) - tm
        s += math.exp(v)
        if v < -37:
            break
        n += 1
    return -lam + tm + math.log(s)


def profile():
    """Fit a Tweedie at each p, find the best phi, record the log-likelihood: keep the best p."""
    rows, x, names = _tweedie_cells()
    out = []
    for p in P_GRID:
        beta, mu = _tweedie_fit(rows, x, p)

        def loglik(phi):
            t = 0.0
            for r, m in zip(rows, mu):
                t -= (r["n"] - len(r["ys"])) * m ** (2 - p) / (phi * (2 - p))
                t += sum(_log_density(y, m, phi, p) for y in r["ys"])
            return t
        lo, hi, g = 0.0, math.log(1e5), (math.sqrt(5) - 1) / 2
        c, d = hi - g * (hi - lo), lo + g * (hi - lo)
        fc, fd = loglik(math.exp(c)), loglik(math.exp(d))
        for _ in range(40):
            if fc > fd:
                hi, d, fd = d, c, fc
                c = hi - g * (hi - lo)
                fc = loglik(math.exp(c))
            else:
                lo, c, fc = c, d, fd
                d = lo + g * (hi - lo)
                fd = loglik(math.exp(d))
        phi = math.exp((lo + hi) / 2)
        rel = {n: _r(math.exp(b), 3) for n, b in zip(names[1:], beta[1:])}
        out.append({"p": p, "phi": _r(phi, 0), "loglik": _r(loglik(phi), 0), "base": _r(math.exp(beta[0]), 2),
                    "young": rel["driver_age=18-24"], "sports": rel["body=sports"]})
    best = max(out, key=lambda o: o["loglik"])
    for o in out:
        o["gap"] = _r(best["loglik"] - o["loglik"], 0)
    # the best Tweedie read as a compound Poisson-Gamma at the book's average yearly cost
    n = sum(r["n"] for r in rows)
    mu, p, phi = _r(sum(r["s"] for r in rows) / n, 2), best["p"], best["phi"]
    lam = _r(mu ** (2 - p) / (phi * (2 - p)), 4)
    return {"grid": out, "best": best["p"], "best_phi": best["phi"], "cap": CAP, "rows": len(rows),
            "policies": n, "mean": mu, "lambda": lam, "zero": _r(math.exp(-lam), 4),
            "claim_mean": _r(mu / lam, 0)}


def variance_power():
    """Double the mean: the variance is multiplied by 2^p."""
    return [{"p": _r(p / 10, 1), "double": _r(2 ** (p / 10), 2)} for p in range(10, 21)]


def fremtpl2():
    """Guide 9 (Tweedie, p = 1.6) beside the frequency-only answers on freMTPL2."""
    with open(os.path.join(HERE, "..", "reference", "guide_outputs.json")) as handle:
        text = json.load(handle)["g09"]
    vals = {}
    for line in text.splitlines():
        k, v = line.rsplit(":", 1)
        vals[k.strip()] = float(v)
    with open(os.path.join(HERE, "..", "reference", "fremtpl2_answers.json")) as handle:
        fa = json.load(handle)
    tw_f, tw_d = vals["area F relativity"], vals["diesel relativity"]
    fr_f, fr_d = fa["freq_rel_area_F"], fa["freq_rel_diesel"]
    return {"power": 1.6, "base": vals["base pure premium"], "tweedie_area_f": tw_f, "tweedie_diesel": tw_d,
            "freq_area_f": fr_f, "freq_diesel": fr_d,
            "implied_area_f": _r(tw_f / fr_f, 3), "implied_diesel": _r(tw_d / fr_d, 3)}


def extra():
    return {"combine": combine(), "perils": perils(), "rohan": rohan_compound(), "lump": lump(),
            "profile": profile(), "power": variance_power(), "fremtpl2": fremtpl2()}


if __name__ == "__main__":
    print(json.dumps(extra(), indent=1))
