/**
 * ep08_world.js — pictures episode 8 shares: a wrecked car, a claim form, the
 * four peril colours and names, the logistic curve on axes, and a probability
 * written as a fixed decimal. Every helper draws through ctx.el.
 */

import { sceneText } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorDec } from "../shared/motor_format.js";

/** The four perils in the Small Motor Book's order, with a name and a colour each. */
export const ep08Perils = [
  { id: "od_partial", name: "Repair to own car", short: "Repair", tone: "blade" },
  { id: "od_total_loss", name: "Own car written off", short: "Write-off", tone: "rose" },
  { id: "tp_property", name: "Other people's property", short: "Property", tone: "right" },
  { id: "tp_injury", name: "Injury to people", short: "Injury", tone: "sun" },
];

/** The logistic function. */
export function ep08Sigmoid(eta) {
  return 1 / (1 + Math.exp(-eta));
}

/**
 * A crashed car: a side-view car, tilted, with a crumpled front and a crack.
 *
 * @param {{scale?: number, tone?: string, body?: string, tilt?: number}} [opts] Options.
 * @returns {Element} The wreck's group.
 */
export function ep08Wreck(ctx, parent, x, y, opts = {}) {
  const s = opts.scale || 1;
  const g = ctx.el("g", { transform: `translate(${x} ${y}) rotate(${opts.tilt === undefined ? -4 : opts.tilt})` }, parent);
  motorCar(ctx, g, 0, 0, { body: opts.body || "sedan", tone: opts.tone || "muted", scale: s });
  const k = (v) => v * s;
  ctx.el("path", { d: `M${k(96)} ${k(-56)} L${k(112)} ${k(-40)} L${k(100)} ${k(-34)} L${k(122)} ${k(-22)} L${k(104)} ${k(-18)}`, style: "fill: none; stroke: var(--tone-wrong); stroke-width: 4; stroke-linejoin: round" }, g);
  ctx.el("path", { d: `M${k(-10)} ${k(-92)} L${k(4)} ${k(-74)} L${k(-6)} ${k(-62)} L${k(10)} ${k(-48)}`, style: "fill: none; stroke: #1b1d24; stroke-width: 3" }, g);
  return g;
}

/**
 * A claim form: a paper sheet with a coloured header and ruled lines.
 *
 * @returns {Element} The form's group.
 */
export function ep08Form(ctx, parent, x, y, tone, label = "") {
  const g = ctx.el("g", { transform: `translate(${x} ${y})` }, parent);
  ctx.el("rect", { x: -38, y: -50, width: 76, height: 100, rx: 6, style: "fill: var(--colour-paper); stroke: rgba(0,0,0,0.3); stroke-width: 2" }, g);
  ctx.el("rect", { x: -38, y: -50, width: 76, height: 20, rx: 6, style: `fill: var(--tone-${tone})` }, g);
  for (let i = 0; i < 4; i += 1) ctx.el("line", { x1: -26, y1: -14 + i * 16, x2: 26, y2: -14 + i * 16, style: "stroke: rgba(20,35,43,0.35); stroke-width: 3" }, g);
  if (label) sceneText(ctx, g, label, 0, 82, { anchor: "middle", cls: "scene-small", tone });
  return g;
}

/**
 * Axes for probability against the linear predictor η, with the logistic
 * curve drawn (hidden until the caller fades it in).
 *
 * @param {{x: number, y: number, width: number, height: number, min?: number, max?: number}} at Bottom-left and size.
 * @returns {{axes: Object, curve: Element}} The axes and the curve.
 */
export function ep08Curve(ctx, parent, at) {
  const min = at.min === undefined ? -6 : at.min;
  const max = at.max === undefined ? 6 : at.max;
  const ticks = [];
  for (let v = min; v <= max; v += 2) ticks.push({ v, t: v < 0 ? `−${-v}` : String(v) });
  const axes = motorAxes(ctx, parent, {
    x: at.x, y: at.y, width: at.width, height: at.height, xmin: min, xmax: max, ymin: 0, ymax: 1,
    xticks: ticks, yticks: [{ v: 0, t: "0" }, { v: 0.5, t: "0.5" }, { v: 1, t: "1" }],
    xlabel: "η (log-odds)", ylabel: "p (probability)",
  });
  ctx.el("line", { x1: at.x, y1: axes.sy(1), x2: at.x + at.width, y2: axes.sy(1), style: "stroke: rgba(251,241,220,0.25); stroke-width: 2; stroke-dasharray: 8 8" }, parent);
  const points = [];
  for (let i = 0; i <= 96; i += 1) {
    const eta = min + ((max - min) * i) / 96;
    points.push([axes.sx(eta), axes.sy(ep08Sigmoid(eta))]);
  }
  const curve = motorPolyline(ctx, parent, points, "model", 6);
  return { axes, curve };
}

/** A probability as a plain decimal with fixed places (0.083). */
export function ep08P(p, places = 3) {
  return motorDec(p, places);
}

/** A signed decimal with a true minus sign (−2.4). */
export function ep08Signed(v, places = 1) {
  return motorDec(v, places);
}
