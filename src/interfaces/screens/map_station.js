/**
 * map_station.js — one station on the journey map: a ring with the episode's
 * number, the place's name and the episode's title beside it, and its
 * progress (hollow, filled when studied, a star when the finale is passed).
 * Built episodes are buttons; the rest are dimmed.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { progressGet } from "../../domain/progress.js";

const mapRing = 24;
const mapTitleChars = 20;

/**
 * Wrap a title into lines of about 20 characters, at spaces.
 *
 * @param {string} title The episode title.
 * @returns {string[]} One or two lines.
 */
export function mapWrapTitle(title) {
  const lines = [""];
  for (const word of title.split(" ")) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + word).length > mapTitleChars) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

/**
 * Where a station's two label lines go.
 *
 * @param {{x: number, y: number, side: string}} at The station.
 * @returns {{x: number, nameY: number, titleY: number, anchor: string}} Label placement.
 */
function mapLabelPlace(at) {
  switch (at.side) {
    case "below": return { x: at.x, nameY: at.y + 58, titleY: at.y + 82, anchor: "middle" };
    case "left": return { x: at.x - 40, nameY: at.y - 4, titleY: at.y + 20, anchor: "end" };
    case "right": return { x: at.x + 40, nameY: at.y - 4, titleY: at.y + 20, anchor: "start" };
    default: return { x: at.x, nameY: at.y - 60, titleY: at.y - 36, anchor: "middle" };
  }
}

/**
 * Draw a station.
 *
 * @param {Object} episode From courseEpisodes.
 * @param {Object} at From mapStations.
 * @param {Element} parent The map's station layer.
 * @param {Object|null} progress The learner's progress.
 * @param {{onOpen: function(Object): void, onHover: function(Object|null): void}} hooks Events.
 * @returns {{episode: Object, at: Object, node: Element}} The station.
 */
export function mapStationDraw(episode, at, parent, progress, hooks) {
  const entry = progress ? progressGet(progress, episode.id) : { state: "notStarted" };
  const state = episode.available ? entry.state : "closed";
  const node = svgEl("g", {
    class: `map-station map-${state} map-line-${at.line}`, transform: `translate(${at.x} ${at.y})`,
    tabindex: episode.available ? "0" : "-1", role: episode.available ? "button" : "img",
    "aria-label": `${episode.number}. ${at.name}: ${episode.title}${episode.available ? "" : ", not yet open"}`,
  }, parent);
  svgEl("circle", { class: "map-glow", r: mapRing + 16 }, node);
  svgEl("circle", { class: "map-ring", r: mapRing }, node);
  svgText(String(episode.number), { class: "map-number", y: 8, "text-anchor": "middle" }, node);
  if (state === "quizPassed") {
    svgEl("path", { class: "map-star", d: "M0 -13 L4 -4 L13 -4 L6 2 L9 11 L0 6 L-9 11 L-6 2 L-13 -4 L-4 -4 Z", transform: `translate(${mapRing - 2} ${-mapRing + 2}) scale(0.9)` }, node);
  }
  const place = mapLabelPlace(at);
  const dx = place.x - at.x;
  const lines = mapWrapTitle(episode.title);
  const lift = at.side === "above" ? (lines.length - 1) * 22 : 0;
  const label = svgEl("g", { class: "map-label" }, node);
  svgText(at.name, { class: "map-name", x: dx, y: place.nameY - at.y - lift, "text-anchor": place.anchor }, label);
  lines.forEach((line, i) => {
    svgText(line, { class: "map-title", x: dx, y: place.titleY - at.y - lift + i * 22, "text-anchor": place.anchor }, label);
  });
  if (episode.available) {
    const open = (event) => {
      if (event) event.preventDefault();
      hooks.onOpen(episode);
    };
    node.addEventListener("click", open);
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") open(event);
    });
  }
  node.addEventListener("pointerenter", () => hooks.onHover(episode));
  node.addEventListener("pointerleave", () => hooks.onHover(null));
  node.addEventListener("focus", () => hooks.onHover(episode));
  node.addEventListener("blur", () => hooks.onHover(null));
  return { episode, at, node };
}
