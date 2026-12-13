/**
 * format.test.js — thousands commas, sign handling and rounding.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { formatRound, formatThousands } from "../../../src/domain/format.js";

test("formatThousands adds commas at every three digits", () => {
  assert.equal(formatThousands(0), "0");
  assert.equal(formatThousands(660), "660");
  assert.equal(formatThousands(1000), "1,000");
  assert.equal(formatThousands(1200), "1,200");
  assert.equal(formatThousands(50000), "50,000");
  assert.equal(formatThousands(900000), "900,000");
  assert.equal(formatThousands(1500000), "1,500,000");
  assert.equal(formatThousands(1234567), "1,234,567");
});

test("formatThousands writes negative figures with the true minus sign, never a hyphen", () => {
  assert.equal(formatThousands(-45), "−45");
  assert.equal(formatThousands(-1000), "−1,000");
  assert.equal(formatThousands(-245000), "−245,000");
  assert.equal(formatThousands(-50), "−50");
  assert.ok(!formatThousands(-50).includes("-"));
  assert.equal(formatThousands(-0.4), "0", "a figure that rounds to zero carries no sign");
});

test("formatThousands rounds to a whole number first", () => {
  assert.equal(formatThousands(687.5), "688");
  assert.equal(formatThousands(1249.4), "1,249");
});

test("formatRound rounds to whole numbers by default", () => {
  assert.equal(formatRound(687.5), 688);
  assert.equal(formatRound(687.4), 687);
  assert.equal(formatRound(660), 660);
});

test("formatRound keeps the requested decimal places", () => {
  assert.equal(formatRound(69.65, 1), 69.7);
  assert.equal(formatRound(69.64, 1), 69.6);
  assert.equal(formatRound(2.345, 2), 2.35);
  assert.equal(formatRound(30000, 2), 30000);
});

test("formatFixed uses a true minus, fixed decimals and thousands commas", async () => {
  const { formatFixed } = await import("../../../src/domain/format.js");
  assert.equal(formatFixed(-0.4921, 3), "−0.492");
  assert.equal(formatFixed(0.82, 2), "0.82");
  assert.equal(formatFixed(524288000, 0), "524,288,000");
  assert.equal(formatFixed(-0.0001, 2), "0.00");
});
