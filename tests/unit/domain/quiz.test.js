/**
 * quiz.test.js — every format marks right and wrong correctly, the pass mark
 * is exactly 12 of 15, and a build repeats for one seed.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  quizLength, quizPassMark, quizPassed, quizNeeded, quizBuild, quizMark, quizSummarise,
} from "../../../src/domain/quiz.js";

const quizBase = { id: "q1", concept: "a concept", fromEpisode: 1, explain: "The explanation." };

test("the session is 15 questions and the pass mark is 0.8", () => {
  assert.equal(quizLength, 15);
  assert.equal(quizPassMark, 0.8);
});

test("12 of 15 passes and 11 of 15 does not", () => {
  assert.equal(quizPassed(12, 15), true);
  assert.equal(quizPassed(11, 15), false);
  assert.equal(quizPassed(15, 15), true);
  assert.equal(quizPassed(0, 15), false);
  assert.equal(quizPassed(0, 0), false);
});

test("the number needed is 80% rounded up: 12 of 15, and 3 of 3 for a short sitting", () => {
  assert.equal(quizNeeded(15), 12);
  assert.equal(quizNeeded(3), 3);
  assert.equal(quizNeeded(5), 4);
  for (let total = 1; total <= 30; total += 1) {
    for (let correct = 0; correct <= total; correct += 1) {
      assert.equal(quizPassed(correct, total), correct >= quizNeeded(total), `${correct} of ${total}`);
    }
  }
});

test("numeric marks within tolerance and rejects non-finite answers", () => {
  const q = { ...quizBase, format: "numeric", answer: 660, tolerance: 5 };
  assert.equal(quizMark(q, 660).correct, true);
  assert.equal(quizMark(q, 665).correct, true);
  assert.equal(quizMark(q, 655).correct, true);
  assert.equal(quizMark(q, 666).correct, false);
  assert.equal(quizMark(q, NaN).correct, false);
  assert.equal(quizMark(q, Infinity).correct, false);
  assert.equal(quizMark(q, "660").correct, false);
  const exact = { ...quizBase, format: "numeric", answer: 710 };
  assert.equal(quizMark(exact, 710).correct, true);
  assert.equal(quizMark(exact, 709.9).correct, false);
});

test("choice feedback carries the chosen option's why then the explanation", () => {
  const q = {
    ...quizBase, format: "choice", answer: "b",
    options: [
      { id: "a", label: "A", why: "A is wrong because it ignores the level." },
      { id: "b", label: "B", why: "B accounts for the delay before payment." },
    ],
  };
  const right = quizMark(q, "b");
  assert.equal(right.correct, true);
  const wrong = quizMark(q, "a");
  assert.equal(wrong.correct, false);
  assert.equal(
    wrong.feedback,
    "A is wrong because it ignores the level. The explanation.",
  );
});

test("multiSelect needs exactly the right set, in any order", () => {
  const q = { ...quizBase, format: "multiSelect", answer: ["a", "c"] };
  assert.equal(quizMark(q, ["c", "a"]).correct, true);
  assert.equal(quizMark(q, ["a"]).correct, false);
  assert.equal(quizMark(q, ["a", "b", "c"]).correct, false);
  assert.equal(quizMark(q, ["a", "a"]).correct, false);
  assert.equal(quizMark(q, "a").correct, false);
});

test("order needs the exact sequence", () => {
  const q = { ...quizBase, format: "order", answer: ["sale", "accident", "report", "pay"] };
  assert.equal(quizMark(q, ["sale", "accident", "report", "pay"]).correct, true);
  assert.equal(quizMark(q, ["accident", "sale", "report", "pay"]).correct, false);
  assert.equal(quizMark(q, ["sale", "accident", "report"]).correct, false);
});

test("table needs every cell within tolerance", () => {
  const q = {
    ...quizBase, format: "table", answer: { first: 660, second: 280 }, tolerance: 2,
  };
  assert.equal(quizMark(q, { first: 661, second: 279 }).correct, true);
  assert.equal(quizMark(q, { first: 660, second: 283 }).correct, false);
  assert.equal(quizMark(q, { first: 660 }).correct, false);
  assert.equal(quizMark(q, null).correct, false);
});

test("chart is marked like numeric", () => {
  const q = { ...quizBase, format: "chart", answer: 69.6, tolerance: 0.1 };
  assert.equal(quizMark(q, 69.65).correct, true);
  assert.equal(quizMark(q, 70).correct, false);
});

test("spotError needs the id of the wrong line", () => {
  const q = { ...quizBase, format: "spotError", answer: "line-3" };
  assert.equal(quizMark(q, "line-3").correct, true);
  assert.equal(quizMark(q, "line-1").correct, false);
});

test("a wrong answer's feedback always ends with the explanation", () => {
  const questions = [
    { ...quizBase, format: "numeric", answer: 1 },
    { ...quizBase, format: "multiSelect", answer: ["a"] },
    { ...quizBase, format: "order", answer: ["a"] },
    { ...quizBase, format: "table", answer: { x: 1 } },
    { ...quizBase, format: "spotError", answer: "a" },
  ];
  for (const q of questions) {
    const { feedback } = quizMark(q, "not right");
    assert.ok(feedback.endsWith("The explanation."), q.format);
  }
});

test("quizBuild is deterministic per seed and can differ across seeds", () => {
  const generator = (rng) => ({ ...quizBase, format: "numeric", answer: rng.int(100, 999) });
  const generators = [generator, generator, generator];
  assert.deepEqual(quizBuild(generators, 7), quizBuild(generators, 7));
  const answersFor = (seed) => quizBuild(generators, seed).map((q) => q.answer);
  const differ = [1, 2, 3, 4, 5].some(
    (seed) => JSON.stringify(answersFor(seed)) !== JSON.stringify(answersFor(7)),
  );
  assert.ok(differ, "no seed gave different figures");
});

test("quizBuild keeps the generators' order", () => {
  const generators = ["one", "two", "three"].map(
    (id) => () => ({ ...quizBase, id, format: "numeric", answer: 0 }),
  );
  assert.deepEqual(quizBuild(generators, 1).map((q) => q.id), ["one", "two", "three"]);
});

test("quizSummarise counts, judges and lists the missed in question order", () => {
  const questions = [
    { ...quizBase, id: "q1", concept: "level", fromEpisode: 1 },
    { ...quizBase, id: "q2", concept: "averaging", fromEpisode: 2 },
    { ...quizBase, id: "q3", concept: "third", fromEpisode: 3 },
  ];
  const marks = [{ correct: true }, { correct: false }, { correct: false }];
  assert.deepEqual(quizSummarise(questions, marks), {
    correct: 1, total: 3, passed: false,
    missed: [
      { id: "q2", concept: "averaging", fromEpisode: 2 },
      { id: "q3", concept: "third", fromEpisode: 3 },
    ],
    asked: [
      { id: "q1", concept: "level", correct: true },
      { id: "q2", concept: "averaging", correct: false },
      { id: "q3", concept: "third", correct: false },
    ],
  });
});

test("quizSummarise passes a full session at 12 of 15", () => {
  const questions = Array.from({ length: quizLength }, (unused, i) => ({
    ...quizBase, id: `q${i}`,
  }));
  const marks = questions.map((q, i) => ({ correct: i < 12 }));
  const summary = quizSummarise(questions, marks);
  assert.equal(summary.correct, 12);
  assert.equal(summary.passed, true);
  assert.equal(summary.missed.length, 3);
});