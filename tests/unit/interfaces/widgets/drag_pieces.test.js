/**
 * drag_pieces.test.js — the token's animations are let go before it is placed,
 * so a finished wrong-drop glide (filled forwards) cannot hold the token at its
 * home position. A fake node stands in for the SVG group; no DOM is needed.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { dragReleaseAnimations } from "../../../../src/interfaces/widgets/drag_pieces.js";

test("placing a token cancels the filled glide that was holding it", () => {
  let cancelled = 0;
  const node = {
    getAnimations: () => [{ cancel() { cancelled += 1; } }, { cancel() { cancelled += 1; } }],
  };
  dragReleaseAnimations(node);
  assert.equal(cancelled, 2, "every animation on the token is released");
});

test("a node without the animation API is left alone", () => {
  assert.doesNotThrow(() => dragReleaseAnimations({}));
});
