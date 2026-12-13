/**
 * ep05_bailey.js — episode 5's Bailey board: four factor chips, two lines of
 * working, a step tag and four balance scales (older, young, standard,
 * sports), with helpers to put any step of the hand calculation on it.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep05Scale } from "./ep05_world.js";

const ep05Bai = bibleFigures.ep05.bailey;
const ep05Steps = ep05Bai.steps;
const ep05Cl = bibleFigures.tiny.raw.cells;
const ep05Groups = ["older", "young", "standard", "sports"];
const ep05X = ep05Cl.map((c) => motorNum(c.exposure));

/** A frequency as shown on the board (5 decimals). @returns {string} */
export function ep05Fa(v) { return motorDec(v, 5); }

/** A car factor as shown on the board (4 decimals). @returns {string} */
export function ep05Fb(v) { return motorDec(v, 4); }

/** Chips for the four factors, two lines of working, a step tag and four scales. */
export function ep05BoardDraw(ctx) {
  const board = { chips: [], lines: [], scales: [], tag: null };
  board.tag = sceneText(ctx, ctx.root, "", 80, 70, { tone: "cost", size: 30 });
  const names = ["Older frequency", "Young frequency", "Standard factor", "Sports factor"];
  names.forEach((name, i) => {
    const x = 260 + i * 360;
    const g = ctx.el("g", {});
    ctx.el("rect", { x: x - 150, y: 96, width: 300, height: 92, rx: 16, style: "fill: rgba(255,244,214,0.07); stroke: var(--tone-model); stroke-width: 3" }, g);
    sceneText(ctx, g, name, x, 128, { anchor: "middle", cls: "scene-small" });
    const value = sceneText(ctx, g, i < 2 ? "?" : "1", x, 172, { anchor: "middle", tone: "model", size: 38 });
    board.chips.push({ g, value });
  });
  board.lines = [250, 300].map((y) => sceneText(ctx, ctx.root, "", 800, y, { anchor: "middle", size: 30, tone: "prompt" }));
  board.scales = ep05Groups.map((g, i) => {
    const s = ep05Scale(ctx, ctx.root, 260 + i * 360, 615, { label: g[0].toUpperCase() + g.slice(1), places: 1, scale: 0.85 });
    s.set(0, 0);
    return s;
  });
  return board;
}

/** Put a step on the board: its factors in the chips and its margins on the scales. */
export async function ep05BoardStep(ctx, board, k, ms = 1400) {
  const step = ep05Steps[k];
  board.tag.textContent = `Round ${step.round} · ${step.kind} step`;
  const first = step.kind === "age" ? 0 : 2;
  const fmt = step.kind === "age" ? ep05Fa : ep05Fb;
  for (let j = 0; j < 2; j += 1) {
    board.chips[first + j].value.textContent = fmt(step.factors[j]);
    ctx.animate(board.chips[first + j].g, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 500 });
  }
  await Promise.all(board.scales.map((s, i) => s.tilt(ctx, ep05Bai.actual[ep05Groups[i]], step.margins[ep05Groups[i]], ms)));
}

/**
 * The working for a step, as two lines.
 *
 * @returns {string[]} Two lines of arithmetic.
 */
export function ep05BoardWork(k) {
  const step = ep05Steps[k];
  const prev = k > 0 ? ep05Steps[k - 1].factors : [1, 1];
  if (step.kind === "age") {
    const [fs, fp] = prev.map((v) => (k > 0 ? ep05Fb(v) : "1"));
    return [
      `Older: ${ep05Bai.actual.older} ÷ (${ep05X[0]} × ${fs} + ${ep05X[1]} × ${fp}) = ${ep05Bai.actual.older} ÷ ${motorNum(step.den[0], k ? 2 : 0)} = ${ep05Fa(step.factors[0])}`,
      `Young: ${ep05Bai.actual.young} ÷ (${ep05X[2]} × ${fs} + ${ep05X[3]} × ${fp}) = ${ep05Bai.actual.young} ÷ ${motorNum(step.den[1], k ? 2 : 0)} = ${ep05Fa(step.factors[1])}`,
    ];
  }
  const [fo, fy] = prev.map(ep05Fa);
  return [
    `Standard: ${ep05Bai.actual.standard} ÷ (${ep05X[0]} × ${fo} + ${ep05X[2]} × ${fy}) = ${ep05Bai.actual.standard} ÷ ${motorNum(step.den[0], 2)} = ${ep05Fb(step.factors[0])}`,
    `Sports: ${ep05Bai.actual.sports} ÷ (${ep05X[1]} × ${fo} + ${ep05X[3]} × ${fy}) = ${ep05Bai.actual.sports} ÷ ${motorNum(step.den[1], 2)} = ${ep05Fb(step.factors[1])}`,
  ];
}

export function ep05BoardLines(board, lines) {
  board.lines[0].textContent = lines[0];
  board.lines[1].textContent = lines[1];
}
