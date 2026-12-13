"""seed_check.py: the written criteria the Small Motor Book's seed must meet, and a search.

The book is invented teaching data, so its seed is chosen, openly, so that early episodes
are not confused by chance misses. The criteria (also tested in test_small_book.py):
  1. Own-damage frequency: every 95% interval contains the true relativity, except body=sports
     and driver_age=18-24, which the planted young × sports interaction pushes up (episode 11).
  2. Partial-damage severity: every 95% interval contains the true relativity.
  3. Bodily injury: under 200 claims; every interval wider than ×2 yet containing the truth.
How often intervals miss by chance is taught separately, by re-simulating (episode 9).

Run: python3 tools/bible/seed_check.py [first_seed] [count]
"""
import sys

import small_book
import small_book_sim
from small_book_sim import LEVELS, TRUE


def _truth(table, name):
    factor, level = name.split("=")
    base = LEVELS[factor].index(small_book.BASE[factor])
    return TRUE[table][factor][LEVELS[factor].index(level)] / TRUE[table][factor][base]


def failures(figs):
    out = []
    for name, r in figs["od_frequency"]["model"]["relativities"].items():
        if name not in ("body=sports", "driver_age=18-24") and not r["low"] <= _truth("od_freq", name) <= r["high"]:
            out.append("od_freq " + name)
    for name, r in figs["od_partial_severity"]["relativities"].items():
        if not r["low"] <= _truth("od_sev", name) <= r["high"]:
            out.append("od_sev " + name)
    if figs["portfolio"]["perils"]["tp_injury"]["claims"] >= 200:
        out.append("bi not thin")
    for name, r in figs["tp_injury"]["relativities"].items():
        if r["high"] / r["low"] <= 2.0 or not r["low"] <= _truth("bi_freq", name) <= r["high"]:
            out.append("bi " + name)
    return out


def check(seed):
    small_book._DATA = small_book_sim.simulate(seed)
    try:
        return failures(small_book.figures())
    finally:
        small_book._DATA = None


if __name__ == "__main__":
    first = int(sys.argv[1]) if len(sys.argv) > 1 else small_book_sim.SEED
    count = int(sys.argv[2]) if len(sys.argv) > 2 else 1
    for seed in range(first, first + count):
        f = check(seed)
        print(seed, "OK" if not f else "; ".join(f))
        if not f:
            sys.exit(0)
    sys.exit(1)
