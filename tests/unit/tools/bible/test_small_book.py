"""Tests for the Small Motor Book: the data are reproducible, the models recover the truth
where they should, and the planted lessons are really there."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import small_book  # noqa: E402
import small_book_sim  # noqa: E402
import seed_check  # noqa: E402

F = small_book.figures()


class TestData(unittest.TestCase):
    def test_reproducible_fingerprint(self):
        pol, clm = small_book_sim.simulate()
        self.assertEqual(len(pol), 50000)
        counts = {per: sum(1 for c in clm if c["peril"] == per) for per in small_book.PERILS}
        self.assertEqual(counts, {"od_partial": 2754, "od_total_loss": 204, "tp_property": 1821, "tp_injury": 150})

    def test_gamma_sampler_mean(self):
        d = small_book_sim.Draws(7)
        xs = [d.gamma(2.0, 500.0) for _ in range(40000)]
        self.assertAlmostEqual(sum(xs) / len(xs), 500.0, delta=10.0)

    def test_body_value_mix_rows_sum_to_one(self):
        for row in F["body_value_mix"].values():
            self.assertAlmostEqual(sum(row.values()), 1.0, delta=0.002)

    def test_total_pure_premium_is_the_sum_of_perils_shown(self):
        p = F["portfolio"]
        self.assertAlmostEqual(p["pure_premium_total"], sum(v["pure_premium"] for v in p["perils"].values()), places=6)


class TestRecovery(unittest.TestCase):
    def test_od_frequency_intervals_contain_the_truth_except_the_planted_interaction(self):
        rel, true = F["od_frequency"]["model"]["relativities"], F["od_frequency"]["true"]
        for name, r in rel.items():
            if name in ("body=sports", "driver_age=18-24"):
                continue  # pushed up by the young × sports interaction left out of the model
            self.assertLessEqual(r["low"], true[name], name)
            self.assertGreaterEqual(r["high"], true[name], name)

    def test_missing_interaction_pushes_sports_and_young_above_the_truth(self):
        rel, true = F["od_frequency"]["model"]["relativities"], F["od_frequency"]["true"]
        self.assertGreater(rel["body=sports"]["fitted"], true["body=sports"])
        self.assertGreater(rel["driver_age=18-24"]["fitted"], true["driver_age=18-24"])

    def test_seed_meets_the_written_criteria(self):
        self.assertEqual(seed_check.failures(F), [])

    def test_total_loss_rate_rises_with_vehicle_age(self):
        r = F["total_loss"]["rate_by_vehicle_age"]
        self.assertLess(r["0-2"], r["3-7"])
        self.assertLess(r["3-7"], r["8+"])


class TestThinData(unittest.TestCase):
    def test_bodily_injury_is_thin_and_its_intervals_are_wide(self):
        self.assertLess(F["portfolio"]["perils"]["tp_injury"]["claims"], 200)
        widths = [r["high"] / r["low"] for r in F["tp_injury"]["relativities"].values()]
        self.assertTrue(all(w > 2.0 for w in widths))

    def test_bodily_injury_intervals_still_contain_the_truth(self):
        t = small_book_sim.TRUE["bi_freq"]
        levels = small_book_sim.LEVELS
        for name, r in F["tp_injury"]["relativities"].items():
            factor, level = name.split("=")
            truth = t[factor][levels[factor].index(level)] / t[factor][levels[factor].index(small_book.BASE[factor])]
            self.assertLessEqual(r["low"], truth, name)
            self.assertGreaterEqual(r["high"], truth, name)


if __name__ == "__main__":
    unittest.main()
