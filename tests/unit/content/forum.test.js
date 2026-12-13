/**
 * forum.test.js — every Forum exercise builds from many seeds, marks its own answer right,
 * has a worked explanation, and level 1 really varies its figures between sittings.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { forumCaseFiles, forumCapstone } from "../../../src/content/forum/forum.js";
import { rngCreate } from "../../../src/domain/rng.js";
import { quizMark } from "../../../src/domain/quiz.js";

test("every exercise question is well formed and marks its own answer right", () => {
  for (const file of [...forumCaseFiles, forumCapstone]) {
    assert.ok(file.quiz.length >= 3, file.id);
    for (let seed = 1; seed <= 30; seed += 1) {
      for (const generate of file.quiz) {
        const q = generate(rngCreate(seed));
        assert.ok(q.id.startsWith(file.id), q.id);
        assert.ok(Number.isFinite(q.answer), `${q.id} answer`);
        assert.ok(!/undefined|NaN/.test(q.prompt + q.explain), `${q.id} text`);
        assert.equal(quizMark(q, q.answer).correct, true, `${q.id} seed ${seed}`);
      }
    }
  }
});

test("level 1 exercises give fresh figures", () => {
  for (const file of forumCaseFiles.slice(0, 3)) {
    for (const generate of file.quiz) {
      const prompts = new Set([1, 2, 3, 4, 5, 6].map((seed) => generate(rngCreate(seed)).prompt));
      assert.ok(prompts.size > 1, generate.name);
    }
  }
});
