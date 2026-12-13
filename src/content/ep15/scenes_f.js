/**
 * scenes_f.js — episode 15, scene 8: will customers stay? Retention as a
 * logistic curve in the price change, elasticity in words and numbers,
 * premium kept from 100 customers, and why price optimisation is regulated.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline, motorBars } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fFrac, fSup } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep15Ret, ep15Signed } from "./ep15_world.js";

const ep15Rt = ep15Ret;
const ep15P10 = ep15Rt.points.find((p) => p.pct === 10);

const ep15s8State = { curve: null, marks: null, formula: null, nums: null, numLines: [], elas: null, bars: null, barsGroup: null, end: null };
const ep15s8W = ["w-p", "w-eq", "w-frac"];

function ep15s8Setup(ctx) {
  const ax = motorAxes(ctx, ctx.root, {
    x: 140, y: 560, width: 620, height: 420, xmin: -20, xmax: 40, ymin: 0, ymax: 1,
    xticks: [-20, -10, 0, 10, 20, 30, 40].map((v) => ({ v, t: ep15Signed(v, 0) })),
    yticks: [0, 0.25, 0.5, 0.75, 1].map((v) => ({ v, t: motorPct(v, 0) })),
    xlabel: "price change at renewal", ylabel: "chance of renewing",
  });
  const pts = [];
  for (let x = -20; x <= 40.01; x += 1) pts.push([ax.sx(x), ax.sy(1 / (1 + Math.exp(-(ep15Rt.a + ep15Rt.b * x / 100))))]);
  ep15s8State.curve = motorPolyline(ctx, ctx.root, pts, "premium", 6);
  ep15s8State.curve.style.opacity = "0";
  ep15s8State.marks = ctx.el("g", {});
  for (const p of [ep15Rt.points.find((q) => q.pct === 0), ep15P10]) {
    ctx.el("line", { x1: ax.sx(p.pct), y1: 560, x2: ax.sx(p.pct), y2: ax.sy(p.p), style: "stroke: var(--tone-sun); stroke-width: 3; stroke-dasharray: 8 6" }, ep15s8State.marks);
    ctx.el("circle", { cx: ax.sx(p.pct), cy: ax.sy(p.p), r: 11, style: "fill: var(--tone-sun)" }, ep15s8State.marks);
    sceneText(ctx, ep15s8State.marks, motorDec(p.p, 3), ax.sx(p.pct) + 16, ax.sy(p.p) - 14, { cls: "scene-small", tone: "sun" });
  }
  ep15s8State.marks.style.opacity = "0";
  ep15s8State.formula = formulaDraw(ctx, fRow([
    fText("P(renew)", { id: "w-p", tone: "premium" }), fOp("=", { id: "w-eq" }),
    fFrac(fNum("1"), fRow([fNum("1"), fOp("+"), fSup(fText("e"), fText(`−(${motorDec(ep15Rt.a, 1)} − ${motorNum(-ep15Rt.b)} × change)`))]), { id: "w-frac" }),
  ]), { x: 1180, y: 200, size: 38, align: "centre" });
  ep15s8State.nums = ctx.el("g", {});
  const lines = [
    [`At +10%: η = ${motorDec(ep15Rt.a, 1)} − ${motorNum(-ep15Rt.b)} × 0.10 = ${motorDec(ep15P10.eta, 1)}`, "n-eta"],
    [`e^−${motorDec(ep15P10.eta, 1)} = ${motorDec(ep15P10.e, 3)}`, "n-e"],
    [`P = 1 ÷ (1 + ${motorDec(ep15P10.e, 3)}) = ${motorDec(ep15P10.p, 3)}`, "n-p"],
  ];
  ep15s8State.numLines = lines.map(([t], i) => {
    const n = sceneText(ctx, ep15s8State.nums, t, 1180, 370 + i * 56, { anchor: "middle", size: 30, tone: i === 2 ? "premium" : undefined });
    n.style.opacity = "0";
    return n;
  });
  ep15s8State.elas = sceneText(ctx, ctx.root, `elasticity ≈ ${motorDec(ep15Rt.elasticity, 2)}`, 1180, 600, { anchor: "middle", size: 36, tone: "sun" });
  ep15s8State.elas.style.opacity = "0";
  ep15s8State.barsGroup = ctx.el("g", {});
  sceneText(ctx, ep15s8State.barsGroup, `Premium kept from 100 customers paying ${motorEur(ep15Rt.old)}`, 1180, 90, { anchor: "middle", cls: "scene-small" });
  ep15s8State.bars = motorBars(ctx, ep15s8State.barsGroup, {
    x: 960, y: 140, width: 330, step: 54, max: 46000,
    rows: ep15Rt.revenue.map((r) => ({ label: ep15Signed(r.pct, 0), value: r.kept, text: motorEur(r.kept), tone: r.pct === 0 ? "premium" : "cost" })),
  });
  ep15s8State.barsGroup.style.opacity = "0";
  ep15s8State.end = sceneText(ctx, ctx.root, "Price should follow the risk", 1180, 650, { anchor: "middle", size: 34, tone: "sun" });
  ep15s8State.end.style.opacity = "0";
  formulaHide(ep15s8State.formula, ep15s8W);
}

const ep15Kept0 = ep15Rt.revenue.find((r) => r.pct === 0);
const ep15Kept10 = ep15Rt.revenue.find((r) => r.pct === 10);

export const ep15Scene8 = {
  id: "ep15-s8",
  title: "Will they stay?",
  kind: "film",
  setup: ep15s8Setup,
  beats: [
    {
      caption: "The last check: will customers stay? Retention is the share who renew. The bigger the rise, the fewer stay, along an S-shaped logistic curve.",
      more: {
        title: "Retention",
        text: [
          "Retention is the share of customers who renew their policy when it ends. A price rise at renewal makes some of them shop around and leave.",
          "Model it like the total-loss propensity at the Salvage Yard: renew or not is a Bernoulli outcome, and a logistic regression gives its probability. Here the only factor is the price change. Real retention models also use age, years with the insurer, how the policy was bought and more. This curve is invented for the course.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15s8State.curve, 800),
    },
    {
      caption: `The logit of renewing is ${motorDec(ep15Rt.a, 1)} − ${motorNum(-ep15Rt.b)} × change. At a 10% rise: η = ${motorDec(ep15P10.eta, 1)}, and the chance of renewing is ${motorDec(ep15P10.p, 3)}.`,
      more: {
        title: "From the logit to a probability",
        text: [
          `The logit is the log-odds: ln(P ÷ (1 − P)) = η, with η = ${motorDec(ep15Rt.a, 1)} − ${motorNum(-ep15Rt.b)} × change, the change written as a fraction (10% = 0.10).`,
          `At +10%: η = ${motorDec(ep15Rt.a, 1)} − ${motorNum(-ep15Rt.b)} × 0.10 = ${motorDec(ep15P10.eta, 1)}. Undo the logit with P = 1 ÷ (1 + e^−η). e^−${motorDec(ep15P10.eta, 1)} = ${motorDec(ep15P10.e, 3)}, so P = 1 ÷ ${motorDec(1 + ep15P10.e, 3)} = ${motorDec(ep15P10.p, 3)}.`,
          `With no change: η = ${motorDec(ep15Rt.a, 1)}, e^−${motorDec(ep15Rt.a, 1)} = ${motorDec(ep15Rt.points.find((p) => p.pct === 0).e, 3)}, P = ${motorDec(ep15Rt.p0, 3)}.`,
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep15s8State.formula, ep15s8W, { each: 300 });
        for (const n of ep15s8State.numLines) await sceneFadeIn(ctx, n, 300);
        await sceneFadeIn(ctx, ep15s8State.marks, 400);
      },
    },
    {
      caption: `Elasticity says how strongly demand reacts to price. A 10% rise cuts renewals from ${motorDec(ep15Rt.renewers0, 1)} to ${motorDec(ep15Rt.renewers10, 1)} in 100: a ${motorDec(-ep15Rt.relative_change * 100, 2)}% fall. Elasticity ≈ ${motorDec(ep15Rt.elasticity, 2)}.`,
      more: {
        title: "Elasticity, step by step",
        text: [
          "Elasticity = (% change in the number who buy) ÷ (% change in price). Near 0: customers barely react. Beyond −1: they react more than the price moved.",
          `Renewals: ${motorDec(ep15Rt.p0, 3)} at no change, ${motorDec(ep15Rt.p10, 3)} at +10%. % change = (${motorDec(ep15Rt.p10, 3)} − ${motorDec(ep15Rt.p0, 3)}) ÷ ${motorDec(ep15Rt.p0, 3)} = ${motorDec(ep15Rt.relative_change, 4)}, or ${motorDec(ep15Rt.relative_change * 100, 2)}%.`,
          `Elasticity ≈ ${motorDec(ep15Rt.relative_change * 100, 2)} ÷ 10 = ${motorDec(ep15Rt.elasticity, 2)}. The answer depends on where you measure it, because the curve bends.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15s8State.elas, 500),
    },
    {
      caption: `From 100 customers paying ${motorEur(ep15Rt.old)}, no change keeps ${motorEur(ep15Kept0.kept)}; a 10% rise keeps only ${motorEur(ep15Kept10.kept)}. Setting prices with such demand models is price optimisation.`,
      more: {
        title: "Premium kept",
        text: [
          `Premium kept = 100 × chance of renewing × new price. No change: 100 × ${motorDec(ep15Kept0.p, 3)} × ${motorNum(ep15Kept0.price)} = ${motorEur(ep15Kept0.kept)}. +10%: 100 × ${motorDec(ep15Kept10.p, 3)} × ${motorNum(ep15Kept10.price)} = ${motorEur(ep15Kept10.kept)}.`,
          "The higher price is more than cancelled by the customers who leave. Price optimisation means choosing each price using a demand model like this as well as the cost model: for example, the rise that keeps the most premium, or the most profit.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep15s8State.nums, 200);
        await sceneFadeOut(ctx, ep15s8State.elas, 200);
        await sceneFadeOut(ctx, ep15s8State.formula.group, 200);
        await sceneFadeIn(ctx, ep15s8State.barsGroup, 300);
        await ep15s8State.bars.grow(800);
      },
    },
    {
      caption: "Many regulators restrict price optimisation: the price should follow the risk, not how unlikely a customer is to leave. Rohan's road goes on to the Research Lab.",
      more: {
        title: "Why price optimisation is regulated",
        text: [
          "A demand model can tell an insurer which customers rarely shop around. Charging them more than others with the same risk, just because they will stay, is seen by many regulators as unfair, especially to loyal or less confident customers.",
          "So in many markets price optimisation is restricted, must be explained in a rate filing, or is banned for some uses. Check the rules in your own market as they stand today. The safe ground is the one this course has built: a price that follows the expected cost.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15s8State.end, 500),
    },
  ],
};
