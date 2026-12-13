/**
 * questions.js — the demo quiz: three generators, `(rng) => Question`. Each
 * call gives fresh figures; the same seed gives the same sitting. Real courses
 * write their own; the finale runs however many generators the episode lists.
 */

/**
 * Q1. Counting dots in rows.
 *
 * @param {import("../../domain/rng.js").Rng} rng Seeded source.
 * @returns {Object} A numeric Question.
 */
export function demoQ01(rng) {
  const rows = rng.pick([3, 4, 5]);
  const each = rng.pick([2, 3, 4]);
  const total = rows * each;
  return {
    id: "demo-q01", concept: "Counting dots in rows", fromEpisode: 1, format: "numeric",
    prompt: `There are ${rows} rows of ${each} dots. How many dots are there in all?`,
    answer: total, tolerance: 0, unit: "dots",
    explain: `${rows} × ${each} = ${total}.`,
  };
}

/**
 * Q2. Naming a shape by its sides; only the option order varies.
 *
 * @param {import("../../domain/rng.js").Rng} rng Seeded source.
 * @returns {Object} A choice Question.
 */
export function demoQ02(rng) {
  return {
    id: "demo-q02", concept: "Naming a shape by its sides", fromEpisode: 1, format: "choice",
    prompt: "Which shape has three sides?", answer: "triangle",
    options: rng.shuffle([
      { id: "square", text: "Square", why: "Wrong: a square has four sides." },
      { id: "triangle", text: "Triangle", why: "Right: a triangle has three sides." },
      { id: "circle", text: "Circle", why: "Wrong: a circle has no straight sides." },
    ]),
    explain: "A triangle has three sides.",
  };
}

/**
 * Q3. The perimeter of a square.
 *
 * @param {import("../../domain/rng.js").Rng} rng Seeded source.
 * @returns {Object} A numeric Question.
 */
export function demoQ03(rng) {
  const side = rng.pick([2, 3, 5]);
  const perimeter = 4 * side;
  return {
    id: "demo-q03", concept: "Perimeter of a square", fromEpisode: 1, format: "numeric",
    prompt: `A square has sides of ${side}. What is its perimeter?`,
    answer: perimeter, tolerance: 0, unit: "",
    explain: `Perimeter = 4 × ${side} = ${perimeter}.`,
  };
}

/** The demo quiz, in the order the sitting asks it. */
export const demoQuizGenerators = [demoQ01, demoQ02, demoQ03];
