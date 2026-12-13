/**
 * placeholder.js — a plain screen for the finale and the cheat sheet until a
 * later task builds them: the episode's title, what is coming, and a way back.
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";

/**
 * Draw the placeholder.
 *
 * @param {Object} options
 * @param {SVGGElement} options.layer The scene layer, emptied first.
 * @param {Object} options.episode `{ number, title, background }`.
 * @param {string} options.heading e.g. `"The finale"`.
 * @param {string} options.line One line saying what will be here.
 * @param {() => void} options.onBack Back to the shelf.
 * @returns {void}
 */
export function placeholderRender(options) {
  const { layer, episode, heading, line, onBack } = options;
  svgClear(layer);
  const group = svgEl("g", { class: "placeholder" }, layer);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, style: `fill:${episode.background}` }, group);
  svgText(`${episode.number} · ${episode.title}`, { class: "placeholder-kicker", x: 800, y: 330, "text-anchor": "middle" }, group);
  svgText(heading, { class: "placeholder-heading", x: 800, y: 420, "text-anchor": "middle" }, group);
  svgText(line, { class: "placeholder-line", x: 800, y: 480, "text-anchor": "middle" }, group);
  const back = svgEl("g", {
    class: "end-card-tab", transform: "translate(610 560)", tabindex: "0", role: "button", "aria-label": "Back to the shelf",
  }, group);
  const lift = svgEl("g", { class: "end-card-lift" }, back);
  svgEl("rect", { class: "end-card-tab-plate", x: 0, y: 0, width: 380, height: 110, rx: 18 }, lift);
  svgText("Back to the shelf", { class: "end-card-tab-label", x: 190, y: 67, "text-anchor": "middle" }, lift);
  const choose = (event) => {
    if (event) event.preventDefault();
    onBack();
  };
  back.addEventListener("click", choose);
  back.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") choose(event);
  });
}
