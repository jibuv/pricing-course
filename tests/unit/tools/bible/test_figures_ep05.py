"""Reconcile tests for episode 5's figures: every number shown agrees with the
rounded numbers shown beside it, and the hand calculations land on the fit."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep05  # noqa: E402
import tiny_book  # noqa: E402


class TestFiguresEp05(unittest.TestCase):
    def setUp(self):
        self.f = figures_ep05.extra()

    def test_three_drivers_product_from_the_rounded_chances(self):
        t = self.f["three"]
        self.assertAlmostEqual(t["product"], round(t["p0"] * t["p1"] * t["p0"], 4), places=6)
        best = max(t["options"], key=lambda o: o["lik"])
        self.assertEqual(best["id"], "third")
        self.assertAlmostEqual(t["ln_sum"], t["ln_product"], places=3)

    def test_slope_is_zero_only_at_n_over_e(self):
        b = self.f["book"]
        self.assertEqual(b["hat_shown"], 0.1031)
        signs = [s["slope"] for s in b["stops"]]
        top = [s for s in b["stops"] if s["slope"] == 0]
        self.assertEqual(len(top), 1)
        self.assertTrue(all(v > 0 for v in signs[:signs.index(0)]))
        self.assertTrue(all(v < 0 for v in signs[signs.index(0) + 1:]))

    def test_pencil_bailey_matches_the_fit(self):
        rel = tiny_book.fit_figures()["relativities"]
        last = self.f["bailey"]["steps"][-1]
        self.assertEqual((last["base"], last["young"], last["sports"]), (rel["base"], rel["young"], rel["sports"]))
        self.assertEqual(last["margins"], {k: float(v) for k, v in self.f["bailey"]["actual"].items()})

    def test_each_step_balances_its_own_margins(self):
        actual = self.f["bailey"]["actual"]
        for step in self.f["bailey"]["steps"]:
            groups = ("older", "young") if step["kind"] == "age" else ("standard", "sports")
            for g in groups:
                self.assertAlmostEqual(step["margins"][g], actual[g], delta=0.15)

    def test_fitted_cells_match_the_bible(self):
        shown = [c["fitted"] for c in tiny_book.fit_figures()["cells"]]
        self.assertEqual([c["fitted"] for c in self.f["fitted"]["cells"]], shown)

    def test_newton_steps_follow_from_the_rounded_guess(self):
        n = self.f["newton"]
        lam = n["start"]
        for step in n["steps"]:
            self.assertEqual(step["from"], lam)
            lam = step["to"]
        self.assertEqual(lam, self.f["book"]["hat_shown"])


if __name__ == "__main__":
    unittest.main()
