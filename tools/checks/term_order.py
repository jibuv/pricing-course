"""term_order.py: flag any term an episode uses before the episode that
introduces it (concept spine in spine.py). Scans the given files, or by default
every design/modules/NN-*.md, design/scripts/NN-*.md and src/content/epNN/*.js.
Lines inside a section headed 'Hands on to later episodes' are skipped.
Usage: python3 tools/checks/term_order.py [files...]   exit 1 when a term is early."""
import glob
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spine import SPINE  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SKIP_HEADING = re.compile(r"^#+\s*Hands on to later episodes", re.I)


def episode_of(path):
    name = os.path.basename(path) if not path.endswith(".js") else os.path.basename(os.path.dirname(path))
    match = re.match(r"(?:ep)?(\d\d)", name)
    return int(match.group(1)) if match else None


def patterns():
    out = []
    for term, ep, searchable, _ in SPINE:
        if searchable:
            out.append((term, ep, re.compile(r"(?<![\w-])" + re.escape(term) + r"(?![\w])",
                                             0 if term.isupper() or any(c.isupper() for c in term[1:]) else re.I)))
    return out


def check(path, compiled):
    ep = episode_of(path)
    if ep is None:
        return []
    problems, skipping = [], False
    with open(path, encoding="utf-8") as handle:
        for number, line in enumerate(handle, 1):
            if line.startswith("#"):
                skipping = bool(SKIP_HEADING.match(line))
            if skipping:
                continue
            for term, intro, rx in compiled:
                if intro > ep and rx.search(line):
                    problems.append("%s:%d: '%s' is introduced in episode %d" % (path, number, term, intro))
    return problems


def default_files():
    files = glob.glob(os.path.join(ROOT, "design", "modules", "[0-9][0-9]-*.md"))
    files += glob.glob(os.path.join(ROOT, "design", "scripts", "[0-9][0-9]-*.md"))
    files += glob.glob(os.path.join(ROOT, "src", "content", "ep[0-9][0-9]", "*.js"))
    return sorted(files)


def main(argv):
    files = argv or default_files()
    compiled = patterns()
    problems = [p for f in files for p in check(f, compiled)]
    for p in problems:
        print(p)
    print("%d files checked, %d early terms" % (len(files), len(problems)))
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
