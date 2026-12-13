"""Reconcile tests for episode 14's figures: the off-balance restores the old income, the gross
premium balances, and Rohan's tag follows line by line from the rounded figures before each line."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import figures_ep14  # noqa: E402
import rohan  # noqa: E402

F = figures_ep14.extra()


class TestEp14Figures(unittest.TestCase):
    def test_off_balance(self):
        ob = F["off_balance"]
        self.assertEqual(round(ob["old_base"] * ob["old_total"] / ob["new_total_at_old_base"], 2), ob["new_base"])
        self.assertLess(abs(ob["check_total"] - ob["old_total"]), 50)
        self.assertGreater(ob["cheaper_share"], 0.5)

    def test_gross_example_balances(self):
        g = F["gross"]
        self.assertEqual(g["gross"], 440.0)
        self.assertAlmostEqual(g["pure"] + g["fixed"] + g["variable_amount"] + g["profit_amount"], g["gross"], places=2)
        self.assertLess(g["on_top"], g["gross"])

    def test_rohan_tag(self):
        r = F["rohan"]
        q = rohan.figures()
        self.assertEqual(round(r["steps"][-1], 4), r["od_frequency"])
        self.assertEqual(round(r["severity_sum"], 0), r["od_severity"])
        self.assertEqual(round(r["od_frequency"] * r["od_severity"], 2), r["od"])
        self.assertEqual(round(r["od"] + r["pd"] + r["bi"] + r["large"], 2), r["pure"])
        self.assertEqual(round(r["top"] / r["plr"], 2), r["gross"])
        self.assertEqual(r["technical"], q["after_ncb"])
        self.assertAlmostEqual(r["pure"] + r["fixed"] + r["variable_amount"] + r["profit_amount"], r["gross"], places=2)
        self.assertGreater(r["technical"], r["quote"])


if __name__ == "__main__":
    unittest.main()
