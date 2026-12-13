/**
 * shelf.js — the shelf: a dim records room, one warm lamp, a wooden plank and
 * one spine per episode standing on it.
 *
 * Drawing only lives here; each file's own art and behaviour is in
 * `shelf_file.js`. The lamp falls from the upper left, and the row is left with
 * a clear band above it for the line that names a file on hover or focus.
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";
import { shelfFileCreate } from "./shelf_file.js";
import { shelfActionsDraw } from "./shelf_actions.js";

const shelfSpineWidth = 88;
const shelfSpineGap = 12;
const shelfRowStartX = 56;
const shelfPlankTopY = 760;
const shelfPlankHeight = 22;

/**
 * The warm light from the upper left, and the vignette that keeps the corners dark.
 *
 * @param {SVGGElement} defs The stage's `<defs>`.
 * @returns {void}
 */
function shelfRoomDefs(defs) {
  const lamp = svgEl("radialGradient", {
    id: "shelfLamp", cx: "16%", cy: "4%", r: "88%",
  }, defs);
  svgEl("stop", { offset: "0%", "stop-color": "#2A3E46", "stop-opacity": 1 }, lamp);
  svgEl("stop", { offset: "52%", "stop-color": "#1D3038", "stop-opacity": 0.85 }, lamp);
  svgEl("stop", { offset: "100%", "stop-color": "#14232B", "stop-opacity": 0 }, lamp);

  const warm = svgEl("radialGradient", { id: "shelfWarmth", cx: "14%", cy: "0%", r: "52%" }, defs);
  svgEl("stop", { offset: "0%", "stop-color": "#F4A63A", "stop-opacity": 0.10 }, warm);
  svgEl("stop", { offset: "100%", "stop-color": "#F4A63A", "stop-opacity": 0 }, warm);

  const vignette = svgEl("radialGradient", { id: "shelfVignette", cx: "50%", cy: "46%", r: "72%" }, defs);
  svgEl("stop", { offset: "60%", "stop-color": "#0B171D", "stop-opacity": 0 }, vignette);
  svgEl("stop", { offset: "100%", "stop-color": "#0B171D", "stop-opacity": 0.55 }, vignette);

  const wood = svgEl("linearGradient", { id: "shelfWood", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  svgEl("stop", { offset: "0%", "stop-color": "#5A4330" }, wood);
  svgEl("stop", { offset: "26%", "stop-color": "#3A2A1E" }, wood);
  svgEl("stop", { offset: "100%", "stop-color": "#2A1D14" }, wood);
}

/**
 * The headings from the cold open, top left.
 *
 * @param {SVGGElement} group Parent to draw into.
 * @returns {void}
 */
function shelfHeadings(group) {
  // Placeholder copy: the home screen is expected to be replaced with the
  // course's own heading and wording.
  svgText("Sample course", { class: "shelf-kicker", x: 80, y: 110 }, group);
  svgText("Choose an episode to begin.", { class: "shelf-heading", x: 80, y: 180 }, group);
  svgText("Episode 1 is a working demonstration.", { class: "shelf-heading", x: 80, y: 244 }, group);
}

/**
 * The plank, its top edge and the soft shadow beneath it.
 *
 * @param {SVGGElement} group Parent to draw into.
 * @returns {void}
 */
function shelfPlank(group) {
  svgEl("rect", {
    x: 0, y: shelfPlankTopY + shelfPlankHeight, width: 1600, height: 26,
    fill: "#0B171D", opacity: 0.45,
  }, group);
  svgEl("rect", {
    x: 0, y: shelfPlankTopY + shelfPlankHeight, width: 1600, height: 9,
    fill: "#0B171D", opacity: 0.35,
  }, group);
  svgEl("rect", {
    x: 0, y: shelfPlankTopY, width: 1600, height: shelfPlankHeight, fill: "url(#shelfWood)",
  }, group);
  svgEl("rect", {
    x: 0, y: shelfPlankTopY, width: 1600, height: 4, fill: "#6B523B", opacity: 0.85,
  }, group);
}

/**
 * Draw the shelf and hand back the movements the router plays on it.
 *
 * @param {Object} options
 * @param {SVGGElement} options.layer The shelf layer of the stage.
 * @param {SVGGElement} options.defs The stage's `<defs>`.
 * @param {Object[]} options.episodes The fifteen episodes, in shelf order.
 * @param {{signal: AbortSignal, reducedMotion: boolean}} options.env Motion environment.
 * @param {Function} options.animate Animate one node and resolve when it ends.
 * @param {(episode: Object) => void} options.onChoose A released file was chosen.
 * @param {Object} [options.progress] The saved record, for the spine marks.
 * @param {(episodeId: string) => string[]} [options.sceneIdsOf] Scene ids per episode.
 * @param {() => void} [options.onExport] Export progress was pressed.
 * @param {() => void} [options.onImport] Import progress was pressed.
 * @returns {{arrive: () => Promise<void>, takeDown: (episode: Object) => Promise<void>,
 *   badFile: () => void, teardown: () => void}}
 */
export function shelfRender(options) {
  const { layer, defs, episodes, env, animate, onChoose } = options;
  const progress = options.progress || null;
  const sceneIdsOf = options.sceneIdsOf || (() => []);
  svgClear(layer);
  shelfRoomDefs(defs);

  const room = svgEl("g", { class: "shelf" }, layer);
  svgEl("rect", { class: "shelf-wall", x: 0, y: 0, width: 1600, height: 900 }, room);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, fill: "url(#shelfLamp)" }, room);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, fill: "url(#shelfWarmth)" }, room);

  shelfHeadings(room);

  const hoverLine = svgEl("text", { class: "shelf-hover", x: 1544, y: 128, "text-anchor": "end" }, room);
  let hovering = null;

  shelfPlank(room);
  const row = svgEl("g", { class: "shelf-row" }, room);

  const files = episodes.map((episode, index) => shelfFileCreate(
    episode,
    shelfRowStartX + index * (shelfSpineWidth + shelfSpineGap),
    row,
    {
      env,
      animate,
      progress,
      sceneIds: sceneIdsOf(episode.id),
      onHover: (line) => {
        hovering = line;
        hoverLine.textContent = line || "";
        hoverLine.style.opacity = line ? "1" : "0";
      },
      onOpen: onChoose,
    },
  ));

  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, fill: "url(#shelfVignette)", "pointer-events": "none" }, room);

  const actions = shelfActionsDraw({
    room,
    onExport: options.onExport || (() => {}),
    onImport: options.onImport || (() => {}),
  });

  return {
    /** Show the bad-import line for four seconds. @returns {void} */
    badFile() { actions.badFile(); },
    /** Let the files rise into place, one after another. @returns {Promise<void>} */
    arrive() {
      return Promise.all(files.map((file, index) => file.arrive(index)));
    },
    /**
     * Take a file off the shelf, then dissolve the whole picture into deep water.
     *
     * @param {Object} episode The episode whose file is taken down.
     * @returns {Promise<void>}
     */
    async takeDown(episode) {
      const file = files.find((candidate) => candidate.episode.number === episode.number);
      if (file) await file.taken();
      if (hovering) hoverLine.style.opacity = "0";
      await animate(room, [{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: "ease-in" }, env);
    },
    /** Empty the shelf layer. @returns {void} */
    teardown() {
      svgClear(layer);
    },
  };
}
