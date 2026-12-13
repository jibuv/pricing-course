/**
 * main_state.js — the state every screen shares: the stage and caption the
 * screens draw on, the saved progress with its one writer, the router's record
 * of what is on screen, and the reset that clears the stage between screens.
 * It imports no screen and no route; the router sets `route` at start-up.
 */

import { stageCreate } from "./stage/stage.js";
import { svgClear } from "./stage/svg.js";
import { captionCreate } from "./screens/caption.js";
import { pageLayerClose } from "./screens/page_layer.js";
import { failureReport } from "../application/failure.js";
import { progressStoreLoad, progressStoreSave } from "../infrastructure/progress_store.js";

export const mainAppEl = document.getElementById("app");
export const mainStage = stageCreate(mainAppEl);
export const mainCaption = captionCreate(mainStage.layers);

/** The saved record; every change to it is written straight back to storage. */
let mainProgress = progressStoreLoad();

/** @returns {Object} The saved record as it stands. */
export function mainProgressNow() {
  return mainProgress;
}

/** Replace the saved record and write it to storage. @param {Object} next @returns {void} */
export function mainSaveProgress(next) {
  mainProgress = next;
  progressStoreSave(mainProgress);
}

/**
 * The router's state: what is on screen, how to stop it, and the saved setting.
 * `route` re-reads the hash; `go` changes the hash, or re-reads it when it is already there.
 */
export const mainRouter = {
  controller: null, auto: false, shelf: null, route: null,
  reducedMotionOverride: mainProgress.settings.reducedMotion,
  get progress() { return mainProgress; },
  saveProgress(next) { mainSaveProgress(next); },
  reducedMotion() {
    if (this.reducedMotionOverride !== null) return this.reducedMotionOverride;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  },
  go(hash) {
    if (window.location.hash === hash) mainRouter.route();
    else window.location.hash = hash;
  },
};

/**
 * Report a screen that failed; leaving on purpose is swallowed.
 *
 * @param {string} where What was running.
 * @returns {(error: *) => void}
 */
export function mainReportFailure(where) {
  return (error) => { failureReport(error, where); };
}

/** Put the stage into a plain state before a screen draws on it. @returns {void} */
export function mainReset() {
  mainCaption.clear();
  mainAppEl.dataset.freeze = "false";
  mainAppEl.dataset.paused = "false";
  mainAppEl.dataset.interacting = "false";
  mainAppEl.dataset.reducedMotion = mainRouter.reducedMotion() ? "true" : "false";
  mainStage.sceneRoot.style.opacity = "1";
  mainStage.sceneRoot.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
  svgClear(mainStage.sceneRoot);
  pageLayerClose(mainAppEl);
  if (mainRouter.shelf) {
    mainRouter.shelf.teardown();
    mainRouter.shelf = null;
  }
}
