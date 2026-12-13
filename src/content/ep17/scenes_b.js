/**
 * scenes_b.js — episode 17, scene 2 and decision 2: Exhibit 2, exposure put in
 * the model as an ordinary variable (the learner drags the months insured and
 * watches the crashed model part from the truth), and Exhibit 3, one-way
 * relativities multiplied together on the Tiny Motor Book.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { motorGrid } from "../shared/motor_chart.js";
import { fRow, fText, fOp, fVar, fSup, fSub, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep17F, ep17Exhibit, ep17Stamp, ep17Choose } from "./ep17_world.js";

const ep17Exp = ep17F.exposure;
const ep17Short = ep17Exp.groups[0];
const ep17Car = (m) => ep17Exp.cars.find((c) => c.months === m);
const ep17Tiny = bibleFigures.ep06.tiny;

/* ------------------------------------------------------------ scene 2 */

const ep17s2State = { formula: null, bars: null, right: null, crashed: null, rightText: null, crashedText: null, sum: null, group: null, cure: null };
const ep17s2Ids = ["x-lhs", "x-eq", "x-e", "x-g"];
const ep17s2X = 640;
const ep17s2W = 760;

/** The crashed model's share of a year's claims for m months, from the rounded γ (same steps as the figures). */
function ep17s2Model(m) {
  const share = Math.round((m / 12) * 1000) / 1000;
  const power = Math.round(ep17Exp.gamma * (share - 1) * 1000) / 1000;
  return { share, power, model: Math.round(Math.exp(power) * 1000) / 1000 };
}

function ep17s2Draw(m) {
  const c = ep17s2Model(m);
  ep17s2State.right.setAttribute("width", String(Math.max(4, c.share * ep17s2W)));
  ep17s2State.crashed.setAttribute("width", String(Math.max(4, c.model * ep17s2W)));
  ep17s2State.rightText.textContent = motorDec(c.share, 3);
  ep17s2State.rightText.setAttribute("x", String(ep17s2X + c.share * ep17s2W + 14));
  ep17s2State.crashedText.textContent = motorDec(c.model, 3);
  ep17s2State.crashedText.setAttribute("x", String(ep17s2X + c.model * ep17s2W + 14));
  ep17s2State.sum.textContent = `${m} month${m === 1 ? "" : "s"}: e^(${motorDec(ep17Exp.gamma, 3)} × (${motorDec(c.share, 3)} − 1)) = e^${motorDec(c.power, 3)} = ${motorDec(c.model, 3)}, ${motorDec(c.model / c.share, 2)} times the truth`;
}

function ep17s2Setup(ctx) {
  ep17Exhibit(ctx, { n: 2, title: "Exposure as an ordinary variable", body: "hatchback", tone: "exposure" });
  ep17s2State.formula = formulaDraw(ctx, fRow([
    fText("expected claims", { id: "x-lhs", tone: "claims" }), fOp("=", { id: "x-eq" }),
    fSup(fText("e"), fRow([fSub(fVar("β"), fNum("0")), fOp("+"), fText("…")]), { id: "x-e", tone: "model" }),
    fRow([fOp("×"), fSup(fText("e"), fRow([fNum(motorDec(ep17Exp.gamma, 3)), fOp("×"), fText("exposure")]))], { id: "x-g", tone: "wrong" }),
  ]), { x: 1005, y: 190, size: 50, align: "centre" });
  formulaHide(ep17s2State.formula, ep17s2Ids);
  const bars = ctx.el("g", {});
  sceneText(ctx, bars, "Share of a full year's claims", 476, 280, { cls: "scene-small" });
  sceneText(ctx, bars, "Truth (offset)", ep17s2X - 20, 334, { anchor: "end", cls: "scene-small" });
  sceneText(ctx, bars, "Crashed model", ep17s2X - 20, 404, { anchor: "end", cls: "scene-small" });
  ep17s2State.right = ctx.el("rect", { x: ep17s2X, y: 308, width: 10, height: 38, rx: 8, style: "fill: var(--tone-right)" }, bars);
  ep17s2State.crashed = ctx.el("rect", { x: ep17s2X, y: 378, width: 10, height: 38, rx: 8, style: "fill: var(--tone-wrong)" }, bars);
  ep17s2State.rightText = sceneText(ctx, bars, "", 0, 336, { tone: "right" });
  ep17s2State.crashedText = sceneText(ctx, bars, "", 0, 406, { tone: "wrong" });
  ep17s2State.sum = sceneText(ctx, bars, "", 1005, 462, { anchor: "middle", cls: "scene-small" });
  bars.style.opacity = "0";
  ep17s2State.bars = bars;
  ep17s2State.group = ctx.el("g", {});
  ep17s2State.cure = sceneText(ctx, ctx.root, `Freed, ln(exposure) fits ${motorDec(ep17Exp.free_ln, 3)}, range ${motorDec(ep17Exp.free_ln_low, 3)} to ${motorDec(ep17Exp.free_ln_high, 3)}: the data agree with 1`, 1005, 590, { anchor: "middle", cls: "scene-small", tone: "right" });
  ep17s2State.cure.style.opacity = "0";
  ep17s2Draw(1);
}

export const ep17Scene2 = {
  id: "ep17-s2",
  title: "Exhibit 2: exposure as an ordinary variable",
  kind: "film",
  setup: ep17s2Setup,
  beats: [
    {
      caption: `Exhibit 2. A frequency model with no offset: exposure went in as an ordinary rating variable, with its own fitted coefficient, ${motorDec(ep17Exp.gamma, 3)}. It fitted without complaint.`,
      more: {
        title: "What was fitted",
        text: [
          `All ${motorNum(ep17Exp.policies)} Small Motor Book policies, one row each, own-damage claims, with driver age, body type, location and vehicle age, plus a column holding each policy's exposure, treated like any other variable. No offset.`,
          `The fit gives exposure the coefficient γ = ${motorDec(ep17Exp.gamma, 3)}. On the log scale the model adds ${motorDec(ep17Exp.gamma, 3)} × exposure, so undoing the log it multiplies expected claims by e^(${motorDec(ep17Exp.gamma, 3)} × exposure).`,
          "Nothing in the software warns you. The trouble is the shape it forces on time at risk.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep17s2State.formula, ep17s2Ids, { each: 300 }),
    },
    {
      caption: `A car insured one month should expect 1/12 of a year's claims: ${motorDec(ep17Car(1).share, 3)}. The crashed model gives it ${motorDec(ep17Car(1).model, 3)}, ${motorDec(ep17Car(1).times, 2)} times too many.`,
      more: {
        title: "One month, step by step",
        text: [
          "Compare any car with the same car insured a full year. The full-year car has exposure 1; the one-month car has 1 ÷ 12 = 0.083.",
          `Under the crashed model the ratio of their expected claims is e^(${motorDec(ep17Exp.gamma, 3)} × 0.083) ÷ e^(${motorDec(ep17Exp.gamma, 3)} × 1) = e^(${motorDec(ep17Exp.gamma, 3)} × (0.083 − 1)) = e^${motorDec(ep17Car(1).power, 3)} = ${motorDec(ep17Car(1).model, 3)}.`,
          `With the offset the ratio is simply the exposure, ${motorDec(ep17Car(1).share, 3)}: claims in proportion to time at risk. ${motorDec(ep17Car(1).model, 3)} ÷ ${motorDec(ep17Car(1).share, 3)} = ${motorDec(ep17Car(1).times, 2)}.`,
          `The data agree with the offset. On the ${motorNum(ep17Short.policies)} policies insured up to 3 months, ${ep17Short.actual} claims happened; the crashed model expected ${motorDec(ep17Short.crashed, 1)}, the offset model ${motorDec(ep17Short.offset, 1)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep17s2State.bars, 500),
    },
    {
      caption: `Now drag the months insured from 12 down to 1 and watch the bars. Short policies are overcharged, middle ones undercharged: six months gets ${motorDec(ep17Car(6).model, 3)} of a year, not ${motorDec(ep17Car(6).share, 1)}.`,
      more: `The crashed curve, e^(${motorDec(ep17Exp.gamma, 3)} × (exposure − 1)), never reaches zero: even a car insured for a day would expect e^−${motorDec(ep17Exp.gamma, 3)} = ${motorDec(Math.exp(-ep17Exp.gamma), 3)} of a year's claims. To fit the full-year cars and the very short ones at once, it bends: too high for short policies, too low in the middle. Six months: ${motorDec(ep17Car(6).model, 3)} ÷ ${motorDec(ep17Car(6).share, 1)} = ${motorDec(ep17Car(6).times, 2)}, about ${motorPct(1 - ep17Car(6).times, 0)} too little. Nine months: ${motorDec(ep17Car(9).model, 3)} instead of ${motorDec(ep17Car(9).share, 2)}.`,
      run: async (ctx) => {
        ep17s2State.group.replaceChildren();
        ep17s2Draw(12);
        await ctx.ask({
          type: "slider", root: ep17s2State.group, x1: 640, x2: 1400, y: 566, min: 1, max: 12, step: 1, value: 12,
          stops: [1, 3, 6, 9, 12].map((v) => ({ value: v, label: String(v) })), format: (v) => `${v} mo`,
          onChange: (v) => ep17s2Draw(v), until: (v) => v === 1, answer: 1,
        });
        ep17s2State.group.replaceChildren();
        ep17s2Draw(1);
      },
    },
    {
      caption: "The cure is the offset: ln(exposure) with its coefficient fixed at 1, because claims grow in step with time at risk. Even set free, it lands next to 1.",
      more: {
        title: "Set free, ln(exposure) agrees",
        text: [
          `Refit with ln(exposure) as a free variable instead: its coefficient comes out ${motorDec(ep17Exp.free_ln, 3)}, with a standard error of ${motorDec(ep17Exp.free_ln_se, 3)}. Two standard errors either side gives ${motorDec(ep17Exp.free_ln_low, 3)} to ${motorDec(ep17Exp.free_ln_high, 3)}, and 1 sits comfortably inside.`,
          "So the data cannot tell it from 1, and the Dice Hall's rule says it must be 1: half a year is two quarter-years, and adding Poisson counts adds their means. Fix it at 1 and you lose nothing.",
          "In real books a free coefficient can drift away from 1, for example when cars written off mid-year cancel early. That is a question about the data, to be answered there, never a reason to let the model bend time.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep17s2State.cure, 500),
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep17d2State = { group: null, model: null, stamp: null };
const ep17d2Options = [
  { id: "mix", label: "Young drivers own more sports cars", x: 476, y: 470, width: 640, height: 64 },
  { id: "small", label: "The book is too small", x: 476, y: 548, width: 500, height: 64 },
  { id: "add", label: "They should be added", x: 1000, y: 548, width: 540, height: 64 },
];
const ep17d2Hints = {
  small: "Size makes estimates uncertain, but it does not push them all one way. Something pushes this product up: look at who drives the sports cars.",
  add: "Relativities multiply: the log link turns + into ×. The trouble is what each one-way figure contains.",
};

function ep17d2Setup(ctx) {
  ep17Exhibit(ctx, { n: 3, title: "Two one-way tables, multiplied", body: "sports", tone: "cost", tilt: 6 });
  const grid = motorGrid(ctx, ctx.root, { x: 470, y: 160, cell: [230, 104], gap: 12 });
  grid.fill(0, 0, ["Older, standard", `${motorPct(1 - ep17Tiny.sports_share.older, 0)} of their cars`]);
  grid.fill(0, 1, ["Older, sports", `${motorPct(ep17Tiny.sports_share.older, 0)} of their cars`], "cost");
  grid.fill(1, 0, ["Young, standard", `${motorPct(1 - ep17Tiny.sports_share.young, 0)} of their cars`]);
  grid.fill(1, 1, ["Young, sports", `${motorPct(ep17Tiny.sports_share.young, 0)} of their cars`], "cost");
  const t = ctx.el("g", {});
  sceneText(ctx, t, `One-way young: ${motorDec(ep17Tiny.one_way.young, 3)}`, 1130, 190, { size: 28 });
  sceneText(ctx, t, `One-way sports: ${motorDec(ep17Tiny.one_way.sports, 3)}`, 1130, 240, { size: 28 });
  sceneText(ctx, t, `Young sports car:`, 1130, 310, { size: 28 });
  sceneText(ctx, t, `${motorDec(ep17Tiny.one_way.young, 3)} × ${motorDec(ep17Tiny.one_way.sports, 3)} = ${motorDec(ep17Tiny.one_way_product, 3)}`, 1130, 356, { size: 32, tone: "wrong" });
  sceneText(ctx, t, `Its own data: ${motorDec(ep17Tiny.actual_young_sports, 3)}`, 1130, 410, { size: 28 });
  ep17d2State.model = sceneText(ctx, ctx.root, `Both factors fitted together: ${motorDec(ep17Tiny.model.young, 3)} × ${motorDec(ep17Tiny.model.sports, 3)} = ${motorDec(ep17Tiny.model_product, 3)}`, 476, 520, { size: 34, tone: "right" });
  ep17d2State.model.style.opacity = "0";
  ep17d2State.group = ctx.el("g", {});
  ep17d2State.stamp = ep17Stamp(ctx, ctx.root, 1180, 590, "CAUSE: CONFOUNDING, COUNTED TWICE");
}

export const ep17Decision2 = {
  id: "ep17-d2",
  title: "Exhibit 3: one-way tables multiplied",
  kind: "decision",
  setup: ep17d2Setup,
  beats: [
    {
      caption: `Exhibit 3. One-way tables from the Tiny Motor Book: young ${motorDec(ep17Tiny.one_way.young, 3)}, sports ${motorDec(ep17Tiny.one_way.sports, 3)}. Multiplied, a young driver in a sports car costs ${motorDec(ep17Tiny.one_way_product, 3)} times the base.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: `Your call. That cell's own data say ${motorDec(ep17Tiny.actual_young_sports, 3)}. The grid shows who drives what. Why is ${motorDec(ep17Tiny.one_way_product, 3)} too high?`,
      run: (ctx) => ep17Choose(ctx, ep17d2State.group, { options: ep17d2Options, answer: "mix", hints: ep17d2Hints }),
    },
    {
      caption: `Young drivers own twice the share of sports cars, so each one-way figure carries part of the other's effect, and the product counts it twice. Fitted together: ${motorDec(ep17Tiny.model_product, 3)}.`,
      more: {
        title: "Where the extra comes from",
        text: [
          `Sports cars are ${motorPct(ep17Tiny.sports_share.older, 0)} of older drivers' cars but ${motorPct(ep17Tiny.sports_share.young, 0)} of young drivers'. So the young drivers' one-way frequency, ${motorDec(ep17Tiny.frequency.young, 4)}, is pushed up partly by their sports cars; and the sports cars' one-way frequency, ${motorDec(ep17Tiny.frequency.sports, 4)}, partly by their young drivers. That is confounding, from Frequency Street.`,
          `Multiplying ${motorDec(ep17Tiny.one_way.young, 3)} × ${motorDec(ep17Tiny.one_way.sports, 3)} = ${motorDec(ep17Tiny.one_way_product, 3)} counts the shared part in both factors. The young sports cell's own frequency is 0.1925 ÷ 0.0800 = ${motorDec(ep17Tiny.actual_young_sports, 3)} times the older standard cell's.`,
          `A model fitting both factors at once compares like with like: ${motorDec(ep17Tiny.model.young, 3)} × ${motorDec(ep17Tiny.model.sports, 3)} = ${motorDec(ep17Tiny.model_product, 3)}. The small gap left, ${motorDec(ep17Tiny.actual_young_sports, 3)} against ${motorDec(ep17Tiny.model_product, 3)}, is the interaction question from the Tuning Shop.`,
        ],
      },
      run: async (ctx) => {
        ep17d2State.group.replaceChildren();
        await sceneFadeIn(ctx, ep17d2State.model, 500);
        await sceneFadeIn(ctx, ep17d2State.stamp, 300);
      },
    },
  ],
};
