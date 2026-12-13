/**
 * ep04_world.js — pictures episode 4 shares between scenes: the Translator
 * machine, the four-car plot used for least squares, and the line with its
 * errors drawn as real squares. Everything draws through ctx.
 */

import { sceneText } from "../shared/scene_draw.js";
import { motorAxes } from "../shared/motor_chart.js";
import { motorNum } from "../shared/motor_format.js";

/** A gear: a toothed wheel centred on (x, y), drawn inside its own group so it can spin. */
function ep04Gear(ctx, parent, x, y, r, tone) {
  const holder = ctx.el("g", { transform: `translate(${x} ${y})` }, parent);
  const wheel = ctx.el("g", { style: "transform-box: fill-box; transform-origin: center" }, holder);
  for (let k = 0; k < 10; k += 1) {
    ctx.el("rect", { x: -r * 0.16, y: -r - 12, width: r * 0.32, height: 26, rx: 4, transform: `rotate(${k * 36})`, style: `fill: var(--tone-${tone})` }, wheel);
  }
  ctx.el("circle", { r, style: `fill: var(--tone-${tone})` }, wheel);
  ctx.el("circle", { r: r * 0.35, style: "fill: #0F4A3C" }, wheel);
  return wheel;
}

/**
 * The Translator: a machine with a slot in (coefficients) and a slot out (a tariff).
 *
 * @returns {{group: Element, gears: Element[]}} The machine and its spinning parts.
 */
export function ep04Machine(ctx, parent, x, y, opts = {}) {
  const group = ctx.el("g", { transform: `translate(${x} ${y}) scale(${opts.scale || 1})` }, parent);
  ctx.el("rect", { x: -60, y: -40, width: 40, height: 80, rx: 8, style: "fill: rgba(251,241,220,0.25)" }, group);
  ctx.el("rect", { x: 300, y: -40, width: 40, height: 80, rx: 8, style: "fill: rgba(251,241,220,0.25)" }, group);
  ctx.el("rect", { x: -20, y: -130, width: 320, height: 260, rx: 28, style: "fill: rgba(255,244,214,0.08); stroke: var(--tone-premium); stroke-width: 4" }, group);
  const gears = [ep04Gear(ctx, group, 85, -36, 52, "model"), ep04Gear(ctx, group, 205, 14, 40, "premium")];
  sceneText(ctx, group, opts.label || "The Translator", 140, 112, { anchor: "middle", tone: "premium" });
  return { group, gears };
}

/** Turn the machine's gears once (in opposite directions). */
export async function ep04Spin(ctx, gears, ms = 1400) {
  await Promise.all(gears.map((g, i) => ctx.animate(g, [{ transform: "rotate(0deg)" }, { transform: `rotate(${i ? -360 : 360}deg)` }], { duration: ms, easing: "ease-in-out" })));
}

/**
 * The four-car plot: value (EUR 10,000s) across, repair bill (EUR 1,000s) up.
 *
 * @returns {{group: Element, sx: function(number): number, sy: function(number): number, unit: number}} Axes and scales.
 */
export function ep04CarPlot(ctx, parent, points, at = { x: 150, y: 610 }) {
  const axes = motorAxes(ctx, parent, {
    x: at.x, y: at.y, width: 720, height: 480, xmin: 0, xmax: 5, ymin: 0, ymax: 8,
    xticks: [1, 2, 3, 4].map((v) => ({ v, t: String(v) })), yticks: [0, 2, 4, 6, 8].map((v) => ({ v, t: String(v) })),
    xlabel: "Car value, €10,000s", ylabel: "Repair bill, €1,000s",
  });
  for (const [px, py] of points) ctx.el("circle", { cx: axes.sx(px), cy: axes.sy(py), r: 12, style: "fill: var(--tone-cost)" }, axes.group);
  return { ...axes, unit: axes.sy(0) - axes.sy(1) };
}

/**
 * Draw the line y = m x + c (clipped to the plot), each error as a vertical gap and its
 * square as a real square beside it. Clears `layer` first.
 *
 * @returns {{errors: number[], sse: number}} Errors and their sum of squares (2 decimals).
 */
export function ep04DrawFit(ctx, layer, plot, points, m, c, opts = {}) {
  layer.replaceChildren();
  const xs = [0, 5].map((x) => Math.min(5, Math.max(0, x)));
  let x0 = xs[0];
  let x1 = xs[1];
  if (m !== 0) {
    const lo = (0 - c) / m;
    const hi = (8 - c) / m;
    x0 = Math.max(0, Math.min(lo, hi));
    x1 = Math.min(5, Math.max(lo, hi));
  }
  const errors = points.map(([x, y]) => Math.round((y - (m * x + c)) * 100) / 100);
  if (opts.squares !== false) {
    points.forEach(([x, y], i) => {
      const side = Math.abs(errors[i]) * plot.unit;
      const top = Math.min(plot.sy(y), plot.sy(m * x + c));
      ctx.el("rect", { x: plot.sx(x), y: top, width: side, height: side, style: "fill: var(--tone-rose); fill-opacity: 0.6; stroke: var(--tone-rose); stroke-width: 2" }, layer);
    });
  }
  ctx.el("line", { x1: plot.sx(x0), y1: plot.sy(m * x0 + c), x2: plot.sx(x1), y2: plot.sy(m * x1 + c), style: "stroke: var(--tone-model); stroke-width: 5; stroke-linecap: round" }, layer);
  points.forEach(([x, y]) => {
    ctx.el("line", { x1: plot.sx(x), y1: plot.sy(y), x2: plot.sx(x), y2: plot.sy(m * x + c), style: "stroke: var(--tone-rose); stroke-width: 4; stroke-dasharray: 6 6" }, layer);
  });
  const sse = Math.round(errors.reduce((s, e) => s + e * e, 0) * 100) / 100;
  return { errors, sse };
}

/** A line's equation as text: y = 1.4x + 0.5, with true minus signs. */
export function ep04LineText(m, c, places = 1) {
  const sign = c < 0 ? "−" : "+";
  return `y = ${motorNum(m, places)}x ${sign} ${motorNum(Math.abs(c), places)}`;
}

/** A fixed pseudo-random sequence (same on every rebuild), values in [0, 1). */
export function ep04Random(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
