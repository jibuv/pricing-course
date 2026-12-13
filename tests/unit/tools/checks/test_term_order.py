"""Tests for tools/checks/term_order.py."""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "checks"))
from term_order import check, patterns  # noqa: E402


def run(name, text):
    folder = tempfile.mkdtemp()
    path = os.path.join(folder, name)
    with open(path, "w") as handle:
        handle.write(text)
    return check(path, patterns())


class TermOrderTest(unittest.TestCase):
    """Uses the course spine: "pure premium" is introduced in episode 1, "deviance" in 9."""

    def test_flags_a_later_term(self):
        self.assertEqual(len(run("01-first.md", "Here the deviance drops.\n")), 1)

    def test_allows_terms_from_the_same_or_earlier_episodes(self):
        self.assertEqual(run("09-x.md", "A pure premium and a deviance.\n"), [])

    def test_skips_the_hands_on_section(self):
        text = "# Scenes\nfine\n## Hands on to later episodes\nThe deviance comes later.\n"
        self.assertEqual(run("01-x.md", text), [])


if __name__ == "__main__":
    unittest.main()
