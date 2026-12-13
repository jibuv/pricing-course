/**
 * build_rules.test.js — the build must refuse source that breaks the rules in
 * section 1 of the engineering brief. Each case builds a throwaway source tree
 * in the operating system's temp directory and runs build.py against it with
 * --src and --out.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../../../", import.meta.url));
const buildScript = join(projectRoot, "build", "build.py");

const TEMPLATE = [
  "<!DOCTYPE html>",
  '<html lang="en-GB"><head><meta charset="utf-8"><title>t</title>',
  "<style>/*__CSS__*/</style></head><body><div id=\"app\"></div>",
  "<script>/*__JS__*/</script></body></html>",
  "",
].join("\n");

/**
 * Write a temporary source tree and run the build over it.
 *
 * @param {string} name Folder suffix, so each case is separate.
 * @param {Object<string, string>} files Paths relative to `src`, contents as text.
 * @returns {{status: number, stderr: string, stdout: string}}
 */
function runCase(name, files) {
  const src = mkdtempSync(join(tmpdir(), `course-build-${name}-`));
  const out = join(src, "dist", "index.html");
  mkdirSync(join(src, "interfaces"), { recursive: true });
  writeFileSync(join(src, "interfaces", "index.template.html"), TEMPLATE, "utf8");
  for (const [relative, contents] of Object.entries(files)) {
    const target = join(src, relative);
    mkdirSync(join(target, ".."), { recursive: true });
    writeFileSync(target, contents, "utf8");
  }
  try {
    // Run from an unrelated working directory: the script must resolve its own
    // paths, not the caller's.
    const run = spawnSync("python3", [buildScript, "--src", src, "--out", out], {
      cwd: tmpdir(),
      encoding: "utf8",
    });
    return { status: run.status, stderr: run.stderr, stdout: run.stdout };
  } finally {
    rmSync(src, { recursive: true, force: true });
  }
}

test("a valid tree builds successfully", () => {
  const result = runCase("valid", {
    "interfaces/main.js": 'import { ruleHelper } from "./rules.js";\nruleHelper();\n',
    "interfaces/rules.js": 'export function ruleHelper() {\n  return 1;\n}\n',
  });
  assert.equal(result.status, 0, result.stderr);
});

test("export default is refused", () => {
  const result = runCase("default-export", {
    "interfaces/main.js": 'import { ruleHelper } from "./rules.js";\nruleHelper();\n',
    "interfaces/rules.js": "export default function ruleHelper() {\n  return 1;\n}\n",
  });
  assert.notEqual(result.status, 0, "build should fail");
  assert.match(result.stderr, /export default/, "message should name the rule broken");
});

test("a duplicate top-level name across two files is refused", () => {
  const result = runCase("duplicate-name", {
    "interfaces/main.js": [
      'import { leftValue } from "./left.js";',
      'import { rightValue } from "./right.js";',
      "leftValue();",
      "rightValue();",
      "",
    ].join("\n"),
    "interfaces/left.js": "export function sharedName() {\n  return 1;\n}\nexport const leftValue = 1;\n",
    "interfaces/right.js": "export const sharedName = 2;\nexport const rightValue = 2;\n",
  });
  assert.notEqual(result.status, 0, "build should fail");
  assert.match(result.stderr, /duplicate top-level name/, "message should name the rule broken");
  assert.match(result.stderr, /sharedName/, "message should name the clashing name");
});

test("an import that does not resolve is refused", () => {
  const result = runCase("missing-import", {
    "interfaces/main.js": 'import { absentHelper } from "./absent.js";\nabsentHelper();\n',
  });
  assert.notEqual(result.status, 0, "build should fail");
  assert.match(result.stderr, /does not resolve/, "message should name the rule broken");
});

test("a circular import is refused", () => {
  const result = runCase("circular", {
    "interfaces/main.js": 'import { loopA } from "./loop-a.js";\nloopA();\n',
    "interfaces/loop-a.js": 'import { loopB } from "./loop-b.js";\nexport function loopA() {\n  return loopB();\n}\n',
    "interfaces/loop-b.js": 'import { loopA } from "./loop-a.js";\nexport function loopB() {\n  return loopA;\n}\n',
  });
  assert.notEqual(result.status, 0, "build should fail");
  assert.match(result.stderr, /circular import/, "message should name the rule broken");
});
