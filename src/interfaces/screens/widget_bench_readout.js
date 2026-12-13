/**
 * widget_bench_readout.js — one widget's place on the bench: the group it draws
 * into, its label, and the line beside it that carries its live value and then
 * the value it resolved with. The group is made once and emptied between runs,
 * so a widget always draws into a group that is really on the stage.
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";
import { benchPositions, benchReadoutOffset } from "./widget_bench_specs.js";

/** How long a resolved widget stays on screen before it is offered again. */
export const benchRestartMs = 1500;

/**
 * Draw a widget's group, label and readout.
 *
 * @param {SVGGElement} root The bench's group.
 * @param {{type: string, label: string}} spec The bench entry.
 * @returns {{group: SVGGElement, live: (text: string) => void,
 *   resolved: (text: string) => void, clear: () => void}} The widget's place.
 */
export function benchReadoutCreate(root, spec) {
  const group = svgEl("g", { class: `bench-${spec.type}` }, root);
  const [x, y] = benchPositions[spec.type];
  svgText(spec.label, { class: "bench-label", x, y }, root);
  const readout = svgText("—", { class: "bench-value", x: x + benchReadoutOffset, y }, root);
  return {
    group,
    /** The value as the learner moves it. @param {string} text @returns {void} */
    live: (text) => { readout.textContent = text; },
    /** The value the ask resolved with. @param {string} text @returns {void} */
    resolved: (text) => { readout.textContent = `resolved: ${text}`; },
    /** Empty the group so the widget can be drawn again. @returns {void} */
    clear: () => svgClear(group),
  };
}

/**
 * How a resolved result reads on the bench.
 *
 * @param {*} result What the widget resolved with.
 * @returns {string} One short line.
 */
export function benchResultText(result) {
  if (result !== null && typeof result === "object") return JSON.stringify(result);
  return String(result);
}
