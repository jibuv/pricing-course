"""Tests for the plain-Python GLM fits. Reference values were computed with statsmodels 0.14
(Poisson, Tiny Motor Book, offset ln exposure) or follow from exact results."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import glm_fit  # noqa: E402
from linalg import inverse, matmul, solve  # noqa: E402

CELLS = [  # older/young (a) × standard/sports (b)
    {"a": 0, "b": 0, "exposure": 2000, "claims": 160},
    {"a": 0, "b": 1, "exposure": 500, "claims": 52},
    {"a": 1, "b": 0, "exposure": 600, "claims": 72},
    {"a": 1, "b": 1, "exposure": 400, "claims": 77},
]
X = [[1, c["a"], c["b"]] for c in CELLS]
Y = [c["claims"] for c in CELLS]
OFF = [math.log(c["exposure"]) for c in CELLS]


class TestLinalg(unittest.TestCase):
    def test_solve_and_inverse(self):
        a = [[4.0, 1.0], [2.0, 3.0]]
        self.assertEqual([round(v, 10) for v in solve(a, [1.0, 2.0])], [0.1, 0.6])
        ident = matmul(a, inverse(a))
        self.assertAlmostEqual(ident[0][0], 1.0)
        self.assertAlmostEqual(ident[0][1], 0.0)

    def test_aliased_columns_are_refused(self):
        with self.assertRaises(ValueError):
            solve([[1.0, 2.0], [2.0, 4.0]], [1.0, 2.0])


class TestPoisson(unittest.TestCase):
    def test_matches_statsmodels_on_the_tiny_book(self):
        r = glm_fit.fit("poisson", X, Y, offset=OFF)
        rel = [math.exp(b) for b in r["beta"]]
        self.assertAlmostEqual(rel[0], 0.077967, places=5)
        self.assertAlmostEqual(rel[1], 1.626047, places=5)
        self.assertAlmostEqual(rel[2], 1.438217, places=5)
        self.assertAlmostEqual(r["deviance"], 0.851506, places=5)
        for got, want in zip(r["se"], [0.074888, 0.109880, 0.112886]):
            self.assertAlmostEqual(got, want, places=5)

    def test_balance_property(self):
        r = glm_fit.fit("poisson", X, Y, offset=OFF)
        for col in (1, 2):
            for level in (0, 1):
                rows = [i for i in range(4) if X[i][col] == level]
                self.assertAlmostEqual(sum(Y[i] for i in rows), sum(r["mu"][i] for i in rows), places=6)

    def test_bailey_reaches_the_same_answer(self):
        last = glm_fit.bailey(CELLS, 60)[-1]
        r = glm_fit.fit("poisson", X, Y, offset=OFF)
        self.assertAlmostEqual(last["base"], math.exp(r["beta"][0]), places=8)
        self.assertAlmostEqual(last["rel_a"], math.exp(r["beta"][1]), places=8)
        self.assertAlmostEqual(last["rel_b"], math.exp(r["beta"][2]), places=8)


class TestGammaAndBinomial(unittest.TestCase):
    def test_gamma_saturated_fit_gives_weighted_group_means(self):
        x = [[1, 0], [1, 0], [1, 1], [1, 1]]
        y, w = [1000.0, 3000.0, 2000.0, 6000.0], [3, 1, 1, 1]
        r = glm_fit.fit("gamma", x, y, weights=w)
        self.assertAlmostEqual(math.exp(r["beta"][0]), (3 * 1000 + 3000) / 4, places=6)
        self.assertAlmostEqual(math.exp(r["beta"][1]), 4000 / 1500, places=6)

    def test_binomial_slope_is_the_log_odds_ratio(self):
        # group 0: 2 of 10 total losses; group 1: 5 of 10
        x = [[1, 0]] * 10 + [[1, 1]] * 10
        y = [1] * 2 + [0] * 8 + [1] * 5 + [0] * 5
        r = glm_fit.fit("binomial", x, y)
        self.assertAlmostEqual(r["beta"][0], math.log(2 / 8), places=6)
        self.assertAlmostEqual(r["beta"][1], math.log((5 / 5) / (2 / 8)), places=6)


if __name__ == "__main__":
    unittest.main()
