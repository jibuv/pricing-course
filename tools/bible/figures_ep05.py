"""figures_ep05.py: figures only episode 5 shows (Fitting by maximum likelihood).

Everything is computed from tiny_book and glm_fit. Hand-calculation figures follow the
rounding rule: each number shown is computed from the rounded numbers shown beside it, so a
learner with a pencil reproduces every line.
"""
import math

import tiny_book
from glm_fit import fit


def _r(value, places):
    """Round half up (so 0.11155 shows as 0.1116, as a pencil would)."""
    scale = 10 ** places
    return math.floor(value * scale + 0.5 + 1e-9) / scale


def three_drivers():
    """Three drivers, one car-year each, claims 0, 1, 0: L(lambda) = lambda * e^(-3 lambda)."""
    p0 = _r(math.exp(-0.1), 4)
    p1 = _r(0.1 * p0, 4)
    product = _r(p0 * p1 * p0, 4)
    options = []
    for key, lam, shown in (("tenth", 0.1, "0.1"), ("third", 1 / 3, "0.3333"), ("half", 0.5, "0.5")):
        lam_shown = float(shown)
        e3 = _r(math.exp(-3 * lam), 4)
        options.append({"id": key, "lam": lam_shown, "e3": e3, "lik": _r(lam_shown * e3, 4)})
    ln0, ln1 = _r(math.log(p0), 3), _r(math.log(p1), 3)
    curve = [{"lam": round(0.02 * i, 2), "lik": round(0.02 * i * math.exp(-0.06 * i), 4),
              "ln": round(math.log(0.02 * i) - 0.06 * i, 3)} for i in range(1, 51)]
    return {"claims": [0, 1, 0], "lam": 0.1, "curve": curve, "p0": p0, "p1": p1, "product": product,
            "options": options, "ln_p0": ln0, "ln_p1": ln1, "ln_sum": _r(ln0 + ln1 + ln0, 3),
            "ln_product": _r(math.log(product), 3)}


def book():
    """The whole Tiny Motor Book as one frequency: l(lambda) = N ln lambda - lambda E."""
    total = tiny_book.raw_figures()["total"]
    n, e = total["claims"], total["exposure"]
    hat = n / e
    ll = lambda lam: n * math.log(lam) - lam * e  # noqa: E731
    slope = lambda lam: n / lam - e  # noqa: E731
    curve = [{"lam": _r(0.06 + 0.0025 * i, 4), "ll": round(ll(0.06 + 0.0025 * i), 2)} for i in range(37)]
    stop_values = [0.07, 0.08, 0.09, 0.10, hat, 0.11, 0.12, 0.13, 0.14]
    stops = [{"lam": lam, "shown": _r(lam, 4), "ll": round(ll(lam), 1),
              "slope": 0 if lam == hat else round(slope(lam))} for lam in stop_values]
    tangents = [{"lam": lam, "ll": round(ll(lam), 1), "slope": round(slope(lam), 1),
                 "n_over": round(n / lam, 1)} for lam in (0.07, 0.14)]
    return {"claims": n, "exposure": e, "no_claim": e - n, "hat": hat, "hat_shown": _r(hat, 4), "hat5": _r(hat, 5),
            "ll_hat": round(ll(hat), 1), "log10_lik": round(ll(hat) / math.log(10)),
            "curve": curve, "stops": stops, "tangents": tangents}


def ln_slope_demo():
    """The slope of ln x, measured with a small step: about 1/x."""
    rows = []
    for x in (1, 2, 4):
        step = 0.01 * x
        rise = _r(math.log(x + step) - math.log(x), 5)
        rows.append({"x": x, "step": round(step, 2), "rise": rise, "slope": _r(rise / step, 3),
                     "one_over": _r(1 / x, 3)})
    return rows


def bailey_pencil(rounds=4):
    """Bailey's iteration by hand, rounded as shown: frequencies to 5 decimals, car factors to 4.

    Cells a (0 older, 1 young), b (0 standard, 1 sports). Car factors start at 1.
    Each step records its denominators, its new factors and the four margins it predicts.
    """
    cells = tiny_book.CELLS
    groups = {"older": lambda c: c["a"] == 0, "young": lambda c: c["a"] == 1,
              "standard": lambda c: c["b"] == 0, "sports": lambda c: c["b"] == 1}
    actual = {g: sum(c["claims"] for c in cells if t(c)) for g, t in groups.items()}
    fa, fb, steps = [None, None], [1.0, 1.0], []

    def margins():
        mu = [c["exposure"] * fa[c["a"]] * fb[c["b"]] for c in cells]
        return {g: _r(sum(m for m, c in zip(mu, cells) if t(c)), 1) for g, t in groups.items()}

    for k in range(1, rounds + 1):
        den_a = [_r(sum(c["exposure"] * fb[c["b"]] for c in cells if c["a"] == i), 2) for i in (0, 1)]
        fa = [_r(actual[g] / d, 5) for g, d in zip(("older", "young"), den_a)]
        steps.append({"round": k, "kind": "age", "den": den_a, "factors": list(fa), "margins": margins()})
        den_b = [_r(sum(c["exposure"] * fa[c["a"]] for c in cells if c["b"] == j), 2) for j in (0, 1)]
        fb = [_r(actual[g] / d, 4) for g, d in zip(("standard", "sports"), den_b)]
        steps.append({"round": k, "kind": "car", "den": den_b, "factors": list(fb), "margins": margins(),
                      "base": _r(fa[0] * fb[0], 4), "young": _r(fa[1] / fa[0], 3), "sports": _r(fb[1] / fb[0], 3)})
    return {"actual": actual, "steps": steps}


def fitted_check():
    """Fitted claims from the final base (5 decimals) and factors (4 decimals) shown with them."""
    last = tiny_book.fit_figures()["bailey"][-1]
    rows = []
    for c in tiny_book.CELLS:
        rate = last["base"] * (last["rel_a"] if c["a"] else 1) * (last["rel_b"] if c["b"] else 1)
        rows.append({"exposure": c["exposure"], "claims": c["claims"], "fitted": _r(c["exposure"] * rate, 1)})
    mu_ys = tiny_book.model(tiny_book.CELLS)["mu"][3]
    return {"base": last["base"], "young": last["rel_a"], "sports": last["rel_b"], "cells": rows,
            "young_sports_extra": _r(tiny_book.CELLS[3]["claims"] / mu_ys, 3)}


def newton():
    """Newton's method on the slope N/lambda - E: lambda_new = lambda (2 - lambda E / N)."""
    total = tiny_book.raw_figures()["total"]
    n, e = total["claims"], total["exposure"]
    lam, steps = 0.06, []
    for _ in range(4):
        slope = n / lam - e
        nxt = _r(lam * (2 - lam * e / n), 4)
        steps.append({"from": lam, "slope": round(slope), "to": nxt})
        lam = nxt
    return {"start": 0.06, "steps": steps, "ratio": _r(e / n, 4)}


def irls():
    """IRLS on the Tiny Motor Book: the fit after 1, 2, 3 ... rounds (glm_fit.fit, max_iter=k)."""
    cells = tiny_book.CELLS
    x = [[1, c["a"], c["b"]] for c in cells]
    y = [c["claims"] for c in cells]
    shift = [math.log(c["exposure"]) for c in cells]
    rows = []
    for k in range(1, 5):
        r = fit("poisson", x, y, shift, None, 1e-30, k)
        rows.append({"round": k, "base": _r(math.exp(r["beta"][0]), 4),
                     "young": _r(math.exp(r["beta"][1]), 3), "sports": _r(math.exp(r["beta"][2]), 3)})
    return rows


def extra():
    return {"three": three_drivers(), "book": book(), "ln_slope": ln_slope_demo(),
            "bailey": bailey_pencil(), "fitted": fitted_check(), "newton": newton(), "irls": irls()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
