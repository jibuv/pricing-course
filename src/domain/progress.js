/**
 * progress.js — the rules for course progress (engineering brief section 7).
 *
 * Pure: every change returns a new object; nothing here touches storage. A
 * state never moves backwards, and an import must pass validation before the
 * infrastructure layer replaces what it holds.
 */

import { reviewValidate } from "./review.js";

/** Storage format version, counted from 1. */
export const progressVersion = 1;

const progressStates = ["notStarted", "studied", "quizPassed"];
const progressPassMark = 0.8; // brief section 6: 12 of 15

/**
 * @typedef {Object} EpisodeProgress
 * @property {"notStarted"|"studied"|"quizPassed"} state How far the learner is.
 * @property {number|null} bestScore Highest quiz fraction achieved, 0 to 1.
 * @property {number} attempts Quiz attempts, counted from 0.
 * @property {string|null} lastSceneId Scene the film was last on.
 */

/**
 * @typedef {Object} ProgressSettings
 * @property {boolean|null} reducedMotion The on-screen toggle: true or false
 *   once the learner has set it, null while it follows the machine's setting.
 */

/**
 * @typedef {Object} Progress
 * @property {number} version Storage format version.
 * @property {Object<string, EpisodeProgress>} episodes Keyed by episode id.
 * @property {ProgressSettings} settings The learner's own settings.
 */

/**
 * Progress for a learner who has opened nothing yet.
 *
 * @returns {Progress} An empty record at the current version.
 */
export function progressEmpty() {
  return { version: progressVersion, episodes: {}, settings: { reducedMotion: null, stepMode: null } };
}

/**
 * Note the step-mode toggle: true moves page by page on the learner's key,
 * false plays on by itself. Unset (null) means the default, step mode on.
 *
 * @param {Progress} progress The whole record.
 * @param {boolean} on The toggle as the learner set it.
 * @returns {Progress} A new record.
 */
export function progressSetStepMode(progress, on) {
  const settings = progress.settings || { reducedMotion: null };
  return { ...progress, settings: { ...settings, stepMode: Boolean(on) } };
}

/** @param {Progress} progress @returns {boolean} Whether the film moves page by page. */
export function progressStepMode(progress) {
  const value = progress && progress.settings ? progress.settings.stepMode : null;
  return value === undefined || value === null ? true : value;
}

/**
 * Note the reduced-motion toggle's state, leaving the input untouched.
 *
 * @param {Progress} progress The whole record.
 * @param {boolean} on The toggle as the learner set it.
 * @returns {Progress} A new record.
 */
export function progressSetReducedMotion(progress, on) {
  const settings = progress.settings || { reducedMotion: null };
  return { ...progress, settings: { ...settings, reducedMotion: Boolean(on) } };
}

/**
 * The record for one episode, with defaults when nothing is stored.
 *
 * @param {Progress} progress The whole record.
 * @param {string} episodeId e.g. `"demo"`.
 * @returns {EpisodeProgress} The stored record or the defaults.
 */
export function progressGet(progress, episodeId) {
  const entry = progress && progress.episodes ? progress.episodes[episodeId] : undefined;
  return {
    state: entry && entry.state ? entry.state : "notStarted",
    bestScore: entry && entry.bestScore !== undefined ? entry.bestScore : null,
    attempts: entry && entry.attempts ? entry.attempts : 0,
    lastSceneId: entry && entry.lastSceneId !== undefined ? entry.lastSceneId : null,
  };
}

/**
 * Replace one episode's record, leaving the input untouched.
 *
 * @param {Progress} progress The whole record.
 * @param {string} episodeId Episode to change.
 * @param {EpisodeProgress} entry Its new record.
 * @returns {Progress} A new record.
 */
function progressWith(progress, episodeId, entry) {
  return { ...progress, episodes: { ...progress.episodes, [episodeId]: entry } };
}

/**
 * Note the scene the film has reached. Never lowers the state.
 *
 * @param {Progress} progress The whole record.
 * @param {string} episodeId Episode being watched.
 * @param {string} sceneId Scene now on screen.
 * @returns {Progress} A new record.
 */
export function progressMarkScene(progress, episodeId, sceneId) {
  const entry = progressGet(progress, episodeId);
  return progressWith(progress, episodeId, { ...entry, lastSceneId: sceneId });
}

/**
 * The learner reached the end of the film: at least `"studied"`.
 *
 * @param {Progress} progress The whole record.
 * @param {string} episodeId Episode whose film finished.
 * @returns {Progress} A new record.
 */
export function progressMarkStudied(progress, episodeId) {
  const entry = progressGet(progress, episodeId);
  const state = entry.state === "quizPassed" ? "quizPassed" : "studied";
  return progressWith(progress, episodeId, { ...entry, state });
}

/**
 * Record one quiz attempt. The state only ever moves forward; a failed retry
 * after a pass keeps `"quizPassed"`, and `bestScore` keeps the highest fraction.
 *
 * @param {Progress} progress The whole record.
 * @param {string} episodeId Episode the quiz belongs to.
 * @param {number} correct Questions answered correctly.
 * @param {number} total Questions asked; 0 counts as no score.
 * @returns {Progress} A new record.
 */
export function progressRecordQuiz(progress, episodeId, correct, total) {
  const entry = progressGet(progress, episodeId);
  const score = total > 0 ? correct / total : 0;
  const passed = score >= progressPassMark;
  let state = entry.state;
  if (passed) state = "quizPassed";
  else if (state === "notStarted") state = "studied";
  const bestScore = entry.bestScore === null ? score : Math.max(entry.bestScore, score);
  return progressWith(progress, episodeId, {
    ...entry, state, bestScore, attempts: entry.attempts + 1,
  });
}

/**
 * Check an imported value before it may replace the stored record.
 *
 * @param {*} value Anything, typically parsed JSON.
 * @returns {{ok: true, progress: Progress}|{ok: false, reason: string}} The
 *   verdict; a rejected value carries a short reason.
 */
export function progressValidate(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return { ok: false, reason: "progress must be an object" };
  }
  if (value.version !== progressVersion) {
    return { ok: false, reason: `unknown version ${String(value.version)}` };
  }
  if (typeof value.episodes !== "object" || value.episodes === null ||
      Array.isArray(value.episodes)) {
    return { ok: false, reason: "episodes must be an object" };
  }
  for (const [id, entry] of Object.entries(value.episodes)) {
    const bad = (why) => ({ ok: false, reason: `episode ${id}: ${why}` });
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
      return bad("entry must be an object");
    }
    if (!progressStates.includes(entry.state)) return bad("unknown state");
    if (entry.bestScore !== null &&
        (typeof entry.bestScore !== "number" || !Number.isFinite(entry.bestScore) ||
         entry.bestScore < 0 || entry.bestScore > 1)) {
      return bad("bestScore must be null or a number from 0 to 1");
    }
    if (!Number.isInteger(entry.attempts) || entry.attempts < 0) {
      return bad("attempts must be a whole number, 0 or more");
    }
    if (entry.lastSceneId !== null && typeof entry.lastSceneId !== "string") {
      return bad("lastSceneId must be null or a string");
    }
  }
  // Settings were added after version 1 first shipped; a record without them
  // is still valid and reads back the defaults.
  if (value.settings !== undefined) {
    if (typeof value.settings !== "object" || value.settings === null ||
        Array.isArray(value.settings)) {
      return { ok: false, reason: "settings must be an object" };
    }
    const motion = value.settings.reducedMotion;
    if (motion !== undefined && motion !== null && typeof motion !== "boolean") {
      return { ok: false, reason: "settings.reducedMotion must be null or a boolean" };
    }
    const step = value.settings.stepMode;
    if (step !== undefined && step !== null && typeof step !== "boolean") {
      return { ok: false, reason: "settings.stepMode must be null or a boolean" };
    }
  }
  const extra = reviewValidate(value);
  if (!extra.ok) return extra;
  const settings = { reducedMotion: null, ...(value.settings || {}) };
  if (settings.reducedMotion === undefined) settings.reducedMotion = null;
  return { ok: true, progress: { ...value, settings } };
}