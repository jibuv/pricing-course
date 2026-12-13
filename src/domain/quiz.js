/**
 * quiz.js — building, marking and summarising a quiz (brief section 6).
 *
 * Pure: generators are `(rng) => Question` and marking only reads the question
 * and the answer. A session is 15 questions; the pass mark is 80% (12 of 15).
 */

import { rngCreate } from "./rng.js";

/** Questions in one session. */
export const quizLength = 15;

/** Fraction needed to pass: 12 of 15. */
export const quizPassMark = 0.8;

/**
 * How many correct answers pass a sitting of this length: 80%, rounded up.
 * Integer arithmetic, so 12 of 15 and 3 of 3 come out exactly.
 *
 * @param {number} total Questions asked.
 * @returns {number} The number needed to pass.
 */
export function quizNeeded(total) {
  return Math.ceil((total * 4) / 5);
}

/**
 * Did this score pass?
 *
 * @param {number} correct Questions answered correctly.
 * @param {number} total Questions asked; 0 never passes.
 * @returns {boolean} True when `correct / total >= 0.8`.
 */
export function quizPassed(correct, total) {
  return total > 0 && correct / total >= quizPassMark;
}

/**
 * Build one session's questions from pure generators.
 *
 * @param {Array<(rng: import("./rng.js").Rng) => Object>} generators One per
 *   question, called in order with a single shared seeded generator.
 * @param {number} seed A new seed gives fresh figures; the same seed repeats.
 * @returns {Array<Object>} The questions, in the order given.
 */
export function quizBuild(generators, seed) {
  const rng = rngCreate(seed);
  return generators.map((generate) => generate(rng));
}

/**
 * Is a number answer within tolerance of the right one?
 *
 * @param {*} answer The learner's answer.
 * @param {number} expected The correct number.
 * @param {number} [tolerance] Accepted distance; defaults to 0.
 * @returns {boolean} True when finite and close enough.
 */
function quizNumberRight(answer, expected, tolerance = 0) {
  return typeof answer === "number" && Number.isFinite(answer) &&
    Math.abs(answer - expected) <= tolerance;
}

/**
 * Do two id lists hold exactly the same members, ignoring order?
 *
 * @param {*} answer The learner's list.
 * @param {Array<string>} expected The correct ids.
 * @returns {boolean} True for the same set with no repeats or extras.
 */
function quizSameSet(answer, expected) {
  if (!Array.isArray(answer) || answer.length !== expected.length) return false;
  const wanted = new Set(expected);
  const seen = new Set(answer);
  return seen.size === answer.length && answer.every((id) => wanted.has(id));
}

/**
 * Do two id lists match, in order?
 *
 * @param {*} answer The learner's list.
 * @param {Array<string>} expected The correct ordering.
 * @returns {boolean} True only for the exact sequence.
 */
function quizSameOrder(answer, expected) {
  return Array.isArray(answer) && answer.length === expected.length &&
    answer.every((id, index) => id === expected[index]);
}

/**
 * Is every cell of a table answer within tolerance?
 *
 * @param {*} answer Cell id to number, from the learner.
 * @param {Object<string, number>} expected The correct cells.
 * @param {number} [tolerance] Accepted distance per cell; defaults to 0.
 * @returns {boolean} True when every expected cell is close enough.
 */
function quizTableRight(answer, expected, tolerance = 0) {
  if (typeof answer !== "object" || answer === null || Array.isArray(answer)) {
    return false;
  }
  return Object.entries(expected).every(
    ([cell, value]) => quizNumberRight(answer[cell], value, tolerance),
  );
}

/**
 * Mark one answer. Feedback for a wrong answer always ends with the question's
 * explanation; for a choice it starts with the chosen option's own `why`.
 *
 * @param {Object} question A Question (see `src/schemas/types.js`, plus
 *   `explain` and per-option `why`).
 * @param {*} answer The learner's answer, shaped by the question's format.
 * @returns {{correct: boolean, feedback: string}} The verdict and its words.
 */
export function quizMark(question, answer) {
  const explain = question.explain || "";
  let correct = false;
  let lead = "";
  switch (question.format) {
    case "numeric":
    case "chart":
      correct = quizNumberRight(answer, question.answer, question.tolerance);
      break;
    case "choice": {
      correct = answer === question.answer;
      const chosen = (question.options || []).find((option) => option.id === answer);
      if (chosen && chosen.why) lead = chosen.why;
      break;
    }
    case "multiSelect":
      correct = quizSameSet(answer, question.answer);
      break;
    case "order":
      correct = quizSameOrder(answer, question.answer);
      break;
    case "table":
      correct = quizTableRight(answer, question.answer, question.tolerance);
      break;
    case "spotError":
      correct = answer === question.answer;
      break;
    default:
      correct = false;
  }
  const feedback = correct ? explain : [lead, explain].filter(Boolean).join(" ");
  return { correct, feedback };
}

/**
 * Summarise one session for the result screen.
 *
 * @param {Array<Object>} questions The session's questions, in order.
 * @param {Array<{correct: boolean}>} marks One verdict per question, same order.
 * @returns {{correct: number, total: number, passed: boolean,
 *   missed: Array<{id: string, concept: string, fromEpisode: number}>}} The
 *   outcome; `missed` lists each wrong answer in question order.
 */
export function quizSummarise(questions, marks) {
  let correct = 0;
  const missed = [];
  questions.forEach((question, index) => {
    if (marks[index] && marks[index].correct) correct += 1;
    else missed.push({
      id: question.id, concept: question.concept, fromEpisode: question.fromEpisode,
    });
  });
  return {
    correct, total: questions.length, passed: quizPassed(correct, questions.length),
    missed,
    // Every question with its mark, for spaced review and the weak-topics tally.
    asked: questions.map((question, index) => ({
      id: question.id, concept: question.concept, correct: Boolean(marks[index] && marks[index].correct),
    })),
  };
}