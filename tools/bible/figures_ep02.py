"""figures_ep02.py: figures only episode 2 shows (the Records Room).

The join example uses real rows of the Small Motor Book (small_book.data()); everything else
is a small invented example computed here. Rounding rule: a figure shown beside rounded
figures is computed from those rounded figures.
"""
import datetime
import math

import small_book

TREND_RATE = 0.06
CAP = 100000


def _r(x, places):
    return round(x + 0.0, places)


def join_figures():
    pol, clm = small_book.data()
    counts, costs = {}, {}
    for c in clm:
        counts[c["policy_id"]] = counts.get(c["policy_id"], 0) + 1
        costs[c["policy_id"]] = costs.get(c["policy_id"], 0.0) + c["cost"]
    exposure = _r(sum(p["exposure"] for p in pol), 1)
    claimants = [p for p in pol if p["policy_id"] in counts]
    exposure_claimants = _r(sum(p["exposure"] for p in claimants), 1)
    n = len(clm)
    # A window of six consecutive policies: two with claims, one of them with two claims.
    by_id = {p["policy_id"]: p for p in pol}
    start = next(s for s in range(1, len(pol) - 6)
                 if sorted(counts.get(i, 0) for i in range(s, s + 6)) == [0, 0, 0, 0, 1, 2])
    ids = list(range(start, start + 6))
    rows = [{"policy_id": i, "driver_age": by_id[i]["driver_age"], "body": by_id[i]["body"],
             "exposure": by_id[i]["exposure"], "claims": counts.get(i, 0),
             "cost": round(costs.get(i, 0.0))} for i in ids]
    claim_rows = [{"policy_id": c["policy_id"], "cost": round(c["cost"])} for c in clm if c["policy_id"] in ids]
    e_all = _r(sum(r["exposure"] for r in rows), 3)
    e_clm = _r(sum(r["exposure"] for r in rows if r["claims"]), 3)
    n_s = len(claim_rows)
    return {
        "book": {"policies": len(pol), "claims": n, "exposure": exposure,
                 "claimant_policies": len(claimants), "claimant_exposure": exposure_claimants,
                 "no_claim_policies": len(pol) - len(claimants),
                 "frequency_right": _r(n / exposure, 4), "frequency_bug": _r(n / exposure_claimants, 4),
                 "times": _r((n / exposure_claimants) / (n / exposure), 1)},
        "sample": {"rows": rows, "claim_rows": claim_rows, "exposure_all": e_all, "exposure_claimants": e_clm,
                   "claims": n_s, "frequency_right": _r(n_s / e_all, 4), "frequency_bug": _r(n_s / e_clm, 4)},
    }


def earned_figures():
    def days(a, b):
        return (b - a).days

    sold = datetime.date(2025, 10, 1)
    d1 = days(sold, datetime.date(2026, 1, 1))
    d2 = days(datetime.date(2026, 1, 1), datetime.date(2026, 10, 1))
    written = 730
    leap1 = days(datetime.date(2027, 10, 1), datetime.date(2028, 1, 1))
    leap2 = days(datetime.date(2028, 1, 1), datetime.date(2028, 10, 1))
    return {
        "sold": "1 October 2025", "days_first": d1, "days_second": d2,
        "month_days": [31, 30, 31],
        "earned_first": _r(d1 / 365, 4), "earned_second": _r(d2 / 365, 4),
        "written": written, "premium_per_day": written / 365,
        "earned_premium_first": _r(written * d1 / 365, 2), "earned_premium_second": _r(written * d2 / 365, 2),
        "months_guess": _r(written * 3 / 12, 2),
        "leap": {"days_first": leap1, "days_second": leap2, "total_days": leap1 + leap2,
                 "earned_second_365": _r(leap2 / 365, 4), "total_365": _r((leap1 + leap2) / 365, 4),
                 "earned_first_366": _r(leap1 / 366, 4), "earned_second_366": _r(leap2 / 366, 4)},
    }


def trend_figures():
    g = 1 + TREND_RATE
    powers = [_r(g ** t, 4) for t in range(4)]
    root = _r(math.sqrt(g), 5)
    p15 = _r(g * root, 4)
    p25 = _r(powers[2] * root, 4)
    base = 1000
    return {
        "rate": TREND_RATE, "growth": g, "powers": powers, "root": root,
        "base_claim": base, "base_grown": [_r(base * p, 2) for p in powers],
        "p15": p15, "base_p15": _r(base * p15, 2),
        "by_half": [{"t": k / 2, "factor": _r(g ** (k / 2), 4)} for k in range(0, 9)],
        "example": {"data": "2022 and 2023", "data_mid": "1 January 2023", "writing": "2025",
                    "accident_mid": "1 January 2026", "years": 3, "factor": powers[3]},
        "decision": {"data": "2024", "data_mid": "1 July 2024", "writing": "2026",
                     "first_accident": "1 January 2026", "last_accident": "31 December 2027",
                     "accident_mid": "1 January 2027", "years": 2.5, "factor": p25,
                     "squared": powers[2]},
    }


def triangle_figures():
    years = [2021, 2022, 2023, 2024]
    tri = [[1000, 1250, 1325, 1338], [1100, 1390, 1470], [400, 560], [1200]]
    ratios, simple, weighted = [], [], []
    for j in range(3):
        pairs = [(row[j], row[j + 1]) for row in tri if len(row) > j + 1]
        ratios.append([_r(b / a, 4) for a, b in pairs])
        simple.append(_r(sum(b / a for a, b in pairs) / len(pairs), 3))
        weighted.append({"top": sum(b for _, b in pairs), "bottom": sum(a for a, _ in pairs),
                         "factor": _r(sum(b for _, b in pairs) / sum(a for a, _ in pairs), 3)})
    f = [w["factor"] for w in weighted]
    to_ult = [_r(f[0] * f[1] * f[2], 3), _r(f[1] * f[2], 3), f[2], 1.0]  # by age 1..4
    rows = []
    for y, row in zip(years, tri):
        age = len(row)
        factor = to_ult[age - 1]
        ult = _r(row[-1] * factor, 1)
        rows.append({"year": y, "incurred": row[-1], "age": age, "to_ultimate": factor,
                     "ultimate": ult, "ibnr": _r(ult - row[-1], 1)})
    simple_to_ult = _r(simple[0] * f[1] * f[2], 3)
    simple_ult = _r(tri[3][0] * simple_to_ult, 1)
    return {"years": years, "triangle": tri, "ratios": ratios, "simple": simple, "weighted": weighted,
            "to_ultimate": to_ult, "rows": rows, "ibnr_total": _r(sum(r["ibnr"] for r in rows), 1),
            "simple_to_ultimate": simple_to_ult, "simple_ultimate": simple_ult,
            "simple_overstates": _r(simple_ult - rows[3]["ultimate"], 1)}


def capping_figures(trend_factor):
    claims = [2400, 3100, 5800, 1900, 12500, 4300, 160000, 7000, 2800, 9200]
    total = sum(claims)
    stops = []
    for cap in (25000, 50000, 100000, 150000):
        capped = sum(min(x, cap) for x in claims)
        stops.append({"cap": cap, "capped_total": capped, "loading": _r(total / capped, 3)})
    main = next(s for s in stops if s["cap"] == CAP)
    _, clm = small_book.data()
    costs = [c["cost"] for c in clm]
    sb_total = sum(costs)
    sb_capped = sum(min(x, CAP) for x in costs)
    old = 120000
    return {
        "claims": claims, "total": total, "cap": CAP, "capped_total": main["capped_total"],
        "excess": total - main["capped_total"], "loading": main["loading"], "stops": stops,
        "small_book": {"claims": len(costs), "above": sum(1 for x in costs if x > CAP),
                       "total": round(sb_total), "capped_total": round(sb_capped),
                       "loading": _r(sb_total / sb_capped, 3)},
        "order": {"claim": old, "factor": trend_factor,
                  "cap_then_trend": _r(CAP * trend_factor, 0), "trended": _r(old * trend_factor, 0),
                  "trend_then_cap": CAP},
    }


def on_level_figures(tri, trend_factor):
    premium = 2000  # earned premium of 2024, in € thousands
    changes = [{"date": "1 January 2025", "change": 0.05}, {"date": "1 January 2026", "change": 0.04}]
    factor = _r((1 + changes[0]["change"]) * (1 + changes[1]["change"]), 3)
    on_level = _r(premium * factor, 1)
    reported = tri["rows"][3]["incurred"]
    ultimate = tri["rows"][3]["ultimate"]
    trended = _r(ultimate * trend_factor, 1)
    return {"premium": premium, "changes": changes, "factor": factor, "on_level": on_level,
            "reported": reported, "ultimate": ultimate, "trend_factor": trend_factor, "trended": trended,
            "lr_reported": _r(reported / premium, 3), "lr_ultimate": _r(ultimate / premium, 3),
            "lr_final": _r(trended / on_level, 3)}


def extra():
    trend = trend_figures()
    tri = triangle_figures()
    f = trend["decision"]["factor"]
    return {"join": join_figures(), "earned": earned_figures(), "trend": trend, "triangle": tri,
            "capping": capping_figures(f), "on_level": on_level_figures(tri, f)}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
