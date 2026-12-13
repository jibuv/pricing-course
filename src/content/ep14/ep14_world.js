/**
 * ep14_world.js — pictures and helpers episode 14 (The Price Tag Office)
 * shares: the figures it reads, cell names, a decision loop, and Rohan's price
 * tag, whose lines fill in one by one from the showpiece onwards.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorEur, motorDec, motorPct } from "../shared/motor_format.js";

/** The episode's own figures. */
export const ep14F = bibleFigures.ep14;
export const ep14Ob = bibleFigures.ep14.off_balance;
export const ep14G = bibleFigures.ep14.gross;
export const ep14R = bibleFigures.ep14.rohan;
export const ep14Rohan = bibleFigures.rohan;

/** Plain names for the Tiny Motor Book's cells. */
export const ep14CellNames = {
  older_standard: "Older, standard", older_sports: "Older, sports",
  young_standard: "Young, standard", young_sports: "Young, sports",
};

/** Euros with cents. */
export const ep14Eur = (v) => motorEur(v, 2);

/** A share as a whole percentage when it is one, else with decimals: 0.2 → "20%". */
export const ep14Pc = (v, places = 0) => motorPct(v, places);

/**
 * Ask a choice until the right answer; a wrong pick shows its hint, waits, and asks again.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} group Where the choice is drawn (cleared each time).
 * @param {{prompt: string, options: Object[], answer: string, hints: Object, ms?: number}} spec The choice.
 * @returns {Promise<void>}
 */
export async function ep14Choose(ctx, group, spec) {
  const ms = spec.ms || 7000;
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) return;
    ctx.hint(spec.hints[chosen], ms);
    await ctx.wait(ms);
  }
}

/** The tag's lines: label, amount, tone of the marker, a rule above it, emphasis. */
export const ep14TagLines = [
  { label: "Own damage", value: ep14Eur(ep14R.od), tone: "cost" },
  { label: "Third-party property", value: ep14Eur(ep14R.pd), tone: "cost" },
  { label: "Third-party injury", value: ep14Eur(ep14R.bi), tone: "cost" },
  { label: "Large-loss load", value: ep14Eur(ep14R.large), tone: "cost" },
  { label: "Pure premium", value: ep14Eur(ep14R.pure), tone: "cost", rule: true },
  { label: "+ Fixed expense", value: ep14Eur(ep14R.fixed), tone: "premium" },
  { label: `÷ (1 − ${motorDec(ep14R.variable, 2)} − ${motorDec(ep14R.profit, 2)})`, value: `÷ ${motorDec(ep14R.plr, 2)}`, tone: "premium" },
  { label: "Gross premium", value: ep14Eur(ep14R.gross), tone: "premium", rule: true },
  { label: `No-claim bonus, ${ep14R.ncb_years} years`, value: `× (1 − ${motorDec(ep14R.ncb_discount, 0)})`, tone: "premium" },
  { label: "Technical price", value: ep14Eur(ep14R.technical), tone: "premium", rule: true, big: true },
];

const ep14Ink = "#14232B";

/**
 * Rohan's price tag: a card hanging on a string, right of the stage. The first
 * `shown` lines are visible at once; the rest wait (opacity 0) for a scene to reveal.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {number} shown How many lines are already filled in.
 * @returns {{group: Element, lines: Element[]}} The tag and its line groups.
 */
export function ep14Tag(ctx, parent, shown) {
  const x0 = 940;
  const y0 = 44;
  const w = 560;
  const h = 626;
  const group = ctx.el("g", { class: "ep14-tag" }, parent);
  ctx.el("line", { x1: x0 + w / 2, y1: 0, x2: x0 + w / 2, y2: y0 + 40, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, group);
  ctx.el("path", { d: `M${x0 + 60} ${y0} L${x0 + w - 60} ${y0} L${x0 + w} ${y0 + 60} L${x0 + w} ${y0 + h} L${x0} ${y0 + h} L${x0} ${y0 + 60} Z`, style: "fill: var(--tone-paper); stroke: rgba(0,0,0,0.3); stroke-width: 3" }, group);
  ctx.el("circle", { cx: x0 + w / 2, cy: y0 + 40, r: 14, style: "fill: var(--colour-deep-water); stroke: rgba(0,0,0,0.4); stroke-width: 3" }, group);
  const title = sceneText(ctx, group, "Rohan, 22 · one year's cover", x0 + w / 2, y0 + 100, { anchor: "middle", size: 26 });
  title.style.fill = "#46505a";
  const lines = ep14TagLines.map((line, i) => {
    const y = y0 + 152 + i * 47 + (line.big ? 6 : 0);
    const g = ctx.el("g", {}, group);
    if (line.rule) ctx.el("line", { x1: x0 + 26, y1: y - 31, x2: x0 + w - 26, y2: y - 31, style: "stroke: rgba(20,35,43,0.45); stroke-width: 2" }, g);
    ctx.el("rect", { x: x0 + 24, y: y - 20, width: 10, height: 24, rx: 3, style: `fill: var(--tone-${line.tone}); stroke: rgba(0,0,0,0.45); stroke-width: 1.5` }, g);
    const size = line.big ? 30 : 25;
    const label = sceneText(ctx, g, line.label, x0 + 48, y, { size });
    const value = sceneText(ctx, g, line.value, x0 + w - 28, y, { anchor: "end", size });
    for (const t of [label, value]) {
      t.style.fill = ep14Ink;
      if (line.rule) t.style.fontWeight = "700";
    }
    g.style.opacity = i < shown ? "1" : "0";
    return g;
  });
  return { group, lines };
}

/**
 * Set a node's opacity at once, cancelling earlier fades (they hold their last frame).
 *
 * @param {Element} node The node.
 * @param {number|string} opacity The opacity.
 * @returns {void}
 */
export function ep14Set(node, opacity) {
  if (typeof node.getAnimations === "function") for (const a of node.getAnimations()) a.cancel();
  node.style.opacity = String(opacity);
}
