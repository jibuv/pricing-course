#!/usr/bin/env python3
"""Join the course into one offline dist/index.html.

Python standard library only. Paths resolve from this file's own location, so
the script works whatever the current directory is:

    python3 build/build.py [--src SRC_DIR] [--out OUT_FILE]

--src is the source root holding interfaces/main.js (default: ../src next to
this file); --out is the HTML file to write (default: ../dist/index.html).
Module rules live in js_rules.py, alongside this file.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from js_rules import BuildError, order_modules, strip_imports_and_exports  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
ENTRY_PARTS = ("interfaces", "main.js")
TEMPLATE_PARTS = ("interfaces", "index.template.html")
STYLES_PARTS = ("interfaces", "styles")
CSS_MARKER = "/*__CSS__*/"
JS_MARKER = "/*__JS__*/"


def join_javascript(modules: list[dict], root: Path) -> str:
    """Wrap every module body in one strict-mode IIFE, dependencies first."""
    parts = ['(() => {', '"use strict";']
    for module in modules:
        path = module["path"]
        label = path.relative_to(root).as_posix() if path.is_relative_to(root) else path.name
        parts.append(f"\n// ---- {label} ----")
        parts.append(strip_imports_and_exports(module))
    parts.append("})();")
    return "\n".join(parts)


def join_css(styles_dir: Path) -> str:
    """Concatenate the stylesheets in name order."""
    if not styles_dir.is_dir():
        return ""
    parts = []
    for sheet in sorted(styles_dir.glob("*.css")):
        parts.append(f"/* ---- {sheet.name} ---- */")
        parts.append(sheet.read_text(encoding="utf-8").strip("\n"))
    return "\n\n".join(parts)


def render(src: Path, out: Path) -> int:
    """Build the single HTML file; returns the number of JavaScript files joined."""
    modules = order_modules(src.joinpath(*ENTRY_PARTS))
    template_path = src.joinpath(*TEMPLATE_PARTS)
    if not template_path.is_file():
        raise BuildError(f"template {template_path} does not exist.")

    html = template_path.read_text(encoding="utf-8")
    for marker in (CSS_MARKER, JS_MARKER):
        if marker not in html:
            raise BuildError(f"template is missing the marker {marker}.")
    html = html.replace(CSS_MARKER, join_css(src.joinpath(*STYLES_PARTS)))
    html = html.replace(JS_MARKER, join_javascript(modules, src))

    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    return len(modules)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Join the course into one offline HTML file.")
    parser.add_argument("--src", type=Path, default=ROOT / "src",
                        help="source root holding interfaces/main.js (default: %(default)s)")
    parser.add_argument("--out", type=Path, default=ROOT / "dist" / "index.html",
                        help="HTML file to write (default: %(default)s)")
    args = parser.parse_args(argv)
    try:
        count = render(args.src.resolve(), args.out.resolve())
    except BuildError as error:
        print(f"build failed: {error}", file=sys.stderr)
        return 1
    size = args.out.stat().st_size
    print(f"joined {count} JavaScript file{'s' if count != 1 else ''} into {args.out} ({size:,} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
