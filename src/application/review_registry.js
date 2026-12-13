/**
 * review_registry.js — find a question's generator again from its id, so a
 * missed question can come back with fresh figures in a spaced-review sitting.
 * Every generator is asked once for its id (they are pure), and the map is
 * kept for the session.
 */

import { rngCreate } from "../domain/rng.js";

/** Up to this many due questions in one review sitting. */
export const reviewSittingSize = 15;

let reviewRegistryMap = null;

/**
 * Map question ids to generators across everything with a quiz.
 *
 * @param {Object[]} sources Episodes, exercises and case files, each with `quiz`.
 * @returns {Map<string, Function>} id → generator.
 */
export function reviewRegistryBuild(sources) {
  const map = new Map();
  for (const source of sources) {
    for (const generate of source.quiz || []) {
      const { id } = generate(rngCreate(1));
      if (!map.has(id)) map.set(id, generate);
    }
  }
  return map;
}

/**
 * The generators for a sitting of due questions, at most `reviewSittingSize`,
 * skipping any id no longer in the course.
 *
 * @param {Object[]} sources As for `reviewRegistryBuild`.
 * @param {string[]} dueIds From `reviewDue`, longest overdue first.
 * @returns {Function[]} Generators in that order.
 */
export function reviewRegistryGenerators(sources, dueIds) {
  if (!reviewRegistryMap) reviewRegistryMap = reviewRegistryBuild(sources);
  return dueIds.map((id) => reviewRegistryMap.get(id)).filter(Boolean).slice(0, reviewSittingSize);
}
