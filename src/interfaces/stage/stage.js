/**
 * stage.js — the one scalable drawing the whole course plays on.
 *
 * Nothing is drawn here except the backdrop: the shelf and the scenes draw
 * themselves into the layer this file hands back. The backdrop takes the
 * episode's deep water colour through a CSS class, not a `fill` attribute, so
 * the token resolves in every browser.
 */

import { svgEl, svgClear } from "./svg.js";

const stageWorld = "demo";
const stageWidth = 1600;
const stageHeight = 900;

/**
 * Build the stage: an SVG that fills the window and keeps its 16:9 shape, plus
 * the HTML layers captions and controls are drawn in.
 *
 * @param {HTMLElement} appEl The `<div id="app">` root.
 * @param {string} [world] Colour world to open in; the router sets it per episode.
 * @returns {{appEl: HTMLElement, svg: SVGSVGElement, sceneRoot: SVGGElement, layers: HTMLElement}}
 *   The stage, the scene's own `<g>`, and the HTML layer stack.
 */
export function stageCreate(appEl, world = stageWorld) {
  appEl.setAttribute("data-world", world);

  const svg = svgEl("svg", {
    viewBox: `0 0 ${stageWidth} ${stageHeight}`,
    preserveAspectRatio: "xMidYMid meet",
    role: "application",
    "aria-label": "Sample course: the shelf. A film stage; episodes are opened from the shelf.",
  });

  svgEl("rect", { class: "stage-backdrop", x: 0, y: 0, width: stageWidth, height: stageHeight }, svg);

  const shelfLayer = svgEl("g", { class: "stage-layer stage-layer-shelf" }, svg);
  const sceneRoot = svgEl("g", { class: "stage-layer stage-layer-scene" }, svg);

  const layers = document.createElement("div");
  layers.className = "stage-layers";

  // The decision-point frame and its tag: shown by `data-freeze` on the app.
  const freeze = document.createElement("div");
  freeze.className = "freeze-frame";
  freeze.setAttribute("aria-hidden", "true");
  const tag = document.createElement("div");
  tag.className = "freeze-tag";
  tag.textContent = "Your call";
  freeze.appendChild(tag);

  appEl.appendChild(svg);
  appEl.appendChild(layers);
  appEl.appendChild(freeze);
  const defs = svgEl("defs", {}, svg);
  svg.insertBefore(defs, svg.firstChild);

  // Everything a scene draws stays inside the 1600 x 900 stage, so a window
  // wider than 16:9 shows plain ink beside it, not drifting scenery.
  const frame = svgEl("clipPath", { id: "stageFrame" }, defs);
  svgEl("rect", { x: 0, y: 0, width: stageWidth, height: stageHeight }, frame);
  sceneRoot.setAttribute("clip-path", "url(#stageFrame)");

  return { appEl, svg, defs, shelfLayer, sceneRoot, layers };
}

/**
 * Empty the scene layer, ready for a scene to be drawn again from nothing.
 *
 * @param {SVGGElement} sceneRoot The scene's own `<g>`.
 * @returns {void}
 */
export function stageClearScene(sceneRoot) {
  svgClear(sceneRoot);
}
