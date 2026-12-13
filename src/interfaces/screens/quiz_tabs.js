/**
 * quiz_tabs.js — paper tabs drawn on the stage: the paper plates the
 * finale, the cheat sheet and the shelf's choices are taken through.
 *
 * Drawing only: a tab is a focusable group with a shadow, a plate and a label,
 * chosen by click, Enter or Space. Nothing here knows what a tab does.
 */

import { svgEl, svgText } from "../stage/svg.js";

/**
 * Draw one paper tab.
 *
 * @param {Object} options
 * @param {SVGGElement} options.parent Where the tab is placed.
 * @param {number} options.x Left edge, in stage units.
 * @param {number} options.y Top edge, in stage units.
 * @param {number} options.width Tab width.
 * @param {number} [options.height] Tab height; 96 by default.
 * @param {string} options.label The words on the tab.
 * @param {() => void} options.onChoose The tab was taken.
 * @returns {SVGGElement} The tab's outer group, for further styling.
 */
export function quizTabDraw(options) {
  const { parent, x, y, width, label, onChoose } = options;
  const height = options.height || 96;
  const tab = svgEl("g", {
    class: "quiz-tab", transform: `translate(${x} ${y})`,
    tabindex: "0", role: "button", "aria-label": label,
  }, parent);
  const lift = svgEl("g", { class: "quiz-tab-lift" }, tab);
  svgEl("rect", { class: "quiz-tab-shadow", x: 6, y: 10, width, height, rx: 16 }, lift);
  svgEl("rect", { class: "quiz-tab-plate", x: 0, y: 0, width, height, rx: 16 }, lift);
  svgText(label, {
    class: "quiz-tab-label", x: width / 2, y: height / 2 + 11, "text-anchor": "middle",
  }, lift);
  const choose = (event) => {
    if (event) event.preventDefault();
    if (tab.getAttribute("aria-disabled") === "true") return;
    onChoose();
  };
  tab.addEventListener("click", choose);
  tab.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") choose(event);
  });
  return tab;
}

/**
 * Draw a row of tabs, evenly spread and centred on the stage.
 *
 * @param {SVGGElement} parent Where the row is placed.
 * @param {Array<{label: string, onChoose: Function}>} tabs The tabs, in order.
 * @param {number} y Top edge of the row.
 * @param {number} [width] Width of each tab; 380 by default.
 * @returns {SVGGElement[]} The tabs' outer groups.
 */
export function quizTabRow(parent, tabs, y, width = 380) {
  const gap = 40;
  const left = (1600 - (width * tabs.length + gap * (tabs.length - 1))) / 2;
  return tabs.map((tab, index) => quizTabDraw({
    parent, x: left + index * (width + gap), y, width,
    label: tab.label, onChoose: tab.onChoose,
  }));
}