"""Rules for the course's restricted ES modules, and the import graph walk.

Used by build.py. Scanning is deliberately line- and column-based, because the
project's own style rule (section 1 of the engineering brief) keeps every
top-level declaration at column 0. Comments and string contents are blanked
first, so a word inside a string cannot be mistaken for a declaration.
"""

from __future__ import annotations

import re
from pathlib import Path

from blank_noise import blank_noise

ALLOWED_EXTENSIONS = (".js",)
NAME_RE = re.compile(r"[A-Za-z_$][A-Za-z0-9_$]*")
DECL_RE = re.compile(r"(?:export\s+)?(async\s+function|function|class|const|let)\s+(.*)$")
EXPORT_STRIP_RE = re.compile(r"^export\s+(?=(?:async\s+)?(?:function|class|const|let)\b)", re.MULTILINE)
BANNED_EXPORT_RE = re.compile(r"export\s+(default\b|\{)", re.MULTILINE)
IMPORT_SPEC_RE = re.compile(r"""from\s*["']([^"']+)["']""")
SIDE_EFFECT_IMPORT_RE = re.compile(r"""import\s*["']([^"']+)["']""")


class BuildError(Exception):
    """A rule the engineering brief sets out was broken."""


def read_module(path: Path) -> dict:
    """Read a JavaScript file, check its import and export forms, and cache both copies."""
    text = path.read_text(encoding="utf-8")
    stripped = blank_noise(text)
    if BANNED_EXPORT_RE.search(stripped):
        raise BuildError(
            f"{path}: `export default` and `export {{ ... }}` are forbidden; use named exports."
        )
    for line in stripped.splitlines():
        if re.match(r"\s*(import|export)\b", line) and re.search(r"\bas\b", line):
            raise BuildError(f"{path}: renaming with `as` is forbidden: {line.strip()}")
    if re.search(r"import\s*\*", stripped):
        raise BuildError(f"{path}: `import * as` is forbidden; import named exports.")
    return {"path": path, "text": text, "lines": text.splitlines(), "noise": stripped.splitlines()}


def parse_imports(module: dict) -> list[dict]:
    """Find every import statement, check its form, and return its line span."""
    lines, noise, path = module["lines"], module["noise"], module["path"]
    imports: list[dict] = []
    index = 0
    while index < len(lines):
        if not noise[index].startswith("import"):
            index += 1
            continue
        # Follow the statement using the blanked copy, then read the specifier
        # out of the real text (blanking removes string contents).
        end = index
        while "from" not in noise[end] and not noise[end].rstrip().endswith(";") and end + 1 < len(lines):
            end += 1
        statement = " ".join(lines[index:end + 1])
        match = IMPORT_SPEC_RE.search(statement) or SIDE_EFFECT_IMPORT_RE.match(statement.strip())
        if not match:
            raise BuildError(f"{path}:{index + 1}: could not read this import: {statement.strip()}")
        spec = match.group(1)
        if not spec.startswith(("./", "../")) or not spec.endswith(ALLOWED_EXTENSIONS):
            raise BuildError(
                f"{path}:{index + 1}: imports must be relative paths ending in `.js`, got `{spec}`."
            )
        target = (path.parent / spec).resolve()
        if not target.is_file():
            raise BuildError(f"{path}:{index + 1}: import `{spec}` does not resolve to a file.")
        imports.append({"spec": spec, "target": target, "start": index, "end": end})
        index = end + 1
    return imports


def declared_names(module: dict) -> list[str]:
    """Top-level names a module declares, from declarations starting at column 0."""
    names: list[str] = []
    for line in module["noise"]:
        match = DECL_RE.match(line)
        if not match:
            continue
        kind, rest = match.group(1), match.group(2)
        if kind.endswith("function") or kind == "class":
            found = NAME_RE.search(rest)
            if found:
                names.append(found.group(0))
            continue
        for chunk in declarator_chunks(rest):
            found = NAME_RE.search(chunk)
            if found:
                names.append(found.group(0))
    return names


def declarator_chunks(rest: str) -> list[str]:
    """Split a `const`/`let` header on top-level commas, stopping at `=` or `;`."""
    chunks, buffer, depth = [], "", 0
    for char in rest:
        if char in "([{":
            depth += 1
        elif char in ")]}":
            depth -= 1
        if depth == 0 and char in "=;":
            break
        if depth == 0 and char == ",":
            chunks.append(buffer)
            buffer = ""
            continue
        buffer += char
    chunks.append(buffer)
    return chunks


def strip_imports_and_exports(module: dict) -> str:
    """Return the module body with import statements gone and `export ` removed."""
    drop: set[int] = set()
    for item in parse_imports(module):
        drop.update(range(item["start"], item["end"] + 1))
    kept = [line for number, line in enumerate(module["lines"]) if number not in drop]
    return EXPORT_STRIP_RE.sub("", "\n".join(kept)).strip("\n")


def order_modules(entry: Path) -> list[dict]:
    """Depth-first walk from the entry point; each file follows the files it imports."""
    if not entry.is_file():
        raise BuildError(f"entry point {entry} does not exist.")
    ordered: list[dict] = []
    seen: dict[Path, dict | None] = {}
    stack: list[Path] = []

    def visit(path: Path) -> None:
        if path in seen:
            if seen[path] is None:
                chain = " -> ".join(part.name for part in stack + [path])
                raise BuildError(f"circular import: {chain}")
            return
        seen[path] = None
        module = read_module(path)
        for item in parse_imports(module):
            stack.append(path)
            visit(item["target"])
            stack.pop()
        module["names"] = declared_names(module)
        seen[path] = module
        ordered.append(module)

    visit(entry.resolve())

    owner: dict[str, str] = {}
    for module in ordered:
        for name in module["names"]:
            if name in owner:
                raise BuildError(
                    f"duplicate top-level name `{name}` in {module['path']} and {owner[name]}."
                )
            owner[name] = str(module["path"])
    return ordered
