/**
 * quiz_opening.js — the finale's opening card: "The finale" on the episode's
 * deep water, what the sitting holds, and one paper tab to begin.
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";
import { quizTabDraw } from "./quiz_tabs.js";

/**
 * Draw the opening card and wait for Begin.
 *
 * @param {Object} options
 * @param {SVGGElement} options.layer The scene layer, emptied first.
 * @param {Object} options.episode `{ number, title, background }`.
 * @param {AbortSignal} options.signal Rejects when the screen is left.
 * @returns {Promise<"begin">} Resolves when the tab is taken.
 */
export function quizOpeningRender(options) {
  const { layer, episode, signal } = options;
  svgClear(layer);
  const card = svgEl("g", { class: "quiz-opening" }, layer);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, style: `fill:${episode.background}` }, card);
  svgText(episode.kicker || `Episode ${episode.number} · ${episode.title}`, {
    class: "quiz-kicker", x: 800, y: 280, "text-anchor": "middle",
  }, card);
  svgText(episode.quizHeading || "The finale", { class: "quiz-opening-heading", x: 800, y: 400, "text-anchor": "middle" }, card);
  svgText(episode.quizLine || "Fresh figures every sitting. Pass mark: 80%.", {
    class: "quiz-opening-line", x: 800, y: 470, "text-anchor": "middle",
  }, card);
  return new Promise((resolve, reject) => {
    const tab = quizTabDraw({
      parent: card, x: 610, y: 560, width: 380, label: "Begin",
      onChoose: () => { cleanup(); resolve("begin"); },
    });
    const onAbort = () => {
      cleanup();
      const error = new Error("the finale was left");
      error.name = "AbortError";
      reject(error);
    };
    const cleanup = () => signal.removeEventListener("abort", onAbort);
    if (signal.aborted) { onAbort(); return; }
    signal.addEventListener("abort", onAbort, { once: true });
    tab.focus();
  });
}