/**
 * quiz_session.test.js — one sitting through a fake screen: questions asked in
 * order, a full correct run passes, the result lists the missed concepts, and
 * a new seed gives fresh figures. The 15-question rules (pass at 12) are tested
 * with a 15-generator list built from the demo generators; the demo quiz itself
 * has three questions.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { quizSessionRun, quizSessionWrongAnswer } from "../../../src/application/quiz_session.js";
import { demoQuizGenerators } from "../../../src/content/demo/questions.js";

/**
 * Fifteen generators cycling through the demo ones, with ids q01 to q15.
 *
 * @returns {Array<Function>} Fifteen pure generators.
 */
function quizSessionFifteen() {
  return Array.from({ length: 15 }, (unused, index) => (rng) => ({
    ...demoQuizGenerators[index % demoQuizGenerators.length](rng),
    id: `demo-q${String(index + 1).padStart(2, "0")}`,
  }));
}

/**
 * A screen that records what it was asked and answers from a plan.
 *
 * @param {number} total Questions the sitting should have.
 * @param {(question: Object, index: number) => *} answerFor The answer to give.
 * @returns {Object} The screen interface, plus its log.
 */
function quizSessionFakeScreen(total, answerFor) {
  const log = { opened: 0, asked: [], feedback: [], result: null };
  return {
    log,
    showOpening: async () => { log.opened += 1; return "begin"; },
    askQuestion: async (question, index, sittingTotal, marks) => {
      assert.equal(sittingTotal, total);
      assert.equal(marks.length, index);
      log.asked.push(question.id);
      return answerFor(question, index);
    },
    showFeedback: async (question, index, sittingTotal, marks, mark) => {
      log.feedback.push({ id: question.id, correct: mark.correct });
      assert.equal(marks.length, index + 1);
    },
    showResult: async (summary) => { log.result = summary; },
  };
}

test("the demo quiz asks its three questions in order, and a full correct run passes", async () => {
  const screen = quizSessionFakeScreen(3, (question) => question.answer);
  const summary = await quizSessionRun({ generators: demoQuizGenerators, seed: 42, screen });
  assert.equal(screen.log.opened, 1);
  assert.deepEqual(screen.log.asked, ["demo-q01", "demo-q02", "demo-q03"]);
  assert.equal(summary.correct, 3);
  assert.equal(summary.total, 3);
  assert.equal(summary.passed, true);
  assert.deepEqual(summary.missed, []);
  assert.deepEqual(screen.log.result, summary);
});

test("a fifteen-question sitting passes with a full correct run", async () => {
  const generators = quizSessionFifteen();
  const screen = quizSessionFakeScreen(15, (question) => question.answer);
  const summary = await quizSessionRun({ generators, seed: 42, screen });
  assert.equal(screen.log.asked.length, 15);
  assert.equal(summary.correct, 15);
  assert.equal(summary.passed, true);
});

test("11 of 15 correct fails and the result lists the four missed concepts", async () => {
  const generators = quizSessionFifteen();
  const wrongAt = new Set([2, 5, 9, 13]);
  const screen = quizSessionFakeScreen(15, (question, index) =>
    wrongAt.has(index) ? quizSessionWrongAnswer(question) : question.answer);
  const summary = await quizSessionRun({ generators, seed: 7, screen });
  assert.equal(summary.correct, 11);
  assert.equal(summary.passed, false);
  assert.equal(summary.missed.length, 4);
  assert.deepEqual(summary.missed.map((miss) => miss.id),
    ["demo-q03", "demo-q06", "demo-q10", "demo-q14"]);
  for (const miss of summary.missed) {
    assert.equal(typeof miss.concept, "string");
    assert.equal(miss.fromEpisode, 1);
  }
  assert.deepEqual(screen.log.feedback.map((entry) => entry.correct),
    Array.from({ length: 15 }, (unused, index) => !wrongAt.has(index)));
});

test("the wrong-answer helper is wrong for every format, whatever the seed", async () => {
  const screen = quizSessionFakeScreen(3, (question) => quizSessionWrongAnswer(question));
  for (const seed of [1, 99, 12345]) {
    const summary = await quizSessionRun({ generators: demoQuizGenerators, seed, screen });
    assert.equal(summary.correct, 0, `seed ${seed}`);
    assert.equal(summary.missed.length, 3);
  }
});

test("a new sitting with a different seed gives different figures", async () => {
  const promptsFor = async (seed) => {
    const prompts = [];
    const screen = quizSessionFakeScreen(3, (question) => {
      prompts.push(question.prompt);
      return question.answer;
    });
    await quizSessionRun({ generators: demoQuizGenerators, seed, screen });
    return prompts;
  };
  const first = await promptsFor(11);
  const second = await promptsFor(22);
  const again = await promptsFor(11);
  assert.deepEqual(first, again);
  assert.notDeepEqual(first, second);
});
