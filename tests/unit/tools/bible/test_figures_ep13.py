"""Reconcile tests for episode 13's figures: products follow from the rounded numbers shown,
the compound Poisson arithmetic holds, and the lump at zero and profile likelihood stories hold."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep13  # noqa: E402
import rohan  # noqa: E402

F = figures_ep13.extra()


class TestEp13Figures(unittest.TestCase):
    def test_relativities_multiply_and_logs_add(self):
        for row in F["combine"]["rows"].values():
            self.assertEqual(round(row["frequency"] * row["severity"], 3), row["pure_premium"])
            self.assertAlmostEqual(row["ln_f"] + row["ln_s"], row["ln_sum"], places=4)
            self.assertEqual(row["exp_sum"], row["pure_premium"])
        self.assertLess(F["combine"]["rows"]["vehicle_age=8+"]["pure_premium"], 1)

    def test_perils_add_up(self):
        p = F["perils"]
        self.assertAlmostEqual(sum(r["pure_premium"] for r in p["rows"]), p["total"], places=2)
        for r in p["rows"]:
            self.assertEqual(round(r["frequency"] * r["severity"], 2), r["pure_premium"])

    def test_rohan_compound(self):
        r = F["rohan"]
        q = rohan.figures()
        self.assertEqual(r["mean"], q["lines"]["own_damage"])
        self.assertEqual(round(r["lambda"] * r["mu"], 2), r["mean"])
        self.assertEqual(r["ex2"], r["mu2"] + r["sigma2"])
        self.assertEqual(round(r["lambda"] * r["ex2"]), r["var"])
        self.assertEqual(round(math.sqrt(r["var"])), r["sd"])
        self.assertEqual(r["lines_sum"], q["pure_premium"])

    def test_lump_matches_poisson(self):
        lm = F["lump"]
        self.assertEqual(lm["zero"] + lm["claimed"], lm["policies"])
        self.assertEqual(sum(b["count"] for b in lm["bins"]) + lm["over"], lm["claimed"])
        self.assertLess(abs(lm["zero_share"] - lm["e_neg_lambda"]), 0.005)

    def test_profile_peaks_inside_grid(self):
        pr = F["profile"]
        grid = [g["p"] for g in pr["grid"]]
        self.assertTrue(grid[0] < pr["best"] < grid[-1])
        self.assertTrue(1.4 <= pr["best"] <= 1.7)


if __name__ == "__main__":
    unittest.main()
