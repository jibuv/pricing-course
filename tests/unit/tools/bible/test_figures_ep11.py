"""Reconcile tests for episode 11's figures: every figure agrees with the rounded numbers
shown beside it, and the penalised fit reduces to the ordinary fit at λ = 0."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep11  # noqa: E402
import small_book  # noqa: E402

FIG = figures_ep11.extra()


class TestFiguresEp11(unittest.TestCase):
    def test_combined_relativity_is_the_product_of_the_factors_shown(self):
        import rohan
        f = rohan.figures()["od_frequency"]["factors"]
        self.assertEqual(FIG["combined"]["with"], round(f["driver_age=18-24"] * f["body=sports"] * f["young_x_sports"], 3))

    def test_merged_band_adds_claims_and_exposure(self):
        b = FIG["banding"]
        bands = b["bands"]
        self.assertEqual(b["young"]["claims"], bands[0]["claims"] + bands[1]["claims"])
        self.assertAlmostEqual(b["old"]["frequency"], round(b["old"]["claims"] / b["old"]["exposure"], 4))

    def test_spline_example_uses_the_rounded_coefficients(self):
        s = FIG["spline"]
        h, e = s["hinge"], s["example"]
        eta = h["a"] + h["b"] * e["age"] + h["c"] * max(0, e["age"] - s["knot"])
        self.assertAlmostEqual(e["eta"], round(eta, 3))
        self.assertAlmostEqual(e["frequency"], round(math.exp(e["eta"]), 4))

    def test_credibility_blends_from_the_rounded_z(self):
        c = FIG["credibility"]
        self.assertEqual(c["full"], 1082)
        for t in c["table"]:
            self.assertAlmostEqual(t["z"], round(min(1, math.sqrt(t["n"] / c["full"])), 2))
            self.assertAlmostEqual(t["blend"], round(t["z"] * c["own"] + (1 - t["z"]) * c["book"], 4))

    def test_territory_smoothing_matches_its_top_and_bottom(self):
        for a in FIG["territory"]["areas"]:
            self.assertAlmostEqual(a["smoothed"], round(a["top"] / a["bottom"], 4))

    def test_ridge_at_zero_is_the_ordinary_fit(self):
        plain = small_book.figures()["tp_injury"]["relativities"]
        for k, v in FIG["regularisation"]["ridge"][0]["rel"].items():
            self.assertAlmostEqual(v, plain[k]["fitted"], places=3)

    def test_ridge_shrinks_towards_one_as_lambda_grows(self):
        path = [abs(math.log(r["rel"]["driver_age=18-24"])) for r in FIG["regularisation"]["ridge"]]
        self.assertEqual(path, sorted(path, reverse=True))

    def test_cross_validation_picks_the_lowest_held_out_deviance(self):
        r = FIG["regularisation"]
        self.assertEqual(r["best_lam"], min(r["cv"], key=lambda c: c["deviance"])["lam"])


if __name__ == "__main__":
    unittest.main()
