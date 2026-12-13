/**
 * shelf_marks.js — what a file's spine and hover line say about the learner's
 * progress: nothing when not started; an amber ribbon bookmark hanging from
 * the top once the film has been started or finished; a round ember "Passed"
 * stamp with the best score once the finale has been passed.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { progressGet } from "../../domain/progress.js";

const shelfMarkWidth = 88;

/**
 * Draw the progress marks onto one spine.
 *
 * @param {Object} episode The shelf episode `{ id, height, available }`.
 * @param {Object|null} progress The saved record, or null for a fresh learner.
 * @param {SVGGElement} lift The spine's lift group, in spine coordinates.
 * @returns {void}
 */
export function shelfMarksDraw(episode, progress, lift) {
  if (!progress || !episode.available) return;
  const entry = progressGet(progress, episode.id);
  if (entry.state === "notStarted" && !entry.lastSceneId) return;
  const top = -episode.height;

  // The ribbon bookmark, hanging over the top edge and down the spine's face.
  svgEl("path", {
    class: "shelf-ribbon",
    d: `M${shelfMarkWidth - 30} ${top - 12}h18v66l-9-9-9 9z`,
  }, lift);

  if (entry.state !== "quizPassed") return;
  const score = entry.bestScore === null ? "" : `${Math.round(entry.bestScore * 15)}/15`;
  const stamp = svgEl("g", {
    class: "shelf-stamp", transform: `translate(${shelfMarkWidth - 20} -74) rotate(-8) scale(0.72)`,
  }, lift);
  svgEl("circle", { class: "shelf-stamp-ring", cx: 0, cy: 0, r: 33 }, stamp);
  svgText("Passed", { class: "shelf-stamp-word", x: 0, y: -2, "text-anchor": "middle" }, stamp);
  if (score) {
    svgText(score, { class: "shelf-stamp-score", x: 0, y: 18, "text-anchor": "middle" }, stamp);
  }
}

/**
 * The hover line for one file, with its progress.
 *
 * @param {Object} episode The shelf episode.
 * @param {Object|null} progress The saved record, or null.
 * @param {string[]} sceneIds The playable episode's scene ids, in play order.
 * @returns {string} e.g. `"1  The business model · continue from scene 5 of 13"`.
 */
export function shelfHoverLine(episode, progress, sceneIds) {
  const base = `${episode.number}  ${episode.title}`;
  if (!episode.available) return `${base} · not yet released`;
  if (!progress) return base;
  const entry = progressGet(progress, episode.id);
  if (entry.state === "quizPassed") {
    const score = entry.bestScore === null ? "" : ` ${Math.round(entry.bestScore * 15)}/15`;
    return `${base} · finale passed${score}`;
  }
  if (entry.state === "studied") return `${base} · film watched, finale to take`;
  if (entry.lastSceneId && sceneIds.includes(entry.lastSceneId)) {
    const scene = sceneIds.indexOf(entry.lastSceneId) + 1;
    return `${base} · continue from scene ${scene} of ${sceneIds.length}`;
  }
  return base;
}