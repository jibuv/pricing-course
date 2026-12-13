"""Reconcile tests for episode 8's figures: every figure agrees with the rounded figures shown beside it."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep08  # noqa: E402
import rohan  # noqa: E402

FIG = figures_ep08.extra()


class TestFiguresEp08(unittest.TestCase):
    def test_peril_total_is_the_sum_of_the_parts_shown(self):
        p = FIG["perils"]
        for row in p["rows"]:
            self.assertAlmostEqual(row["pure_premium"], round(row["frequency"] * row["severity"], 2), places=6)
        self.assertAlmostEqual(p["total"], round(sum(r["pure_premium"] for r in p["rows"]), 2), places=6)
        self.assertEqual(p["od_claims"], 2958)

    def test_salvage_yard_crosses_the_line_once(self):
        y = FIG["yard"]
        flags = [s["total_loss"] for s in y["stops"]]
        self.assertEqual(flags, sorted(flags))
        s = y["stops"][y["first_total_loss"]]
        self.assertGreater(y["repair"], s["line"])
        self.assertLessEqual(y["repair"], y["stops"][y["first_total_loss"] - 1]["line"])
        self.assertEqual(s["net_total_loss"], s["idv"] - s["salvage"])

    def test_trap_numbers(self):
        t = FIG["trap"]
        self.assertEqual((t["p0"], t["p1"], t["odds_ratio"], t["prob_ratio"]), (0.083, 0.182, 2.46, 2.19))
        self.assertEqual(t["half"]["p_new"], t["half"]["p_new_from_eta"])

    def test_two_cars_and_rohan_add_up(self):
        new, old = FIG["two_cars"]["cars"]
        for c in (new, old):
            self.assertAlmostEqual(c["eta"], round(sum(b for _, b in c["terms"]), 3), places=6)
            self.assertEqual(c["severity"], c["tl_part"] + c["partial_part"])
        self.assertGreater(old["p_total_loss"], new["p_total_loss"])
        self.assertGreater(new["severity"], old["severity"])
        r = rohan.od_severity()
        self.assertEqual(FIG["rohan"]["tl_part"] + FIG["rohan"]["partial_part"], r["severity"])

    def test_checks(self):
        c = FIG["checks"]
        self.assertTrue(0.5 < c["auc"] < 1)
        self.assertEqual(c["points"][-1], {"fpr": 1.0, "tpr": 1.0})
        self.assertEqual(sum(g["claims"] for g in c["calibration"]), c["positives"] + c["negatives"])
        self.assertEqual(sum(g["total_losses"] for g in c["calibration"]), c["positives"])
        self.assertTrue(math.isclose(c["mean_predicted"], c["mean_actual"], abs_tol=1e-4))


if __name__ == "__main__":
    unittest.main()
