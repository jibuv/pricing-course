/**
 * ep03_world.js — pictures episode 3 (The Dice Hall) shares: a die, a car park
 * of 1,000 small cars that claims rain onto, live probability bars, Poisson
 * arithmetic for the dial, and a vertical histogram with a curve.
 * Everything draws through ctx, so any page can be rebuilt by `setup`.
 */

import { sceneText } from "../shared/scene_draw.js";
import { formatFixed } from "../../domain/format.js";

/** The Poisson probability of exactly k claims at average λ. */
export function ep03Pois(lam, k) {
  let p = Math.exp(-lam);
  for (let i = 1; i <= k; i += 1) p *= lam / i;
  return p;
}

/**
 * How many of n cars have 0, 1, 2, 3, 4 and "5 or more" claims at λ: each
 * count rounded, the claim-free cars take what is left so the total is n.
 *
 * @returns {number[]} Six counts.
 */
export function ep03Spread(lam, n) {
  const out = [0];
  let rest = 1;
  for (let k = 0; k <= 4; k += 1) rest -= ep03Pois(lam, k);
  for (let k = 1; k <= 4; k += 1) out.push(Math.round(n * ep03Pois(lam, k)));
  out.push(Math.round(n * Math.max(0, rest)));
  out[0] = n - out.slice(1).reduce((a, b) => a + b, 0);
  return out;
}

/** The six probabilities shown on the bars (0 … 4, then 5 or more). */
export function ep03Probs(lam) {
  const ps = [0, 1, 2, 3, 4].map((k) => ep03Pois(lam, k));
  return [...ps, Math.max(0, 1 - ps.reduce((a, b) => a + b, 0))];
}

/**
 * A die seen face-on, centred at (x, y). The outer group carries the
 * position; the inner group may be animated (rotate) freely.
 *
 * @returns {{group: Element, face: Element}} The die.
 */
export function ep03Die(ctx, parent, x, y, size, pips = 5, tone = "paper") {
  const group = ctx.el("g", { transform: `translate(${x} ${y})` }, parent);
  const face = ctx.el("g", {}, group);
  ctx.el("rect", { x: -size / 2, y: -size / 2, width: size, height: size, rx: size * 0.18, style: `fill: var(--tone-${tone}); stroke: rgba(0,0,0,0.35); stroke-width: 4` }, face);
  const d = size * 0.27;
  const spots = { 1: [[0, 0]], 2: [[-d, -d], [d, d]], 3: [[-d, -d], [0, 0], [d, d]], 4: [[-d, -d], [d, -d], [-d, d], [d, d]],
    5: [[-d, -d], [d, -d], [0, 0], [-d, d], [d, d]], 6: [[-d, -d], [d, -d], [-d, 0], [d, 0], [-d, d], [d, d]] }[pips];
  for (const [px, py] of spots) ctx.el("circle", { cx: px, cy: py, r: size * 0.08, style: "fill: #2A1236" }, face);
  return { group, face };
}

const ep03ParkCols = 40;
const ep03ParkRows = 25;
const ep03ParkTones = ["rgba(251,241,220,0.22)", "var(--tone-claims)", "var(--tone-sun)", "var(--tone-rose)", "var(--tone-rose)", "var(--tone-rose)"];

/** A fixed shuffle of the 1,000 parking places, so rain lands in the same spots on every rebuild. */
function ep03ParkOrder() {
  const order = Array.from({ length: ep03ParkCols * ep03ParkRows }, (_, i) => i);
  let seed = 20333;
  for (let i = order.length - 1; i > 0; i -= 1) {
    seed = (seed * 48271) % 2147483647;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

/**
 * A car park of 1,000 small cars (40 × 25), top-left at (x, y), cells `cell` wide.
 * `show(lam)` colours the cars by how many claims each has at that λ.
 *
 * @returns {{group: Element, cars: Element[], show: function(number): number[], spot: function(number): number[]}} The park.
 */
export function ep03CarPark(ctx, parent, x, y, cell = 17) {
  const group = ctx.el("g", {}, parent);
  ctx.el("rect", { x: x - 14, y: y - 14, width: ep03ParkCols * cell + 24, height: ep03ParkRows * cell + 24, rx: 16, style: "fill: rgba(0,0,0,0.22); stroke: rgba(251,241,220,0.25); stroke-width: 2" }, group);
  const cars = [];
  for (let i = 0; i < ep03ParkCols * ep03ParkRows; i += 1) {
    const cx = x + (i % ep03ParkCols) * cell;
    const cy = y + Math.floor(i / ep03ParkCols) * cell;
    cars.push(ctx.el("rect", { x: cx, y: cy + 3, width: cell - 4, height: cell - 7, rx: 3, style: `fill: ${ep03ParkTones[0]}` }, group));
  }
  const order = ep03ParkOrder();
  const spot = (i) => [x + (i % ep03ParkCols) * cell + (cell - 4) / 2, y + Math.floor(i / ep03ParkCols) * cell + cell / 2];
  const show = (lam) => {
    const counts = ep03Spread(lam, cars.length);
    let at = 0;
    counts.forEach((c, k) => {
      for (let j = 0; j < c; j += 1) {
        cars[order[at]].style.fill = ep03ParkTones[k];
        at += 1;
      }
    });
    return counts;
  };
  return { group, cars, show, spot, order };
}

/**
 * Horizontal bars that can be set instantly (for a dial) or grown.
 *
 * @param {{x: number, y: number, width: number, step: number, labels: string[], tones: string[], format?: function(number): string}} spec Layout.
 * @returns {{group: Element, set: function(number[]): void, grow: function(number[], number=): Promise<void>}} The bars.
 */
export function ep03LiveBars(ctx, parent, spec) {
  const group = ctx.el("g", {}, parent);
  const rows = spec.labels.map((label, i) => {
    const y = spec.y + i * spec.step;
    sceneText(ctx, group, label, spec.x - 16, y + 9, { anchor: "end", cls: "scene-small" });
    ctx.el("rect", { x: spec.x, y: y - 15, width: spec.width, height: 30, rx: 8, style: "fill: rgba(255,255,255,0.08)" }, group);
    const bar = ctx.el("rect", { x: spec.x, y: y - 15, width: 0, height: 30, rx: 8, style: `fill: var(--tone-${spec.tones[i] || "claims"})` }, group);
    const value = sceneText(ctx, group, "", spec.x + spec.width + 14, y + 9, { cls: "scene-small" });
    return { bar, value };
  });
  const text = spec.format || ((p) => `${formatFixed(p * 100, 1)}%`);
  const set = (ps) => ps.forEach((p, i) => {
    rows[i].bar.setAttribute("width", Math.max(2, p * spec.width));
    rows[i].value.textContent = text(p);
  });
  const grow = async (ps, ms = 800) => {
    await Promise.all(ps.map(async (p, i) => {
      const w = Math.max(2, p * spec.width);
      await ctx.animate(rows[i].bar, [{ width: "0px" }, { width: `${w}px` }], { duration: ms, easing: "ease-out" });
      rows[i].bar.setAttribute("width", w);
      rows[i].value.textContent = text(p);
    }));
  };
  return { group, set, grow };
}

/**
 * Vertical histogram bars on axes made with motorAxes: one bar per band.
 *
 * @param {{axes: Object, values: number[], width: number, tone: string}} spec Bars from x = i·width.
 * @returns {{group: Element, bars: Element[], grow: function(number=): Promise<void>}} The bars.
 */
export function ep03Histogram(ctx, parent, spec) {
  const group = ctx.el("g", {}, parent);
  const { sx, sy } = spec.axes;
  const bars = spec.values.map((v, i) => {
    const x0 = sx(i * spec.width) + 2;
    const w = sx((i + 1) * spec.width) - sx(i * spec.width) - 4;
    const bar = ctx.el("rect", { x: x0, y: sy(v), width: w, height: sy(0) - sy(v), style: `fill: var(--tone-${spec.tone})` }, group);
    bar.style.opacity = "0";
    return bar;
  });
  const grow = async (ms = 900) => {
    for (const bar of bars) {
      await ctx.animate(bar, [{ opacity: 0 }, { opacity: 0.85 }], { duration: ms / bars.length + 40 });
      bar.style.opacity = "0.85";
    }
  };
  return { group, bars, grow };
}
