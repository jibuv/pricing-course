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
    """Uses the template spine in tools/checks/spine.py: "example term" in episode 1,
    "later term" in episode 2. Update these when you replace the spine."""

    def test_flags_a_later_term(self):
        self.assertEqual(len(run("01-first.md", "Here is a later term.\n")), 1)

    def test_allows_terms_from_the_same_or_earlier_episodes(self):
        self.assertEqual(run("02-x.md", "An example term and a later term.\n"), [])

    def test_skips_the_hands_on_section(self):
        text = "# Scenes\nfine\n## Hands on to later episodes\nThe later term comes later.\n"
        self.assertEqual(run("01-x.md", text), [])


if __name__ == "__main__":
    unittest.main()
