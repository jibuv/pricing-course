/**
 * motor_objects.js — pictures every motor episode shares: cars of four body
 * types, a driver, a phone showing a quote, a paper card, a coin and an arrow.
 * Every helper draws through ctx.el, so a scene can rebuild it on any page.
 * Tones are `--tone-*` names (see styles/worlds.css and formula.css).
 */

import { sceneText } from "./scene_draw.js";

/** Side-view outlines, 240 units long, wheels on y = 0; one per body type. */
const motorBodies = {
  hatchback: "M-120 -18 L-118 -52 L-70 -60 L-40 -100 L40 -100 L78 -58 L118 -50 L120 -18 Z",
  sedan: "M-120 -18 L-118 -48 L-80 -56 L-48 -96 L36 -96 L72 -58 L118 -54 L120 -18 Z",
  suv: "M-120 -18 L-120 -66 L-96 -72 L-74 -120 L60 -120 L84 -76 L118 -70 L120 -18 Z",
  sports: "M-122 -18 L-120 -40 L-60 -52 L-24 -82 L34 -82 L76 -52 L120 -44 L122 -18 Z",
};

/**
 * A car seen from the side, centred on (x, y) with its wheels resting on y.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {number} x Centre x.
 * @param {number} y Ground y.
 * @param {{body?: string, tone?: string, scale?: number, label?: string}} [opts] Options.
 * @returns {Element} The car's group.
 */
export function motorCar(ctx, parent, x, y, opts = {}) {
  const scale = opts.scale || 1;
  const tone = opts.tone || "sky";
  const g = ctx.el("g", { class: "motor-car", transform: `translate(${x} ${y}) scale(${scale})` }, parent);
  ctx.el("ellipse", { cx: 0, cy: 6, rx: 130, ry: 10, style: "fill: rgba(0,0,0,0.28)" }, g);
  ctx.el("path", { d: motorBodies[opts.body || "sedan"], style: `fill: var(--tone-${tone}); stroke: rgba(0,0,0,0.35); stroke-width: 3` }, g);
  ctx.el("path", { d: "M-34 -90 L28 -90 L56 -60 L-60 -60 Z", style: "fill: rgba(16,26,61,0.55)", transform: (opts.body === "sports") ? "translate(4 12) scale(1 0.8)" : (opts.body === "suv" ? "translate(8 -22) scale(1.1 1.15)" : "") }, g);
  for (const wx of [-70, 72]) {
    ctx.el("circle", { cx: wx, cy: -14, r: 24, style: "fill: #1b1d24" }, g);
    ctx.el("circle", { cx: wx, cy: -14, r: 10, style: "fill: #c9ccd6" }, g);
  }
  if (opts.label) sceneText(ctx, g, opts.label, 0, 58, { anchor: "middle", cls: "scene-small" });
  return g;
}

/**
 * A simple driver figure standing on y.
 *
 * @param {{tone?: string, scale?: number, label?: string}} [opts] Options.
 * @returns {Element} The figure's group.
 */
export function motorPerson(ctx, parent, x, y, opts = {}) {
  const s = opts.scale || 1;
  const g = ctx.el("g", { class: "motor-person", transform: `translate(${x} ${y}) scale(${s})` }, parent);
  const fill = `fill: var(--tone-${opts.tone || "paper"})`;
  ctx.el("circle", { cx: 0, cy: -150, r: 26, style: fill }, g);
  ctx.el("path", { d: "M-34 -112 Q0 -124 34 -112 L42 -40 L22 -40 L18 0 L-18 0 L-22 -40 L-42 -40 Z", style: fill }, g);
  if (opts.label) sceneText(ctx, g, opts.label, 0, 36, { anchor: "middle", cls: "scene-small" });
  return g;
}

/**
 * A phone showing a quote: a title line and a large figure.
 *
 * @param {{title?: string, figure?: string, sub?: string}} [opts] Text on the screen.
 * @returns {{group: Element, figure: Element}} The phone and its figure node.
 */
export function motorPhone(ctx, parent, x, y, opts = {}) {
  const g = ctx.el("g", { class: "motor-phone", transform: `translate(${x} ${y})` }, parent);
  ctx.el("rect", { x: -120, y: -230, width: 240, height: 460, rx: 34, style: "fill: #10131c; stroke: rgba(255,255,255,0.35); stroke-width: 3" }, g);
  ctx.el("rect", { x: -104, y: -200, width: 208, height: 400, rx: 18, style: "fill: var(--colour-paper)" }, g);
  sceneText(ctx, g, opts.title || "Your quote", 0, -130, { anchor: "middle", cls: "scene-small", tone: "ink" }).style.fill = "#14232B";
  const figure = sceneText(ctx, g, opts.figure || "", 0, -40, { anchor: "middle", cls: "scene-big" });
  figure.style.fill = "#14232B";
  figure.style.fontSize = "58px";
  if (opts.sub) sceneText(ctx, g, opts.sub, 0, 20, { anchor: "middle", cls: "scene-small" }).style.fill = "#46505a";
  return { group: g, figure };
}

/**
 * A paper card with a title and lines of text, top-left at (x, y).
 *
 * @param {{width?: number, title?: string, lines?: string[], tone?: string, size?: number}} [opts] Options.
 * @returns {{group: Element, texts: Element[]}} The card and its line nodes.
 */
export function motorCard(ctx, parent, x, y, opts = {}) {
  const width = opts.width || 360;
  const size = opts.size || 24;
  const lines = opts.lines || [];
  const height = 70 + lines.length * (size + 14);
  const g = ctx.el("g", { class: "motor-card", transform: `translate(${x} ${y})` }, parent);
  ctx.el("rect", { x: 0, y: 0, width, height, rx: 14, style: `fill: rgba(255,244,214,0.08); stroke: var(--tone-${opts.tone || "prompt"}); stroke-width: 3` }, g);
  if (opts.title) sceneText(ctx, g, opts.title, 22, 42, { cls: "scene-label", tone: opts.tone || "prompt" });
  const texts = lines.map((line, i) => sceneText(ctx, g, line, 22, 42 + (i + 1) * (size + 14), { cls: "scene-small", size }));
  return { group: g, texts };
}

/**
 * A coin with an optional label inside.
 *
 * @returns {Element} The coin's group.
 */
export function motorCoin(ctx, parent, x, y, r = 22, tone = "cost", label = "") {
  const g = ctx.el("g", { class: "motor-coin", transform: `translate(${x} ${y})` }, parent);
  ctx.el("circle", { r, style: `fill: var(--tone-${tone}); stroke: rgba(0,0,0,0.3); stroke-width: 2` }, g);
  if (label) sceneText(ctx, g, label, 0, r * 0.32, { anchor: "middle", cls: "scene-small", size: Math.round(r * 0.9) }).style.fill = "#14232B";
  return g;
}

/**
 * A straight arrow from (x1, y1) to (x2, y2).
 *
 * @returns {Element} The arrow's group.
 */
export function motorArrow(ctx, parent, x1, y1, x2, y2, tone = "prompt") {
  const g = ctx.el("g", { class: "motor-arrow" }, parent);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = x2 - 18 * Math.cos(a);
  const hy = y2 - 18 * Math.sin(a);
  ctx.el("line", { x1, y1, x2: hx, y2: hy, style: `stroke: var(--tone-${tone}); stroke-width: 5; stroke-linecap: round` }, g);
  const p = (d) => `${x2 + 0},${y2 + 0} ${hx + 11 * Math.cos(a + d)},${hy + 11 * Math.sin(a + d)}`;
  ctx.el("polygon", { points: `${p(Math.PI / 2)} ${hx + 11 * Math.cos(a - Math.PI / 2)},${hy + 11 * Math.sin(a - Math.PI / 2)}`, style: `fill: var(--tone-${tone})` }, g);
  return g;
}
