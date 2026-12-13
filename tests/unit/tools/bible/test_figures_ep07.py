"""Reconcile tests for episode 7's figures: weighted policy fit matches the per-claim fit,
totals agree with their parts, and loadings come from the totals shown."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep07  # noqa: E402
import rohan  # noqa: E402
import small_book  # noqa: E402


class TestFiguresEp07(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.f = figures_ep07.extra()

    def test_weighted_policy_fit_equals_per_claim_fit(self):
        claim_fit = small_book.partial_severity_model()
        pf = self.f["policy_fit"]
        self.assertEqual(pf["base"], claim_fit["base_severity"])
        for key, rel in claim_fit["relativities"].items():
            self.assertEqual(pf["relativities"][key]["fitted"], rel["fitted"])

    def test_claim_counts_add_up(self):
        pf = self.f["policy_fit"]
        self.assertEqual(sum(int(k) * v for k, v in pf["claim_counts"].items()), pf["claims"])
        self.assertEqual(sum(pf["claim_counts"].values()), pf["policies_with_claims"])

    def test_true_relativities_inside_their_ranges(self):
        rel = small_book.partial_severity_model()["relativities"]
        for key, r in rel.items():
            self.assertTrue(r["low"] <= self.f["true_sev"][key] <= r["high"], key)

    def test_ten_claim_loadings_from_totals_shown(self):
        ten = self.f["ten"]
        self.assertEqual(ten["total"], sum(ten["claims"]))
        for c in ten["caps"]:
            self.assertEqual(c["capped_total"], sum(min(x, c["cap"]) for x in ten["claims"]))
            self.assertEqual(c["loading"], round(ten["total"] / c["capped_total"], 3))
        best = next(c for c in ten["caps"] if c["cap"] == ten["best_cap"])
        below = next(c for c in ten["caps"] if c["cap"] == ten["best_cap"] - 1000)
        self.assertLess(best["loading"], ten["limit"])
        self.assertGreaterEqual(below["loading"], ten["limit"])

    def test_injury_cap_matches_rohan(self):
        inj = self.f["injury"]
        self.assertEqual(inj["cap"], 100000)
        self.assertEqual(inj["lev"], rohan.portfolio_bits()["bi_capped_severity"])
        self.assertEqual(inj["over_cap"], rohan.portfolio_bits()["bi_claims_over_cap"])
        self.assertEqual(inj["loading"], round(inj["total"] / inj["capped_total"], 4))

    def test_trend_then_cap(self):
        t = self.f["trend"]
        self.assertEqual(t["trended"], round(t["claim"] * t["factor"]))
        self.assertEqual(t["right"], t["cap"])
        self.assertGreater(t["wrong"], t["cap"])


if __name__ == "__main__":
    unittest.main()
