/**
 * ep09_world.js — pictures episode 9 (the Test Track) shares: the figures it
 * reads, the oval track, paired actual-and-fitted bars for the Tiny Motor
 * Book, a read-out panel, a chi-square curve, horizontal interval bars and a
 * decision loop. Everything draws through ctx, so a page can be rebuilt.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorNum } from "../shared/motor_format.js";

export const ep09F = bibleFigures.ep09;
export const ep09Tiny = bibleFigures.tiny;
export const ep09Cells = bibleFigures.tiny.raw.cells;
export const ep09Dev = bibleFigures.ep09.deviance;

/** "older_sports" → "Older, sports". */
export function ep09CellName(id) {
  const [age, body] = id.split("_");
  return `${age[0].toUpperCase()}${age.slice(1)}, ${body}`;
}

/** A list joined with commas and a final "and". */
export function ep09And(items) {
  return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/** The oval test track with a chequered line, centred on (cx, cy). */
export function ep09Track(ctx, parent, cx, cy, rx = 520, ry = 190) {
  const g = ctx.el("g", { class: "ep09-track" }, parent);
  ctx.el("ellipse", { cx, cy, rx: rx + 40, ry: ry + 40, style: "fill: rgba(127,231,255,0.06); stroke: rgba(251,241,220,0.25); stroke-width: 3" }, g);
  ctx.el("ellipse", { cx, cy, rx, ry, style: "fill: none; stroke: rgba(251,241,220,0.55); stroke-width: 70" }, g);
  ctx.el("ellipse", { cx, cy, rx, ry, style: "fill: none; stroke: #1E2B44; stroke-width: 4; stroke-dasharray: 26 22" }, g);
  for (let i = 0; i < 6; i += 1) {
    for (let j = 0; j < 2; j += 1) {
      ctx.el("rect", { x: cx - 12 + j * 12, y: cy + ry - 35 + i * 11.7, width: 12, height: 11.7, style: `fill: ${(i + j) % 2 ? "#14181f" : "#FBF1DC"}` }, g);
    }
  }
  return g;
}

/**
 * Paired vertical bars for the four Tiny Motor Book cells: actual claims and
 * fitted claims side by side. `setFitted(values, ms)` moves the fitted bars.
 */
export function ep09PairBars(ctx, parent, spec) {
  const { x, base, height, gap = 270, max = 180 } = spec;
  const g = ctx.el("g", { class: "ep09-pairs" }, parent);
  const sy = (v) => (v / max) * height;
  ctx.el("line", { x1: x - 40, y1: base, x2: x + gap * 4 - 40, y2: base, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, g);
  const fitted = [];
  spec.actual.forEach((a, i) => {
    const cx = x + i * gap;
    ctx.el("rect", { x: cx, y: base - sy(a), width: 80, height: sy(a), rx: 6, style: "fill: var(--tone-claims)" }, g);
    sceneText(ctx, g, motorNum(a), cx + 40, base - sy(a) - 12, { anchor: "middle", cls: "scene-small", tone: "claims" });
    const bar = ctx.el("rect", { x: cx + 96, y: base - sy(spec.fitted[i]), width: 80, height: sy(spec.fitted[i]), rx: 6, style: "fill: var(--tone-model)" }, g);
    const label = sceneText(ctx, g, spec.fittedText[i], cx + 136, base - sy(spec.fitted[i]) - 12, { anchor: "middle", cls: "scene-small", tone: "model" });
    sceneText(ctx, g, spec.names[i], cx + 88, base + 40, { anchor: "middle", cls: "scene-small" });
    fitted.push({ bar, label });
  });
  const legend = ctx.el("g", {}, g);
  ctx.el("rect", { x: x, y: base + 66, width: 26, height: 26, rx: 4, style: "fill: var(--tone-claims)" }, legend);
  sceneText(ctx, legend, "Actual claims", x + 38, base + 88, { cls: "scene-small" });
  const swatch = ctx.el("rect", { x: x + 260, y: base + 66, width: 26, height: 26, rx: 4, style: "fill: var(--tone-model)" }, legend);
  const legendText = sceneText(ctx, legend, spec.fittedName || "Fitted claims", x + 298, base + 88, { cls: "scene-small" });
  return {
    group: g, fitted, legendText,
    async setFitted(values, texts, ms, tone) {
      await Promise.all(fitted.map(async (f, i) => {
        const h = sy(values[i]);
        if (tone) f.bar.style.fill = `var(--tone-${tone})`;
        if (tone) swatch.style.fill = `var(--tone-${tone})`;
        await ctx.animate(f.bar, [{ opacity: 0.4 }, { opacity: 1 }], { duration: ms });
        f.bar.setAttribute("y", base - h);
        f.bar.setAttribute("height", h);
        f.label.setAttribute("y", base - h - 12);
        f.label.textContent = texts[i];
        if (tone) f.label.style.fill = `var(--tone-${tone})`;
      }));
    },
  };
}

/** A read-out panel: a title and rows of "name … value"; returns the value nodes. */
export function ep09Panel(ctx, parent, x, y, width, rows, title) {
  const g = ctx.el("g", { class: "ep09-panel" }, parent);
  const h = 70 + rows.length * 54;
  ctx.el("rect", { x, y, width, height: h, rx: 16, style: "fill: rgba(10,16,30,0.55); stroke: rgba(127,231,255,0.55); stroke-width: 3" }, g);
  if (title) sceneText(ctx, g, title, x + 24, y + 44, { tone: "prompt" });
  const values = rows.map(([name, value, tone], i) => {
    sceneText(ctx, g, name, x + 24, y + 98 + i * 54, { cls: "scene-small" });
    return sceneText(ctx, g, value, x + width - 24, y + 98 + i * 54, { anchor: "end", tone });
  });
  return { group: g, values };
}

/** The chi-square density for 1 degree of freedom. */
export function ep09Chi1(x) {
  return Math.exp(-x / 2) / Math.sqrt(2 * Math.PI * x);
}

/** A horizontal interval: a bar from low to high with a dot at the estimate. */
export function ep09Interval(ctx, parent, sx, y, low, high, mid, tone = "model", thick = 12) {
  const g = ctx.el("g", { class: "ep09-interval" }, parent);
  ctx.el("line", { x1: sx(low), y1: y, x2: sx(high), y2: y, style: `stroke: var(--tone-${tone}); stroke-width: ${thick}; stroke-linecap: round` }, g);
  ctx.el("circle", { cx: sx(mid), cy: y, r: thick * 0.75, style: "fill: var(--tone-paper)" }, g);
  return g;
}

/** A decision loop: ask a choice until the right option is chosen; hint on each wrong one. */
export async function ep09Choose(ctx, group, prompt, options, answer, hints, ms = 6000) {
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt, options, answer });
    if (chosen === answer) return;
    ctx.hint(hints[chosen], ms);
    await ctx.wait(ms);
  }
}
