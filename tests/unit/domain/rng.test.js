/**
 * rng.test.js — the seeded generator must repeat exactly for one seed and
 * differ across seeds; nothing in the domain may be truly random.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { rngCreate } from "../../../src/domain/rng.js";

test("the same seed gives the same sequence", () => {
  const a = rngCreate(42);
  const b = rngCreate(42);
  for (let i = 0; i < 100; i += 1) {
    assert.equal(a.next(), b.next());
  }
});

test("different seeds give different sequences", () => {
  const a = rngCreate(1);
  const b = rngCreate(2);
  const drawsA = Array.from({ length: 10 }, () => a.next());
  const drawsB = Array.from({ length: 10 }, () => b.next());
  assert.notDeepEqual(drawsA, drawsB);
});

test("next stays in [0, 1)", () => {
  const rng = rngCreate(7);
  for (let i = 0; i < 1000; i += 1) {
    const value = rng.next();
    assert.ok(value >= 0 && value < 1, `${value} out of range`);
  }
});

test("int stays within bounds over 1,000 draws and reaches both ends", () => {
  const rng = rngCreate(99);
  const seen = new Set();
  for (let i = 0; i < 1000; i += 1) {
    const value = rng.int(3, 7);
    assert.ok(Number.isInteger(value));
    assert.ok(value >= 3 && value <= 7, `${value} out of bounds`);
    seen.add(value);
  }
  assert.ok(seen.has(3), "never drew the lower end");
  assert.ok(seen.has(7), "never drew the upper end");
});

test("int with equal bounds always returns that number", () => {
  const rng = rngCreate(5);
  for (let i = 0; i < 20; i += 1) {
    assert.equal(rng.int(4, 4), 4);
  }
});

test("shuffle keeps the same members and leaves the input unchanged", () => {
  const rng = rngCreate(11);
  const input = [1, 2, 3, 4, 5, 6, 7, 8];
  const before = input.slice();
  const shuffled = rng.shuffle(input);
  assert.notEqual(shuffled, input);
  assert.deepEqual(input, before);
  assert.deepEqual(shuffled.slice().sort((a, b) => a - b), before);
});

test("shuffle is repeatable for a given seed", () => {
  const input = ["a", "b", "c", "d", "e"];
  assert.deepEqual(rngCreate(3).shuffle(input), rngCreate(3).shuffle(input));
});

test("pick returns a member of the array", () => {
  const rng = rngCreate(21);
  const items = ["x", "y", "z"];
  for (let i = 0; i < 100; i += 1) {
    assert.ok(items.includes(rng.pick(items)));
  }
});