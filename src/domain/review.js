/**
 * review.js — spaced review and weak topics (COURSE-DESIGN: "missed questions
 * resurface after a week and again after a month"; "a results page showing
 * weak topics").
 *
 * Pure: days are whole numbers passed in (`reviewDay(Date.now())`), and every
 * change returns new objects. The record lives beside the episodes in progress:
 *
 *   review:   { [questionId]: { episodeId, concept, stage: 1|2, due: day, misses } }
 *   concepts: { [concept]: { episodeId, right, wrong } }
 *
 * A missed question is due a week later (stage 1). Answered right when due, it
 * comes back a month later (stage 2); right again then, it is learned and
 * leaves the list. Missed at any point, it starts again at stage 1.
 */

/** Days until a missed question returns, then until its second return. */
export const reviewGaps = Object.freeze({ first: 7, second: 30 });
const reviewMsPerDay = 86400000;

/** @param {number} ms A time in milliseconds. @returns {number} The whole day it falls in. */
export function reviewDay(ms) {
  return Math.floor(ms / reviewMsPerDay);
}

/** The episode a question id belongs to: `"ep08-q03"` → `"ep08"`. @param {string} id @returns {string} */
export function reviewEpisodeOf(id) {
  const cut = id.lastIndexOf("-");
  return cut > 0 ? id.slice(0, cut) : id;
}

/**
 * Fold one sitting into the review list.
 *
 * @param {Object} review The current list (may be undefined).
 * @param {Object[]} questions The questions asked, each with `id` and `concept`.
 * @param {{correct: boolean}[]} marks One mark per question, in order.
 * @param {number} today From `reviewDay`.
 * @returns {Object} The new list.
 */
export function reviewRecord(review, questions, marks, today) {
  const next = { ...(review || {}) };
  questions.forEach((question, index) => {
    const mark = marks[index];
    if (!mark) return;
    const entry = next[question.id];
    if (!mark.correct) {
      next[question.id] = {
        episodeId: reviewEpisodeOf(question.id), concept: question.concept,
        stage: 1, due: today + reviewGaps.first, misses: (entry ? entry.misses : 0) + 1,
      };
      return;
    }
    if (!entry || entry.due > today) return; // right, but not yet due: no change
    if (entry.stage === 1) next[question.id] = { ...entry, stage: 2, due: today + reviewGaps.second };
    else delete next[question.id];
  });
  return next;
}

/**
 * The questions due today or earlier, longest overdue first.
 *
 * @param {Object} review The list.
 * @param {number} today From `reviewDay`.
 * @returns {string[]} Question ids.
 */
export function reviewDue(review, today) {
  return Object.entries(review || {})
    .filter(([, entry]) => entry.due <= today)
    .sort((a, b) => a[1].due - b[1].due || a[0].localeCompare(b[0]))
    .map(([id]) => id);
}

/**
 * Count right and wrong answers per concept.
 *
 * @param {Object} concepts The current tally (may be undefined).
 * @param {Object[]} questions The questions asked.
 * @param {{correct: boolean}[]} marks Their marks.
 * @returns {Object} The new tally.
 */
export function reviewTally(concepts, questions, marks) {
  const next = { ...(concepts || {}) };
  questions.forEach((question, index) => {
    const mark = marks[index];
    if (!mark || !question.concept) return;
    const entry = next[question.concept] || { episodeId: reviewEpisodeOf(question.id), right: 0, wrong: 0 };
    next[question.concept] = mark.correct ? { ...entry, right: entry.right + 1 } : { ...entry, wrong: entry.wrong + 1 };
  });
  return next;
}

/**
 * The weakest topics: concepts answered at least `minimum` times, lowest
 * share right first, then the most answered.
 *
 * @param {Object} concepts The tally.
 * @param {number} [minimum] Answers needed before a topic counts.
 * @returns {{concept: string, episodeId: string, right: number, wrong: number, share: number}[]}
 */
export function reviewWeakTopics(concepts, minimum = 2) {
  return Object.entries(concepts || {})
    .map(([concept, entry]) => ({ concept, ...entry, share: entry.right / (entry.right + entry.wrong) }))
    .filter((row) => row.right + row.wrong >= minimum && row.wrong > 0)
    .sort((a, b) => a.share - b.share || (b.right + b.wrong) - (a.right + a.wrong) || a.concept.localeCompare(b.concept));
}

/**
 * Check the review fields of an imported record. Both are optional: records
 * saved before spaced review existed stay valid.
 *
 * @param {Object} value The parsed record.
 * @returns {{ok: true}|{ok: false, reason: string}} The verdict.
 */
export function reviewValidate(value) {
  const isMap = (thing) => typeof thing === "object" && thing !== null && !Array.isArray(thing);
  const count = (n) => Number.isInteger(n) && n >= 0;
  if (value.review !== undefined) {
    if (!isMap(value.review)) return { ok: false, reason: "review must be an object" };
    for (const [id, entry] of Object.entries(value.review)) {
      if (!isMap(entry) || typeof entry.episodeId !== "string" || typeof entry.concept !== "string" ||
          ![1, 2].includes(entry.stage) || !Number.isInteger(entry.due) || !count(entry.misses)) {
        return { ok: false, reason: `review ${id}: malformed entry` };
      }
    }
  }
  if (value.concepts !== undefined) {
    if (!isMap(value.concepts)) return { ok: false, reason: "concepts must be an object" };
    for (const [name, entry] of Object.entries(value.concepts)) {
      if (!isMap(entry) || typeof entry.episodeId !== "string" || !count(entry.right) || !count(entry.wrong)) {
        return { ok: false, reason: `concept ${name}: malformed entry` };
      }
    }
  }
  return { ok: true };
}

/**
 * Fold a finished sitting into the whole progress record.
 *
 * @param {Object} progress The record.
 * @param {{asked: {id: string, concept: string, correct: boolean}[]}} summary From `quizSummarise`.
 * @param {number} today From `reviewDay`.
 * @returns {Object} A new record with `review` and `concepts` updated.
 */
export function reviewApply(progress, summary, today) {
  const asked = summary.asked || [];
  const marks = asked.map((row) => ({ correct: row.correct }));
  return {
    ...progress,
    review: reviewRecord(progress.review, asked, marks, today),
    concepts: reviewTally(progress.concepts, asked, marks),
  };
}
