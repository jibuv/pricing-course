"""Reconcile tests for episode 10's figures: every figure agrees with the figures shown beside it."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep10  # noqa: E402

F = figures_ep10.extra()


class TestTinyResiduals(unittest.TestCase):
    def test_pearson_is_raw_over_root_as_shown(self):
        for c in F["tiny"]["residuals"]["cells"]:
            self.assertAlmostEqual(round(c["raw"] / c["root_fitted"], 2), c["pearson"], places=6)
            self.assertAlmostEqual(round(c["actual"] - c["fitted"], 1), c["raw"], places=6)

    def test_deviance_residual_steps_follow_from_the_numbers_shown(self):
        for c in F["tiny"]["residuals"]["cells"]:
            self.assertAlmostEqual(round(2 * (c["y_ln"] - c["raw"]), 3), c["unit_deviance"], places=6)
            self.assertAlmostEqual(abs(c["deviance_residual"]), round(math.sqrt(c["unit_deviance"]), 2), places=6)
            self.assertEqual(math.copysign(1, c["deviance_residual"]), math.copysign(1, c["raw"]))

    def test_corner_pattern(self):
        signs = [c["raw"] > 0 for c in F["tiny"]["residuals"]["cells"]]
        self.assertEqual(signs, [True, False, False, True])


class TestLorenz(unittest.TestCase):
    def test_strips_add_to_the_area_and_gini(self):
        lz = F["tiny"]["lorenz"]
        for s in lz["strips"]:
            self.assertAlmostEqual(round(s["width"] * s["mean_height"], 4), s["area"], places=6)
        self.assertAlmostEqual(round(sum(s["area"] for s in lz["strips"]), 4), lz["strip_total"], places=6)
        self.assertAlmostEqual(lz["strip_total"], 0.4201, places=6)

    def test_small_book_gini_is_one_minus_twice_the_area(self):
        for m in F["small"]["models"].values():
            for part in ("train", "test"):
                self.assertAlmostEqual(round(1 - 2 * m[part + "_area"], 3), m[part + "_gini"], places=6)


class TestSmallBook(unittest.TestCase):
    def test_split_is_every_fifth_policy(self):
        s = F["small"]["split"]
        self.assertEqual(s["test_policies"], s["policies"] // 5)
        self.assertEqual(s["train_policies"] + s["test_policies"], s["policies"])

    def test_dispersion_ratio_from_the_numbers_shown(self):
        d = F["small"]["dispersion"]
        self.assertEqual(d["df_resid"], d["cells"] - d["params"])
        self.assertAlmostEqual(round(d["pearson_chi2"] / d["df_resid"], 2), d["ratio"], places=6)

    def test_overfit_model_wins_on_training_and_loses_on_test(self):
        m = F["small"]["models"]
        self.assertLess(m["overfit"]["train_deviance"], m["new"]["train_deviance"])
        self.assertGreater(m["overfit"]["test_deviance"], m["new"]["test_deviance"])
        self.assertGreater(m["new"]["test_gini"], m["current"]["test_gini"])
        self.assertLess(m["new"]["test_deviance"], m["current"]["test_deviance"])

    def test_in_model_ae_is_one(self):
        for r in F["small"]["ae"]["new_by_driver_age"] + F["small"]["ae"]["current_by_driver_age"]:
            self.assertEqual(r["a_over_e"], 1.0)

    def test_deciles_hold_equal_exposure(self):
        ex = [d["exposure"] for d in F["small"]["lift"]]
        self.assertLess(max(ex) - min(ex), 5)


if __name__ == "__main__":
    unittest.main()
