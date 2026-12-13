"""figures_ep12.py: figures for episode 12, Thin data: bodily injury (The Desert Crossing).

Computed from the Small Motor Book (small_book, small_book_sim), Rohan's quote (rohan) and
glm_fit. Invented examples (9 claims against 5 expected, pooled years, one EUR 1m claim) are
computed here and labelled as such in the scenes.

Rounding rule: a figure shown beside rounded figures is computed from those rounded figures.
"""
import math

import rohan
import small_book
import small_book_sim
from glm_fit import fit
from small_book_sim import LEVELS, TRUE

FACTORS = ["driver_age", "location"]
KEYS = ["driver_age=18-24", "driver_age=40-59", "driver_age=60+", "location=metro", "location=rural"]
CAP = rohan.LARGE_CAP
RESIM_SEEDS = list(range(1201, 1241))  # 40 fresh books for the "who is closer?" experiment


def _r(v, places):
    return round(v + 0.0, places)


def full_standard():
    """Episode 11's standard for full credibility: (1.645 / 0.05)^2 claims."""
    return int(round((1.645 / 0.05) ** 2))


def true_bi():
    t = TRUE["bi_freq"]
    return {"%s=%s" % (f, lv): _r(t[f][i] / t[f][LEVELS[f].index(small_book.BASE[f])], 3)
            for f in FACTORS for i, lv in enumerate(LEVELS[f]) if lv != small_book.BASE[f]}


def true_pd():
    t = TRUE["pd_freq"]
    return {"%s=%s" % (f, lv): _r(t[f][i] / t[f][LEVELS[f].index(small_book.BASE[f])], 3)
            for f in FACTORS for i, lv in enumerate(LEVELS[f]) if lv != small_book.BASE[f]}


def _fits():
    """Property-damage model, direct injury model, and the borrowed injury model (offset ln PD)."""
    pd_rows = small_book.cells(["tp_property"])
    bi_rows = small_book.cells(["tp_injury"])
    x, names = small_book.design(pd_rows, FACTORS)
    off_e = [math.log(r["exposure"]) for r in pd_rows]
    pd = fit("poisson", x, [r["claims"] for r in pd_rows], offset=off_e)
    y = [r["claims"] for r in bi_rows]
    direct = fit("poisson", x, y, offset=off_e)
    off_pd = [math.log(m) for m in pd["mu"]]
    borrowed = fit("poisson", [[1.0] for _ in y], y, offset=off_pd)
    return {"pd_rows": pd_rows, "bi_rows": bi_rows, "x": x, "names": names, "pd": pd,
            "direct": direct, "borrowed": borrowed, "y": y, "off_pd": off_pd}


def _rels(result, names):
    return {n: _r(math.exp(b), 3) for n, b in zip(names[1:], result["beta"][1:])}


def thin():
    """Claims per level for injury and property damage; the direct injury model's wide ranges."""
    s = small_book.figures()
    bi, pd = s["tp_injury"]["relativities"], s["tp_property"]["relativities"]
    tb = true_bi()
    rows = small_book.cells(["tp_injury"])
    prow = small_book.cells(["tp_property"])
    levels = []
    for f in FACTORS:
        for lv in LEVELS[f]:
            levels.append({"key": "%s=%s" % (f, lv), "factor": f, "level": lv,
                           "base": lv == small_book.BASE[f],
                           "exposure": _r(sum(r["exposure"] for r in rows if r[f] == lv), 0),
                           "bi_claims": sum(r["claims"] for r in rows if r[f] == lv),
                           "pd_claims": sum(r["claims"] for r in prow if r[f] == lv)})
    direct = {}
    for k in KEYS:
        r = bi[k]
        direct[k] = dict(r, true=tb[k], contains_one=r["low"] <= 1 <= r["high"],
                         effect_pct=_r((r["fitted"] - 1) * 100, 0),
                         low_pct=_r((r["low"] - 1) * 100, 0), high_pct=_r((r["high"] - 1) * 100, 0),
                         pd_low=pd[k]["low"], pd_high=pd[k]["high"])
    port = s["portfolio"]["perils"]
    full = full_standard()
    return {"bi_claims": port["tp_injury"]["claims"], "pd_claims": port["tp_property"]["claims"],
            "full": full, "share_of_full": _r(port["tp_injury"]["claims"] / full, 3),
            "claims_per_level_min": min(l["bi_claims"] for l in levels),
            "levels": levels, "direct": direct,
            "direct_contain_one": sum(1 for k in KEYS if direct[k]["contains_one"]),
            "pd_contain_one": sum(1 for k in KEYS if pd[k]["low"] <= 1 <= pd[k]["high"]),
            "count": len(KEYS)}


def borrowing():
    f = _fits()
    names, pd, borrowed = f["names"], f["pd"], f["borrowed"]
    b0, se0 = borrowed["beta"][0], borrowed["se"][0]
    ratio = _r(math.exp(b0), 4)
    pd_rel = _rels(pd, names)
    direct_rel = _rels(f["direct"], names)
    tb, tp = true_bi(), true_pd()
    # one candidate adjustment: rural, where injuries part company with property damage
    i = names.index("location=rural")
    adj = fit("poisson", [[1.0, row[i]] for row in f["x"]], f["y"], offset=f["off_pd"])
    a_b, a_se = adj["beta"][1], adj["se"][1]
    rural_adj = _r(math.exp(a_b), 3)
    drop = _r(borrowed["deviance"] - adj["deviance"], 2)
    compare = {k: {"true": tb[k], "direct": direct_rel[k], "borrowed": pd_rel[k], "pd_true": tp[k]} for k in KEYS}
    return {"pd_base": _r(math.exp(pd["beta"][0]), 4), "pd_relativities": pd_rel,
            "pd_predicted_total": _r(sum(pd["mu"]), 1), "bi_claims": sum(f["y"]),
            "ratio": ratio, "ratio_exact": _r(sum(f["y"]) / sum(pd["mu"]), 4),
            "ratio_low": _r(math.exp(b0 - 1.96 * se0), 4), "ratio_high": _r(math.exp(b0 + 1.96 * se0), 4),
            "true_ratio": _r(TRUE["bi_freq"]["base"] / TRUE["pd_freq"]["base"], 4),
            "bi_frequency": _r(sum(f["y"]) / sum(r["exposure"] for r in f["bi_rows"]), 4),
            "compare": compare,
            "rural": {"adjustment": rural_adj, "low": _r(math.exp(a_b - 1.96 * a_se), 3),
                      "high": _r(math.exp(a_b + 1.96 * a_se), 3), "drop": drop, "cut": 3.84,
                      "other_ratio": _r(math.exp(adj["beta"][0]), 4),
                      "rural_relativity": _r(pd_rel["location=rural"] * rural_adj, 3),
                      "true_gap": _r(tb["location=rural"] / tp["location=rural"], 3)}}


def resimulation():
    """40 fresh books: average miss (|fitted / true - 1|) of the direct and borrowed relativities."""
    tb = {k: v for k, v in true_bi().items()}
    sums = {"direct": {k: 0.0 for k in KEYS}, "borrowed": {k: 0.0 for k in KEYS}}
    try:
        for seed in RESIM_SEEDS:
            small_book._DATA = small_book_sim.simulate(seed)
            f = _fits()
            for name, res in (("direct", f["direct"]), ("borrowed", f["pd"])):
                rel = _rels(res, f["names"])
                for k in KEYS:
                    sums[name][k] += abs(rel[k] / tb[k] - 1)
    finally:
        small_book._DATA = None
    n = len(RESIM_SEEDS)
    out = {m: {k: _r(100 * v / n, 0) for k, v in d.items()} for m, d in sums.items()}
    closer = sum(1 for k in KEYS if out["borrowed"][k] < out["direct"][k])
    return {"books": n, "miss_pct": out, "borrowed_closer": closer, "count": len(KEYS),
            "average": {m: _r(sum(d.values()) / len(KEYS), 0) for m, d in out.items()}}


def credibility(borrow):
    full = full_standard()
    # the worked example: 9 claims where 5 were expected
    n, e = 9, 5
    ae = _r(n / e, 2)
    z = _r(math.sqrt(n / full), 2)
    adj = _r(z * ae + (1 - z), 2)
    worked = {"n": n, "expected": e, "ae": ae, "z": z, "z_exact": _r(math.sqrt(n / full), 4),
              "adjustment": adj, "inside_sqrt": _r(n / full, 4),
              "chance_or_more": _r(1 - sum(math.exp(-e) * e ** k / math.factorial(k) for k in range(n)), 3)}
    # the Small Book's rural drivers: injury claims against those the borrowed model expects
    rows = small_book.cells(["tp_injury"])
    prow = small_book.cells(["tp_property"])
    actual = sum(r["claims"] for r in rows if r["location"] == "rural")
    pd_rural = sum(r["claims"] for r in prow if r["location"] == "rural")
    expected = _r(borrow["ratio"] * pd_rural, 1)
    ae_r = _r(actual / expected, 2)
    z_r = _r(math.sqrt(actual / full), 2)
    adj_r = _r(z_r * ae_r + (1 - z_r), 2)
    pd_rel = borrow["pd_relativities"]["location=rural"]
    rural = {"n": actual, "pd_claims": pd_rural, "expected": expected, "ae": ae_r, "z": z_r,
             "inside_sqrt": _r(actual / full, 4), "adjustment": adj_r, "pd_relativity": pd_rel,
             "blended": _r(pd_rel * adj_r, 3), "true": true_bi()["location=rural"],
             "full_trust": _r(pd_rel * ae_r, 3), "linear_z": _r(actual / full, 2),
             "linear_adj": _r(_r(actual / full, 2) * ae_r + (1 - _r(actual / full, 2)), 2)}
    rural["linear_blended"] = _r(pd_rel * rural["linear_adj"], 3)
    return {"full": full, "worked": worked, "rural": rural}


def pooling(cred):
    """Pooled years (invented: each year like this one, trended to today) raise credibility."""
    full = full_standard()
    per_year = cred["rural"]["n"]
    years = []
    for k in (1, 3, 5, 10):
        n = per_year * k
        years.append({"years": k, "claims": n, "z": _r(min(1.0, math.sqrt(n / full)), 2)})
    book = small_book.figures()["portfolio"]["perils"]["tp_injury"]["claims"]
    whole = [{"years": k, "claims": book * k, "z": _r(min(1.0, math.sqrt(book * k / full)), 2)} for k in (1, 3, 5, 8)]
    return {"rural": years, "book": whole, "full": full}


def large():
    pol, clm = small_book.data()
    e = _r(sum(p["exposure"] for p in pol), 1)
    bi = [c["cost"] for c in clm if c["peril"] == "tp_injury"]
    over = sorted((c for c in bi if c > CAP), reverse=True)
    excess = _r(sum(c - CAP for c in over), 0)
    capped = _r(sum(min(c, CAP) for c in bi), 0)
    total = _r(sum(bi), 0)
    caps = []
    for cap in range(20000, 120000, 10000):
        ov = [c for c in bi if c > cap]
        ex = _r(sum(c - cap for c in ov), 0)
        cp = _r(sum(min(c, cap) for c in bi), 0)
        attr = _r(cp / e, 2)
        load = _r(ex / e, 2)
        caps.append({"cap": cap, "over": len(ov), "excess": ex, "capped_severity": _r(cp / len(bi), 0),
                     "attritional": attr, "load": load, "sum": _r(attr + load, 2)})
    return {"claims": len(bi), "cap": CAP, "exposure": e, "total": total, "capped_total": capped,
            "excess": excess, "over": [_r(c, 0) for c in over], "over_excess": [_r(c - CAP, 0) for c in over],
            "over_cents": [_r(c, 2) for c in over], "over_excess_cents": [_r(c - CAP, 2) for c in over],
            "excess_cents": _r(sum(_r(c - CAP, 2) for c in over), 2),
            "capped_severity": _r(capped / len(bi), 0), "load": _r(excess / e, 2),
            "load_exact": _r(excess / e, 4), "pure_premium": _r(total / e, 2), "caps": caps,
            "steady_claims": 10,
            "steady_cap": max(c["cap"] for c in caps if c["over"] >= 10)}


def pareto(big):
    s = TRUE["bi_sev"]
    theta, alpha = s["pareto_theta"], s["pareto_alpha"]
    xs = [100000, 200000, 500000, 1000000, 2000000]
    surv = []
    for x in xs:
        ratio = _r(theta / x, 2)
        ln_ratio = _r(math.log(ratio), 3)
        power = _r(alpha * ln_ratio, 3)
        surv.append({"x": x, "ratio": ratio, "ln": ln_ratio, "power": power, "p": _r(math.exp(power), 4)})
    me = _r(theta / (alpha - 1), 0)
    one_m = 1000000
    one_excess = one_m - CAP
    share = s["large_share"]
    n_claims = big["claims"]
    exp_large = _r(n_claims * share, 1)
    long_excess = _r(exp_large * me, 0)
    curve = [{"x": x, "p": _r((theta / x) ** alpha, 4)} for x in range(100000, 1000001, 25000)]
    return {"theta": theta, "alpha": alpha, "survival": surv, "mean_excess": me,
            "alpha_minus_one": _r(alpha - 1, 1),
            "mean": _r(alpha * theta / (alpha - 1), 0),
            "median": _r(theta * 2 ** (1 / alpha), 0),
            "median_excess": _r(theta * 2 ** (1 / alpha) - theta, 0),
            "mean_excess_at": [{"d": d, "e": _r(d / (alpha - 1), 0)} for d in (100000, 200000, 500000)],
            "book_mean_excess": _r(big["excess"] / len(big["over"]), 0),
            "one_claim": {"cost": one_m, "excess": one_excess, "per_car_year": _r(one_excess / big["exposure"], 2),
                          "times_book_excess": _r(one_excess / big["excess"], 1),
                          "new_load": _r((big["excess"] + one_excess) / big["exposure"], 2)},
            "large_share": share, "expected_large": exp_large, "long_run_excess": long_excess,
            "long_run_load": _r(long_excess / big["exposure"], 2),
            "alphas": [{"alpha": a, "mean_excess": _r(theta / (a - 1), 0)} for a in (1.2, 1.5, 1.8, 2.5, 3.0)],
            "curve": curve}


def payoff():
    r = rohan.figures()
    pdf = r["tp_property_frequency"]
    port = r["portfolio"]
    f = pdf["factors"]
    return {"pd_base": pdf["base"], "young": f["driver_age=18-24"], "metro": f["location=metro"],
            "pd_frequency": pdf["frequency"], "ratio": port["bi_to_pd_ratio"],
            "bi_frequency": r["tp_injury_frequency"], "capped_severity": port["bi_capped_severity"],
            "line": r["lines"]["tp_injury"], "load": r["lines"]["large_loss_load"],
            "together": _r(r["lines"]["tp_injury"] + r["lines"]["large_loss_load"], 2),
            "check_frequency": _r(pdf["frequency"] * port["bi_to_pd_ratio"], 5),
            "check_line": _r(_r(pdf["frequency"] * port["bi_to_pd_ratio"], 5) * port["bi_capped_severity"], 2)}


def extra():
    borrow = borrowing()
    cred = credibility(borrow)
    big = large()
    return {"thin": thin(), "borrow": borrow, "resim": resimulation(), "credibility": cred,
            "pooling": pooling(cred), "large": big, "pareto": pareto(big), "payoff": payoff()}


if __name__ == "__main__":
    import json
    out = extra()
    out["pareto"].pop("curve")
    print(json.dumps(out, indent=1))
