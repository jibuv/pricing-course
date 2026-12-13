/**
 * shelf_spine.js — the art of one spine: the coloured board, its darker bands,
 * the paper number plate, the seal on a file that is not released yet,
 * the title running up the spine and the finger hole.
 *
 * Everything is drawn in the spine's own coordinates, where y = 0 is the bottom
 * edge standing on the plank and the top is y = -height. The title is measured
 * where it is drawn and shrunk, then centred, so it always fits between the
 * finger hole and the seal on whatever fonts the machine has.
 */

import { svgEl, svgText } from "../stage/svg.js";

const spineWidth = 88;
const plateSize = 64;
/** How far the plate sits below the top edge of the spine. */
const plateInset = 24;
const sealGap = 12;
const sealHeight = 26;
const holeY = -44;
const holeRadius = 13;
/** Air kept clear either side of the title. */
const titleGap = 6;
const titleMaxSize = 24;
const titleMinSize = 18;
/** Georgia's average advance, as a share of the size, used only as a fallback. */
const titleAdvance = 0.5;

/**
 * A band across the spine with only one pair of corners rounded, so the top
 * and bottom bands follow the spine's radius 6.
 *
 * @param {number} height Spine height.
 * @param {boolean} top True for the band at the top of the spine.
 * @returns {string} A path description.
 */
function spineBandPath(height, top) {
  const band = 10;
  if (top) {
    const y = -height;
    return `M0 ${y + 6}a6 6 0 0 1 6-6h76a6 6 0 0 1 6 6v${band}H0z`;
  }
  return `M0 ${-band}h88v4a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z`;
}

/**
 * The y of the top of the seal, and so of everything drawn under the plate.
 *
 * @param {number} height Spine height.
 * @returns {number} Negative, in the spine's own coordinates.
 */
function spineSealTopY(height) {
  return -height + plateInset + plateSize + sealGap;
}

/**
 * The band the title may run along. It starts clear of the finger hole near the
 * bottom of the spine and ends clear of the seal, which sits 12 units under the
 * number plate, so the two never overlap.
 *
 * @param {number} height Spine height.
 * @returns {{start: number, room: number}} The y the title may start from, and
 *   how far along the spine it may run.
 */
export function spineTitleBand(height) {
  const start = holeY - holeRadius - titleGap;
  const ceiling = spineSealTopY(height) + sealHeight + titleGap;
  return { start, room: start - ceiling };
}

/**
 * How wide a title is drawn, measured where the browser can measure it.
 *
 * @param {Element} node The title's text element.
 * @param {number} size The size it is drawn at.
 * @param {string} title The title itself, for the estimate.
 * @returns {number} Its length along the spine, in stage units.
 */
function spineTitleLength(node, size, title) {
  if (typeof node.getComputedTextLength === "function") {
    return node.getComputedTextLength();
  }
  return title.length * titleAdvance * size;
}

/**
 * Draw the title running up the spine: rotated -90 degrees so it reads bottom
 * to top, shrunk until it fits its band, and centred in it.
 *
 * @param {Object} episode The episode.
 * @param {number} height Spine height.
 * @param {SVGGElement} lift The group to draw into.
 * @returns {void}
 */
function spineTitleDraw(episode, height, lift) {
  const band = spineTitleBand(height);
  const x = spineWidth / 2 + 9;
  const node = svgText(episode.title, {
    class: "shelf-file-title",
    "text-anchor": "start",
    style: `fill:${episode.text};font-size:${titleMaxSize}px`,
  }, lift);

  let size = titleMaxSize;
  let length = spineTitleLength(node, size, episode.title);
  while (size > titleMinSize && length > band.room) {
    size -= 1;
    node.style.fontSize = `${size}px`;
    length = spineTitleLength(node, size, episode.title);
  }

  // rotate(-90) turns local +x into "up the spine", so the title is placed as
  // far up as its centring in the band needs.
  const startAlong = band.start - Math.max(0, (band.room - length) / 2);
  node.setAttribute("transform", `translate(${x} ${startAlong}) rotate(-90)`);
}

/**
 * Draw one spine into its lift group.
 *
 * @param {Object} episode The episode, from `content/course/episodes.js`.
 * @param {SVGGElement} lift The lift group, translated to the spine's corner.
 * @returns {void}
 */
export function shelfSpineDraw(episode, lift) {
  const height = episode.height;
  const dark = "rgba(0,0,0,0.22)";

  // The board, its two darker bands and the lamp's sheen along the left edge.
  svgEl("rect", { x: 0, y: -height, width: spineWidth, height, rx: 6, fill: episode.colour }, lift);
  svgEl("path", { d: spineBandPath(height, true), fill: dark }, lift);
  svgEl("path", { d: spineBandPath(height, false), fill: dark }, lift);
  svgEl("rect", {
    class: "shelf-file-sheen", x: 5, y: -height + 6, width: 12, height: height - 12, rx: 6,
  }, lift);

  svgEl("rect", {
    x: (spineWidth - plateSize) / 2, y: -height + plateInset, width: plateSize, height: plateSize,
    rx: 4, fill: "#FBF1DC",
  }, lift);
  svgText(String(episode.number), {
    class: "shelf-file-number", x: spineWidth / 2, y: -height + plateInset + plateSize / 2 + 12,
    "text-anchor": "middle",
  }, lift);

  if (!episode.available) {
    const sealTop = -height + plateInset + plateSize + sealGap;
    svgEl("rect", {
      x: 0, y: sealTop, width: spineWidth, height: sealHeight, fill: "#FBF1DC", opacity: 0.92,
    }, lift);
    svgText("sealed", {
      class: "shelf-file-seal", x: spineWidth / 2, y: sealTop + sealHeight / 2 + 5,
      "text-anchor": "middle",
    }, lift);
  }

  spineTitleDraw(episode, height, lift);

  svgEl("circle", {
    cx: spineWidth / 2, cy: holeY, r: holeRadius, fill: "#14232B", "fill-opacity": 0.55,
  }, lift);
  svgEl("circle", {
    cx: spineWidth / 2, cy: holeY, r: holeRadius, fill: "none", stroke: episode.accent,
    "stroke-width": 1.6,
  }, lift);
}
