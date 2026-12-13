"""Reconcile tests for episode 2's figures: every figure agrees with the figures shown beside it."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep02  # noqa: E402

F = figures_ep02.extra()


class TestJoin(unittest.TestCase):
    def test_sample_has_two_claimants_and_three_claims(self):
        s = F["join"]["sample"]
        self.assertEqual(len(s["rows"]), 6)
        self.assertEqual(sum(r["claims"] for r in s["rows"]), s["claims"])
        self.assertEqual(len(s["claim_rows"]), s["claims"])
        self.assertEqual(sum(1 for r in s["rows"] if r["claims"]), 2)

    def test_bug_frequency_from_shown_figures(self):
        b = F["join"]["book"]
        self.assertAlmostEqual(b["frequency_right"], round(b["claims"] / b["exposure"], 4))
        self.assertAlmostEqual(b["frequency_bug"], round(b["claims"] / b["claimant_exposure"], 4))
        self.assertEqual(b["policies"], b["claimant_policies"] + b["no_claim_policies"])


class TestEarned(unittest.TestCase):
    def test_days(self):
        e = F["earned"]
        self.assertEqual(sum(e["month_days"]), e["days_first"])
        self.assertEqual(e["days_first"] + e["days_second"], 365)
        self.assertAlmostEqual(e["earned_premium_first"] + e["earned_premium_second"], e["written"])


class TestTrend(unittest.TestCase):
    def test_fractional_powers_from_shown_parts(self):
        t = F["trend"]
        self.assertAlmostEqual(t["p15"], round(1.06 * t["root"], 4))
        self.assertAlmostEqual(t["decision"]["factor"], round(t["powers"][2] * t["root"], 4))
        self.assertAlmostEqual(t["decision"]["factor"], round(1.06 ** 2.5, 4))
        by = {h["t"]: h["factor"] for h in t["by_half"]}
        self.assertAlmostEqual(by[2.5], t["decision"]["factor"])
        self.assertAlmostEqual(by[1.5], t["p15"])


class TestTriangle(unittest.TestCase):
    def test_chain_from_shown_factors(self):
        tri = F["triangle"]
        f = [w["factor"] for w in tri["weighted"]]
        self.assertAlmostEqual(tri["to_ultimate"][0], round(f[0] * f[1] * f[2], 3))
        for r in tri["rows"]:
            self.assertAlmostEqual(r["ultimate"], round(r["incurred"] * r["to_ultimate"], 1))
            self.assertAlmostEqual(r["ibnr"], round(r["ultimate"] - r["incurred"], 1))
        self.assertAlmostEqual(tri["ibnr_total"], round(sum(r["ibnr"] for r in tri["rows"]), 1))

    def test_simple_average_differs(self):
        tri = F["triangle"]
        self.assertGreater(tri["simple"][0] - tri["weighted"][0]["factor"], 0.01)


class TestCapping(unittest.TestCase):
    def test_loading(self):
        c = F["capping"]
        self.assertEqual(c["capped_total"], sum(min(x, c["cap"]) for x in c["claims"]))
        self.assertAlmostEqual(c["loading"], round(c["total"] / c["capped_total"], 3))
        self.assertTrue(math.isclose(c["order"]["trended"], round(c["order"]["claim"] * c["order"]["factor"])))


class TestOnLevel(unittest.TestCase):
    def test_on_level(self):
        o = F["on_level"]
        self.assertAlmostEqual(o["on_level"], round(o["premium"] * o["factor"], 1))
        self.assertAlmostEqual(o["lr_final"], round(o["trended"] / o["on_level"], 3))


if __name__ == "__main__":
    unittest.main()
