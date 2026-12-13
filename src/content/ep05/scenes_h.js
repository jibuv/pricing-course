/**
 * scenes_h.js — episode 5, scene 8: what software does. Newton's method rides
 * tangent lines to the zero of the slope; IRLS is Newton's method for many
 * numbers at once; and the recipe in four lines.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline, motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fSup, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep05Slope, ep05Scale } from "./ep05_world.js";

const ep05Fit8 = bibleFigures.tiny.fit;
const ep05Nw = bibleFigures.ep05.newton;
const ep05Ir = bibleFigures.ep05.irls;
const ep05Bk5 = bibleFigures.ep05.book;
const ep05Bl = bibleFigures.ep05.bailey.steps[5];
const ep05Rel8 = ep05Fit8.relativities;
const ep05Mar8 = Object.fromEntries(ep05Fit8.margins.map((m) => [m.group, m]));
const ep05RelText = `base ${motorDec(ep05Rel8.base, 4)}, young ${motorDec(ep05Rel8.young, 3)}, sports ${motorDec(ep05Rel8.sports, 3)}`;

/* ------------------------------------------------------------ scene 8 */

const ep05s8State = { chart: null, axes: null, steps: [], irls: null, legend: null, table: null, wrap: null };
const ep05IrlsIds = ["i-b", "i-eq", "i-inv", "i-xw", "i-z"];

function ep05s8Chart(ctx) {
  const g = ctx.el("g", {});
  const axes = motorAxes(ctx, g, {
    x: 300, y: 560, width: 1000, height: 420, xmin: 0.05, xmax: 0.16, ymin: -1500, ymax: 4000,
    xticks: [0.06, 0.08, 0.1, 0.12, 0.14].map((v) => ({ v, t: motorNum(v, 2) })),
    yticks: [-1000, 0, 1000, 2000, 3000].map((v) => ({ v, t: motorNum(v) })),
    xlabel: "λ", ylabel: `slope = ${motorNum(ep05Bk5.claims)}/λ − ${motorNum(ep05Bk5.exposure)}`,
  });
  ctx.el("line", { x1: axes.sx(0.05), y1: axes.sy(0), x2: axes.sx(0.16), y2: axes.sy(0), style: "stroke: rgba(251,241,220,0.45); stroke-width: 3; stroke-dasharray: 10 8" }, g);
  const pts = Array.from({ length: 45 }, (_, i) => 0.05 + i * 0.0025).map((lam) => [axes.sx(lam), axes.sy(ep05Slope(lam))]);
  motorPolyline(ctx, g, pts, "premium", 6);
  ctx.el("circle", { cx: axes.sx(ep05Bk5.hat), cy: axes.sy(0), r: 10, style: "fill: var(--tone-right)" }, g);
  return { g, axes };
}

function ep05s8Step(ctx, parent, axes, step, i) {
  const g = ctx.el("g", {}, parent);
  const tone = "cost";
  ctx.el("line", { x1: axes.sx(step.from), y1: axes.sy(ep05Slope(step.from)), x2: axes.sx(step.to), y2: axes.sy(0), style: `stroke: var(--tone-${tone}); stroke-width: 4` }, g);
  ctx.el("line", { x1: axes.sx(step.to), y1: axes.sy(0), x2: axes.sx(step.to), y2: axes.sy(ep05Slope(step.to)), style: "stroke: rgba(251,241,220,0.6); stroke-width: 2; stroke-dasharray: 6 6" }, g);
  ctx.el("circle", { cx: axes.sx(step.from), cy: axes.sy(ep05Slope(step.from)), r: 9, style: `fill: var(--tone-${tone})` }, g);
  if (i < 2) sceneText(ctx, g, motorDec(step.to, 4), axes.sx(step.to), axes.sy(0) + 40, { anchor: "middle", tone, size: 26 });
  g.style.opacity = "0";
  return g;
}

function ep05s8Setup(ctx) {
  const chart = ep05s8Chart(ctx);
  ep05s8State.chart = chart.g;
  ep05s8State.axes = chart.axes;
  chart.g.style.opacity = "0";
  ep05s8State.steps = ep05Nw.steps.map((s, i) => ep05s8Step(ctx, chart.g, chart.axes, s, i));
  const sup = (base, s) => fSup(fVar(base), fText(s));
  ep05s8State.irls = formulaDraw(ctx, fRow([
    fSup(fVar("β", { tone: "model" }), fText("new"), { id: "i-b" }), fOp("=", { id: "i-eq" }),
    fSup(fParen(fRow([sup("X", "T"), fVar("W"), fVar("X")])), fText("−1"), { id: "i-inv" }),
    fRow([sup("X", "T"), fVar("W")], { id: "i-xw" }), fVar("z", { id: "i-z", tone: "cost" }),
  ]), { x: 800, y: 200, size: 56, align: "centre" });
  formulaHide(ep05s8State.irls, ep05IrlsIds);
  ep05s8State.legend = ctx.el("g", {});
  [["X", "the design matrix from episode 4: one row per cell, its dummy variables", "prompt"],
    ["W", "a weight for each cell, from the current fit (for Poisson, its predicted claims)", "prompt"],
    ["z", "the working response: the current fit, nudged by actual minus predicted", "cost"],
    ["β", "the model's numbers on the log scale: ln base, ln young, ln sports", "model"]].forEach(([sym, text, tone], i) => {
    sceneText(ctx, ep05s8State.legend, sym, 260, 330 + i * 70, { tone, size: 40 });
    sceneText(ctx, ep05s8State.legend, text, 320, 330 + i * 70, { size: 30 });
  });
  ep05s8State.legend.style.opacity = "0";
  ep05s8State.table = motorTable(ctx, ctx.root, {
    x: 430, y: 380, widths: [260, 260, 240, 240], header: ["Method", "base", "young", "sports"],
    rows: ep05Ir.slice(0, 3).map((r) => [`IRLS round ${r.round}`, motorDec(r.base, 4), motorDec(r.young, 3), motorDec(r.sports, 3)])
      .concat([[`Bailey, round ${ep05Bl.round}`, motorDec(ep05Bl.base, 4), motorDec(ep05Bl.young, 3), motorDec(ep05Bl.sports, 3)]]),
    tones: [null, "model", "model", "model"], size: 30,
  });
  ep05s8State.table.group.style.opacity = "0";
  ep05s8State.wrap = ctx.el("g", {});
  ["Write the probability of the data", "Take logs: a product becomes a sum", "Set every slope to zero", "For claim counts: balance every level"].forEach((t, i) => {
    sceneText(ctx, ep05s8State.wrap, `${i + 1}.  ${t}`, 360, 140 + i * 72, { size: 36, tone: i === 3 ? "right" : "prompt" });
  });
  ["older", "young", "standard", "sports"].forEach((g, i) => {
    const s = ep05Scale(ctx, ep05s8State.wrap, 380 + i * 280, 650, { places: 0, scale: 0.65, hideText: true });
    s.set(ep05Mar8[g].actual, ep05Mar8[g].actual);
  });
  ep05s8State.wrap.style.opacity = "0";
}

export const ep05Scene8 = {
  id: "ep05-s8",
  title: "What software does: Newton's method",
  kind: "film",
  setup: ep05s8Setup,
  beats: [
    {
      caption: `Software does not sweep factor by factor. It uses Newton's method to find where a slope is zero. Here is the slope itself, ${motorNum(ep05Bk5.claims)}/λ − ${motorNum(ep05Bk5.exposure)}, drawn as a curve.`,
      run: (ctx) => sceneFadeIn(ctx, ep05s8State.chart, 800),
    },
    {
      caption: `Start from a guess, λ = ${motorDec(ep05Nw.start, 2)}, where the slope is +${motorNum(ep05Nw.steps[0].slope)}. Follow the tangent to the slope curve down to zero. It lands at ${motorDec(ep05Nw.steps[0].to, 4)}.`,
      more: {
        title: "One Newton step, worked out",
        text: [
          "Newton's method replaces the curve by its tangent line, and asks where that straight line crosses zero. Straight lines are easy to solve.",
          `The slope curve is g(λ) = N/λ − E. Its own slope is −N/λ² (one extra fact, just for this page). The tangent at a guess λ crosses zero at λ − g(λ) ÷ (−N/λ²), which tidies up to λ × (2 − λ × E/N).`,
          `Here E/N = ${motorNum(ep05Bk5.exposure)} ÷ ${motorNum(ep05Bk5.claims)} = ${motorDec(ep05Nw.ratio, 4)}. From ${motorDec(ep05Nw.start, 2)}: ${motorDec(ep05Nw.start, 2)} × (2 − ${motorDec(ep05Nw.start, 2)} × ${motorDec(ep05Nw.ratio, 4)}) = ${motorDec(ep05Nw.start, 2)} × ${motorDec(2 - ep05Nw.start * ep05Nw.ratio, 4)} = ${motorDec(ep05Nw.steps[0].to, 4)}.`,
        ],
      },
      run: async (ctx) => {
        ep05s8State.chart.style.opacity = "1";
        await sceneFadeIn(ctx, ep05s8State.steps[0], 700);
      },
    },
    {
      caption: `Repeat from each new guess: ${ep05Nw.steps.map((s) => motorDec(s.to, 4)).join(", ")}. Four tangents, and Newton has the top to four decimals, without a single sweep.`,
      more: {
        title: "Every step",
        text: ep05Nw.steps.map((s, i) => `Step ${i + 1}: from ${motorDec(s.from, 4)} (slope ${s.slope > 0 ? "+" : ""}${motorNum(s.slope)}): ${motorDec(s.from, 4)} × (2 − ${motorDec(s.from, 4)} × ${motorDec(ep05Nw.ratio, 4)}) = ${motorDec(s.to, 4)}.`)
          .concat(["Near the answer, each step roughly doubles the number of correct decimals. That speed is why software uses Newton's method."]),
      },
      run: async (ctx) => {
        ep05s8State.chart.style.opacity = "1";
        ep05s8State.steps[0].style.opacity = "1";
        for (const g of ep05s8State.steps.slice(1)) await sceneFadeIn(ctx, g, 600);
      },
    },
    {
      caption: "With many numbers at once, Newton's method becomes IRLS, iteratively reweighted least squares. Each round solves a weighted version of the least squares from episode 4.",
      more: {
        title: "The IRLS update, in words",
        text: [
          "β holds the model's numbers on the log scale: ln base, ln young, ln sports. X is the design matrix from episode 4, one row per cell with its dummy variables.",
          "Each round, from the current fit, software builds a working response z (where the current fit points, nudged by actual minus predicted) and a weight for each cell, W (for Poisson, the predicted claims μ).",
          "Then it solves least squares with those weights: β new = (XᵀWX)⁻¹XᵀWz. Read right to left: weight the working response, multiply by the design matrix turned on its side (Xᵀ), and undo the weighted XᵀWX by its inverse, the matrix version of dividing.",
          "This is exactly a Newton step for all the numbers together. Repeat until nothing changes.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep05s8State.chart, 300);
        await formulaBuild(ctx, ep05s8State.irls, ep05IrlsIds, { each: 350 });
        await sceneFadeIn(ctx, ep05s8State.legend, 600);
      },
    },
    {
      caption: `On the Tiny Motor Book, IRLS settles within two rounds at ${ep05RelText}: exactly where Bailey's scales came to rest.`,
      more: `Software starts from a sensible first guess, so its first round already lands close: base ${motorDec(ep05Ir[0].base, 4)}, young ${motorDec(ep05Ir[0].young, 3)}, sports ${motorDec(ep05Ir[0].sports, 3)}. The second round fixes the last decimal. Bailey's method needed about three rounds by pencil to reach the same numbers, because it moves one factor at a time; Newton moves all of them together, using the curvature of the hill.`,
      run: async (ctx) => {
        ep05s8State.chart.style.opacity = "0";
        await sceneFadeOut(ctx, ep05s8State.legend, 300);
        await sceneFadeIn(ctx, ep05s8State.table.group, 600);
      },
    },
    {
      caption: "The recipe: write the probability of the data, take logs, set every slope to zero. Slopes that guide a search return at the Research Lab, on far bigger hills.",
      more: {
        title: "Looking back, and ahead",
        text: [
          "Maximum likelihood chose the numbers. For a single frequency it gave claims ÷ exposure; for factors it gave the balance property, which Bailey's scales let you solve by hand. Software reaches the same point faster with Newton's method, IRLS.",
          "At Frequency Street the same machinery fits five rating factors to the Small Motor Book, far beyond pencil work, and every level still balances.",
          "The idea of a derivative as a slope comes back at the Research Lab, where modern methods walk step by step downhill on curves with thousands of numbers.",
        ],
      },
      run: async (ctx) => {
        for (const n of [ep05s8State.irls.group, ep05s8State.table.group]) await sceneFadeOut(ctx, n, 300);
        await sceneFadeIn(ctx, ep05s8State.wrap, 800);
      },
    },
  ],
};
