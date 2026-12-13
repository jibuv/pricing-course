/**
 * map_signs.js — the small signs off the map, bottom centre: The Lab, The
 * Forum, The Index and the results. Each is a keyboard-reachable button that
 * goes to its own page.
 */

import { svgEl, svgText } from "../stage/svg.js";

/** [label, hash, what it holds]. */
export const mapSignList = [
  ["The Lab", "#lab", "Practice: build it yourself"],
  ["The Forum", "#forum", "Real cases and the capstone"],
  ["The Index", "#glossary", "Every term, searchable"],
  ["Results", "#results", "Scores, weak topics, review"],
];

/**
 * Draw the signs.
 *
 * @param {SVGGElement} room The map.
 * @param {(hash: string) => void} onGo Follow a sign.
 * @param {(line: string) => void} onHover Show what a sign holds, or "" to clear.
 * @returns {SVGGElement} The signs.
 */
export function mapSignsDraw(room, onGo, onHover) {
  const group = svgEl("g", { class: "map-signs" }, room);
  mapSignList.forEach(([label, hash, line], index) => {
    const x = 400 + index * 168;
    const sign = svgEl("g", { class: "map-sign", transform: `translate(${x} 812)`, tabindex: "0", role: "link", "aria-label": `${label}: ${line}` }, group);
    svgEl("rect", { class: "map-sign-plate", x: 0, y: 0, width: 152, height: 52, rx: 26 }, sign);
    svgText(label, { class: "map-sign-label", x: 76, y: 33, "text-anchor": "middle" }, sign);
    const go = (event) => {
      event.preventDefault();
      onGo(hash);
    };
    sign.addEventListener("click", go);
    sign.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") go(event);
    });
    for (const [type, text] of [["pointerenter", line], ["focus", line], ["pointerleave", ""], ["blur", ""]]) {
      sign.addEventListener(type, () => onHover(text));
    }
  });
  return group;
}
