/**
 * build.test.js — runs the real build over the real source tree and checks the
 * single offline file it produces.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const buildScript = join(projectRoot, "build", "build.py");
const distFile = join(projectRoot, "dist", "index.html");

function runBuild() {
  return execFileSync("python3", [buildScript], {
    cwd: projectRoot,
    encoding: "utf8",
  });
}

test("the build writes a single offline dist/index.html", () => {
  const output = runBuild();
  assert.match(output, /joined \d+ JavaScript files? into/, "build should report what it joined");

  const html = readFileSync(distFile, "utf8");
  assert.ok(html.includes('id="app"'), "output keeps the single root element");
  assert.ok(html.includes("<!DOCTYPE html>"), "output is a full HTML document");

  const lines = html.split("\n");
  for (const [index, line] of lines.entries()) {
    assert.ok(!line.startsWith("import "), `line ${index + 1} still imports: ${line}`);
    assert.ok(!line.startsWith("export "), `line ${index + 1} still exports: ${line}`);
  }

  assert.ok(!html.includes("/*__CSS__*/"), "CSS marker has been replaced");
  assert.ok(!html.includes("/*__JS__*/"), "JavaScript marker has been replaced");
  assert.ok(html.includes("<style>"), "output carries its CSS inline");
});

test("the joined JavaScript parses as a script", () => {
  runBuild();
  const html = readFileSync(distFile, "utf8");

  const start = html.lastIndexOf("<script>");
  const end = html.indexOf("</script>", start);
  assert.ok(start !== -1 && end > start, "output has one script block");
  const script = html.slice(start + "<script>".length, end);
  assert.ok(script.trim().length > 0, "script block is not empty");

  const folder = mkdtempSync(join(tmpdir(), "course-js-check-"));
  try {
    const scriptFile = join(folder, "bundle.js");
    writeFileSync(scriptFile, script, "utf8");
    execFileSync(process.execPath, ["--check", scriptFile], { encoding: "utf8" });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
