"""glm_fit.py: GLM fits in plain Python (standard library only), for the course figures.

Families: "poisson" (log link), "gamma" (log link), "binomial" (logit link). Fitted by IRLS,
the method episode 5 teaches. Also Bailey's minimum-bias iteration for two factors, which the
learner does by hand in episode 5 and which reaches the same answer as the Poisson fit.
"""
import math

from linalg import inverse, matvec, solve

FAMILIES = ("poisson", "gamma", "binomial")


def _inv_link(family, eta):
    if family == "binomial":
        return 1.0 / (1.0 + math.exp(-eta))
    return math.exp(eta)


def _link(family, mu):
    if family == "binomial":
        return math.log(mu / (1.0 - mu))
    return math.log(mu)


def _variance(family, mu):
    return {"poisson": mu, "gamma": mu * mu, "binomial": mu * (1.0 - mu)}[family]


def _dmu_deta(family, mu):
    return mu * (1.0 - mu) if family == "binomial" else mu


def unit_deviance(family, y, mu):
    """One observation's contribution to the deviance (before its weight)."""
    if family == "poisson":
        return 2.0 * ((y * math.log(y / mu) if y > 0 else 0.0) - (y - mu))
    if family == "gamma":
        return 2.0 * (-math.log(y / mu) + (y - mu) / mu)
    a = y * math.log(y / mu) if y > 0 else 0.0
    b = (1 - y) * math.log((1 - y) / (1 - mu)) if y < 1 else 0.0
    return 2.0 * (a + b)


def poisson_loglik(y, mu):
    """Poisson log-likelihood of counts y with means mu (used for AIC)."""
    return sum(k * math.log(m) - m - math.lgamma(k + 1) for k, m in zip(y, mu))


def fit(family, x, y, offset=None, weights=None, tol=1e-12, max_iter=100):
    """Fit a GLM by iteratively reweighted least squares.

    x: design matrix (list of rows, first column usually 1 for the intercept).
    y: responses. offset: added to the linear predictor (e.g. ln exposure).
    weights: prior weights (e.g. claim counts in a severity model).
    Returns beta, se, mu, deviance, phi, df_resid, iterations.
    """
    if family not in FAMILIES:
        raise ValueError("unknown family " + family)
    n, p = len(y), len(x[0])
    off = offset or [0.0] * n
    pw = weights or [1.0] * n
    if family == "poisson":
        mu = [yi + 0.1 for yi in y]
    elif family == "binomial":
        mu = [(yi + 0.5) / 2.0 for yi in y]
    else:
        mu = list(y)
    eta = [_link(family, m) for m in mu]
    beta, dev_old = [0.0] * p, None
    for iteration in range(1, max_iter + 1):
        d = [_dmu_deta(family, m) for m in mu]
        w = [pw[i] * d[i] ** 2 / _variance(family, mu[i]) for i in range(n)]
        z = [eta[i] - off[i] + (y[i] - mu[i]) / d[i] for i in range(n)]
        xtwx = [[sum(w[k] * x[k][i] * x[k][j] for k in range(n)) for j in range(p)] for i in range(p)]
        xtwz = [sum(w[k] * x[k][i] * z[k] for k in range(n)) for i in range(p)]
        beta = solve(xtwx, xtwz)
        eta = [e + o for e, o in zip(matvec(x, beta), off)]
        mu = [_inv_link(family, e) for e in eta]
        dev = sum(pw[i] * unit_deviance(family, y[i], mu[i]) for i in range(n))
        if dev_old is not None and abs(dev - dev_old) <= tol * (abs(dev) + 1e-9):
            break
        dev_old = dev
    d = [_dmu_deta(family, m) for m in mu]
    w = [pw[i] * d[i] ** 2 / _variance(family, mu[i]) for i in range(n)]
    xtwx = [[sum(w[k] * x[k][i] * x[k][j] for k in range(n)) for j in range(p)] for i in range(p)]
    df_resid = n - p
    phi = 1.0
    if family == "gamma" and df_resid > 0:
        phi = sum(pw[i] * (y[i] - mu[i]) ** 2 / _variance(family, mu[i]) for i in range(n)) / df_resid
    cov = inverse(xtwx)
    se = [math.sqrt(phi * cov[i][i]) for i in range(p)]
    return {"beta": beta, "se": se, "mu": mu, "deviance": dev, "phi": phi,
            "df_resid": df_resid, "iterations": iteration}


def bailey(cells, iterations):
    """Bailey's minimum-bias iteration for two factors (levels 0/1 each).

    cells: dicts with keys a, b (levels), exposure, claims.
    Returns one dict per iteration: base, rel_a (level 1 of a), rel_b (level 1 of b).
    """
    fb, history = [1.0, 1.0], []
    for _ in range(iterations):
        fa = [sum(c["claims"] for c in cells if c["a"] == i)
              / sum(c["exposure"] * fb[c["b"]] for c in cells if c["a"] == i) for i in (0, 1)]
        fb = [sum(c["claims"] for c in cells if c["b"] == j)
              / sum(c["exposure"] * fa[c["a"]] for c in cells if c["b"] == j) for j in (0, 1)]
        history.append({"base": fa[0] * fb[0], "rel_a": fa[1] / fa[0], "rel_b": fb[1] / fb[0]})
    return history
