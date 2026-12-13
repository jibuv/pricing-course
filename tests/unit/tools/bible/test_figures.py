"""Reconcile tests: every figure must agree with the numbers shown beside it.
Add one test per figure family you compute (e.g. a probability list sums to 1,
a total equals the sum of its parts as shown, rounded)."""
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))
import make_figures  # noqa: E402


class TestFigures(unittest.TestCase):
    def test_example_total_is_the_sum_of_the_areas_shown(self):
        figures = make_figures.example_figures()
        self.assertEqual(figures["total_area"], sum(row["area"] for row in figures["squares"]))


if __name__ == "__main__":
    unittest.main()
