"""Blank out comments and string contents so source can be scanned by line.

The rule checks in js_rules.py match on whole lines and on column 0, so they
must not be fooled by a word inside a comment or a string. This module copies
the source with those parts replaced by spaces, keeping every line break and
column position intact.
"""

from __future__ import annotations

QUOTES = "'\"`"


def blank_noise(source: str) -> str:
    """Return `source` with comments and string contents replaced by spaces.

    Line breaks, column positions and string delimiters are preserved; only the
    characters inside strings disappear.
    """
    out: list[str] = []
    i, n, state = 0, len(source), None
    while i < n:
        char = source[i]
        nxt = source[i + 1] if i + 1 < n else ""
        if state is None:
            i = _plain(out, char, nxt, i)
            state = _opened_state(char, nxt)
            continue
        if state == "//":
            out.append("\n" if char == "\n" else " ")
            if char == "\n":
                state = None
            i += 1
            continue
        if state == "/*":
            if char == "*" and nxt == "/":
                state = None
                out.append("  ")
                i += 2
                continue
            out.append("\n" if char == "\n" else " ")
            i += 1
            continue
        i = _inside_string(out, state, char, nxt, i)
        if char == state:
            state = None
        elif char == "\n" and state != "`":
            # A stray newline ends a single- or double-quoted string: the source
            # is broken anyway, so fall back to plain scanning rather than
            # blanking the rest of the file.
            state = None
    return "".join(out)


def _opened_state(char: str, nxt: str) -> str | None:
    """The state a plain character opens, if any."""
    if char == "/" and nxt in "/*":
        return "//" if nxt == "/" else "/*"
    return char if char in QUOTES else None


def _plain(out: list[str], char: str, nxt: str, i: int) -> int:
    """Copy one plain character (or a comment opener) and return the next index."""
    if char == "/" and nxt in "/*":
        out.append("  ")
        return i + 2
    out.append(char)
    return i + 1


def _inside_string(out: list[str], state: str, char: str, nxt: str, i: int) -> int:
    """Blank one character inside a string and return the next index."""
    if char == "\\":
        out.append(" ")
        out.append("\n" if nxt == "\n" else " ")
        return i + 2
    if char == state:
        out.append(char)
    elif char == "\n":
        out.append("\n")
    else:
        out.append(" ")
    return i + 1
