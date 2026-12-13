/**
 * episode_nav.test.js — moving through a list of scene ids: clamped steps,
 * looking a scene up, first and last, and where a film opens.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  episodeNavClamp, episodeNavNext, episodeNavPrevious, episodeNavIndexOf,
  episodeNavIsFirst, episodeNavIsLast, episodeNavStartIndex,
} from "../../../src/domain/episode_nav.js";

const navIds = ["demo-s0", "demo-s1", "demo-d1", "demo-s3"];

test("next and previous step one scene and stop at the ends", () => {
  assert.equal(episodeNavNext(navIds, 0), 1);
  assert.equal(episodeNavNext(navIds, 2), 3);
  assert.equal(episodeNavNext(navIds, 3), 3, "the last scene has nothing after it");
  assert.equal(episodeNavPrevious(navIds, 2), 1);
  assert.equal(episodeNavPrevious(navIds, 0), 0, "the first scene has nothing before it");
});

test("indices outside the list are clamped before stepping", () => {
  assert.equal(episodeNavClamp(navIds, -5), 0);
  assert.equal(episodeNavClamp(navIds, 99), 3);
  assert.equal(episodeNavClamp(navIds, 1.9), 1);
  assert.equal(episodeNavClamp(navIds, NaN), 0);
  assert.equal(episodeNavNext(navIds, -5), 1);
  assert.equal(episodeNavPrevious(navIds, 99), 2);
});

test("an empty list has no scenes", () => {
  assert.equal(episodeNavClamp([], 0), -1);
  assert.equal(episodeNavNext([], 0), -1);
  assert.equal(episodeNavPrevious([], 0), -1);
  assert.equal(episodeNavIsFirst([], 0), false);
  assert.equal(episodeNavIsLast([], 0), false);
  assert.equal(episodeNavStartIndex([], null), -1);
});

test("go to a scene by id finds its index, or -1", () => {
  assert.equal(episodeNavIndexOf(navIds, "demo-d1"), 2);
  assert.equal(episodeNavIndexOf(navIds, "demo-s9"), -1);
});

test("first and last", () => {
  assert.equal(episodeNavIsFirst(navIds, 0), true);
  assert.equal(episodeNavIsFirst(navIds, 1), false);
  assert.equal(episodeNavIsLast(navIds, 3), true);
  assert.equal(episodeNavIsLast(navIds, 2), false);
  assert.equal(episodeNavIsLast(["only"], 0), true);
  assert.equal(episodeNavIsFirst(["only"], 0), true);
});

test("a film opens at the learner's last scene when it is in the episode", () => {
  assert.equal(episodeNavStartIndex(navIds, "demo-d1"), 2);
  assert.equal(episodeNavStartIndex(navIds, "demo-s0"), 0);
});

test("a film opens at the first scene with no last scene, or one from elsewhere", () => {
  assert.equal(episodeNavStartIndex(navIds, null), 0);
  assert.equal(episodeNavStartIndex(navIds, undefined), 0);
  assert.equal(episodeNavStartIndex(navIds, ""), 0);
  assert.equal(episodeNavStartIndex(navIds, "m02-s1"), 0);
});
