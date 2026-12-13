/**
 * motor_chart.js — charts every motor episode shares: a table whose cells can
 * be revealed one by one, labelled bars that grow, a 12-month timeline for
 * exposure, axes with a plotted line, and a 2 × 2 grid for the Tiny Motor Book.
 * All drawing goes through ctx.el; figures come from bibleFigures.
 */

import { sceneText } from "./scene_draw.js";

/**
 * A table: header row plus body rows, top-left at (x, y).
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, widths: number[], rowHeight?: number, header: string[],
 *   rows: string[][], tones?: (string|null)[], size?: number}} spec Layout and text.
 * @returns {{group: Element, cells: Element[][], rows: Element[]}} Cell nodes by [row][column] (row 0 = header).
 */
export function motorTable(ctx, parent, spec) {
  const rh = spec.rowHeight || 56;
  const size = spec.size || 26;
  const total = spec.widths.reduce((a, b) => a + b, 0);
  const group = ctx.el("g", { class: "motor-table" }, parent);
  const cells = [];
  const rows = [];
  [spec.header, ...spec.rows].forEach((row, r) => {
    const g = ctx.el("g", {}, group);
    rows.push(g);
    const y = spec.y + r * rh;
    if (r === 0) ctx.el("rect", { x: spec.x - 12, y: y - rh + 14, width: total + 24, height: rh, rx: 10, style: "fill: rgba(255,255,255,0.08)" }, g);
    else ctx.el("line", { x1: spec.x - 12, y1: y - rh + 14, x2: spec.x + total + 12, y2: y - rh + 14, style: "stroke: rgba(251,241,220,0.18); stroke-width: 2" }, g);
    let cx = spec.x;
    cells.push(row.map((text, c) => {
      const right = c > 0;
      const tone = r > 0 && spec.tones ? spec.tones[c] : null;
      const node = sceneText(ctx, g, text, right ? cx + spec.widths[c] : cx, y - rh / 2 + size * 0.85, {
        anchor: right ? "end" : "start", cls: r === 0 ? "scene-small" : "scene-label", size: r === 0 ? size - 4 : size, tone: tone || undefined,
      });
      cx += spec.widths[c];
      return node;
    }));
  });
  return { group, cells, rows };
}

/**
 * Horizontal bars with labels and values; bars start empty, `grow()` fills them.
 *
 * @param {{x: number, y: number, width?: number, step?: number, max?: number,
 *   rows: {label: string, value: number, text: string, tone?: string}[]}} spec Layout and data.
 * @returns {{group: Element, grow: function(number=): Promise<void>, bars: Element[]}} The chart.
 */
export function motorBars(ctx, parent, spec) {
  const width = spec.width || 700;
  const step = spec.step || 64;
  const max = spec.max || Math.max(...spec.rows.map((r) => r.value));
  const group = ctx.el("g", { class: "motor-bars" }, parent);
  const bars = spec.rows.map((row, i) => {
    const y = spec.y + i * step;
    sceneText(ctx, group, row.label, spec.x - 20, y + 9, { anchor: "end" });
    ctx.el("rect", { x: spec.x, y: y - 18, width, height: 36, rx: 8, style: "fill: rgba(255,255,255,0.07)" }, group);
    const bar = ctx.el("rect", { x: spec.x, y: y - 18, width: 0, height: 36, rx: 8, style: `fill: var(--tone-${row.tone || "cost"})` }, group);
    const value = sceneText(ctx, group, row.text, spec.x + width + 18, y + 9, {});
    value.style.opacity = "0";
    return { bar, value, target: Math.max(3, (row.value / max) * width) };
  });
  return {
    group,
    bars: bars.map((b) => b.bar),
    async grow(ms = 900) {
      await Promise.all(bars.map(async (b) => {
        await ctx.animate(b.bar, [{ width: "0px" }, { width: `${b.target}px` }], { duration: ms, easing: "ease-out" });
        b.bar.setAttribute("width", b.target);
        b.value.style.opacity = "1";
      }));
    },
  };
}

/**
 * A 12-month timeline (Jan to Dec) with month ticks; returns a function that
 * maps a month boundary (0 to 12) to x.
 *
 * @param {{x: number, y: number, width: number, label?: string}} spec Layout.
 * @returns {{group: Element, monthX: function(number): number}} The axis.
 */
export function motorTimeline(ctx, parent, spec) {
  const group = ctx.el("g", { class: "motor-timeline" }, parent);
  const monthX = (m) => spec.x + (m / 12) * spec.width;
  ctx.el("line", { x1: spec.x, y1: spec.y, x2: spec.x + spec.width, y2: spec.y, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, group);
  const names = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  for (let m = 0; m <= 12; m += 1) {
    ctx.el("line", { x1: monthX(m), y1: spec.y - 8, x2: monthX(m), y2: spec.y + 8, style: "stroke: rgba(251,241,220,0.6); stroke-width: 2" }, group);
    if (m < 12) sceneText(ctx, group, names[m], monthX(m + 0.5), spec.y + 34, { anchor: "middle", cls: "scene-small" });
  }
  if (spec.label) sceneText(ctx, group, spec.label, spec.x, spec.y - 24, { cls: "scene-small" });
  return { group, monthX };
}

/**
 * Axes with ticks; returns scale functions so a scene can plot points.
 *
 * @param {{x: number, y: number, width: number, height: number, xmin: number, xmax: number,
 *   ymin: number, ymax: number, xticks?: {v: number, t: string}[], yticks?: {v: number, t: string}[],
 *   xlabel?: string, ylabel?: string}} spec Layout and ranges (x, y = bottom-left corner).
 * @returns {{group: Element, sx: function(number): number, sy: function(number): number}} Axes and scales.
 */
export function motorAxes(ctx, parent, spec) {
  const group = ctx.el("g", { class: "motor-axes" }, parent);
  const sx = (v) => spec.x + ((v - spec.xmin) / (spec.xmax - spec.xmin)) * spec.width;
  const sy = (v) => spec.y - ((v - spec.ymin) / (spec.ymax - spec.ymin)) * spec.height;
  const line = "stroke: rgba(251,241,220,0.6); stroke-width: 3";
  ctx.el("line", { x1: spec.x, y1: spec.y, x2: spec.x + spec.width, y2: spec.y, style: line }, group);
  ctx.el("line", { x1: spec.x, y1: spec.y, x2: spec.x, y2: spec.y - spec.height, style: line }, group);
  for (const t of spec.xticks || []) sceneText(ctx, group, t.t, sx(t.v), spec.y + 32, { anchor: "middle", cls: "scene-small" });
  for (const t of spec.yticks || []) sceneText(ctx, group, t.t, spec.x - 14, sy(t.v) + 8, { anchor: "end", cls: "scene-small" });
  if (spec.xlabel) sceneText(ctx, group, spec.xlabel, spec.x + spec.width, spec.y + 64, { anchor: "end", cls: "scene-small" });
  if (spec.ylabel) sceneText(ctx, group, spec.ylabel, spec.x, spec.y - spec.height - 20, { cls: "scene-small" });
  return { group, sx, sy };
}

/**
 * A polyline through points already in stage units.
 *
 * @returns {Element} The line.
 */
export function motorPolyline(ctx, parent, points, tone = "model", width = 5) {
  return ctx.el("polyline", { points: points.map((p) => p.join(",")).join(" "), style: `fill: none; stroke: var(--tone-${tone}); stroke-width: ${width}; stroke-linejoin: round; stroke-linecap: round` }, parent);
}

/**
 * The Tiny Motor Book's 2 × 2 grid: rows older/young, columns standard/sports.
 * Each cell is a rounded box; `fill(cell, lines)` writes text into it.
 *
 * @param {{x: number, y: number, cell?: number[], gap?: number}} spec Top-left and cell size [w, h].
 * @returns {{group: Element, boxes: Element[][], fill: function(number, number, string[], string=): Element[]}} The grid.
 */
export function motorGrid(ctx, parent, spec) {
  const [w, h] = spec.cell || [300, 150];
  const gap = spec.gap || 16;
  const group = ctx.el("g", { class: "motor-grid" }, parent);
  sceneText(ctx, group, "Standard car", spec.x + 150 + w / 2, spec.y - 18, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, group, "Sports car", spec.x + 150 + w + gap + w / 2, spec.y - 18, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, group, "Older drivers", spec.x + 130, spec.y + h / 2 + 8, { anchor: "end", cls: "scene-small" });
  sceneText(ctx, group, "Young drivers", spec.x + 130, spec.y + h + gap + h / 2 + 8, { anchor: "end", cls: "scene-small" });
  const boxes = [0, 1].map((a) => [0, 1].map((b) => {
    const g = ctx.el("g", { transform: `translate(${spec.x + 150 + b * (w + gap)} ${spec.y + a * (h + gap)})` }, group);
    ctx.el("rect", { x: 0, y: 0, width: w, height: h, rx: 14, style: "fill: rgba(255,244,214,0.07); stroke: rgba(251,241,220,0.35); stroke-width: 2" }, g);
    return g;
  }));
  const fill = (a, b, lines, tone) => lines.map((line, i) => sceneText(ctx, boxes[a][b], line, w / 2, 44 + i * 36, {
    anchor: "middle", cls: i === 0 ? "scene-label" : "scene-small", tone: i === 0 ? tone : undefined,
  }));
  return { group, boxes, fill };
}
