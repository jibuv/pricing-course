/**
 * reading_time.test.js — the reading-time rule from section 5 of the
 * engineering brief: a caption is held for max(2.5 s, 0.4 s per word).
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { readingTimeMs, captionWordCount } from "../../../src/domain/reading_time.js";

test("a caption is counted by its whitespace-separated words", () => {
  assert.equal(captionWordCount(""), 0);
  assert.equal(captionWordCount("Six years. One company."), 4);
  assert.equal(captionWordCount("  spaced   out  "), 2);
  assert.equal(captionWordCount("660 + 280 + 60 = 1,000."), 7);
});

test("something that is not a caption counts as no words at all", () => {
  assert.equal(captionWordCount(undefined), 0);
  assert.equal(captionWordCount(null), 0);
  assert.equal(captionWordCount(1000), 0);
});

test("a short caption is held for the 2.5 second floor", () => {
  assert.equal(readingTimeMs("Bound."), 2500);
  assert.equal(readingTimeMs(""), 2500);
});

test("six words is exactly the floor: 6 x 400 ms is 2,400 ms", () => {
  assert.equal(readingTimeMs("one two three four five six"), 2500);
});

test("a long caption is held for 0.4 s per word", () => {
  // The beat 2 caption of scene 1: 20 words, so 8,000 ms.
  const caption = "The first box holds 660, the second 280, leaving 60 for a third box." +
    " Place each amount where it belongs.";
  assert.equal(captionWordCount(caption), 20);
  assert.equal(readingTimeMs(caption), 8000);
});

test("the hold never drops below the floor, however long the caption is", () => {
  const long = Array.from({ length: 40 }, (unused, index) => `word${index}`).join(" ");
  assert.equal(readingTimeMs(long), 16000);
  assert.equal(readingTimeMs("two words"), 2500);
});
