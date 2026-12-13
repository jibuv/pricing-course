/**
 * ep10_world.js — pictures and figure shortcuts episode 10 (the Inspection
 * Bay) shares across its scenes: the inspection lift, the Tiny Motor Book's
 * residual board (a ruler per cell: fitted tick, actual dot, spread band),
 * an A/E chart around 1, and a dispersion gauge. All drawing goes through ctx.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorGrid } from "../shared/motor_chart.js";
import { motorDec } from "../shared/motor_format.js";

/** Episode 10's own figures (figures_ep10.py). */
export const ep10F = bibleFigures.ep10;
/** The Tiny Motor Book's residuals, cells in the order older/standard, older/sports, young/standard, young/sports. */
export const ep10Res = bibleFigures.ep10.tiny.residuals;
/** The Small Motor Book's diagnostics. */
export const ep10Sm = bibleFigures.ep10.small;
/** The Tiny Motor Book's main-effects fit. */
export const ep10TinyFit = bibleFigures.tiny.fit;
/** Grid position [row, column] of each Tiny cell, same order as ep10Res.cells. */
export const ep10Pos = [[0, 0], [0, 1], [1, 0], [1, 1]];
/** Plain names of the Tiny cells. */
export const ep10CellName = {
  older_standard: "Older, standard", older_sports: "Older, sports",
  young_standard: "Young, standard", young_sports: "Young, sports",
};

/** Tone of a residual's sign: blade above (more claims than expected), rose below. */
export function ep10SignTone(v) {
  return v >= 0 ? "blade" : "rose";
}

/** A signed number with a true minus: 0.33 → "+0.33", −0.55 → "−0.55". */
export function ep10Signed(v, places) {
  return `${v > 0 ? "+" : ""}${motorDec(v, places)}`;
}

/**
 * The inspection lift: two posts, a platform and a car in a group that can rise.
 *
 * @returns {{group: Element, lift: Element}} The picture and the part that rises.
 */
export function ep10Ramp(ctx, parent, x, y) {
  const group = ctx.el("g", { class: "ep10-ramp" }, parent);
  ctx.el("rect", { x: x - 420, y, width: 840, height: 8, rx: 4, style: "fill: rgba(251,241,220,0.3)" }, group);
  for (const px of [x - 300, x + 300]) {
    ctx.el("rect", { x: px - 16, y: y - 330, width: 32, height: 330, rx: 6, style: "fill: rgba(251,241,220,0.18)" }, group);
  }
  ctx.el("path", { d: `M${x - 140} ${y - 420} L${x + 140} ${y - 420} L${x + 60} ${y - 380} L${x - 60} ${y - 380} Z`, style: "fill: var(--tone-cost)" }, group);
  const beam = ctx.el("path", { d: `M${x - 60} ${y - 380} L${x + 60} ${y - 380} L${x + 220} ${y} L${x - 220} ${y} Z`, style: "fill: rgba(255,194,61,0.08)" }, group);
  beam.setAttribute("class", "ep10-beam");
  const lift = ctx.el("g", {}, group);
  ctx.el("rect", { x: x - 320, y: y - 14, width: 640, height: 14, rx: 5, style: "fill: rgba(251,241,220,0.55)" }, lift);
  motorCar(ctx, lift, x, y - 14, { body: "sports", tone: "claims", scale: 1.3 });
  return { group, lift };
}

/**
 * The Tiny Motor Book's residual board: a 2 × 2 grid with a ruler in every cell.
 * Each ruler has the fitted count at its centre (a tick), a band of ±√fitted
 * (the typical Poisson spread), the actual count (a dot) and an arrow between.
 *
 * @param {{x: number, y: number, scale?: number}} spec Top-left; pixels per claim.
 * @returns {{grid: Object, cells: Object[]}} Per cell: head, band, dot, arrow, note (text nodes and shapes).
 */
export function ep10Board(ctx, parent, spec) {
  const w = 400;
  const h = 170;
  const scale = spec.scale || 10;
  const grid = motorGrid(ctx, parent, { x: spec.x, y: spec.y, cell: [w, h], gap: 20 });
  const cells = ep10Res.cells.map((c, i) => {
    const [a, b] = ep10Pos[i];
    const box = grid.boxes[a][b];
    const head = sceneText(ctx, box, `${c.actual} actual · ${motorDec(c.fitted, 1)} fitted`, w / 2, 40, { anchor: "middle", size: 24 });
    const cy = 112;
    const sd = c.root_fitted * scale;
    const band = ctx.el("rect", { x: w / 2 - sd, y: cy - 18, width: 2 * sd, height: 36, rx: 8, style: "fill: var(--tone-model); opacity: 0.28" }, box);
    ctx.el("line", { x1: 24, y1: cy, x2: w - 24, y2: cy, style: "stroke: rgba(251,241,220,0.45); stroke-width: 3" }, box);
    ctx.el("line", { x1: w / 2, y1: cy - 26, x2: w / 2, y2: cy + 26, style: "stroke: var(--tone-model); stroke-width: 5" }, box);
    const ax = w / 2 + c.raw * scale;
    const arrow = ctx.el("line", { x1: w / 2, y1: cy, x2: ax, y2: cy, style: `stroke: var(--tone-${ep10SignTone(c.raw)}); stroke-width: 8; stroke-linecap: round` }, box);
    const dot = ctx.el("circle", { cx: ax, cy, r: 13, style: "fill: var(--tone-claims)" }, box);
    const note = sceneText(ctx, box, "", w / 2, 160, { anchor: "middle", size: 24, tone: ep10SignTone(c.raw) });
    return { head, band, dot, arrow, note, box };
  });
  return { grid, cells };
}

/**
 * An A/E chart: one row per group, a bar from 1 to the group's A/E.
 *
 * @param {{x: number, y: number, width: number, step?: number, min?: number, max?: number,
 *   rows: {label: string, value: number, text?: string}[]}} spec Layout and rows.
 * @returns {{group: Element, bars: Element[], texts: Element[], grow: function(number=): Promise<void>}} The chart.
 */
export function ep10AeChart(ctx, parent, spec) {
  const min = spec.min || 0.6;
  const max = spec.max || 1.4;
  const step = spec.step || 80;
  const sx = (v) => spec.x + ((v - min) / (max - min)) * spec.width;
  const group = ctx.el("g", { class: "ep10-ae" }, parent);
  const top = spec.y - 40;
  const bottom = spec.y + (spec.rows.length - 1) * step + 40;
  ctx.el("line", { x1: sx(1), y1: top, x2: sx(1), y2: bottom, style: "stroke: var(--tone-paper); stroke-width: 3; stroke-dasharray: 8 6" }, group);
  sceneText(ctx, group, "A/E = 1", sx(1), top - 14, { anchor: "middle", cls: "scene-small" });
  for (const t of [min, max]) sceneText(ctx, group, motorDec(t, 1), sx(t), bottom + 30, { anchor: "middle", cls: "scene-small" });
  const bars = [];
  const texts = [];
  spec.rows.forEach((row, i) => {
    const y = spec.y + i * step;
    sceneText(ctx, group, row.label, spec.x - 24, y + 9, { anchor: "end" });
    ctx.el("line", { x1: spec.x, y1: y, x2: spec.x + spec.width, y2: y, style: "stroke: rgba(251,241,220,0.15); stroke-width: 2" }, group);
    const lo = Math.min(1, row.value);
    const bar = ctx.el("rect", { x: sx(lo), y: y - 18, width: Math.max(4, Math.abs(sx(row.value) - sx(1))), height: 36, rx: 8, style: `fill: var(--tone-${ep10SignTone(row.value - 1)})` }, group);
    bar.style.opacity = "0";
    const text = sceneText(ctx, group, row.text || motorDec(row.value, 2), row.value >= 1 ? sx(row.value) + 16 : sx(row.value) - 16, y + 9, { anchor: row.value >= 1 ? "start" : "end" });
    text.style.opacity = "0";
    bars.push(bar);
    texts.push(text);
  });
  return {
    group, bars, texts,
    async grow(ms = 500) {
      for (let i = 0; i < bars.length; i += 1) {
        await ctx.animate(bars[i], [{ opacity: 0 }, { opacity: 1 }], { duration: ms });
        bars[i].style.opacity = "1";
        texts[i].style.opacity = "1";
      }
    },
  };
}

/**
 * A half-dial gauge from min to max, with a needle; `point(v)` turns it.
 *
 * @returns {{group: Element, point: function(number, number=): Promise<void>}} The gauge.
 */
export function ep10Gauge(ctx, parent, cx, cy, r, min, max, ticks) {
  const group = ctx.el("g", { class: "ep10-gauge" }, parent);
  const ang = (v) => Math.PI * (1 - (v - min) / (max - min));
  const at = (v, rr) => [cx + rr * Math.cos(ang(v)), cy - rr * Math.sin(ang(v))];
  const arc = (a, b, tone) => {
    const [x1, y1] = at(a, r);
    const [x2, y2] = at(b, r);
    ctx.el("path", { d: `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`, style: `fill: none; stroke: var(--tone-${tone}); stroke-width: 26` }, group);
  };
  arc(min, 0.8, "muted");
  arc(0.8, 1.2, "right");
  arc(1.2, max, "wrong");
  for (const t of ticks) {
    const [tx, ty] = at(t, r + 42);
    sceneText(ctx, group, motorDec(t, 1), tx, ty + 8, { anchor: "middle", cls: "scene-small" });
  }
  const needle = ctx.el("g", { transform: `translate(${cx} ${cy}) rotate(0)` }, group);
  ctx.el("line", { x1: 0, y1: 0, x2: -(r - 30), y2: 0, style: "stroke: var(--tone-paper); stroke-width: 7; stroke-linecap: round" }, needle);
  ctx.el("circle", { cx: 0, cy: 0, r: 16, style: "fill: var(--tone-paper)" }, group);
  return {
    group,
    async point(v, ms = 1200) {
      const deg = ((v - min) / (max - min)) * 180;
      await ctx.animate(needle, [{ transform: `translate(${cx}px, ${cy}px) rotate(0deg)` }, { transform: `translate(${cx}px, ${cy}px) rotate(${deg}deg)` }], { duration: ms, easing: "ease-out" });
      needle.setAttribute("transform", `translate(${cx} ${cy}) rotate(${deg})`);
    },
  };
}
