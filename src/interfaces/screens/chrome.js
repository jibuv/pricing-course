/**
 * chrome.js — the film controls: HTML over the stage, along its bottom edge
 * under the caption. On the left the page number (scene.beat) and the scene
 * title; then a row of scene ticks (decision points are diamonds); then the
 * shelf, previous page, pause/play, next page, replay, step mode, More info
 * and reduced-motion buttons. Nothing sits at the top of the picture. In step
 * mode the bar stays; in autoplay it fades after 2.5 s of stillness, but stays
 * while paused, while a control has focus, or while the learner is acting.
 */

import { chromeButton } from "./chrome_icons.js";
import { chromeKeysBind } from "./chrome_keys.js";
import { chromeInfoCreate, chromeInfoContent } from "./chrome_info.js";

const chromeIdleMs = 2500;

/**
 * Build the controls for one episode.
 *
 * @param {Object} options
 * @param {HTMLElement} options.layers The stage's HTML layer stack.
 * @param {Object} options.episode `{ number, title, scenes }`.
 * @param {AbortSignal} options.signal Removes every listener when the film is left.
 * @param {(cmd: Object) => void} options.command Send a player command.
 * @param {boolean} options.reducedMotion The setting as it stands.
 * @param {(on: boolean) => void} options.onReducedMotion The toggle was pressed.
 * @param {boolean} options.stepMode Page by page (true) or autoplay.
 * @param {(on: boolean) => void} options.onStepMode The toggle was pressed.
 * @returns {Object} `{ setScene, setPage, setWaiting, setPaused, setInteracting, wake, destroy }`.
 */
export function chromeCreate(options) {
  const { layers, episode, signal, command, onReducedMotion, onStepMode } = options;
  const root = document.createElement("div");
  root.className = "chrome";
  const bar = document.createElement("div");
  bar.className = "chrome-bar";
  const where = document.createElement("div");
  where.className = "chrome-where";
  where.title = `Episode ${episode.number ?? ""} · ${episode.title}`;
  const pageLabel = document.createElement("span");
  pageLabel.className = "chrome-page";
  pageLabel.setAttribute("aria-live", "polite");
  const sceneLabel = document.createElement("span");
  sceneLabel.className = "chrome-scene";
  where.append(pageLabel, sceneLabel);
  const ticks = document.createElement("div");
  ticks.className = "chrome-ticks";
  ticks.setAttribute("role", "group");
  ticks.setAttribute("aria-label", "Scenes");
  const tickButtons = episode.scenes.map((scene, index) => {
    const tick = document.createElement("button");
    tick.type = "button";
    tick.className = scene.kind === "decision" ? "chrome-tick chrome-tick-decision" : "chrome-tick";
    tick.setAttribute("aria-label", `${index + 1}. ${scene.title}`);
    tick.dataset.tip = `${index + 1}. ${scene.title}`;
    tick.addEventListener("click", () => command({ type: "goto", sceneId: scene.id }));
    ticks.appendChild(tick);
    return tick;
  });
  const buttons = document.createElement("div");
  buttons.className = "chrome-buttons";
  bar.append(where, ticks, buttons);
  root.append(bar);
  layers.appendChild(root);

  let paused = false;
  let interacting = false;
  let focused = false;
  let idleTimer = 0;
  let reduced = options.reducedMotion;
  let stepMode = options.stepMode;
  let more = null;
  let pausedForInfo = false;

  const pinned = () => paused || interacting || focused || stepMode;
  const wake = () => {
    clearTimeout(idleTimer);
    bar.classList.remove("chrome-hidden");
    idleTimer = setTimeout(() => {
      if (!pinned()) bar.classList.add("chrome-hidden");
    }, chromeIdleMs);
  };
  const info = chromeInfoCreate(root, {
    onOpen: () => {
      pausedForInfo = !stepMode && !paused;
      if (pausedForInfo) command({ type: "pause" });
    },
    onClose: () => {
      if (pausedForInfo) command({ type: "resume" });
      pausedForInfo = false;
    },
  });
  const toggleInfo = () => {
    if (info.isOpen()) info.hide();
    else if (more) info.show(more);
  };

  chromeButton(buttons, "shelf", "Back to the shelf", () => command({ type: "leave" }));
  chromeButton(buttons, "previous", "Previous page (←)", () => command({ type: "previousPage" }));
  const pauseButton = chromeButton(buttons, "pause", "Pause (Space)", () => command({ type: paused ? "resume" : "pause" }), "chrome-pause");
  const nextButton = chromeButton(buttons, "following", "Next page (→)", () => command({ type: "nextPage" }), "chrome-next");
  chromeButton(buttons, "replay", "Replay this scene (R)", () => command({ type: "replay" }));
  const stepButton = chromeButton(buttons, "step", "", () => {
    stepMode = !stepMode;
    paintStep();
    onStepMode(stepMode);
    wake();
  });
  const infoButton = chromeButton(buttons, "info", "More info (I)", toggleInfo, "chrome-info-button");
  const motionButton = chromeButton(buttons, "motion", "Reduced motion: off", () => {
    reduced = !reduced;
    paintMotion();
    onReducedMotion(reduced);
  }, "chrome-motion");
  function paintStep() {
    stepButton.setLabel(stepMode ? "Step mode: on (you move with →)" : "Step mode: off (plays by itself)");
    stepButton.node.setAttribute("aria-pressed", stepMode ? "true" : "false");
    stepButton.node.classList.toggle("chrome-button-on", stepMode);
    root.classList.toggle("chrome-stepping", stepMode);
  }
  function paintMotion() {
    motionButton.node.setAttribute("aria-pressed", reduced ? "true" : "false");
    motionButton.setLabel(`Reduced motion: ${reduced ? "on" : "off"}`);
    motionButton.node.classList.toggle("chrome-button-on", reduced);
  }
  paintStep();
  paintMotion();
  infoButton.node.disabled = true;

  const onFocusIn = () => { focused = true; wake(); };
  const onFocusOut = () => {
    setTimeout(() => { focused = root.contains(document.activeElement); }, 0);
  };
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  window.addEventListener("pointermove", wake, { signal });
  window.addEventListener("pointerdown", wake, { signal });
  chromeKeysBind({
    togglePause: () => command({ type: paused ? "resume" : "pause" }),
    previous: () => command({ type: "previousPage" }),
    following: () => command({ type: "nextPage" }),
    replay: () => command({ type: "replay" }),
    info: toggleInfo,
    escape: () => {
      if (!info.isOpen()) return false;
      info.hide();
      return true;
    },
    leave: () => command({ type: "leave" }),
    wake,
  }, signal);
  wake();

  return {
    /** Mark the scene now playing. @param {number} index @param {string} sceneTitle */
    setScene(index, sceneTitle) {
      tickButtons.forEach((tick, position) => {
        tick.classList.toggle("chrome-tick-current", position === index);
        tick.setAttribute("aria-current", position === index ? "true" : "false");
      });
      sceneLabel.textContent = sceneTitle;
      wake();
    },
    /**
     * Show the page on screen and what "More info" holds for it.
     *
     * @param {number} sceneIndex From 0. @param {number} beat From 0. @param {number} beats In the scene.
     * @param {*} pageMore The beat's `more`, else the scene's.
     */
    setPage(sceneIndex, beat, beats, pageMore) {
      pageLabel.textContent = `Page ${sceneIndex + 1}.${beat + 1}`;
      pageLabel.title = `Scene ${sceneIndex + 1} of ${episode.scenes.length}, page ${beat + 1} of ${beats}`;
      more = chromeInfoContent(pageMore, sceneLabel.textContent);
      infoButton.node.disabled = !more;
      infoButton.node.classList.toggle("chrome-info-available", Boolean(more));
      if (info.isOpen()) {
        if (more) info.show(more);
        else info.hide();
      }
      wake();
    },
    /** @param {boolean} value True while a finished page waits for the learner. */
    setWaiting(value) {
      nextButton.node.classList.toggle("chrome-next-waiting", value);
      root.classList.toggle("chrome-waiting", value);
    },
    /** @param {boolean} value */
    setPaused(value) {
      paused = value;
      pauseButton.setIcon(value ? "play" : "pause");
      pauseButton.setLabel(value ? "Play (Space)" : "Pause (Space)");
      wake();
    },
    /** @param {boolean} value True while a widget is being used. */
    setInteracting(value) {
      interacting = value;
      if (value) wake();
    },
    wake,
    /** Take the controls off the stage. */
    destroy() {
      clearTimeout(idleTimer);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.remove();
    },
  };
}
