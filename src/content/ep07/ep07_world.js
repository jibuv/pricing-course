/**
 * ep07_world.js — pictures episode 7 shares: the garage, a row of claim bars
 * whose tops are cut by a sliding cap, and a small labelled readout. Every
 * helper draws through ctx.el, so a page can be rebuilt at any time.
 */

import { sceneText } from "../shared/scene_draw.js";
import { motorEur } from "../shared/motor_format.js";

/**
 * The Severity Garage: a workshop with a roll-up door and a sign, ground at y.
 *
 * @returns {{group: Element, door: Element}} The garage and its door.
 */
export function ep07Garage(ctx, parent, x, y) {
  const g = ctx.el("g", { class: "ep07-garage", transform: `translate(${x} ${y})` }, parent);
  ctx.el("path", { d: "M-260 0 L-260 -250 L0 -340 L260 -250 L260 0 Z", style: "fill: rgba(255,244,214,0.10); stroke: var(--colour-amber); stroke-width: 4" }, g);
  ctx.el("rect", { x: -170, y: -200, width: 340, height: 200, rx: 6, style: "fill: rgba(16,10,22,0.75)" }, g);
  const door = ctx.el("g", {}, g);
  for (let i = 0; i < 8; i += 1) {
    ctx.el("rect", { x: -166, y: -196 + i * 25, width: 332, height: 21, rx: 3, style: "fill: rgba(244,166,58,0.35)" }, door);
  }
  ctx.el("rect", { x: -150, y: -300, width: 300, height: 56, rx: 10, style: "fill: var(--colour-amber)" }, g);
  const sign = sceneText(ctx, g, "SEVERITY GARAGE", 0, -262, { anchor: "middle", size: 26 });
  sign.style.fill = "#2A1530";
  sign.style.fontWeight = "700";
  return { group: g, door };
}

/**
 * Vertical claim bars with a cap line. Each bar has a kept part (cost tone)
 * and an excess part above the cap (rose). `setCap(c)` redraws at once.
 *
 * @param {{x: number, y: number, width: number, height: number, max: number, claims: number[],
 *   bar?: number, labels?: boolean, size?: number}} spec x, y = bottom-left; height spans 0..max.
 * @returns {{group: Element, sy: function(number): number, bars: Element[], setCap: function(number|null): void,
 *   capLine: Element, capText: Element, xOf: function(number): number}} The chart.
 */
export function ep07ClaimBars(ctx, parent, spec) {
  const group = ctx.el("g", { class: "ep07-bars" }, parent);
  const n = spec.claims.length;
  const slot = spec.width / n;
  const bw = spec.bar || slot * 0.7;
  const sy = (v) => spec.y - (v / spec.max) * spec.height;
  const xOf = (i) => spec.x + slot * i + (slot - bw) / 2;
  ctx.el("line", { x1: spec.x - 10, y1: spec.y, x2: spec.x + spec.width + 10, y2: spec.y, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, group);
  const bars = spec.claims.map((c, i) => {
    const g = ctx.el("g", {}, group);
    const kept = ctx.el("rect", { x: xOf(i), y: sy(c), width: bw, height: spec.y - sy(c), rx: Math.min(6, bw / 3), style: "fill: var(--tone-cost)" }, g);
    const cut = ctx.el("rect", { x: xOf(i), y: sy(c), width: bw, height: 0, rx: Math.min(6, bw / 3), style: "fill: var(--tone-rose); opacity: 0.85" }, g);
    if (spec.labels) sceneText(ctx, g, motorEur(c), xOf(i) + bw / 2, spec.y + 32, { anchor: "middle", cls: "scene-small", size: spec.size || 20 });
    return { g, kept, cut, c };
  });
  const capLine = ctx.el("line", { x1: spec.x - 10, y1: 0, x2: spec.x + spec.width + 10, y2: 0, style: "stroke: var(--tone-prompt); stroke-width: 4; stroke-dasharray: 14 10" }, group);
  const capText = sceneText(ctx, group, "", spec.x + spec.width + 18, 0, { tone: "prompt", size: 24 });
  const setCap = (cap) => {
    const show = cap !== null && cap !== undefined;
    capLine.style.opacity = show ? "1" : "0";
    capText.style.opacity = show ? "1" : "0";
    for (const b of bars) {
      const top = show ? Math.min(b.c, cap) : b.c;
      b.kept.setAttribute("y", sy(top));
      b.kept.setAttribute("height", spec.y - sy(top));
      b.cut.setAttribute("y", sy(b.c));
      b.cut.setAttribute("height", Math.max(0, sy(top) - sy(b.c)));
    }
    if (show) {
      capLine.setAttribute("y1", sy(cap));
      capLine.setAttribute("y2", sy(cap));
      capText.setAttribute("y", sy(cap) + 8);
      capText.textContent = `cap ${motorEur(cap)}`;
    }
  };
  setCap(null);
  return { group, sy, bars: bars.map((b) => b.g), setCap, capLine, capText, xOf };
}

/**
 * A column of label–value rows, top-left at (x, y); returns the value nodes.
 *
 * @param {{label: string, tone?: string}[]} rows The rows.
 * @returns {{group: Element, values: Element[]}} The readout.
 */
export function ep07Readout(ctx, parent, x, y, rows, step = 78) {
  const group = ctx.el("g", { class: "ep07-readout" }, parent);
  const values = rows.map((row, i) => {
    sceneText(ctx, group, row.label, x, y + i * step, { cls: "scene-small", tone: "muted" });
    return sceneText(ctx, group, "", x, y + i * step + 38, { size: 34, tone: row.tone });
  });
  return { group, values };
}
