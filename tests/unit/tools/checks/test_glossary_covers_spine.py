"""Every spine term marked for the glossary has an entry (or alias) in The Index,
linked to the episode that introduces it."""
import os
import re
import sys
import unittest

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "..")
sys.path.insert(0, os.path.join(ROOT, "tools", "checks"))
from spine import SPINE  # noqa: E402


def entries():
    text = ""
    for name in ("glossary_terms.js", "glossary_terms_b.js"):
        with open(os.path.join(ROOT, "src", "content", "glossary", name), encoding="utf-8") as handle:
            text += handle.read()
    names = {}
    for term, ep, aliases in re.findall(r'\["([^"]+)", (\d+), "[^"]*"(?:, \[([^\]]*)\])?\]', text):
        names[term.lower()] = int(ep)
        for alias in re.findall(r'"([^"]+)"', aliases or ""):
            names[alias.lower()] = int(ep)
    return names


class GlossaryTest(unittest.TestCase):
    def test_every_glossary_term_has_an_entry_in_its_episode(self):
        names = entries()
        for term, ep, _, wanted in SPINE:
            if wanted:
                self.assertIn(term.lower(), names, term)
                self.assertEqual(names[term.lower()], ep, term)


if __name__ == "__main__":
    unittest.main()
