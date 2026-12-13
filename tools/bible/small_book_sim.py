"""small_book_sim.py: generate the Small Motor Book, one row per policy and one row per claim.

Standalone (Python standard library only), so learners can run it too and all get exactly the
same data: every random draw is built from random.random(), the one part of Python's random
module guaranteed to give the same sequence on every Python version.

    python3 small_book_sim.py            writes small_book_policies.csv and small_book_claims.csv

The TRUE relativities below are what the course's models should recover.
"""
import csv
import math
import random

SEED, N_POLICIES = 2033, 50_000  # seed chosen by the criteria in seed_check.py
LEVELS = {
    "driver_age": ["18-24", "25-39", "40-59", "60+"],
    "body": ["hatchback", "sedan", "suv", "sports"],
    "location": ["metro", "other_urban", "rural"],
    "vehicle_age": ["0-2", "3-7", "8+"],
    "value_band": ["under_15k", "15k-40k", "over_40k"],
}
MIX = {  # share of policies at each level (body and value are linked below)
    "driver_age": [0.12, 0.40, 0.33, 0.15], "body": [0.30, 0.35, 0.25, 0.10],
    "location": [0.35, 0.40, 0.25], "vehicle_age": [0.25, 0.45, 0.30],
}
VALUE_MIX = {"hatchback": [0.70, 0.28, 0.02], "sedan": [0.25, 0.60, 0.15],
             "suv": [0.10, 0.55, 0.35], "sports": [0.02, 0.38, 0.60]}
VALUE_RANGE = {"under_15k": (6000, 15000), "15k-40k": (15000, 40000), "over_40k": (40000, 120000)}
TRUE = {
    "od_freq": {"base": 0.060, "driver_age": [1.80, 1.0, 0.85, 1.05], "body": [0.95, 1.0, 1.05, 1.30],
                "location": [1.25, 1.0, 0.80], "vehicle_age": [0.90, 1.0, 1.10], "young_sports": 1.30},
    "tl_logit": {"intercept": -3.2, "vehicle_age": [0.0, 0.4, 1.0], "value_band": [0.5, 0.0, -0.4],
                 "sports": 0.3},
    "od_sev": {"base": 2400, "body": [0.85, 1.0, 1.15, 1.50], "value_band": [0.85, 1.0, 1.40],
               "vehicle_age": [1.10, 1.0, 0.90], "shape": 1.5},
    "salvage_share": 0.20,
    "pd_freq": {"base": 0.040, "driver_age": [1.60, 1.0, 0.90, 1.10], "location": [1.20, 1.0, 0.85]},
    "pd_sev": {"base": 2000, "body": [1.0, 1.0, 1.10, 1.10], "location": [1.15, 1.0, 0.95], "shape": 2.0},
    "bi_freq": {"base": 0.0030, "driver_age": [2.00, 1.0, 0.90, 1.20], "location": [1.20, 1.0, 1.30]},
    "bi_sev": {"median": 8000, "sigma": 1.2, "large_share": 0.03, "pareto_theta": 100000, "pareto_alpha": 1.8},
}


class Draws:
    """Every sampler is built from random.random() alone, for reproducibility."""

    def __init__(self, seed):
        self.rng = random.Random(seed)

    def u(self):
        return self.rng.random()

    def pick(self, items, weights):
        x, acc = self.u(), 0.0
        for item, w in zip(items, weights):
            acc += w
            if x < acc:
                return item
        return items[-1]

    def normal(self):
        u1 = 1.0 - self.u()  # in (0, 1]
        return math.sqrt(-2.0 * math.log(u1)) * math.cos(2.0 * math.pi * self.u())

    def poisson(self, lam):
        limit, k, p = math.exp(-lam), 0, self.u()
        while p > limit:
            k += 1
            p *= self.u()
        return k

    def gamma(self, shape, mean):
        """Marsaglia–Tsang, scaled so the mean is `mean` (shape ≥ 1 here)."""
        d = shape - 1.0 / 3.0
        c = 1.0 / math.sqrt(9.0 * d)
        while True:
            z = self.normal()
            v = (1.0 + c * z) ** 3
            if v > 0 and math.log(1.0 - self.u()) < 0.5 * z * z + d - d * v + d * math.log(v):
                return d * v * mean / shape

    def lognormal(self, median, sigma):
        return median * math.exp(sigma * self.normal())

    def pareto(self, theta, alpha):
        return theta / (1.0 - self.u()) ** (1.0 / alpha)


def _ix(name, level):
    return LEVELS[name].index(level)


def simulate(seed=SEED, n=N_POLICIES):
    d, policies, claims = Draws(seed), [], []
    for pid in range(1, n + 1):
        p = {k: d.pick(LEVELS[k], MIX[k]) for k in ("driver_age", "body", "location", "vehicle_age")}
        p["value_band"] = d.pick(LEVELS["value_band"], VALUE_MIX[p["body"]])
        lo, hi = VALUE_RANGE[p["value_band"]]
        p["value"] = round(lo + (hi - lo) * d.u(), -2)
        p["exposure"] = 1.0 if d.u() < 0.7 else round(0.1 + 0.9 * d.u(), 3)
        p["policy_id"] = pid
        a, b, loc, va, vb = (_ix(k, p[k]) for k in ("driver_age", "body", "location", "vehicle_age", "value_band"))
        t = TRUE
        lam_od = t["od_freq"]["base"] * t["od_freq"]["driver_age"][a] * t["od_freq"]["body"][b] \
            * t["od_freq"]["location"][loc] * t["od_freq"]["vehicle_age"][va] \
            * (t["od_freq"]["young_sports"] if (a == 0 and b == 3) else 1.0)
        lam_pd = t["pd_freq"]["base"] * t["pd_freq"]["driver_age"][a] * t["pd_freq"]["location"][loc]
        lam_bi = t["bi_freq"]["base"] * t["bi_freq"]["driver_age"][a] * t["bi_freq"]["location"][loc]
        for _ in range(d.poisson(lam_od * p["exposure"])):
            eta = t["tl_logit"]["intercept"] + t["tl_logit"]["vehicle_age"][va] \
                + t["tl_logit"]["value_band"][vb] + (t["tl_logit"]["sports"] if b == 3 else 0.0)
            if d.u() < 1.0 / (1.0 + math.exp(-eta)):
                claims.append((pid, "od_total_loss", round(p["value"] * (1 - t["salvage_share"]), 2)))
            else:
                s = t["od_sev"]
                mean = s["base"] * s["body"][b] * s["value_band"][vb] * s["vehicle_age"][va]
                claims.append((pid, "od_partial", round(d.gamma(s["shape"], mean), 2)))
        for _ in range(d.poisson(lam_pd * p["exposure"])):
            s = t["pd_sev"]
            claims.append((pid, "tp_property", round(d.gamma(s["shape"], s["base"] * s["body"][b] * s["location"][loc]), 2)))
        for _ in range(d.poisson(lam_bi * p["exposure"])):
            s = t["bi_sev"]
            big = d.u() < s["large_share"]
            cost = d.pareto(s["pareto_theta"], s["pareto_alpha"]) if big else d.lognormal(s["median"], s["sigma"])
            claims.append((pid, "tp_injury", round(cost, 2)))
        policies.append(p)
    return policies, [{"policy_id": c[0], "peril": c[1], "cost": c[2]} for c in claims]


def write_csv(policies, claims, prefix="small_book"):
    cols = ["policy_id", "driver_age", "body", "location", "vehicle_age", "value_band", "value", "exposure"]
    with open(prefix + "_policies.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        w.writerows({k: p[k] for k in cols} for p in policies)
    with open(prefix + "_claims.csv", "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=["policy_id", "peril", "cost"])
        w.writeheader()
        w.writerows(claims)


if __name__ == "__main__":
    pol, clm = simulate()
    write_csv(pol, clm)
    print(len(pol), "policies,", len(clm), "claims")
