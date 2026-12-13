/**
 * progress_store.js — reading and writing the saved record (brief section 7).
 *
 * The domain layer holds the rules; this file only reads and writes. One
 * `localStorage` key holds the JSON. Storage that cannot be read, or a stored
 * value that fails validation, quietly starts the learner from nothing; every
 * failure that is not an abort is reported to the console, never on screen.
 */

import { progressEmpty, progressValidate } from "../domain/progress.js";

/** The one key the course keeps in localStorage. */
export const progressStoreKey = "courseProgress";

/** The name the export downloads under. */
export const progressExportName = "course-progress.json";

/**
 * Read the saved record.
 *
 * @returns {import("../domain/progress.js").Progress} The stored record when it
 *   validates, otherwise an empty one.
 */
export function progressStoreLoad() {
  let raw = null;
  try {
    raw = window.localStorage.getItem(progressStoreKey);
  } catch (error) {
    console.error("progress could not be read from storage:", error);
    return progressEmpty();
  }
  if (raw === null) return progressEmpty();
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    console.error("progress in storage is not JSON:", error);
    return progressEmpty();
  }
  const verdict = progressValidate(parsed);
  if (!verdict.ok) {
    console.error("progress in storage failed validation:", verdict.reason);
    return progressEmpty();
  }
  return verdict.progress;
}

/**
 * Save the record. A failure is reported but never interrupts the film.
 *
 * @param {import("../domain/progress.js").Progress} progress The whole record.
 * @returns {boolean} True when it was written.
 */
export function progressStoreSave(progress) {
  try {
    window.localStorage.setItem(progressStoreKey, JSON.stringify(progress));
    return true;
  } catch (error) {
    console.error("progress could not be saved:", error);
    return false;
  }
}

/**
 * Download the record as a JSON file the learner keeps.
 *
 * @param {import("../domain/progress.js").Progress} progress The whole record.
 * @returns {void}
 */
export function progressStoreExport(progress) {
  try {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = progressExportName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error("progress could not be exported:", error);
  }
}

/**
 * Read a file the learner chose and validate it before it may be kept.
 *
 * @param {File} file The chosen file.
 * @returns {Promise<{ok: true, progress: Object}|{ok: false, reason: string}>}
 *   The validated record, or a short reason it was refused.
 */
export async function progressStoreImport(file) {
  try {
    const text = await file.text();
    const verdict = progressValidate(JSON.parse(text));
    if (!verdict.ok) console.error("imported progress failed validation:", verdict.reason);
    return verdict;
  } catch (error) {
    if (error && error.name === "AbortError") throw error;
    console.error("progress could not be imported:", error);
    return { ok: false, reason: "the file could not be read" };
  }
}