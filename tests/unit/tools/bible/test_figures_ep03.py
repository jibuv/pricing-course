"""Reconcile tests for episode 3's figures: every number shown agrees with the
rounded numbers shown beside it."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep03  # noqa: E402

F = figures_ep03.extra()


class TestFiguresEp03(unittest.TestCase):
    def test_table_chances_add_to_one_and_moments_follow(self):
        t = F["table"]
        self.assertAlmostEqual(sum(t["p"]), 1.0)
        self.assertAlmostEqual(t["mean"], sum(t["xp"]))
        self.assertAlmostEqual(t["ex2"], sum(t["x2p"]))
        self.assertAlmostEqual(t["var"], round(t["ex2"] - t["mean_sq"], 4))
        self.assertAlmostEqual(t["dev_sum"], t["var"])
        self.assertAlmostEqual(t["sd"], round(math.sqrt(t["var"]), 3))

    def test_power_and_log_checks_agree_as_shown(self):
        e = F["e"]
        h = e["exp_neg_half"]
        self.assertEqual(h["product"], round(h["value"] * h["value"], 4))
        self.assertEqual(h["product"], h["exp_neg_sum"])
        self.assertAlmostEqual(e["ln2"] + e["ln3"], e["ln6"])

    def test_poisson_at_lambda_shown(self):
        p = F["poisson"]
        self.assertEqual(p["p_show"], [0.905, 0.09, 0.0045])
        self.assertEqual(round(p["lam"] * p["e_neg"], 3), p["p_show"][1])
        self.assertAlmostEqual(p["at_least_one"], round(1 - p["e_neg"], 4))
        self.assertEqual(sum(p["per_1000"]), 1000)
        self.assertAlmostEqual(p["mean_check"], p["lam"])
        self.assertAlmostEqual(p["var_check"], p["lam"])

    def test_half_year_product_is_full_year(self):
        h = F["half"]
        self.assertEqual(h["product"], h["e_full"])

    def test_book_counts_reconcile(self):
        b = F["book"]
        self.assertEqual(sum(b["counts"]), b["policies"])
        self.assertEqual(sum(k * c for k, c in zip(b["k"], b["counts"])), b["claims"])
        self.assertEqual(round(b["claims"] / b["policies"], 4), b["mean"])
        self.assertAlmostEqual(b["var"], round(b["ex2"] - b["mean_sq"], 4))
        self.assertGreater(b["var"], b["mean"])
        self.assertEqual(sum(b["poisson_expected"]), b["policies"])

    def test_mixture_is_overdispersed_and_matched(self):
        m = F["mix"]
        self.assertAlmostEqual(m["ex2"], (m["ex2_careful"] + m["ex2_risky"]) / 2)
        self.assertAlmostEqual(m["var"], m["ex2"] - m["mean_sq"])
        self.assertGreater(m["var"], m["mean"])
        self.assertAlmostEqual(m["nb_check"], m["var"])
        self.assertAlmostEqual(round(m["mean"] + m["mean_sq"] / m["nb_k"], 4), m["var"])

    def test_bernoulli_and_binomial(self):
        y = F["yes_no"]
        self.assertAlmostEqual(y["var"], round(y["p"] * y["q"], 4))
        self.assertAlmostEqual(sum(y["binom"]["probs"]), 1.0)
        self.assertAlmostEqual(y["binom"]["probs"][1], 3 * 0.1 * 0.9 * 0.9)

    def test_claim_sizes_reconcile(self):
        s = F["sizes"]
        self.assertEqual(sum(s["bins"]), s["claims"])
        self.assertEqual(round(s["sd"] / s["mean"], 3), s["cv"])
        self.assertEqual(round(1 / s["cv"] ** 2, 2), s["alpha"])
        self.assertEqual(round(s["alpha"] * s["theta"]), s["mean"])
        self.assertEqual(s["one_to_three"], s["bins"][1] + s["bins"][2])

    def test_gamma_spread_doubles(self):
        lo, hi = F["spread"]["rows"]
        self.assertEqual(round(F["spread"]["cv"] * lo["mean"]), lo["sd"])
        self.assertEqual(round(F["spread"]["cv"] * hi["mean"]), hi["sd"])


if __name__ == "__main__":
    unittest.main()
