/**
 * progress.test.js — the rules of section 7: states never move backwards,
 * changes never mutate, and an import must validate before it is accepted.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  progressVersion, progressEmpty, progressGet, progressMarkScene,
  progressMarkStudied, progressRecordQuiz, progressSetReducedMotion, progressValidate,
  progressSetStepMode, progressStepMode,
} from "../../../src/domain/progress.js";

test("an empty record is version 1 with no episodes and untouched settings", () => {
  assert.equal(progressVersion, 1);
  assert.deepEqual(progressEmpty(), { version: 1, episodes: {}, settings: { reducedMotion: null, stepMode: null } });
});

test("step mode is on by default, follows the toggle, and must be a boolean", () => {
  assert.equal(progressStepMode(progressEmpty()), true);
  assert.equal(progressStepMode({ version: 1, episodes: {} }), true);
  assert.equal(progressStepMode(progressSetStepMode(progressEmpty(), false)), false);
  assert.equal(progressValidate({ ...progressEmpty(), settings: { stepMode: "yes" } }).ok, false);
});

test("an unseen episode reads back the defaults", () => {
  assert.deepEqual(progressGet(progressEmpty(), "demo"), {
    state: "notStarted", bestScore: null, attempts: 0, lastSceneId: null,
  });
});

test("marking a scene records it without changing the state", () => {
  const next = progressMarkScene(progressEmpty(), "demo", "demo-s3");
  assert.equal(progressGet(next, "demo").lastSceneId, "demo-s3");
  assert.equal(progressGet(next, "demo").state, "notStarted");
});

test("finishing the film marks the episode studied", () => {
  const next = progressMarkStudied(progressEmpty(), "demo");
  assert.equal(progressGet(next, "demo").state, "studied");
});

test("no change ever mutates its input", () => {
  const start = progressMarkStudied(progressEmpty(), "demo");
  const frozen = JSON.stringify(start);
  const scene = progressMarkScene(start, "demo", "demo-s2");
  const studied = progressMarkStudied(start, "m02");
  const quiz = progressRecordQuiz(start, "demo", 12, 15);
  assert.equal(JSON.stringify(start), frozen);
  assert.notEqual(scene, start);
  assert.notEqual(studied, start);
  assert.notEqual(quiz, start);
});

test("a pass sets quizPassed even when the film was not finished", () => {
  const next = progressRecordQuiz(progressEmpty(), "demo", 12, 15);
  const entry = progressGet(next, "demo");
  assert.equal(entry.state, "quizPassed");
  assert.equal(entry.bestScore, 0.8);
  assert.equal(entry.attempts, 1);
});

test("11 of 15 does not pass", () => {
  const next = progressRecordQuiz(progressEmpty(), "demo", 11, 15);
  assert.notEqual(progressGet(next, "demo").state, "quizPassed");
});

test("a failed retry after a pass keeps quizPassed and the best score", () => {
  const passed = progressRecordQuiz(progressEmpty(), "demo", 13, 15);
  const retried = progressRecordQuiz(passed, "demo", 5, 15);
  const entry = progressGet(retried, "demo");
  assert.equal(entry.state, "quizPassed");
  assert.equal(entry.bestScore, 13 / 15);
  assert.equal(entry.attempts, 2);
});

test("bestScore keeps the highest fraction across attempts", () => {
  let record = progressRecordQuiz(progressEmpty(), "demo", 6, 15);
  record = progressRecordQuiz(record, "demo", 10, 15);
  record = progressRecordQuiz(record, "demo", 8, 15);
  assert.equal(progressGet(record, "demo").bestScore, 10 / 15);
  assert.equal(progressGet(record, "demo").attempts, 3);
});

test("studied never falls back to notStarted", () => {
  const studied = progressMarkStudied(progressEmpty(), "demo");
  const failed = progressRecordQuiz(studied, "demo", 2, 15);
  assert.equal(progressGet(failed, "demo").state, "studied");
  const scene = progressMarkScene(failed, "demo", "demo-s1");
  assert.equal(progressGet(scene, "demo").state, "studied");
});

test("the reduced-motion toggle is saved without touching anything else", () => {
  const start = progressMarkStudied(progressEmpty(), "demo");
  const frozen = JSON.stringify(start);
  const on = progressSetReducedMotion(start, true);
  assert.equal(on.settings.reducedMotion, true);
  assert.equal(progressGet(on, "demo").state, "studied");
  assert.equal(JSON.stringify(start), frozen);
  assert.equal(progressSetReducedMotion(on, false).settings.reducedMotion, false);
});

test("validation accepts records with settings and fills the defaults when absent", () => {
  const withSettings = progressSetReducedMotion(progressEmpty(), true);
  const verdict = progressValidate(JSON.parse(JSON.stringify(withSettings)));
  assert.equal(verdict.ok, true);
  assert.deepEqual(verdict.progress, withSettings);
  const legacy = progressValidate({ version: 1, episodes: {} });
  assert.equal(legacy.ok, true);
  assert.deepEqual(legacy.progress.settings, { reducedMotion: null });
});

test("validation rejects malformed settings", () => {
  for (const settings of [3, "on", [], { reducedMotion: "yes" }, { reducedMotion: 1 }]) {
    const verdict = progressValidate({ version: 1, episodes: {}, settings });
    assert.equal(verdict.ok, false, JSON.stringify(settings));
    assert.equal(typeof verdict.reason, "string");
  }
});

test("a valid record passes validation", () => {
  const record = progressRecordQuiz(
    progressMarkScene(progressEmpty(), "demo", "demo-s2"), "demo", 12, 15,
  );
  const verdict = progressValidate(JSON.parse(JSON.stringify(record)));
  assert.equal(verdict.ok, true);
  assert.deepEqual(verdict.progress, record);
});

test("validation rejects things that are not the right shape", () => {
  for (const bad of [null, undefined, 3, "x", [], { episodes: {} },
    { version: 1 }, { version: 1, episodes: [] }, { version: 1, episodes: null }]) {
    const verdict = progressValidate(bad);
    assert.equal(verdict.ok, false, `accepted ${JSON.stringify(bad)}`);
    assert.equal(typeof verdict.reason, "string");
  }
});

test("validation rejects an unknown version", () => {
  const verdict = progressValidate({ version: 2, episodes: {} });
  assert.equal(verdict.ok, false);
});

test("validation rejects unknown states and bad scores", () => {
  const entry = { state: "studied", bestScore: 0.5, attempts: 1, lastSceneId: null };
  const wrap = (patch) => ({ version: 1, episodes: { demo: { ...entry, ...patch } } });
  for (const patch of [{ state: "done" }, { bestScore: 1.2 }, { bestScore: -0.1 },
    { bestScore: "0.5" }, { attempts: -1 }, { attempts: 1.5 }, { lastSceneId: 7 }]) {
    assert.equal(progressValidate(wrap(patch)).ok, false, JSON.stringify(patch));
  }
});