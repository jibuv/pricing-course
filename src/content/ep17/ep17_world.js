/**
 * ep17_world.js — pictures and helpers episode 17 (The Crash Museum) shares:
 * the museum's wall and floor, plinths carrying crashed cars, the guide, the
 * placard that holds each exhibit's case, plaque lines that become choice tabs,
 * a "cause" stamp, and a decision loop.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorCar, motorPerson } from "../shared/motor_objects.js";

/** The episode's own figures. */
export const ep17F = bibleFigures.ep17;

/** Brass, the museum's decoration colour (not a data colour). */
export const ep17Brass = "#E2B866";

/** How many exhibits the museum holds. */
export const ep17Count = 11;

/**
 * Ask a choice until the right answer; a wrong pick shows its hint, waits, and asks again.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} group Where the choice is drawn (cleared each time).
 * @param {{options: Object[], answer: string, hints: Object, ms?: number}} spec The choice.
 * @returns {Promise<void>}
 */
export async function ep17Choose(ctx, group, spec) {
  const ms = spec.ms || 6500;
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) return;
    ctx.hint(spec.hints[chosen], ms);
    await ctx.wait(ms);
  }
}

/** The museum's back wall, skirting and tiled floor (floor from y = 640 to 680). */
export function ep17Room(ctx, floorY = 640) {
  const g = ctx.el("g", { class: "ep17-room" });
  ctx.el("rect", { x: 0, y: 0, width: 1600, height: floorY, style: "fill: rgba(255,226,206,0.035)" }, g);
  ctx.el("rect", { x: 0, y: floorY, width: 1600, height: 680 - floorY + 4, style: "fill: rgba(0,0,0,0.3)" }, g);
  ctx.el("line", { x1: 0, y1: floorY, x2: 1600, y2: floorY, style: `stroke: ${ep17Brass}; stroke-opacity: 0.45; stroke-width: 3` }, g);
  for (let x = 80; x <= 1520; x += 120) {
    ctx.el("line", { x1: x, y1: floorY, x2: Math.min(1600, Math.max(0, 800 + (x - 800) * 1.1)), y2: 684, style: "stroke: rgba(251,241,220,0.08); stroke-width: 2" }, g);
  }
  return g;
}

/** A soft spotlight cone from the ceiling down to (x, y), half-width w at the bottom. */
export function ep17Spot(ctx, parent, x, y, w) {
  return ctx.el("polygon", { points: `${x - 26},0 ${x + 26},0 ${x + w},${y} ${x - w},${y}`, style: "fill: rgba(255,240,200,0.07)" }, parent);
}

/**
 * A crashed car: tilted, its bonnet crumpled, a crack and a wisp of smoke.
 *
 * @param {{body?: string, tone?: string, scale?: number, tilt?: number}} [opts] Options.
 * @returns {Element} The wreck's group.
 */
export function ep17Wreck(ctx, parent, x, y, opts = {}) {
  const s = opts.scale || 0.6;
  const g = ctx.el("g", { class: "ep17-wreck", transform: `translate(${x} ${y}) rotate(${opts.tilt === undefined ? -6 : opts.tilt}) scale(${s})` }, parent);
  motorCar(ctx, g, 0, 0, { body: opts.body || "sedan", tone: opts.tone || "claims", scale: 1 });
  ctx.el("path", { d: "M84 -58 L104 -44 L96 -34 L122 -30 L112 -18 L84 -18 Z", style: "fill: #2a1b1b; stroke: rgba(0,0,0,0.5); stroke-width: 2" }, g);
  ctx.el("polyline", { points: "-20,-86 -6,-64 -22,-52 -2,-34", style: "fill: none; stroke: #1b1010; stroke-width: 4; stroke-linejoin: round" }, g);
  for (const [cx, cy, r] of [[96, -78, 14], [110, -100, 18], [128, -128, 22]]) {
    ctx.el("circle", { cx, cy, r, style: "fill: rgba(220,210,205,0.22)" }, g);
  }
  return g;
}

/**
 * A plinth standing on the floor at `ground`, centred on x, with its number on a brass plate.
 *
 * @param {{width?: number, height?: number, n?: number|string, size?: number}} [opts] Options.
 * @returns {{group: Element, top: number, plate: Element}} The plinth, the y of its top, its plate text.
 */
export function ep17Plinth(ctx, parent, x, ground, opts = {}) {
  const w = opts.width || 190;
  const h = opts.height || 184;
  const g = ctx.el("g", { class: "ep17-plinth" }, parent);
  const top = ground - h - 18;
  ctx.el("rect", { x: x - w / 2 - 14, y: top, width: w + 28, height: 18, rx: 4, style: "fill: #6d4b48" }, g);
  ctx.el("rect", { x: x - w / 2, y: top + 18, width: w, height: h, style: "fill: #4e3331; stroke: rgba(0,0,0,0.35); stroke-width: 2" }, g);
  ctx.el("rect", { x: x - w / 2, y: top + 18, width: w * 0.22, height: h, style: "fill: rgba(255,255,255,0.05)" }, g);
  const size = opts.size || 22;
  ctx.el("rect", { x: x - w * 0.3, y: top + 18 + h * 0.3, width: w * 0.6, height: size * 1.7, rx: 5, style: `fill: ${ep17Brass}` }, g);
  const plate = sceneText(ctx, g, opts.n === undefined ? "" : `No. ${opts.n}`, x, top + 18 + h * 0.3 + size * 1.2, { anchor: "middle", cls: "scene-small", size });
  plate.style.fill = "#2b1a12";
  return { group: g, top, plate };
}

/**
 * The guide: a figure with a peaked cap and a pointer stick held towards (px, py).
 *
 * @returns {Element} The guide's group (translate(x y) scale(s)).
 */
export function ep17Guide(ctx, parent, x, y, opts = {}) {
  const s = opts.scale || 0.72;
  const g = ctx.el("g", { class: "ep17-guide", transform: `translate(${x} ${y}) scale(${s})` }, parent);
  motorPerson(ctx, g, 0, 0, { tone: "rose", scale: 1 });
  ctx.el("path", { d: "M-28 -168 L28 -168 L36 -160 L-24 -158 Z", style: "fill: #2b1a12" }, g);
  ctx.el("rect", { x: -22, y: -186, width: 44, height: 20, rx: 6, style: "fill: #2b1a12" }, g);
  if (opts.pointer !== false) ctx.el("line", { x1: 30, y1: -96, x2: 96, y2: -196, style: `stroke: ${ep17Brass}; stroke-width: 6; stroke-linecap: round` }, g);
  return g;
}

/**
 * One exhibit's set: room, spotlight, the exhibit number, a plinth with a wreck,
 * the guide, and the placard (x 440 to 1570) with the exhibit's title.
 *
 * @param {{n: number, title: string, body?: string, tone?: string}} spec The exhibit.
 * @returns {{placard: Element, number: Element, title: Element, sub: Element, plinth: Object}} Handles.
 */
export function ep17Exhibit(ctx, spec) {
  ep17Room(ctx);
  ep17Spot(ctx, ctx.root, 200, 440, 150);
  sceneText(ctx, ctx.root, "EXHIBIT", 200, 78, { anchor: "middle", cls: "scene-small" }).style.fill = ep17Brass;
  ctx.el("circle", { cx: 200, cy: 158, r: 62, style: `fill: rgba(0,0,0,0.25); stroke: ${ep17Brass}; stroke-width: 4` });
  const number = sceneText(ctx, ctx.root, String(spec.n), 200, 184, { anchor: "middle", cls: "scene-big" });
  number.style.fill = ep17Brass;
  const plinth = ep17Plinth(ctx, ctx.root, 200, 640, { n: spec.n });
  ep17Wreck(ctx, ctx.root, 200, plinth.top + 2, { body: spec.body, tone: spec.tone, scale: 0.6, tilt: spec.tilt });
  ep17Guide(ctx, ctx.root, 376, 640, {});
  const placard = ctx.el("g", { class: "ep17-placard" });
  ctx.el("rect", { x: 440, y: 24, width: 1130, height: 600, rx: 18, style: `fill: rgba(16,4,4,0.55); stroke: ${ep17Brass}; stroke-opacity: 0.8; stroke-width: 3` }, placard);
  const title = sceneText(ctx, placard, spec.title, 476, 80, { size: 34 });
  title.style.fill = ep17Brass;
  const sub = sceneText(ctx, placard, `Exhibit ${spec.n} of ${ep17Count}`, 1540, 80, { anchor: "end", cls: "scene-small" });
  sub.style.opacity = "0.7";
  ctx.el("line", { x1: 476, y1: 104, x2: 1534, y2: 104, style: `stroke: ${ep17Brass}; stroke-opacity: 0.35; stroke-width: 2` }, placard);
  return { placard, number, title, sub, plinth };
}

/**
 * Plaque lines as text, lettered a, b, c…, top-left at (x, y).
 *
 * @returns {Element[]} One group per line.
 */
export function ep17Lines(ctx, parent, lines, at) {
  const step = at.step || 70;
  return lines.map((text, i) => {
    const g = ctx.el("g", {}, parent);
    sceneText(ctx, g, `${String.fromCharCode(97 + i)}.`, at.x, at.y + i * step, { size: at.size || 28 }).style.fill = ep17Brass;
    sceneText(ctx, g, text, at.x + 44, at.y + i * step, { size: at.size || 28 });
    return g;
  });
}

/**
 * Choice tabs, one per plaque line, so the learner clicks the line itself.
 *
 * @returns {Object[]} Options for a choice ask.
 */
export function ep17LineOptions(lines, at) {
  const step = at.step || 74;
  return lines.map((line, i) => ({
    id: line.id, label: `${String.fromCharCode(97 + i)}.  ${line.text}`,
    x: at.x, y: at.y + i * step, width: at.width || 1040, height: at.height || 60,
  }));
}

/**
 * A rubber stamp, slightly rotated, hidden until faded in.
 *
 * @returns {Element} The stamp's group.
 */
export function ep17Stamp(ctx, parent, x, y, text, tone = "wrong") {
  const g = ctx.el("g", { class: "ep17-stamp", transform: `translate(${x} ${y}) rotate(-5)` }, parent);
  const w = text.length * 17 + 40;
  ctx.el("rect", { x: -w / 2, y: -30, width: w, height: 56, rx: 8, style: `fill: rgba(0,0,0,0.25); stroke: var(--tone-${tone}); stroke-width: 4` }, g);
  sceneText(ctx, g, text, 0, 9, { anchor: "middle", size: 28, tone });
  g.style.opacity = "0";
  return g;
}
