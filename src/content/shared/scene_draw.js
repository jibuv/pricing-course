/**
 * scene_draw.js — drawing helpers every episode shares: text, token pills,
 * fades, numbers, counts as words, and horizontal probability bars.
 * Styles are in styles/scene.css; colours are `--tone-*` names.
 */

import { formatFixed } from "../../domain/format.js";

/**
 * A number with fixed decimals and a true minus sign.
 *
 * @returns {string} Text.
 */
export function sceneN(value, places = 1) {
  return formatFixed(value, places);
}

/**
 * A probability as a percentage with one decimal: 0.651 → "65.1%".
 *
 * @returns {string} Text.
 */
export function scenePct(p) {
  return `${formatFixed(p * 100, 1)}%`;
}

const sceneNumberWords = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/**
 * A small count as a word ("five"); larger counts as numerals.
 *
 * @returns {string} The word.
 */
export function sceneWord(n, capital = false) {
  const word = sceneNumberWords[n] || String(n);
  return capital ? word[0].toUpperCase() + word.slice(1) : word;
}

/**
 * A text node.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string} text The text.
 * @param {number} x x.
 * @param {number} y Baseline.
 * @param {{cls?: string, anchor?: string, tone?: string, size?: number}} [opts] Options.
 * @returns {Element} The node.
 */
export function sceneText(ctx, parent, text, x, y, opts = {}) {
  const style = [opts.size ? `font-size: ${opts.size}px` : "", opts.tone ? `fill: var(--tone-${opts.tone})` : ""].filter(Boolean).join("; ");
  const node = ctx.el("text", { class: opts.cls || "scene-label", x, y, "text-anchor": opts.anchor || "start", style: style || undefined }, parent);
  node.textContent = text;
  return node;
}

/**
 * The width a pill needs for its text.
 *
 * @returns {number} Width.
 */
export function scenePillWidth(text, size) {
  return Math.max(size * 1.2, text.length * size * 0.62 + size * 0.9);
}

/**
 * A token pill centred at (x, y). `opts.dim` fades it, e.g. for a space token.
 *
 * @param {{size?: number, tone?: string, dim?: boolean}} [opts] Options.
 * @returns {Element} Its group.
 */
export function scenePill(ctx, parent, text, x, y, opts = {}) {
  const size = opts.size || 34;
  const width = scenePillWidth(text, size);
  const height = size * 1.55;
  const tone = opts.tone || "prompt";
  const group = ctx.el("g", { class: opts.dim ? "scene-pill scene-pill-dim" : "scene-pill", transform: `translate(${x} ${y})` }, parent);
  ctx.el("rect", { class: "scene-pill-plate", x: -width / 2, y: -height / 2, width, height, rx: height / 2, style: `stroke: var(--tone-${tone})` }, group);
  sceneText(ctx, group, text, 0, size * 0.35, { cls: "scene-pill-text", anchor: "middle", tone, size });
  return group;
}

/**
 * Fade a node in and keep it shown.
 *
 * @returns {Promise<void>}
 */
export async function sceneFadeIn(ctx, node, ms = 600) {
  await ctx.animate(node, [{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: "ease-out" });
  node.style.opacity = "1";
  if (node.getAttribute("opacity") === "0") node.setAttribute("opacity", "1");
}

/**
 * Fade a node out and keep it hidden.
 *
 * @returns {Promise<void>}
 */
export async function sceneFadeOut(ctx, node, ms = 500) {
  await ctx.animate(node, [{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in" });
  node.style.opacity = "0";
}

/**
 * Horizontal probability bars: one row per token, a label, a bar and a value.
 * Bars start empty; call `grow()` to fill them.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {{label: string, p: number}[]} rows The rows, top to bottom.
 * @param {{x: number, y: number, width?: number, step?: number, tone?: string}} at Bars start at x; first row at y.
 * @returns {{group: Element, grow: function(number=): Promise<void>, rows: Element[]}} The chart.
 */
export function sceneProbBars(ctx, parent, rows, at) {
  const width = at.width || 600;
  const step = at.step || 56;
  const group = ctx.el("g", { class: "scene-probs" }, parent);
  const bars = rows.map((row, i) => {
    const y = at.y + i * step;
    const g = ctx.el("g", {}, group);
    sceneText(ctx, g, row.label, at.x - 20, y + 9, { cls: "scene-label", anchor: "end", tone: "prompt" });
    ctx.el("rect", { class: "scene-prob-track", x: at.x, y: y - 16, width, height: 32, rx: 8 }, g);
    const bar = ctx.el("rect", { class: "scene-prob-bar", x: at.x, y: y - 16, width: 0, height: 32, rx: 8, style: `fill: var(--tone-${row.tone || at.tone || "sun"})` }, g);
    const value = sceneText(ctx, g, "", at.x + width + 16, y + 9, { cls: "scene-label" });
    return { g, bar, value, row };
  });
  return {
    group,
    rows: bars.map((b) => b.g),
    async grow(ms = 900) {
      await Promise.all(bars.map(async (b) => {
        const target = Math.max(2, b.row.p * width);
        await ctx.animate(b.bar, [{ width: "0px" }, { width: `${target}px` }], { duration: ms, easing: "ease-out" });
        b.bar.setAttribute("width", target);
        await ctx.countTo(b.value, 0, b.row.p * 100, 400, (v) => `${formatFixed(v, 1)}%`);
      }));
    },
  };
}
