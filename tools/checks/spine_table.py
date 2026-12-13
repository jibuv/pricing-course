"""spine_table.py: write the concept spine into design/00-course-bible.md
between the markers <!-- spine:start --> and <!-- spine:end -->.
Run: python3 tools/checks/spine_table.py"""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spine import SPINE  # noqa: E402

BIBLE = os.path.join(os.path.dirname(__file__), "..", "..", "design", "00-course-bible.md")


def table():
    lines = ["| Episode | Terms it introduces (glossary terms in bold) |", "|---|---|"]
    for ep in sorted({e for _, e, _, _ in SPINE}):
        terms = [("**%s**" % t if r else t) for t, e, _, r in SPINE if e == ep]
        lines.append("| %d | %s |" % (ep, ", ".join(terms)))
    return "\n".join(lines)


def main():
    with open(BIBLE, encoding="utf-8") as handle:
        text = handle.read()
    new = re.sub(r"(<!-- spine:start -->).*?(<!-- spine:end -->)",
                 lambda m: m.group(1) + "\n" + table() + "\n" + m.group(2), text, flags=re.S)
    with open(BIBLE, "w", encoding="utf-8") as handle:
        handle.write(new)
    print("spine table written:", len(SPINE), "terms")


if __name__ == "__main__":
    main()
