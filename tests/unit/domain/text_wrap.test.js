/**
 * text_wrap.test.js — lines break at word boundaries and fit the width; a word
 * too long for the width is kept whole on its own line.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { textWrapLines } from "../../../src/domain/text_wrap.js";

const widthOf = (text) => text.length * 10;

test("words break onto lines that fit", () => {
  assert.deepEqual(textWrapLines("one two three four", 100, widthOf),
    ["one two", "three four"]);
  assert.deepEqual(textWrapLines("short", 100, widthOf), ["short"]);
});

test("empty text gives no lines and extra spaces are ignored", () => {
  assert.deepEqual(textWrapLines("", 100, widthOf), []);
  assert.deepEqual(textWrapLines("  a   b  ", 30, widthOf), ["a b"]);
});

test("a word wider than the line sits alone, uncut", () => {
  assert.deepEqual(textWrapLines("a verylongword b", 60, widthOf),
    ["a", "verylongword", "b"]);
});