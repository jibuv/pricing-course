/**
 * scenes_b.js — episode 9, scenes 3–4: the saturated model and deviance as
 * twice a log-likelihood gap (with the Gamma version as a formula), then a
 * chance experiment that builds the chi-square curve, the 3.84 cut-off and
 * the p-value.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fVar, fParen, fBigOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep09F, ep09Tiny, ep09PairBars, ep09CellName, ep09Chi1 } from "./ep09_world.js";

const ep09b1 = ep09F.x1;
const ep09bChance = ep09F.chance;
const ep09bCells = ep09Tiny.fit.cells;
const ep09bGap = Math.round((ep09b1.loglik_bigger - ep09b1.loglik_simple) * 10000) / 10000;

/* ------------------------------------------------------------ scene 3 */

const ep09s3State = { bars: null, ladder: null, gamma: null, zero: null };
const ep09s3GammaIds = ["g-name", "g-eq", "g-two", "g-sum", "g-body"];

function ep09s3Setup(ctx) {
  ep09s3State.bars = ep09PairBars(ctx, ctx.root, {
    x: 110, base: 470, height: 290, gap: 205,
    actual: ep09bCells.map((c) => c.actual), fitted: ep09bCells.map((c) => c.fitted),
    fittedText: ep09bCells.map((c) => motorDec(c.fitted, 1)), names: ep09bCells.map((c) => ep09CellName(c.cell)),
  });
  ep09s3State.zero = sceneText(ctx, ctx.root, "Saturated model: D = 0", 480, 120, { anchor: "middle", tone: "sky", size: 36 });
  ep09s3State.zero.style.opacity = "0";
  const g = ctx.el("g", {});
  const sy = (v) => 520 - ((v + 13.05) / 0.65) * 380;
  ctx.el("line", { x1: 1160, y1: sy(-13.05), x2: 1160, y2: sy(-12.4), style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, g);
  sceneText(ctx, g, "log-likelihood, ln L", 1160, 110, { anchor: "middle", cls: "scene-small" });
  for (const [v, label, tone] of [[ep09b1.loglik_bigger, "saturated", "sky"], [ep09b1.loglik_simple, "simpler", "model"]]) {
    ctx.el("line", { x1: 1140, y1: sy(v), x2: 1180, y2: sy(v), style: `stroke: var(--tone-${tone}); stroke-width: 6` }, g);
    sceneText(ctx, g, `${label}: ${motorDec(v, 4)}`, 1200, sy(v) + 9, { tone });
  }
  ctx.el("line", { x1: 1120, y1: sy(ep09b1.loglik_bigger), x2: 1120, y2: sy(ep09b1.loglik_simple), style: "stroke: var(--tone-sun); stroke-width: 4; stroke-dasharray: 8 6" }, g);
  sceneText(ctx, g, `gap ${motorDec(ep09bGap, 4)}`, 1105, (sy(ep09b1.loglik_bigger) + sy(ep09b1.loglik_simple)) / 2 + 9, { anchor: "end", tone: "sun" });
  sceneText(ctx, g, `D = 2 × ${motorDec(ep09bGap, 4)} = ${motorDec(ep09b1.drop, 2)}`, 1260, 580, { anchor: "middle", tone: "sun", size: 34 });
  g.style.opacity = "0";
  ep09s3State.ladder = g;
  ep09s3State.gamma = formulaDraw(ctx, fRow([
    fText("Gamma: D", { id: "g-name", tone: "cost" }), fOp("=", { id: "g-eq" }), fNum("2", { id: "g-two" }),
    fBigOp("Σ", null, null, fText(""), { id: "g-sum" }),
    fParen(fRow([fOp("−"), fText("ln"), fParen(fFrac(fVar("y"), fVar("μ", { tone: "model" }))), fOp("+"),
      fFrac(fRow([fVar("y"), fOp("−"), fVar("μ", { tone: "model" })]), fVar("μ", { tone: "model" }))]), "[", { id: "g-body" }),
  ]), { x: 800, y: 650, size: 38, align: "centre" });
  formulaHide(ep09s3State.gamma, ep09s3GammaIds);
}

export const ep09Scene3 = {
  id: "ep09-s3",
  title: "The saturated model",
  kind: "film",
  setup: ep09s3Setup,
  beats: [
    {
      caption: "Now give every cell its own factor: four parameters for four cells. The model hits every count exactly. This is the saturated model, and its deviance is 0.",
      more: {
        title: "The saturated model",
        text: [
          `The simpler model has three parameters: base, young and sports. Add a fourth, a factor that applies only to young drivers in sports cars, and there is one parameter per cell. Fitted, that factor comes out at ${motorDec(ep09b1.young_sports.factor, 2)}.`,
          `Now every fitted count equals the actual count: ${ep09bCells.map((c) => c.actual).join(", ")}. Every y equals its μ, so every deviance term is 0.`,
          "A saturated model is the best fit possible, but it explains nothing: it simply repeats the data. Its use is as a yardstick.",
        ],
      },
      run: async (ctx) => {
        ep09s3State.bars.legendText.textContent = "Saturated model";
        await ep09s3State.bars.setFitted(ep09bCells.map((c) => c.actual), ep09bCells.map((c) => String(c.actual)), 700, "sky");
        await sceneFadeIn(ctx, ep09s3State.zero, 500);
      },
    },
    {
      caption: `Deviance is twice the log-likelihood gap to the saturated model: 2 × (${motorDec(ep09b1.loglik_bigger, 4)} − (${motorDec(ep09b1.loglik_simple, 4)})) = 2 × ${motorDec(ep09bGap, 4)} = ${motorDec(ep09b1.drop, 2)}.`,
      more: {
        title: "Why the deviance is a log-likelihood gap",
        text: [
          "At the Balance Scales the Poisson log-likelihood of one cell was y ln μ − μ − ln(y!). The saturated model uses μ = y, so its value is y ln y − y − ln(y!).",
          "Saturated minus model: (y ln y − y) − (y ln μ − μ) = y ln(y/μ) − (y − μ). The ln(y!) parts cancel. That is exactly the bracket in the deviance.",
          `So D = 2 × (ln L saturated − ln L model). Here: ${motorDec(ep09b1.loglik_bigger, 4)} − (${motorDec(ep09b1.loglik_simple, 4)}) = ${motorDec(ep09bGap, 4)}, and twice that is ${motorDec(ep09b1.drop, 2)}, the same as the cell-by-cell sum.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s3State.ladder, 700),
    },
    {
      caption: "Severity models use the same idea with Gamma terms instead. Same yardstick: twice the log-likelihood gap to a model that fits every claim exactly.",
      more: "In the Gamma deviance, y is a claim's cost and μ its fitted cost. Each term, −ln(y/μ) + (y − μ)/μ, is again zero when y = μ and positive otherwise. It works on ratios, so a €500 miss on a €1,000 claim counts far more than a €500 miss on a €20,000 claim. You will meet its numbers when severity models are checked; here the formula is enough.",
      run: (ctx) => formulaBuild(ctx, ep09s3State.gamma, ep09s3GammaIds, { each: 350 }),
    },
  ],
};

/* ------------------------------------------------------------ scene 4 */

const ep09s4State = { axes: null, bars: [], curve: null, cut: null, obs: null, cuts: null };
const ep09s4Max = 560;

function ep09s4Setup(ctx) {
  const n = ep09bChance.bins.length;
  ep09s4State.axes = motorAxes(ctx, ctx.root, {
    x: 200, y: 600, width: 1100, height: 420, xmin: 0, xmax: n * ep09bChance.bin_width, ymin: 0, ymax: ep09s4Max,
    xticks: [0, 1, 2, 3, 4, 5, 6].map((v) => ({ v, t: String(v) })),
    yticks: [0, 100, 200, 300, 400, 500].map((v) => ({ v, t: String(v) })),
    xlabel: "drop in deviance from the fourth parameter", ylabel: `runs out of ${motorNum(ep09bChance.sims)}`,
  });
  const { sx, sy } = ep09s4State.axes;
  ep09s4State.bars = ep09bChance.bins.map((count, i) => {
    const x0 = sx(i * ep09bChance.bin_width) + 3;
    const w = sx(ep09bChance.bin_width) - sx(0) - 6;
    const bar = ctx.el("rect", { x: x0, y: sy(count), width: w, height: sy(0) - sy(count), rx: 4, style: "fill: var(--tone-sky); opacity: 0" });
    return bar;
  });
  const pts = [];
  for (let x = 0.08; x <= n * ep09bChance.bin_width; x += 0.05) {
    const v = ep09Chi1(x) * ep09bChance.sims * ep09bChance.bin_width;
    if (v <= ep09s4Max) pts.push([sx(x), sy(v)]);
  }
  ep09s4State.curve = motorPolyline(ctx, ctx.root, pts, "sun", 5);
  ep09s4State.curve.style.opacity = "0";
  const cutX = sx(ep09F.cuts.df1);
  ep09s4State.cut = ctx.el("g", {});
  ctx.el("line", { x1: cutX, y1: sy(0), x2: cutX, y2: sy(330), style: "stroke: var(--tone-wrong); stroke-width: 4; stroke-dasharray: 10 6" }, ep09s4State.cut);
  sceneText(ctx, ep09s4State.cut, `${motorDec(ep09F.cuts.df1, 2)}: ${ep09bChance.at_least_cut} runs at or beyond`, cutX + 12, sy(300), { tone: "wrong" });
  ep09s4State.cut.style.opacity = "0";
  const obsX = sx(ep09bChance.observed);
  ep09s4State.obs = ctx.el("g", {});
  ctx.el("line", { x1: obsX, y1: sy(0), x2: obsX, y2: sy(540), style: "stroke: var(--tone-claims); stroke-width: 5" }, ep09s4State.obs);
  sceneText(ctx, ep09s4State.obs, `our drop ${motorDec(ep09bChance.observed, 2)}: ${ep09bChance.at_least_observed} runs at or beyond`, obsX + 12, sy(520), { tone: "claims" });
  ep09s4State.obs.style.opacity = "0";
  ep09s4State.cuts = sceneText(ctx, ctx.root, `5% cut-offs: 1 df ${motorDec(ep09F.cuts.df1, 2)} · 2 df ${motorDec(ep09F.cuts.df2, 2)} · 3 df ${motorDec(ep09F.cuts.df3, 2)}`, 1300, 250, { anchor: "end", cls: "scene-small", tone: "prompt" });
  ep09s4State.cuts.style.opacity = "0";
}

export const ep09Scene4 = {
  id: "ep09-s4",
  title: "Could chance do that?",
  kind: "film",
  setup: ep09s4Setup,
  beats: [
    {
      caption: `Suppose young drivers in sports cars carry no extra risk. Simulate the Tiny Book ${motorNum(ep09bChance.sims)} times from the simpler model, and fit the fourth parameter each time.`,
      more: {
        title: "A chance experiment",
        text: [
          `Each run draws fresh claim counts for the four cells from the simpler model's fitted frequencies, so in every run the true young-sports factor is exactly 1. Then both models are fitted to the made-up counts, and we record how much the fourth parameter lowered the deviance.`,
          `The bars show those ${motorNum(ep09bChance.sims)} drops, grouped in steps of ${motorDec(ep09bChance.bin_width, 1)}. The last bar collects every drop of 6 or more.`,
          "This is what luck alone looks like: the yardstick our real drop will be compared with.",
        ],
      },
      run: async (ctx) => {
        for (const bar of ep09s4State.bars) await ctx.animate(bar, [{ opacity: 0 }, { opacity: 0.85 }], { duration: 90 }).then(() => { bar.style.opacity = "0.85"; });
      },
    },
    {
      caption: "Most chance drops are small; a few are large. Their shape is the chi-square distribution with 1 degree of freedom: one parameter added, one degree of freedom.",
      more: {
        title: "Chi-square and degrees of freedom in plain words",
        text: [
          "The chi-square distribution describes the drop in deviance you get by luck when the extra parameters are really worth nothing. The curve drawn over the bars is its formula; it matches the simulation closely.",
          `Degrees of freedom (df) count how many parameters the bigger model adds. One extra factor for one cell adds 1. A whole rating factor with k levels adds k − 1, because the base level has none: location, with 3 levels, adds 2.`,
          `More df give luck more room, so the cut-off grows: ${motorDec(ep09F.cuts.df1, 2)} for 1 df, ${motorDec(ep09F.cuts.df2, 2)} for 2, ${motorDec(ep09F.cuts.df3, 2)} for 3.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09s4State.curve, 700);
        await sceneFadeIn(ctx, ep09s4State.cuts, 400);
      },
    },
    {
      caption: `Only ${ep09bChance.at_least_cut} of the ${motorNum(ep09bChance.sims)} chance drops reached ${motorDec(ep09F.cuts.df1, 2)}: about 5%. So ${motorDec(ep09F.cuts.df1, 2)} is the 5% cut-off for 1 degree of freedom.`,
      more: `In theory exactly 5% of chance drops on 1 df reach ${motorDec(ep09F.cuts.df1, 2)}; the simulation gave ${ep09bChance.at_least_cut} ÷ ${motorNum(ep09bChance.sims)} = ${motorPct(ep09bChance.share_cut, 1)}, close, with the difference due to simulation noise. A drop beyond the cut-off is rare enough under pure luck that we call the extra parameter significant at 5%: we accept being fooled by luck about 1 time in 20.`,
      run: (ctx) => sceneFadeIn(ctx, ep09s4State.cut, 500),
    },
    {
      caption: `Our real drop was ${motorDec(ep09bChance.observed, 2)}. Luck alone matched it ${ep09bChance.at_least_observed} times in ${motorNum(ep09bChance.sims)}. That share is the p-value: by the formula, ${motorDec(ep09b1.p_value, 4)}, about 36%.`,
      more: {
        title: "The p-value",
        text: [
          "A p-value answers one question: if the extra parameter were worth nothing, how often would chance alone give a drop this big or bigger?",
          `The simulation says ${ep09bChance.at_least_observed} ÷ ${motorNum(ep09bChance.sims)} = ${motorPct(ep09bChance.share_observed, 1)}. The chi-square formula gives the exact long-run share, ${motorDec(ep09b1.p_value, 4)}, or ${motorPct(ep09b1.p_value, 1)}.`,
          "A small p-value (below 0.05) means luck rarely does this, so the effect is probably real. A large one, like this, means luck does it all the time.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s4State.obs, 500),
    },
  ],
};
