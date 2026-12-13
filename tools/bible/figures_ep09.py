"""figures_ep09.py: figures only episode 9 (Goodness of fit, the Test Track) shows.

Deviance cell by cell for the Tiny Motor Book, log-likelihoods, AIC and BIC at 1x and 10x
the data, a chance experiment that shows what a p-value counts, chi-square cut-offs, the
standard error of a single rate, intervals and Wald z for the relativities, the young-sports
parameter's Wald test, a likelihood ratio test for a whole factor on the Small Motor Book,
and the "1 in 20" experiment: the Small Motor Book re-simulated 20 times.

Rounding rule: every figure shown beside rounded figures is computed from those rounded figures.
"""
import math
import random

import small_book
import small_book_sim
import tiny_book
from glm_fit import fit, poisson_loglik

OD = ["od_partial", "od_total_loss"]
OD_FACTORS = ["driver_age", "body", "location", "vehicle_age"]
RESIM_SEEDS = list(range(5001, 5021))
RESIM_LEVEL = "location=rural"
PULLED = ["driver_age=18-24", "body=sports"]  # pulled off by the young-sports effect the model leaves out


def _chi2_cdf(x, df):
    """Chi-square distribution function for 1, 2 or 3 degrees of freedom (closed forms)."""
    if df == 1:
        return math.erf(math.sqrt(x / 2))
    if df == 2:
        return 1 - math.exp(-x / 2)
    if df == 3:
        return math.erf(math.sqrt(x / 2)) - math.sqrt(2 * x / math.pi) * math.exp(-x / 2)
    raise ValueError("df 1 to 3 only")


def _chi2_cut(df, tail=0.05):
    lo, hi = 0.0, 50.0
    for _ in range(200):
        mid = (lo + hi) / 2
        if 1 - _chi2_cdf(mid, df) > tail:
            lo = mid
        else:
            hi = mid
    return round((lo + hi) / 2, 2)


def _bigger_model(book):
    """The four-parameter model: base, young, sports and a young-sports factor (fits every cell)."""
    x = [[1, c["a"], c["b"], c["a"] * c["b"]] for c in book]
    return fit("poisson", x, [c["claims"] for c in book], offset=[math.log(c["exposure"]) for c in book])


def deviance_cells():
    """D = 2 sum[y ln(y/mu) - (y - mu)], from the fitted claims shown to two decimals."""
    rows = []
    book = tiny_book.cells(1)
    for c, m in zip(tiny_book.fit_figures()["cells"], tiny_book.model(book)["mu"]):
        y, mu = c["actual"], round(m, 2)
        ratio = round(y / mu, 5)
        ln = round(math.log(ratio), 5)
        ylog = round(y * ln, 3)
        diff = round(y - mu, 2)
        term = round(ylog - diff, 3)
        rows.append({"cell": c["cell"], "actual": y, "fitted": mu, "ratio": ratio, "ln": ln,
                     "y_ln": ylog, "y_minus_mu": diff, "term": term, "twice": round(2 * term, 3)})
    total_terms = round(sum(r["term"] for r in rows), 3)
    return {"rows": rows, "sum_terms": total_terms, "deviance": round(2 * total_terms, 2)}


def fit_stats(scale):
    """Log-likelihoods, deviance drop, p, AIC and BIC for the 3- and 4-parameter models."""
    book = tiny_book.cells(scale)
    y = [c["claims"] for c in book]
    simple = tiny_book.model(book)
    big = _bigger_model(book)
    ll_s_exact, ll_b_exact = poisson_loglik(y, simple["mu"]), poisson_loglik(y, big["mu"])
    ll_s, ll_b = round(ll_s_exact, 4), round(ll_b_exact, 4)
    drop_exact = 2 * (ll_b_exact - ll_s_exact)
    drop = round(drop_exact, 2)
    m2_s, m2_b = round(-2 * ll_s_exact, 2), round(-2 * ll_b_exact, 2)
    ln_n = round(math.log(len(book)), 3)
    beta4, se4 = round(big["beta"][3], 3), round(big["se"][3], 3)
    return {
        "scale": scale, "claims": sum(y), "exposure": sum(c["exposure"] for c in book),
        "loglik_simple": ll_s, "loglik_bigger": ll_b, "drop": drop,
        "p_value": round(1 - _chi2_cdf(drop_exact, 1), 4),
        "minus2_simple": m2_s, "minus2_bigger": m2_b, "k_simple": 3, "k_bigger": 4,
        "aic_simple": round(m2_s + 2 * 3, 2), "aic_bigger": round(m2_b + 2 * 4, 2),
        "n_rows": len(book), "ln_n": ln_n,
        "bic_simple": round(m2_s + 3 * ln_n, 2), "bic_bigger": round(m2_b + 4 * ln_n, 2),
        "frequencies": [round(c["claims"] / c["exposure"], 4) for c in book],
        "young_sports": {"beta": beta4, "se": se4, "factor": round(math.exp(beta4), 2),
                         "z": round(beta4 / se4, 2), "z_squared": round(round(beta4 / se4, 2) ** 2, 2)},
    }


def _poisson_draw(rng, lam):
    limit, k, p = math.exp(-lam), 0, rng.random()
    while p > limit:
        k += 1
        p *= rng.random()
    return k


def chance(n_sims=1000, seed=909):
    """Simulate the Tiny Book many times from the simpler model (so the young-sports factor is
    truly 1) and record the deviance drop the fourth parameter gives each time."""
    book = tiny_book.cells(1)
    mu = tiny_book.model(book)["mu"]
    rng = random.Random(seed)
    observed = fit_stats(1)["drop"]
    drops = []
    for _ in range(n_sims):
        sim = [dict(c, claims=_poisson_draw(rng, m)) for c, m in zip(book, mu)]
        drops.append(tiny_book.model(sim)["deviance"])
    edges = [i * 0.5 for i in range(13)]
    bins = [sum(1 for d in drops if lo <= d < lo + 0.5) for lo in edges[:-1]]
    bins.append(sum(1 for d in drops if d >= edges[-1]))
    over_obs = sum(1 for d in drops if d >= observed)
    over_cut = sum(1 for d in drops if d >= 3.84)
    return {"sims": n_sims, "bin_width": 0.5, "bins": bins, "observed": observed,
            "at_least_observed": over_obs, "share_observed": round(over_obs / n_sims, 3),
            "at_least_cut": over_cut, "share_cut": round(over_cut / n_sims, 3)}


def single_rate():
    """One parameter: lambda-hat = N / E, SE(ln lambda-hat) = 1 / sqrt(N), interval on the log scale."""
    raw = tiny_book.raw_figures()["total"]
    out = {}
    for scale in (1, 10):
        n, e = raw["claims"] * scale, raw["exposure"] * scale
        lam = round(n / e, 4)
        ln_lam = round(math.log(lam), 4)
        root = round(math.sqrt(n), 2)
        se = round(1 / root, 4)
        half = round(1.96 * se, 4)
        lo, hi = round(ln_lam - half, 4), round(ln_lam + half, 4)
        out["x%d" % scale] = {"claims": n, "exposure": e, "rate": lam, "ln_rate": ln_lam, "root_n": root,
                              "se": se, "half": half, "ln_low": lo, "ln_high": hi,
                              "low": round(math.exp(lo), 4), "high": round(math.exp(hi), 4)}
    return out


def relativity_intervals():
    out = {}
    for key, ci in tiny_book.fit_figures()["intervals"].items():
        b, se = ci["beta"], ci["se"]
        half = round(1.96 * se, 3)
        lo, hi = round(b - half, 3), round(b + half, 3)
        rel = round(math.exp(b), 3)
        low, high = round(math.exp(lo), 2), round(math.exp(hi), 2)
        out[key] = {"beta": b, "se": se, "half": half, "ln_low": lo, "ln_high": hi, "relativity": rel,
                    "low": low, "high": high, "below": round(rel - low, 2), "above": round(high - rel, 2),
                    "z": round(b / se, 2)}
    return out


def factor_test():
    """Does location belong in the Small Book's own-damage frequency model? A 2-df test."""
    full = small_book.frequency_model(OD, OD_FACTORS)
    without = small_book.frequency_model(OD, [f for f in OD_FACTORS if f != "location"])
    drop = round(without["deviance"] - full["deviance"], 1)
    return {"factor": "location", "levels": 3, "df": 2, "cut": _chi2_cut(2),
            "deviance_with": full["deviance"], "deviance_without": without["deviance"], "drop": drop,
            "df_resid": full["df_resid"], "ratio_to_df": round(full["deviance"] / full["df_resid"], 2)}


def resimulation():
    """Re-simulate the Small Motor Book 20 times, refit, and count 95% intervals that miss the truth.
    The bars show one relativity; the tally covers every relativity the main-effects model is built
    to recover (two are pulled off by the young-sports effect it leaves out, and are left aside)."""
    truths = {k: round(v, 3) for k, v in small_book.true_od_freq().items()}
    runs, tally = [], {k: 0 for k in truths if k not in PULLED}
    try:
        for seed in RESIM_SEEDS:
            small_book._DATA = small_book_sim.simulate(seed)
            rels = small_book.frequency_model(OD, OD_FACTORS)["relativities"]
            rel = rels[RESIM_LEVEL]
            runs.append({"seed": seed, "fitted": rel["fitted"], "low": rel["low"], "high": rel["high"],
                         "miss": not (rel["low"] <= truths[RESIM_LEVEL] <= rel["high"])})
            for k in tally:
                if not (rels[k]["low"] <= truths[k] <= rels[k]["high"]):
                    tally[k] += 1
    finally:
        small_book._DATA = None
    misses = sum(1 for r in runs if r["miss"])
    total = len(tally) * len(runs)
    return {"level": RESIM_LEVEL, "truth": truths[RESIM_LEVEL], "runs": runs, "misses": misses,
            "count": len(runs), "expected_misses": round(0.05 * len(runs), 1),
            "tally": {"relativities": len(tally), "intervals": total, "misses": sum(tally.values()),
                      "expected": round(0.05 * total, 1), "by_level": tally}}


def scaled():
    """Scaled deviance = deviance / phi: an invented overdispersed book with phi = 1.5."""
    phi = 1.5
    drop = fit_stats(10)["drop"]
    return {"phi": phi, "drop": drop, "scaled_drop": round(drop / phi, 2)}


def extra():
    return {"deviance": deviance_cells(), "x1": fit_stats(1), "x10": fit_stats(10), "chance": chance(),
            "cuts": {"df1": _chi2_cut(1), "df2": _chi2_cut(2), "df3": _chi2_cut(3)},
            "z95": 1.96, "single": single_rate(), "intervals": relativity_intervals(),
            "factor_test": factor_test(), "resim": resimulation(), "scaled": scaled()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
