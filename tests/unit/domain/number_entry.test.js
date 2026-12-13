/**
 * number_entry.test.js — a typed figure is read exactly, or rejected; nothing
 * half-typed is silently read as a different number.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { numberEntryParse, numberEntryFormat } from "../../../src/domain/number_entry.js";

test("plain figures, decimals and commas are read", () => {
  const cases = [["1,250", 1250], ["12.5", 12.5], ["0", 0], ["1200000", 1200000],
    ["1,200,000", 1200000], ["62.0", 62], [" 800 ", 800], ["1,234.5", 1234.5]];
  for (const [text, value] of cases) {
    const verdict = numberEntryParse(text);
    assert.equal(verdict.ok, true, text);
    assert.equal(verdict.value, value, text);
  }
});

test("a leading minus is accepted as a hyphen or the true minus sign", () => {
  for (const text of ["−50", "-50", "−1,250", "-0.5", "−12.5"]) {
    const verdict = numberEntryParse(text);
    assert.equal(verdict.ok, true, text);
    assert.equal(verdict.value, -Math.abs(Number(text.replace(/,/g, "").replace("−", "-"))));
  }
});

test("anything that is not a figure is rejected", () => {
  for (const text of ["abc", "", "   ", "12abc", "1,25", "1,,250", "--50", "50-",
    "1.2.3", ".", "-", "−", "1e5", "+50", "5 0", null, 12, undefined, {}]) {
    const verdict = numberEntryParse(text);
    assert.equal(verdict.ok, false, JSON.stringify(text));
    assert.equal(typeof verdict.reason, "string");
  }
});

test("figures are written back with commas, a true minus and kept decimals", () => {
  assert.equal(numberEntryFormat(1250), "1,250");
  assert.equal(numberEntryFormat(-50), "−50");
  assert.equal(numberEntryFormat(12.5), "12.5");
  assert.equal(numberEntryFormat(1200000), "1,200,000");
  assert.equal(numberEntryFormat(0), "0");
  assert.equal(numberEntryFormat(-1234.5), "−1,234.5");
});