"""figures_ep07.py: figures only episode 7 shows (severity and large losses).

Everything is computed from the Small Motor Book (small_book), Rohan's quote (rohan) and the
plain-Python GLM fitter (glm_fit). Rounding rule: a figure computed from figures shown beside it
is computed from their rounded values.
"""
import math
from collections import defaultdict

import glm_fit
import rohan
import small_book
from small_book_sim import LEVELS, TRUE

CAP = rohan.LARGE_CAP  # EUR 100,000, planted here; episode 12 builds on it
SEV_FACTORS = ["body", "value_band", "vehicle_age"]


def _pct(sorted_values, p):
    """Nearest-rank percentile: the value at position ceil(p% of n) in the sorted list."""
    k = max(1, math.ceil(p / 100.0 * len(sorted_values)))
    return sorted_values[k - 1]


def _median(sorted_values):
    n = len(sorted_values)
    mid = n // 2
    return sorted_values[mid] if n % 2 else (sorted_values[mid - 1] + sorted_values[mid]) / 2.0


def _sd(values):
    m = sum(values) / len(values)
    return math.sqrt(sum((v - m) ** 2 for v in values) / len(values))


def _costs(peril):
    _, clm = small_book.data()
    return [c["cost"] for c in clm if c["peril"] == peril]


def policy_fit():
    """Gamma GLM, log link, on policies with repair claims: response = the policy's average
    claim, weight = its number of claims. Gives the same relativities as one row per claim."""
    pol, clm = small_book.data()
    by_id = {p["policy_id"]: p for p in pol}
    per = defaultdict(list)
    for c in clm:
        if c["peril"] == "od_partial":
            per[c["policy_id"]].append(c["cost"])
    rows = [dict(by_id[pid], avg=sum(v) / len(v), n=len(v)) for pid, v in sorted(per.items())]
    x, names = small_book.design(rows, SEV_FACTORS)
    r = glm_fit.fit("gamma", x, [row["avg"] for row in rows], weights=[row["n"] for row in rows])
    rel = {}
    for name, b, se in zip(names[1:], r["beta"][1:], r["se"][1:]):
        rel[name] = {"fitted": round(math.exp(b), 3), "low": round(math.exp(b - 1.96 * se), 3),
                     "high": round(math.exp(b + 1.96 * se), 3)}
    b0, se0 = r["beta"][0], r["se"][0]
    counts = defaultdict(int)
    for row in rows:
        counts[row["n"]] += 1
    return {"policies_with_claims": len(rows), "policies_without": len(pol) - len(rows),
            "claims": sum(row["n"] for row in rows), "claim_counts": {str(k): counts[k] for k in sorted(counts)},
            "base": round(math.exp(b0), 0), "base_low": round(math.exp(b0 - 1.96 * se0), 0),
            "base_high": round(math.exp(b0 + 1.96 * se0), 0), "relativities": rel}


def true_severity():
    t = TRUE["od_sev"]
    base = small_book.BASE
    out = {"base": t["base"] * t["body"][LEVELS["body"].index(base["body"])]
           * t["value_band"][LEVELS["value_band"].index(base["value_band"])]
           * t["vehicle_age"][LEVELS["vehicle_age"].index(base["vehicle_age"])]}
    for f in SEV_FACTORS:
        b = t[f][LEVELS[f].index(base[f])]
        for i, lv in enumerate(LEVELS[f]):
            if lv != base[f]:
                out["%s=%s" % (f, lv)] = round(t[f][i] / b, 3)
    return out


def example_policy():
    """The first policy in the book with two repair claims: its average and its weight."""
    _, clm = small_book.data()
    per = defaultdict(list)
    for c in clm:
        if c["peril"] == "od_partial":
            per[c["policy_id"]].append(round(c["cost"], 0))
    pid = min(k for k, v in per.items() if len(v) == 2)
    costs = per[pid]
    return {"policy_id": pid, "costs": costs, "average": round(sum(costs) / 2, 0), "weight": 2}


def trust():
    """An invented pair: one claim against an average of sixteen."""
    a_n, a_avg, b_n, b_avg = 1, 6000, 16, 2500
    return {"a_claims": a_n, "a_average": a_avg, "b_claims": b_n, "b_average": b_avg,
            "combined": round((a_n * a_avg + b_n * b_avg) / (a_n + b_n), 0),
            "plain_mean": round((a_avg + b_avg) / 2, 0)}


def book_average():
    """The average expected repair claim over the book's claims: fitted model against the truth."""
    pol, clm = small_book.data()
    by_id = {p["policy_id"]: p for p in pol}
    fit = small_book.partial_severity_model()
    t = TRUE["od_sev"]
    fitted, true = [], []
    for c in clm:
        if c["peril"] != "od_partial":
            continue
        p = by_id[c["policy_id"]]
        f, m = fit["base_severity"], t["base"]
        for k in SEV_FACTORS:
            key = "%s=%s" % (k, p[k])
            f *= fit["relativities"][key]["fitted"] if key in fit["relativities"] else 1.0
            m *= t[k][LEVELS[k].index(p[k])]
        fitted.append(f)
        true.append(m)
    return {"fitted": round(sum(fitted) / len(fitted), 0), "true": round(sum(true) / len(true), 0)}


def wobble():
    """Averages of 1, 4 and 16 repair claims, taken in book order: their spread shrinks."""
    od = _costs("od_partial")
    sd1 = _sd(od)
    out = {"sd_single": round(sd1, 0), "groups": []}
    for k in (1, 4, 16):
        avgs = [sum(od[i:i + k]) / k for i in range(0, len(od) - k + 1, k)]
        out["groups"].append({"size": k, "count": len(avgs), "sd": round(_sd(avgs), 0),
                              "theory": round(round(sd1, 0) / math.sqrt(k), 0),
                              "dots": [round(a, 0) for a in avgs[:40]]})
    return out


def repairs():
    od = sorted(_costs("od_partial"))
    edges = list(range(0, 13000, 1000))
    bins = [sum(1 for c in od if lo <= c < lo + 1000) for lo in edges[:-1]]
    bins.append(sum(1 for c in od if c >= edges[-1]))
    total = round(sum(od), 0)
    mean = round(sum(od) / len(od), 0)
    median = round(_median(od), 0)
    return {"claims": len(od), "total": total, "mean": mean, "median": median,
            "below_mean": sum(1 for c in od if c < mean), "largest": round(od[-1], 0),
            "median_times_claims": round(median * len(od), 0),
            "percentiles": [{"p": p, "value": round(_pct(od, p), 0)} for p in (50, 75, 90, 95, 99)],
            "bin_width": 1000, "bins": bins}


def ten_claims():
    """Ten repair claims in a row from the book (claims 231 to 240) and a cap that slides."""
    od = _costs("od_partial")
    claims = [round(c, 0) for c in od[230:240]]
    total = sum(claims)
    caps = []
    for cap in range(4000, 17000, 1000):
        capped = sum(min(c, cap) for c in claims)
        caps.append({"cap": cap, "capped_total": capped, "loading": round(total / capped, 3),
                     "lev": round(capped / len(claims), 0), "over": sum(1 for c in claims if c > cap)})
    limit = 1.10
    best = min(c["cap"] for c in caps if c["loading"] < limit)
    return {"first": 231, "claims": claims, "total": total, "caps": caps, "limit": limit, "best_cap": best}


def injuries():
    bi = _costs("tp_injury")
    s = sorted(bi)
    total = round(sum(bi), 0)
    capped = round(sum(min(c, CAP) for c in bi), 0)
    n = len(bi)
    return {"claims": n, "costs": [round(c, 0) for c in bi], "largest": round(s[-1], 0),
            "second": round(s[-2], 0), "median": round(_median(s), 0), "mean": round(total / n, 0),
            "p98": round(_pct(s, 98), 0), "p99": round(_pct(s, 99), 0), "cap": CAP,
            "over_cap": sum(1 for c in bi if c > CAP), "below_cap_share": round(sum(1 for c in bi if c <= CAP) / n, 3),
            "total": total, "capped_total": capped, "excess": total - capped,
            "loading": round(total / capped, 4), "lev": round(capped / n, 0),
            "largest_times_median": round(round(s[-1], 0) / round(_median(s), 0), 1),
            "repair_largest": round(max(_costs("od_partial")), 0)}


def trend():
    """A claim from two years ago, trended at 5% a year, then capped (and the wrong order)."""
    rate, years, claim = 0.05, 2, 95000
    factor = round((1 + rate) ** years, 4)
    trended = round(claim * factor, 0)
    big = 120000
    return {"rate": rate, "years": years, "factor": factor, "claim": claim, "trended": trended,
            "right": min(trended, CAP), "wrong_capped": min(claim, CAP), "wrong": round(min(claim, CAP) * factor, 0),
            "big": big, "big_trended": round(big * factor, 0), "big_right": min(round(big * factor, 0), CAP),
            "big_wrong": round(min(big, CAP) * factor, 0), "cap": CAP}


def rohan_payoff():
    q = rohan.quote()
    fit = small_book.partial_severity_model()
    base = fit["base_severity"]
    sports = fit["relativities"]["body=sports"]["fitted"]
    hatch = fit["relativities"]["body=hatchback"]["fitted"]
    return {"base": base, "sports": sports, "shown": round(base * sports, 0),
            "model": q["od_severity"]["partial_severity"], "hatchback": hatch,
            "hatchback_shown": round(base * hatch, 0), "extra": round(round(base * sports, 0) - base, 0)}


def extra():
    return {"policy_fit": policy_fit(), "true_sev": true_severity(), "book_average": book_average(),
            "example_policy": example_policy(), "trust": trust(), "wobble": wobble(),
            "repairs": repairs(), "ten": ten_claims(), "injury": injuries(), "trend": trend(),
            "rohan": rohan_payoff()}
