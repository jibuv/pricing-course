"""spine.py: the concept spine, the single list of every term the course teaches and
the episode that first introduces it. tools/checks/term_order.py scans each episode's
files and fails if a term appears before the episode that introduces it, so no page
uses a word the learner has not met yet.

Each entry: (term, episode, searchable, glossary)
  searchable: True to check this term's spelling in files (False for words too common to scan)
  glossary:   True if the term must have a glossary entry
Matching ignores case unless the term has capitals after its first letter (e.g. "GPU").
Replace the examples with your own course's terms, episode by episode.
"""

SPINE = [
    # 1 First episode
    ("example term", 1, True, True),
    # 2 Second episode
    ("later term", 2, True, True),
]


def introduced_in():
    return {term: ep for term, ep, _, _ in SPINE}
