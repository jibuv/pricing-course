"""Reconcile tests for the Tiny Motor Book: every figure agrees with the figures shown beside it."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import tiny_book  # noqa: E402

F = tiny_book.figures()


class TestRaw(unittest.TestCase):
    def test_pure_premium_is_frequency_times_severity_as_shown(self):
        for c in F["raw"]["cells"]:
            self.assertAlmostEqual(c["frequency"] * c["severity"], c["pure_premium"], places=6)

    def test_totals_are_sums_of_cells(self):
        t = F["raw"]["total"]
        for field in ("exposure", "claims", "cost"):
            self.assertEqual(t[field], sum(c[field] for c in F["raw"]["cells"]))

    def test_simple_mean_differs_from_portfolio_frequency(self):
        t = F["raw"]["total"]
        self.assertGreater(t["simple_mean_of_cell_frequencies"] - t["frequency"], 0.01)


class TestFit(unittest.TestCase):
    def test_margins_balance(self):
        for m in F["fit"]["margins"]:
            self.assertAlmostEqual(m["actual"], m["fitted"], places=6)

    def test_cell_fits_shown_add_up_to_the_margins_shown(self):
        cells = {c["cell"]: c["fitted"] for c in F["fit"]["cells"]}
        margins = {m["group"]: m["fitted"] for m in F["fit"]["margins"]}
        self.assertAlmostEqual(cells["older_standard"] + cells["older_sports"], margins["older"], places=6)
        self.assertAlmostEqual(cells["young_standard"] + cells["young_sports"], margins["young"], places=6)
        self.assertAlmostEqual(cells["older_standard"] + cells["young_standard"], margins["standard"], places=6)
        self.assertAlmostEqual(cells["older_sports"] + cells["young_sports"], margins["sports"], places=6)

    def test_shown_frequency_is_the_product_of_shown_relativities(self):
        r = F["fit"]["relativities"]
        ys = F["fit"]["cells"][3]
        self.assertEqual(ys["frequency_shown"], round(r["base"] * r["young"] * r["sports"], 4))

    def test_bailey_settles_on_the_fit(self):
        last, r = F["fit"]["bailey"][-1], F["fit"]["relativities"]
        self.assertEqual(round(last["rel_a"], 3), r["young"])
        self.assertEqual(round(last["rel_b"], 3), r["sports"])


class TestLessons(unittest.TestCase):
    def test_interaction_not_significant_as_is_but_significant_at_10x(self):
        x1, x10 = F["lr_test"]["x1"], F["lr_test"]["x10"]
        self.assertLess(x1["deviance_drop"], 3.84)
        self.assertLess(x1["aic_main"], x1["aic_interaction"])
        self.assertGreater(x10["deviance_drop"], 3.84)
        self.assertGreater(x10["aic_main"], x10["aic_interaction"])

    def test_gini_from_shown_area(self):
        g = F["gini"]
        self.assertEqual(g["gini"], round(1 - 2 * g["area"], 3))
        self.assertEqual(g["points"][-1], {"exposure_share": 1.0, "claims_share": 1.0})

    def test_off_balance_new_base_from_shown_totals(self):
        o = F["off_balance"]
        self.assertEqual(o["new_base"], round(o["old_tariff"]["base"] * o["old_total"] / o["new_total_at_old_base"], 2))


if __name__ == "__main__":
    unittest.main()
