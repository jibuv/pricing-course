"""Reconcile tests for episode 9's figures: the deviance sum, log-likelihood gaps, AIC and BIC
follow from the rounded numbers shown, agree with tiny_book's own test, and the re-simulation
leaves the Small Motor Book's cache as it found it."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep09  # noqa: E402
import small_book  # noqa: E402
import tiny_book  # noqa: E402

F = figures_ep09.extra()


class TestEp09Figures(unittest.TestCase):
    def test_deviance_from_shown_terms(self):
        d = F["deviance"]
        self.assertAlmostEqual(sum(r["term"] for r in d["rows"]), d["sum_terms"], places=6)
        self.assertEqual(round(2 * d["sum_terms"], 2), d["deviance"])
        self.assertEqual(d["deviance"], 0.85)
        for r in d["rows"]:
            self.assertEqual(round(r["y_ln"] - r["y_minus_mu"], 3), r["term"])
            self.assertGreaterEqual(r["term"], 0)

    def test_matches_tiny_book_test(self):
        for key, scale in (("x1", 1), ("x10", 10)):
            ours, theirs = F[key], tiny_book.lr_test(tiny_book.cells(scale))
            self.assertEqual(ours["drop"], theirs["deviance_drop"])
            self.assertEqual(ours["p_value"], theirs["p_value"])
            self.assertEqual(ours["aic_simple"], theirs["aic_main"])
            self.assertEqual(ours["aic_bigger"], theirs["aic_interaction"])

    def test_scores_from_shown_numbers(self):
        for key in ("x1", "x10"):
            s = F[key]
            self.assertEqual(round(s["minus2_simple"] + 2 * s["k_simple"], 2), s["aic_simple"])
            self.assertEqual(round(s["minus2_bigger"] + 2 * s["k_bigger"], 2), s["aic_bigger"])
            self.assertEqual(round(s["minus2_simple"] + s["k_simple"] * s["ln_n"], 2), s["bic_simple"])
            self.assertEqual(round(s["minus2_bigger"] + s["k_bigger"] * s["ln_n"], 2), s["bic_bigger"])
        x1 = F["x1"]
        self.assertEqual(round(2 * (x1["loglik_bigger"] - x1["loglik_simple"]), 2), x1["drop"])

    def test_intervals_from_shown_numbers(self):
        for ci in F["intervals"].values():
            self.assertEqual(round(math.exp(ci["ln_low"]), 2), ci["low"])
            self.assertEqual(round(math.exp(ci["ln_high"]), 2), ci["high"])
            self.assertEqual(round(ci["beta"] / ci["se"], 2), ci["z"])
        one = F["single"]["x1"]
        self.assertEqual(one["se"], round(1 / one["root_n"], 4))
        self.assertEqual(round(math.exp(one["ln_low"]), 4), one["low"])

    def test_resimulation(self):
        r = F["resim"]
        self.assertEqual(r["count"], 20)
        self.assertEqual(r["misses"], sum(1 for x in r["runs"] if x["miss"]))
        # the re-simulation must leave the real book (seed 2033) in place afterwards
        self.assertEqual(small_book.frequency_model(figures_ep09.OD, figures_ep09.OD_FACTORS)["deviance"], F["factor_test"]["deviance_with"])
        self.assertLessEqual(r["tally"]["misses"], r["tally"]["intervals"])


if __name__ == "__main__":
    unittest.main()
