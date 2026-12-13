/**
 * ep16_world.js — pictures and helpers episode 16 (The Research Lab) shares:
 * its figures, a decision loop, the age chart for the smooth curve, tree
 * nodes, and a small "lab flask" badge for the four tools.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, scenePill } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";

/** The episode's own figures. */
export const ep16F = bibleFigures.ep16;

/** Plain names for factor levels and factors, as shown on screen. */
export const ep16Level = {
  "18-24": "18–24", "25-39": "25–39", "40-59": "40–59", "60+": "60+", hatchback: "hatchback", sedan: "sedan",
  suv: "SUV", sports: "sports car", metro: "metro", other_urban: "other urban", rural: "rural",
  "0-2": "0–2 years", "3-7": "3–7 years", "8+": "8+ years", under_15k: "under €15k", "15k-40k": "€15k–40k", over_40k: "over €40k",
};
export const ep16Factor = { driver_age: "Driver age", body: "Body type", location: "Location", vehicle_age: "Vehicle age", value_band: "Vehicle value" };

/** A split as a yes/no question, e.g. "Driver 18–24?". */
export function ep16Question(split) {
  const short = split.left.length <= split.right.length ? split.left : split.right;
  const names = short.map((lv) => ep16Level[lv]).join(" or ");
  const lead = { driver_age: "Driver", body: "", location: "", vehicle_age: "Car", value_band: "Value" }[split.factor];
  return `${lead ? `${lead} ` : ""}${names}?`.replace(/^./, (s) => s.toUpperCase());
}

/**
 * Ask a choice until the right answer; a wrong pick shows its hint, waits, and asks again.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} group Where the choice is drawn (cleared each time).
 * @param {{prompt: string, options: Object[], answer: string, hints: Object, ms?: number}} spec The choice.
 * @returns {Promise<void>}
 */
export async function ep16Choose(ctx, group, spec) {
  const ms = spec.ms || 6500;
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) return;
    ctx.hint(spec.hints[chosen], ms);
    await ctx.wait(ms);
  }
}

/**
 * The age chart: frequency by one-year age, 18 to 80, with a dot per age.
 *
 * @param {Object} ctx Scene context.
 * @param {Element} parent Where to draw.
 * @param {{x: number, y: number, width: number, height: number, xlabel?: string}} at Bottom-left corner and size.
 * @returns {{group: Element, dots: Element, sx: function(number): number, sy: function(number): number, line: function(number[], string, number=): Element}} The chart.
 */
export function ep16AgeChart(ctx, parent, at) {
  const group = ctx.el("g", { class: "ep16-age-chart" }, parent);
  const axes = motorAxes(ctx, group, {
    x: at.x, y: at.y, width: at.width, height: at.height, xmin: 18, xmax: 80, ymin: 0.03, ymax: 0.17,
    xticks: [20, 30, 40, 50, 60, 70, 80].map((v) => ({ v, t: String(v) })),
    yticks: [0.05, 0.1, 0.15].map((v) => ({ v, t: motorDec(v, 2) })),
    xlabel: at.xlabel === undefined ? "driver age, whole years" : at.xlabel, ylabel: "claims per car-year",
  });
  const { sx, sy } = axes;
  const g = ep16F.gam;
  const dots = ctx.el("g", {}, group);
  g.ages.forEach((age, i) => {
    ctx.el("circle", { cx: sx(age), cy: sy(g.raw[i]), r: 6, style: "fill: var(--tone-claims); opacity: 0.85" }, dots);
  });
  const line = (values, tone, width = 6) => motorPolyline(ctx, group, g.ages.map((a, i) => [sx(a), sy(values[i])]), tone, width);
  return { group, dots, sx, sy, line };
}

/**
 * A tree node: a rounded box with a title line and a frequency line, centred at (x, y).
 *
 * @param {{title: string, lines: string[], tone?: string, width?: number}} spec Text.
 * @returns {Element} The node's group.
 */
export function ep16Node(ctx, parent, x, y, spec) {
  const w = spec.width || 300;
  const h = 40 + spec.lines.length * 34;
  const g = ctx.el("g", { class: "ep16-node", transform: `translate(${x} ${y})` }, parent);
  ctx.el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 16, style: `fill: rgba(255,244,214,0.08); stroke: var(--tone-${spec.tone || "model"}); stroke-width: 3` }, g);
  sceneText(ctx, g, spec.title, 0, -h / 2 + 34, { anchor: "middle", size: 24, tone: spec.tone || "model" });
  spec.lines.forEach((line, i) => sceneText(ctx, g, line, 0, -h / 2 + 68 + i * 32, { anchor: "middle", cls: "scene-small" }));
  return g;
}

/** A branch line between two points with a yes/no label at its middle. */
export function ep16Branch(ctx, parent, x1, y1, x2, y2, label) {
  const g = ctx.el("g", {}, parent);
  ctx.el("line", { x1, y1, x2, y2, style: "stroke: rgba(251,241,220,0.55); stroke-width: 4" }, g);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  sceneText(ctx, g, label, mx + (x2 < x1 ? -16 : 16), my, { anchor: x2 < x1 ? "end" : "start", cls: "scene-small", tone: label === "yes" ? "right" : "muted" });
  return g;
}

/** A lab flask badge with a word under it, centred at (x, y). */
export function ep16Flask(ctx, parent, x, y, word, tone) {
  const g = ctx.el("g", { transform: `translate(${x} ${y})` }, parent);
  ctx.el("path", { d: "M-22 -110 L22 -110 L22 -60 L70 30 Q76 46 60 46 L-60 46 Q-76 46 -70 30 L-22 -60 Z", style: "fill: rgba(255,244,214,0.08); stroke: rgba(251,241,220,0.7); stroke-width: 4" }, g);
  ctx.el("path", { d: "M-46 -6 L46 -6 L70 30 Q76 46 60 46 L-60 46 Q-76 46 -70 30 Z", style: `fill: var(--tone-${tone}); opacity: 0.85` }, g);
  for (const [cx, cy, r] of [[-12, -30, 7], [10, -48, 5], [0, -72, 4]]) ctx.el("circle", { cx, cy, r, style: `fill: var(--tone-${tone}); opacity: 0.7` }, g);
  sceneText(ctx, g, word, 0, 96, { anchor: "middle", size: 28, tone });
  return g;
}

/** A node's two lines: claims ÷ car-years, and the frequency. */
export const ep16NodeLines = (n) => [`${motorNum(n.claims)} claims ÷ ${motorNum(n.exposure, 1)}`, `frequency ${motorDec(n.frequency, 4)}`];

/** The yes side of a split is its shorter list of levels; returns [yesTitle, noTitle, yesIsLeft]. */
export function ep16Sides(split) {
  const yesLeft = split.left.length <= split.right.length;
  const q = ep16Question(split).replace("?", "");
  const no = split.factor === "driver_age" && split.left[0] === "18-24" ? "Driver 25+" : `Not ${q.replace(/^Driver /, "").toLowerCase()}`;
  return [q, no, yesLeft];
}

/** Draw one split: a question pill under the parent, two branches and two child nodes. */
export function ep16Grow(ctx, parent, px, py, split, nodes, xs, cy, width) {
  const g = ctx.el("g", {}, parent);
  const [yes, no, yesLeft] = ep16Sides(split);
  const [ny, nn] = yesLeft ? nodes : [nodes[1], nodes[0]];
  scenePill(ctx, g, ep16Question(split), px, py, { size: 24, tone: "prompt" });
  ep16Branch(ctx, g, px - 40, py + 20, xs[0], cy - 54, "yes");
  ep16Branch(ctx, g, px + 40, py + 20, xs[1], cy - 54, "no");
  ep16Node(ctx, g, xs[0], cy, { title: yes, lines: ep16NodeLines(ny), tone: "right", width });
  ep16Node(ctx, g, xs[1], cy, { title: no, lines: ep16NodeLines(nn), tone: "muted", width });
  g.style.opacity = "0";
  return g;
}
