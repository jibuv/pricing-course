/**
 * review.test.js — spaced review and weak topics, `src/domain/review.js`.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  reviewDay, reviewEpisodeOf, reviewRecord, reviewDue, reviewTally, reviewWeakTopics, reviewValidate, reviewGaps, reviewApply,
} from "../../../src/domain/review.js";
import { progressEmpty, progressValidate } from "../../../src/domain/progress.js";

const q = (id, concept = "Scale") => ({ id, concept });
const right = { correct: true };
const wrong = { correct: false };

test("days are whole days since the epoch", () => {
  assert.equal(reviewDay(0), 0);
  assert.equal(reviewDay(86400000 * 3 + 5), 3);
});

test("a question id names its episode", () => {
  assert.equal(reviewEpisodeOf("ep08-q03"), "ep08");
  assert.equal(reviewEpisodeOf("case2-q01"), "case2");
});

test("a miss is due a week later; right when due, a month later; right again, learned", () => {
  let review = reviewRecord({}, [q("ep08-q03")], [wrong], 100);
  assert.deepEqual(review["ep08-q03"], { episodeId: "ep08", concept: "Scale", stage: 1, due: 100 + reviewGaps.first, misses: 1 });
  assert.deepEqual(reviewDue(review, 106), []);
  assert.deepEqual(reviewDue(review, 107), ["ep08-q03"]);
  review = reviewRecord(review, [q("ep08-q03")], [right], 107);
  assert.equal(review["ep08-q03"].stage, 2);
  assert.equal(review["ep08-q03"].due, 107 + reviewGaps.second);
  review = reviewRecord(review, [q("ep08-q03")], [right], 137);
  assert.equal(review["ep08-q03"], undefined);
});

test("right before it is due changes nothing; a miss at any stage starts again", () => {
  let review = reviewRecord({}, [q("ep01-q01")], [wrong], 10);
  assert.deepEqual(reviewRecord(review, [q("ep01-q01")], [right], 12), review);
  review = reviewRecord(review, [q("ep01-q01")], [right], 17);
  review = reviewRecord(review, [q("ep01-q01")], [wrong], 20);
  assert.equal(review["ep01-q01"].stage, 1);
  assert.equal(review["ep01-q01"].due, 27);
  assert.equal(review["ep01-q01"].misses, 2);
});

test("recording leaves its input untouched and ignores unmarked questions", () => {
  const before = {};
  const after = reviewRecord(before, [q("ep02-q01"), q("ep02-q02")], [wrong], 5);
  assert.deepEqual(before, {});
  assert.deepEqual(Object.keys(after), ["ep02-q01"]);
});

test("the longest overdue comes first", () => {
  const review = {
    a: { episodeId: "ep01", concept: "x", stage: 1, due: 9, misses: 1 },
    b: { episodeId: "ep01", concept: "x", stage: 2, due: 3, misses: 1 },
    c: { episodeId: "ep01", concept: "x", stage: 1, due: 50, misses: 1 },
  };
  assert.deepEqual(reviewDue(review, 10), ["b", "a"]);
});

test("weak topics: lowest share right first, only after enough answers", () => {
  let tally = reviewTally({}, [q("ep08-q01", "Scale"), q("ep08-q02", "Scale"), q("ep05-q01", "Temperature")], [wrong, right, wrong]);
  tally = reviewTally(tally, [q("ep05-q01", "Temperature"), q("ep03-q01", "Softmax"), q("ep03-q02", "Softmax")], [wrong, right, right]);
  assert.deepEqual(tally.Scale, { episodeId: "ep08", right: 1, wrong: 1 });
  const weak = reviewWeakTopics(tally);
  assert.deepEqual(weak.map((row) => row.concept), ["Temperature", "Scale"]);
  assert.equal(weak[0].share, 0);
  assert.deepEqual(reviewWeakTopics(tally, 3), []);
});

test("old records without review fields stay valid; malformed ones are refused", () => {
  assert.equal(progressValidate(progressEmpty()).ok, true);
  assert.equal(reviewValidate({ review: { a: { episodeId: "ep01", concept: "x", stage: 1, due: 4, misses: 1 } } }).ok, true);
  assert.equal(reviewValidate({ review: { a: { episodeId: "ep01", concept: "x", stage: 3, due: 4, misses: 1 } } }).ok, false);
  assert.equal(reviewValidate({ concepts: [] }).ok, false);
  const bad = { ...progressEmpty(), concepts: { x: { episodeId: "ep01", right: -1, wrong: 0 } } };
  assert.equal(progressValidate(bad).ok, false);
});

test("applying a sitting updates both the review list and the tally", () => {
  const summary = { asked: [{ id: "ep04-q02", concept: "Softmax", correct: false }, { id: "ep04-q03", concept: "RoPE", correct: true }] };
  const next = reviewApply(progressEmpty(), summary, 50);
  assert.equal(next.review["ep04-q02"].due, 57);
  assert.deepEqual(next.concepts.RoPE, { episodeId: "ep04", right: 1, wrong: 0 });
  assert.equal(progressValidate(next).ok, true);
});
