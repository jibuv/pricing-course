"""figures_ep03.py: figures only episode 3 (The Dice Hall) shows.

Invented teaching examples (a small claim-count table, e and ln, the Poisson at
lambda = 0.1, a two-group mix of drivers, Bernoulli and binomial) plus two views of
the Small Motor Book: claim counts per full-year policy, and the sizes of its
partial-damage claims. Every shown number is computed from the rounded numbers
shown beside it (bible rule 2).
"""
import math
from collections import Counter

import small_book


def r(x, places):
    return round(x + 0.0, places)


def count_table():
    xs, ps = [0, 1, 2], [0.90, 0.08, 0.02]
    xp = [r(x * p, 2) for x, p in zip(xs, ps)]
    x2p = [r(x * x * p, 2) for x, p in zip(xs, ps)]
    mean = r(sum(xp), 2)
    ex2 = r(sum(x2p), 2)
    mean_sq = r(mean * mean, 4)
    var = r(ex2 - mean_sq, 4)
    sd = r(math.sqrt(var), 3)
    dev = [r((x - mean) ** 2 * p, 6) for x, p in zip(xs, ps)]
    return {"dev": dev, "dev_sum": r(sum(dev), 4), "x": xs, "p": ps, "xp": xp, "x2p": x2p, "mean": mean, "ex2": ex2,
            "mean_sq": mean_sq, "var": var, "sd": sd}


def e_and_ln():
    steps = [{"n": n, "value": r((1 + 1 / n) ** n, 4)} for n in (1, 2, 10, 100, 1000)]
    a = 0.05
    ea = r(math.exp(-a), 4)
    return {"e": r(math.e, 3), "compound": steps,
            "exp_neg_half": {"a": a, "value": ea, "product": r(ea * ea, 4), "exp_neg_sum": r(math.exp(-2 * a), 4)},
            "ln2": r(math.log(2), 3), "ln3": r(math.log(3), 3), "ln6": r(math.log(6), 3),
            "ln_e": 1, "exp1": r(math.e, 3), "exp2": r(math.e ** 2, 3), "ln10": r(math.log(10), 3)}


def poisson_at(lam):
    e0 = r(math.exp(-lam), 4)
    probs4 = [r(e0 * lam ** k / math.factorial(k), 4 if k < 2 else 6) for k in range(4)]
    p = probs4
    mean_check = r(sum(k * pk for k, pk in enumerate(p)), 4)
    ex2_check = r(sum(k * k * pk for k, pk in enumerate(p)), 4)
    return {"lam": lam, "e_neg": e0, "p": probs4, "mean_check": mean_check, "ex2_check": ex2_check,
            "var_check": r(ex2_check - mean_check * mean_check, 4),
            "p_show": [r(e0, 3), r(e0 * lam, 3), r(e0 * lam ** 2 / 2, 4)],
            "at_least_one": r(1 - e0, 4), "per_1000": [round(1000 * p) for p in (e0, e0 * lam, e0 * lam ** 2 / 2)]}


def half_year(lam):
    half = lam / 2
    eh = r(math.exp(-half), 4)
    return {"lam": lam, "half": half, "e_half": eh, "product": r(eh * eh, 4), "e_full": r(math.exp(-lam), 4)}


def book_counts():
    pol, clm = small_book.data()
    per = Counter(c["policy_id"] for c in clm)
    full = [p for p in pol if p["exposure"] == 1.0]
    tally = Counter(per.get(p["policy_id"], 0) for p in full)
    ks = list(range(max(tally) + 1))
    n = len(full)
    counts = [tally.get(k, 0) for k in ks]
    claims = sum(k * c for k, c in zip(ks, counts))
    sq = sum(k * k * c for k, c in zip(ks, counts))
    mean = r(claims / n, 4)
    ex2 = r(sq / n, 4)
    var = r(ex2 - r(mean * mean, 4), 4)
    e0 = math.exp(-mean)
    expected = [round(n * e0 * mean ** k / math.factorial(k)) for k in ks]
    return {"policies": n, "k": ks, "counts": counts, "claims": claims, "sum_sq": sq, "mean": mean,
            "mean_sq": r(mean * mean, 4), "ex2": ex2, "var": var, "ratio": r(var / mean, 3), "poisson_expected": expected}


def mixture():
    lo, hi = 0.05, 0.25
    ex2_lo, ex2_hi = r(lo + lo * lo, 4), r(hi + hi * hi, 4)
    mean = r((lo + hi) / 2, 4)
    ex2 = r((ex2_lo + ex2_hi) / 2, 4)
    mean_sq = r(mean * mean, 4)
    var = r(ex2 - mean_sq, 4)
    extra = r(var - mean, 4)
    k = r(mean_sq / extra, 2)
    return {"careful": lo, "risky": hi, "ex2_careful": ex2_lo, "ex2_risky": ex2_hi, "mean": mean, "ex2": ex2,
            "mean_sq": mean_sq, "var": var, "extra": extra, "phi": r(var / mean, 3), "nb_k": k,
            "nb_check": r(mean + mean_sq / k, 4)}


def bernoulli_binomial(p_claim):
    p = p_claim
    q = r(1 - p, 4)
    small_p, n = 0.1, 3
    q3 = r(1 - small_p, 1)
    probs = [r(math.comb(n, k) * small_p ** k * q3 ** (n - k), 3) for k in range(n + 1)]
    return {"p": p, "q": q, "var": r(p * q, 4), "sd": r(math.sqrt(r(p * q, 4)), 3),
            "binom": {"n": n, "p": small_p, "q": q3, "ways": [math.comb(n, k) for k in range(n + 1)], "probs": probs,
                      "mean": r(n * small_p, 1), "var": r(n * small_p * q3, 2)},
            "fleet": {"n": 20, "p": p, "mean": r(20 * p, 3), "var": r(20 * p * q, 3)}}


def gamma_pdf(x, alpha, theta):
    if x <= 0:
        return 0.0
    return math.exp((alpha - 1) * math.log(x) - x / theta - math.lgamma(alpha) - alpha * math.log(theta))


def gamma_mass(a, b, alpha, theta, steps=400):
    """Area under the Gamma density between a and b (Simpson's rule; a may be 0)."""
    a = max(a, 1e-6)
    h = (b - a) / steps
    total = gamma_pdf(a, alpha, theta) + gamma_pdf(b, alpha, theta)
    for i in range(1, steps):
        total += (4 if i % 2 else 2) * gamma_pdf(a + i * h, alpha, theta)
    return total * h / 3


def claim_sizes():
    _, clm = small_book.data()
    costs = [c["cost"] for c in clm if c["peril"] == "od_partial"]
    n = len(costs)
    width, top = 1000, 12
    bins = [sum(1 for c in costs if i * width <= c < (i + 1) * width) for i in range(top)]
    bins.append(sum(1 for c in costs if c >= top * width))
    mean = round(sum(costs) / n)
    sd = round(math.sqrt(sum((c - sum(costs) / n) ** 2 for c in costs) / n))
    cv = r(sd / mean, 3)
    alpha = r(1 / (cv * cv), 2)
    theta = round(mean / alpha)
    fitted = [round(n * gamma_mass(i * width, (i + 1) * width, alpha, theta)) for i in range(top)]
    curve = [[x, round(n * width * gamma_pdf(x, alpha, theta), 1)] for x in range(100, top * width + 1, 200)]
    below_mean = sum(1 for c in costs if c < mean)
    one_to_three = bins[1] + bins[2]
    return {"claims": n, "bin_width": width, "bins": bins, "fitted": fitted, "mean": mean, "sd": sd, "cv": cv,
            "alpha": alpha, "theta": theta, "curve": curve, "check_mean": round(alpha * theta), "largest": round(max(costs)),
            "below_mean": below_mean, "below_mean_share": r(below_mean / n, 3),
            "one_to_three": one_to_three, "one_to_three_share": r(one_to_three / n, 3)}


def gamma_spread():
    alpha = 2
    out = []
    for mean in (2000, 4000):
        theta = mean / alpha
        var = alpha * theta * theta
        curve = [[x, round(gamma_pdf(x, alpha, theta) * 1e6, 2)] for x in range(0, 16001, 250)]
        out.append({"mean": mean, "theta": round(theta), "var": round(var), "sd": round(math.sqrt(var)), "curve": curve})
    return {"alpha": alpha, "cv": r(1 / math.sqrt(alpha), 3), "rows": out}


def extra():
    pois = poisson_at(0.1)
    return {"table": count_table(), "e": e_and_ln(), "factorials": [math.factorial(k) for k in range(6)],
            "poisson": pois, "half": half_year(0.1), "book": book_counts(), "mix": mixture(),
            "yes_no": bernoulli_binomial(pois["at_least_one"]), "sizes": claim_sizes(), "spread": gamma_spread(),
            "half_target": {"lam": r(math.log(2), 3), "lo": 0.65, "hi": 0.75}}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
