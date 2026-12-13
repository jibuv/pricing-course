/**
 * scenes_d.js — episode 8, scene 6, decision 2 and scene 7: the trap (e^β is
 * an odds ratio, not a relativity) worked on the logistic curve; the learner
 * applies the same odds ratio at an even chance; then the Small Motor Book's
 * fitted write-off model beside the true values built into it.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec, motorEur } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum, fVar, fSup } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep08Curve, ep08P, ep08Signed, ep08Sigmoid } from "./ep08_world.js";

const ep08T = bibleFigures.ep08.trap;
const ep08Fit = bibleFigures.small.total_loss;
const ep08Fit8 = bibleFigures.ep08.tl;

/* ------------------------------------------------------------ scene 6 */

const ep08s6State = { curve: null, marks: [], lines: [] };

function ep08s6Mark(ctx, axes, eta, tone, label) {
  const g = ctx.el("g", {});
  const x = axes.sx(eta);
  const y = axes.sy(ep08Sigmoid(eta));
  ctx.el("line", { x1: x, y1: axes.sy(0), x2: x, y2: y, style: `stroke: var(--tone-${tone}); stroke-width: 3; stroke-dasharray: 6 6` }, g);
  ctx.el("line", { x1: axes.sx(-6), y1: y, x2: x, y2: y, style: `stroke: var(--tone-${tone}); stroke-width: 3; stroke-dasharray: 6 6` }, g);
  ctx.el("circle", { cx: x, cy: y, r: 11, style: `fill: var(--tone-${tone})` }, g);
  sceneText(ctx, g, label, x + 16, y - 16, { cls: "scene-small", tone });
  g.style.opacity = "0";
  return g;
}

function ep08s6Line(ctx, items, ids, y) {
  const d = formulaDraw(ctx, fRow(items), { x: 1160, y, size: 34, align: "centre" });
  formulaHide(d, ids);
  return { d, ids };
}

function ep08s6Setup(ctx) {
  const c = ep08Curve(ctx, ctx.root, { x: 130, y: 600, width: 560, height: 440 });
  ep08s6State.marks = [
    ep08s6Mark(ctx, c.axes, ep08T.eta0, "sky", `p = ${ep08P(ep08T.p0)}`),
    ep08s6Mark(ctx, c.axes, ep08T.eta1, "cost", `p = ${ep08P(ep08T.p1)}`),
  ];
  const e = (v) => fSup(fVar("e"), fNum(v));
  ep08s6State.lines = [
    ep08s6Line(ctx, [fVar("η", { id: "a0", tone: "place" }), fOp("=", { id: "a1" }), fNum(ep08Signed(ep08T.eta0, 1), { id: "a2", tone: "place" }), fOp("→", { id: "a3" }),
      fVar("p", { id: "a4", tone: "model" }), fOp("=", { id: "a5" }), fFrac(fNum("1"), fRow([fNum("1"), fOp("+"), e(ep08Signed(-ep08T.eta0, 1))]), { id: "a6" }), fOp("=", { id: "a7" }),
      fFrac(fNum("1"), fNum(`1 + ${motorDec(ep08T.exp_neg_eta0, 3)}`), { id: "a8" }), fOp("=", { id: "a9" }), fNum(ep08P(ep08T.p0), { id: "a10", tone: "sky" })],
    ["a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10"], 160),
    ep08s6Line(ctx, [fVar("η", { id: "b0", tone: "place" }), fOp("=", { id: "b1" }), fNum(ep08Signed(ep08T.eta1, 1), { id: "b2", tone: "place" }), fOp("→", { id: "b3" }),
      fVar("p", { id: "b4", tone: "model" }), fOp("=", { id: "b5" }), fFrac(fNum("1"), fRow([fNum("1"), fOp("+"), e(ep08Signed(-ep08T.eta1, 1))]), { id: "b6" }), fOp("=", { id: "b7" }),
      fFrac(fNum("1"), fNum(`1 + ${motorDec(ep08T.exp_neg_eta1, 3)}`), { id: "b8" }), fOp("=", { id: "b9" }), fNum(ep08P(ep08T.p1), { id: "b10", tone: "cost" })],
    ["b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "b10"], 310),
    ep08s6Line(ctx, [fText("odds ratio", { id: "c0", tone: "blade" }), fOp("=", { id: "c1" }), fFrac(fNum(motorDec(ep08T.odds1, 4)), fNum(motorDec(ep08T.odds0, 4)), { id: "c2" }), fOp("=", { id: "c3" }),
      fNum(motorDec(ep08T.odds_ratio_check, 2), { id: "c4", tone: "blade" }), fOp("=", { id: "c5" }), e(motorDec(ep08T.beta, 1))],
    ["c0", "c1", "c2", "c3", "c4", "c5"], 450),
    ep08s6Line(ctx, [fText("probability ratio", { id: "d0", tone: "model" }), fOp("=", { id: "d1" }), fFrac(fNum(ep08P(ep08T.p1)), fNum(ep08P(ep08T.p0)), { id: "d2" }), fOp("=", { id: "d3" }),
      fNum(motorDec(ep08T.prob_ratio, 2), { id: "d4", tone: "model" })],
    ["d0", "d1", "d2", "d3", "d4"], 590),
  ];
}

export const ep08Scene6 = {
  id: "ep08-s6",
  title: "The trap: odds are not probabilities",
  kind: "film",
  setup: ep08s6Setup,
  beats: [
    {
      caption: `Start at η = ${ep08Signed(ep08T.eta0, 1)}. Then e^${ep08Signed(-ep08T.eta0, 1)} = ${motorDec(ep08T.exp_neg_eta0, 3)}, so p = 1 ÷ (1 + ${motorDec(ep08T.exp_neg_eta0, 3)}) = ${ep08P(ep08T.p0)}: about one claim in twelve is written off.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep08s6State.marks[0], 500);
        await formulaBuild(ctx, ep08s6State.lines[0].d, ep08s6State.lines[0].ids, { each: 150 });
      },
    },
    {
      caption: `A factor adds β = ${motorDec(ep08T.beta, 1)} to η, making it ${ep08Signed(ep08T.eta1, 1)}. Now e^${ep08Signed(-ep08T.eta1, 1)} = ${motorDec(ep08T.exp_neg_eta1, 3)} and p = ${ep08P(ep08T.p1)}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep08s6State.marks[1], 500);
        await formulaBuild(ctx, ep08s6State.lines[1].d, ep08s6State.lines[1].ids, { each: 150 });
      },
    },
    {
      caption: `The odds went from ${motorDec(ep08T.odds0, 4)} to ${motorDec(ep08T.odds1, 4)}: multiplied by ${motorDec(ep08T.odds_ratio, 2)}, which is e^${motorDec(ep08T.beta, 1)}. So e^β is an odds ratio: it multiplies the odds.`,
      more: {
        title: "Why e^β multiplies the odds",
        text: [
          `The log-odds are η, so the odds are e^η. Adding β to η gives odds e^(η + β) = e^η × e^β. So adding β multiplies the odds by e^β, whatever η was.`,
          `Here: odds before = ${ep08P(ep08T.p0)} ÷ ${ep08P(ep08T.one_minus_p0)} = ${motorDec(ep08T.odds0, 4)}; odds after = ${ep08P(ep08T.p1)} ÷ ${ep08P(1 - ep08T.p1)} = ${motorDec(ep08T.odds1, 4)}. Their ratio is ${motorDec(ep08T.odds1, 4)} ÷ ${motorDec(ep08T.odds0, 4)} = ${motorDec(ep08T.odds_ratio_check, 2)}, and e^${motorDec(ep08T.beta, 1)} = ${motorDec(ep08T.odds_ratio, 2)}.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep08s6State.lines[2].d, ep08s6State.lines[2].ids, { each: 200 }),
    },
    {
      caption: `But the probability rose only ${ep08P(ep08T.p1)} ÷ ${ep08P(ep08T.p0)} = ${motorDec(ep08T.prob_ratio, 2)} times. An odds ratio is not a relativity: never read e^β as "this many times as likely".`,
      more: `In a frequency model with a log link, e^β is a relativity: it multiplies the expected number of claims. In logistic regression it multiplies the odds, p ÷ (1 − p), not p itself. When p is small, 1 − p is close to 1 and the odds are close to p, so the two ratios are near each other: here ${motorDec(ep08T.odds_ratio, 2)} against ${motorDec(ep08T.prob_ratio, 2)}. As p grows they drift apart, and p can never pass 1 however large the odds ratio.`,
      run: (ctx) => formulaBuild(ctx, ep08s6State.lines[3].d, ep08s6State.lines[3].ids, { each: 200 }),
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep08d2State = { group: null, answer: null };
const ep08H = ep08T.half;
const ep08d2Options = [
  { id: "times", label: ep08P(ep08H.wrong, 2), x: 260, y: 520, width: 340, height: 90 },
  { id: "right", label: ep08P(ep08H.p_new), x: 630, y: 520, width: 340, height: 90 },
  { id: "plus", label: ep08P(ep08H.p + ep08T.beta, 2), x: 1000, y: 520, width: 340, height: 90 },
];
const ep08d2Hints = {
  times: `0.5 × ${motorDec(ep08T.odds_ratio, 2)} = ${ep08P(ep08H.wrong, 2)}, more than 1: impossible. The odds ratio multiplies the odds, not p.`,
  plus: `β = ${motorDec(ep08T.beta, 1)} is added to the log-odds η, not to p. A probability of ${ep08P(ep08H.p + ep08T.beta, 2)} cannot exist.`,
};

function ep08d2Setup(ctx) {
  const rows = [
    ["Now: p = 0.5, so odds = 0.5 ÷ 0.5 = 1", "model"],
    [`Same factor: odds ratio e^${motorDec(ep08T.beta, 1)} = ${motorDec(ep08T.odds_ratio, 2)}`, "blade"],
    ["Back to probability: p = odds ÷ (1 + odds)", "prompt"],
  ];
  rows.forEach(([text, tone], i) => sceneText(ctx, ctx.root, text, 800, 170 + i * 80, { anchor: "middle", tone, size: 38 }));
  ep08d2State.answer = sceneText(ctx, ctx.root, "", 800, 450, { anchor: "middle", tone: "right", size: 40 });
  ep08d2State.group = ctx.el("g", {});
}

export const ep08Decision2 = {
  id: "ep08-d2",
  title: "The same factor at an even chance",
  kind: "decision",
  setup: ep08d2Setup,
  beats: [
    { caption: `Your call. Another claim has an even chance of a write-off: p = 0.5. The same factor applies, odds ratio ${motorDec(ep08T.odds_ratio, 2)}. What is the new probability?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the new write-off probability. Work through the odds, as the three lines show.",
      run: async (ctx) => {
        for (;;) {
          ep08d2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep08d2State.group, prompt: "New probability?", options: ep08d2Options, answer: "right" });
          if (chosen === "right") return;
          ctx.hint(ep08d2Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `New odds: 1 × ${motorDec(ep08T.odds_ratio, 2)} = ${motorDec(ep08H.new_odds, 2)}, so p = ${motorDec(ep08H.new_odds, 2)} ÷ ${motorDec(1 + ep08H.new_odds, 2)} = ${ep08P(ep08H.p_new)}. The odds rose ${motorDec(ep08T.odds_ratio, 2)} times; the probability only ${motorDec(ep08H.prob_ratio, 2)} times.`,
      more: `Check it with the logistic function: p = 0.5 means η = 0. Adding β = ${motorDec(ep08T.beta, 1)} gives η = ${motorDec(ep08T.beta, 1)}, and p = 1 ÷ (1 + e^−${motorDec(ep08T.beta, 1)}) = 1 ÷ (1 + ${motorDec(ep08H.exp_neg, 3)}) = ${ep08P(ep08H.p_new_from_eta)}. The same answer. At p = ${ep08P(ep08T.p0)} the probability rose ${motorDec(ep08T.prob_ratio, 2)} times; at p = 0.5 only ${motorDec(ep08H.prob_ratio, 2)} times. The same odds ratio means a different probability change for every starting point.`,
      run: (ctx) => { ep08d2State.answer.textContent = `p = ${motorDec(ep08H.new_odds, 2)} ÷ ${motorDec(1 + ep08H.new_odds, 2)} = ${ep08P(ep08H.p_new)}`; return sceneFadeIn(ctx, ep08d2State.answer, 500); },
    },
  ],
};

/* ------------------------------------------------------------ scene 7 */

const ep08s7State = { chart: null, ticks: null };
const ep08s7Rows = [
  ["vehicle_age=0-2", "Car 0–2 years"], ["vehicle_age=8+", "Car 8+ years"], ["value_band=under_15k", "Worth under €15k"],
  ["value_band=over_40k", "Worth over €40k"], ["body=hatchback", "Hatchback"], ["body=suv", "SUV"], ["body=sports", "Sports"],
];

function ep08s7Setup(ctx) {
  const x0 = 520;
  const w = 380;  // stage units per 1.0 of odds ratio
  const chart = ctx.el("g", {});
  const ticks = ctx.el("g", {});
  ctx.el("line", { x1: x0 + w, y1: 110, x2: x0 + w, y2: 610, style: "stroke: rgba(251,241,220,0.5); stroke-width: 3; stroke-dasharray: 8 6" }, chart);
  sceneText(ctx, chart, "1 = no effect", x0 + w, 100, { anchor: "middle", cls: "scene-small" });
  ep08s7Rows.forEach(([key, label], i) => {
    const y = 150 + i * 66;
    const v = ep08Fit.odds_ratios[key];
    sceneText(ctx, chart, label, x0 - 20, y + 9, { anchor: "end" });
    ctx.el("rect", { x: x0, y: y - 16, width: v * w, height: 32, rx: 8, style: "fill: var(--tone-model)" }, chart);
    sceneText(ctx, chart, motorDec(v, 3), x0 + 2.32 * w, y + 9, { anchor: "end", tone: "model" });
    const t = ep08Fit8.true.odds_ratios[key];
    ctx.el("line", { x1: x0 + t * w, y1: y - 26, x2: x0 + t * w, y2: y + 26, style: "stroke: var(--tone-paper); stroke-width: 6" }, ticks);
    sceneText(ctx, ticks, motorDec(t, 2), x0 + 2.55 * w, y + 9, { anchor: "end", cls: "scene-small" });
  });
  sceneText(ctx, chart, "fitted", x0 + 2.32 * w, 120, { anchor: "end", cls: "scene-small", tone: "model" });
  sceneText(ctx, ticks, "true", x0 + 2.55 * w, 120, { anchor: "end", cls: "scene-small" });
  chart.style.opacity = "0";
  ticks.style.opacity = "0";
  ep08s7State.chart = chart;
  ep08s7State.ticks = ticks;
}

export const ep08Scene7 = {
  id: "ep08-s7",
  title: "The Small Motor Book's write-off model",
  kind: "film",
  setup: ep08s7Setup,
  beats: [
    {
      caption: `Fitted to the ${motorNum(ep08Fit.claims)} own-damage claims, the base log-odds is ${ep08Signed(ep08Fit.intercept, 3)}: a 3-to-7-year-old sedan worth ${motorEur(15000)}–${motorEur(40000)} has p = ${motorDec(ep08Fit8.base_p, 4)}.`,
      more: `The model uses the car's age, value band and body type, with base levels 3 to 7 years, ${motorEur(15000)} to ${motorEur(40000)}, and sedan. For the base car η is just the intercept, ${ep08Signed(ep08Fit.intercept, 3)}. Then e^${motorDec(-ep08Fit.intercept, 3)} = ${motorDec(ep08Fit8.exp_neg_intercept, 3)} and p = 1 ÷ (1 + ${motorDec(ep08Fit8.exp_neg_intercept, 3)}) = ${motorDec(ep08Fit8.base_p, 4)}. The book was built with a true base log-odds of ${ep08Signed(ep08Fit8.true.intercept, 1)}, which gives p = ${motorDec(ep08Fit8.true_base_p, 4)}: close. The model was fitted by maximum likelihood with IRLS, exactly as at the Balance Scales, with the Bernoulli likelihood in place of the Poisson.`,
      run: (ctx) => sceneFadeIn(ctx, ep08s7State.chart, 700),
    },
    {
      caption: `Each bar is a fitted odds ratio, e^β; each white tick is the true value built into the book. Cars 8 years or older: ${motorDec(ep08Fit.odds_ratios["vehicle_age=8+"], 2)} fitted, ${motorDec(ep08Fit8.true.odds_ratios["vehicle_age=8+"], 2)} true.`,
      more: `Read them as odds ratios, not relativities. A car 8 years or older has ${motorDec(ep08Fit.odds_ratios["vehicle_age=8+"], 2)} times the odds of a write-off of a 3-to-7-year-old car, other things equal. Its coefficient is β = ln(${motorDec(ep08Fit.odds_ratios["vehicle_age=8+"], 2)}) = ${motorDec(ep08Fit8.fitted_betas["vehicle_age=8+"], 3)}. A car worth under ${motorEur(15000)}: ${motorDec(ep08Fit.odds_ratios["value_band=under_15k"], 2)} fitted against ${motorDec(ep08Fit8.true.odds_ratios["value_band=under_15k"], 2)} true. Cheap and old cars are written off more because a repair eats a bigger share of their value.`,
      run: (ctx) => sceneFadeIn(ctx, ep08s7State.ticks, 700),
    },
    {
      caption: `Sports cars came out at ${motorDec(ep08Fit.odds_ratios["body=sports"], 3)}, though the truth is ${motorDec(ep08Fit8.true.odds_ratios["body=sports"], 2)}. With only ${ep08Fit.total_losses} write-offs, chance blurs the smaller effects.`,
      more: `The big effects (age and value) are found well. The body types are not: hatchback and SUV should be 1 and sports ${motorDec(ep08Fit8.true.odds_ratios["body=sports"], 2)}. A model learns from the events it sees, and ${ep08Fit.total_losses} write-offs is not many. Rare events need a lot of data before small effects stand out from chance. The Test Track will show how to measure how far a fitted value could stray.`,
      run: (ctx) => ctx.animate(ep08s7State.chart, [{ opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }], { duration: 900 }),
    },
  ],
};
