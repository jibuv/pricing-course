"""Reconcile tests for Rohan's quote: each line follows from the rounded figures before it."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import rohan  # noqa: E402

Q = rohan.figures()


class TestQuote(unittest.TestCase):
    def test_frequency_is_the_product_of_shown_factors(self):
        f = Q["od_frequency"]
        value = f["base"]
        for v in f["factors"].values():
            value *= v
        self.assertEqual(f["frequency"], round(value, 4))

    def test_lines_from_shown_figures(self):
        s, L, b = Q["od_severity"], Q["lines"], Q["portfolio"]
        self.assertEqual(s["severity"], round(s["p_total_loss"] * s["total_loss_cost"] + (1 - s["p_total_loss"]) * s["partial_severity"], 0))
        self.assertEqual(L["own_damage"], round(Q["od_frequency"]["frequency"] * s["severity"], 2))
        self.assertEqual(L["tp_property"], round(Q["tp_property_frequency"]["frequency"] * b["pd_severity"], 2))
        self.assertEqual(Q["tp_injury_frequency"], round(Q["tp_property_frequency"]["frequency"] * b["bi_to_pd_ratio"], 5))
        self.assertEqual(L["tp_injury"], round(Q["tp_injury_frequency"] * b["bi_capped_severity"], 2))

    def test_pure_gross_and_final(self):
        self.assertAlmostEqual(Q["pure_premium"], sum(Q["lines"].values()), places=6)
        e = Q["expenses"]
        self.assertEqual(Q["gross"], round((Q["pure_premium"] + e["fixed"]) / (1 - e["variable"] - e["profit"]), 2))
        self.assertEqual(Q["final_price"], round(min(max(Q["after_ncb"], Q["band"]["floor"]), Q["band"]["cap"]), 0))

    def test_the_cap_binds_for_rohan(self):
        self.assertGreater(Q["after_ncb"], Q["band"]["cap"])
        self.assertEqual(Q["final_price"], Q["band"]["cap"])


if __name__ == "__main__":
    unittest.main()
