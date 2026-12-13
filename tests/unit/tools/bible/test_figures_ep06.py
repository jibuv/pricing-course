"""Reconcile tests for episode 6's figures: every product shown follows from the rounded
numbers shown beside it, rebasing leaves predictions unchanged, and the stories hold."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep06  # noqa: E402

F = figures_ep06.extra()


class TestEp06Figures(unittest.TestCase):
    def test_rohan_from_shown_factors(self):
        r = F["rohan"]
        self.assertEqual(round(r["base"] * r["age"] * r["body"] * r["location"], 4), r["frequency"])
        self.assertEqual(round(r["steps"][-1], 4), r["frequency"])

    def test_second_car(self):
        c = F["second_car"]
        rate = c["base"]
        for v in c["factors"]:
            rate *= v
        self.assertEqual(round(rate, 4), c["rate"])
        self.assertEqual(round(c["exposure"] * c["rate"], 4), c["expected"])

    def test_rebasing_keeps_predictions(self):
        rb = F["rebasing"]
        self.assertTrue(rb["agree"])
        for body, rel in rb["new"].items():
            self.assertEqual(round(rb["base_new"] * rel, 4), rb["pred_old"][body])

    def test_one_way_double_counts_on_tiny_book(self):
        t = F["tiny"]
        self.assertGreater(t["one_way"]["young"], t["model"]["young"])
        self.assertGreater(t["one_way"]["sports"], t["model"]["sports"])
        self.assertGreater(t["sports_share"]["young"], t["sports_share"]["older"])
        self.assertEqual(round(t["one_way"]["young"] * t["one_way"]["sports"], 3), t["one_way_product"])

    def test_simpson_reverses(self):
        s = F["simpson"]
        self.assertGreater(s["A"]["all"]["frequency"], s["B"]["all"]["frequency"])
        self.assertLess(s["A"]["young"]["frequency"], s["B"]["young"]["frequency"])
        self.assertLess(s["A"]["older"]["frequency"], s["B"]["older"]["frequency"])

    def test_value_band_confounded_by_body(self):
        f = F["five"]
        over = f["value_band"]["over_40k"]
        self.assertTrue(over["low"] <= 1 <= over["high"])
        self.assertGreater(f["one_way_value_band"][2]["relativity"], over["high"])

    def test_grouped_equals_policy_level(self):
        g = F["grouped"]
        self.assertEqual(g["policy"], g["grouped"])
        self.assertLess(g["max_beta_gap"], 1e-8)

    def test_plant_above_truth_but_inside(self):
        for k in ("body=sports", "driver_age=18-24"):
            p = F["plant"][k]
            self.assertGreater(p["fitted"], p["true"])
            self.assertTrue(p["low"] <= p["true"] <= p["high"])


if __name__ == "__main__":
    unittest.main()
