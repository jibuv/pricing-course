/**
 * scenes_c.js — episode 8, scenes 4–5: how often an own-damage claim ends in
 * a write-off (the total loss propensity), each claim as a Bernoulli yes/no,
 * then odds, log-odds, the logit link and the logistic function, built term
 * by term with the trap's starting numbers.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorBars } from "../shared/motor_chart.js";
import { motorNum, motorPct, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum, fVar, fSup, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep08Curve, ep08Form, ep08P, ep08Signed } from "./ep08_world.js";

const ep08Tl = bibleFigures.small.total_loss;
const ep08Tl8 = bibleFigures.ep08.tl;
const ep08Trap = bibleFigures.ep08.trap;
const ep08AgeNames = { "0-2": "0 to 2 years", "3-7": "3 to 7 years", "8+": "8 years or more" };

/* ------------------------------------------------------------ scene 4 */

const ep08s4State = { bars: null, coins: null };

function ep08s4Setup(ctx) {
  sceneText(ctx, ctx.root, "Share of own-damage claims that were write-offs, by the car's age", 800, 140, { anchor: "middle", cls: "scene-small" });
  ep08s4State.bars = motorBars(ctx, ctx.root, {
    x: 560, y: 230, width: 640, step: 90, max: 0.12,
    rows: Object.entries(ep08Tl.rate_by_vehicle_age).map(([k, v]) => ({ label: ep08AgeNames[k], value: v, text: motorPct(v, 1), tone: "rose" })),
  });
  const coins = ctx.el("g", {});
  ep08Form(ctx, coins, 560, 560, "rose", "1 = written off");
  ep08Form(ctx, coins, 1040, 560, "blade", "0 = repaired");
  sceneText(ctx, coins, "or", 800, 570, { anchor: "middle", size: 34 });
  coins.style.opacity = "0";
  ep08s4State.coins = coins;
}

export const ep08Scene4 = {
  id: "ep08-s4",
  title: "How often is a claim a write-off?",
  kind: "film",
  setup: ep08s4Setup,
  beats: [
    {
      caption: `Of the Small Motor Book's ${motorNum(ep08Tl.claims)} own-damage claims, ${ep08Tl.total_losses} were write-offs. The older the car, the likelier: ${motorPct(ep08Tl.rate_by_vehicle_age["0-2"], 1)} for new cars, ${motorPct(ep08Tl.rate_by_vehicle_age["8+"], 1)} for the oldest.`,
      more: `Overall: ${ep08Tl.total_losses} ÷ ${motorNum(ep08Tl.claims)} = ${motorDec(ep08Tl8.overall_rate, 4)}, or ${motorPct(ep08Tl8.overall_rate, 1)} of own-damage claims ended in a write-off. The rate is counted per claim, not per car-year: we ask what happens once a claim has already been made. Split by the car's age, it climbs from ${motorPct(ep08Tl.rate_by_vehicle_age["0-2"], 1)} to ${motorPct(ep08Tl.rate_by_vehicle_age["3-7"], 1)} to ${motorPct(ep08Tl.rate_by_vehicle_age["8+"], 1)}, just as the falling IDV in the salvage yard suggested.`,
      run: (ctx) => ep08s4State.bars.grow(1000),
    },
    {
      caption: "That chance is the total loss propensity: the probability that a claim, once made, ends in a write-off. Propensity just means a tendency, measured as a probability.",
      run: (ctx) => ctx.animate(ep08s4State.bars.bars[2], [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 900 }),
    },
    {
      caption: "Each claim is a Bernoulli trial, as in the Dice Hall: 1 if written off, 0 if repaired. Its mean is p, and p must stay between 0 and 1.",
      more: "A Bernoulli variable takes the value 1 with probability p and 0 with probability 1 − p. Its expected value is 1 × p + 0 × (1 − p) = p. A model for p must never give an answer below 0 or above 1. A log link, as in the frequency model, multiplies relativities and could push p above 1 for a risky enough car. So write-offs need a different link: the logit, named at the Translator.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep08s4State.bars.group, 300);
        await sceneFadeIn(ctx, ep08s4State.coins, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep08s5State = { odds: null, logodds: null, link: null, inv: null, curve: null };

function ep08s5Setup(ctx) {
  ep08s5State.odds = formulaDraw(ctx, fRow([
    fText("odds", { id: "o-name", tone: "blade" }), fOp("=", { id: "o-eq" }),
    fFrac(fVar("p", { tone: "model" }), fRow([fNum("1"), fOp("−"), fVar("p", { tone: "model" })]), { id: "o-frac" }), fOp("=", { id: "o-eq2" }),
    fFrac(fNum(ep08P(ep08Trap.p0), { tone: "model" }), fNum(ep08P(ep08Trap.one_minus_p0)), { id: "o-num" }), fOp("=", { id: "o-eq3" }),
    fNum(motorDec(ep08Trap.odds0, 4), { id: "o-val", tone: "blade" }),
  ]), { x: 800, y: 190, size: 44, align: "centre" });
  ep08s5State.logodds = formulaDraw(ctx, fRow([
    fText("log-odds", { id: "l-name", tone: "place" }), fOp("=", { id: "l-eq" }),
    fText("ln", { id: "l-ln" }), fParen(fNum(motorDec(ep08Trap.odds0, 4), { tone: "blade" }), "(", { id: "l-arg" }), fOp("=", { id: "l-eq2" }),
    fNum(ep08Signed(ep08Trap.log_odds0, 2), { id: "l-val", tone: "place" }),
  ]), { x: 800, y: 350, size: 44, align: "centre" });
  ep08s5State.link = formulaDraw(ctx, fRow([
    fText("ln", { id: "k-ln" }), fParen(fFrac(fVar("p", { tone: "model" }), fRow([fNum("1"), fOp("−"), fVar("p", { tone: "model" })])), "(", { id: "k-arg" }),
    fOp("=", { id: "k-eq" }), fVar("η", { id: "k-eta", tone: "place" }),
  ]), { x: 800, y: 530, size: 44, align: "centre" });
  formulaHide(ep08s5State.odds, ["o-name", "o-eq", "o-frac", "o-eq2", "o-num", "o-eq3", "o-val"]);
  formulaHide(ep08s5State.logodds, ["l-name", "l-eq", "l-ln", "l-arg", "l-eq2", "l-val"]);
  formulaHide(ep08s5State.link, ["k-ln", "k-arg", "k-eq", "k-eta"]);
  const g = ctx.el("g", {});
  ep08s5State.curve = { group: g, ...ep08Curve(ctx, g, { x: 180, y: 600, width: 760, height: 440 }) };
  ep08s5State.inv = formulaDraw(ctx, fRow([
    fVar("p", { id: "i-p", tone: "model" }), fOp("=", { id: "i-eq" }),
    fFrac(fNum("1"), fRow([fNum("1"), fOp("+"), fSup(fVar("e"), fRow([fOp("−"), fVar("η", { tone: "place" })]))]), { id: "i-frac" }),
  ]), { x: 1260, y: 360, size: 52, align: "centre", parent: g });
  g.style.opacity = "0";
}

export const ep08Scene5 = {
  id: "ep08-s5",
  title: "Odds and log-odds",
  kind: "film",
  setup: ep08s5Setup,
  beats: [
    {
      caption: `Odds compare yes with no: odds = p ÷ (1 − p). A write-off chance of ${ep08P(ep08Trap.p0)} gives odds of ${motorDec(ep08Trap.odds0, 4)}, about 1 to ${motorNum(ep08Trap.odds0_one_in)}.`,
      more: `Odds are how bookmakers talk: "1 to 11" means one write-off for every 11 repairs. With p = ${ep08P(ep08Trap.p0)}: 1 − p = ${ep08P(ep08Trap.one_minus_p0)}, and odds = ${ep08P(ep08Trap.p0)} ÷ ${ep08P(ep08Trap.one_minus_p0)} = ${motorDec(ep08Trap.odds0, 4)}. One over the odds is 1 ÷ ${motorDec(ep08Trap.odds0, 4)} ≈ ${motorNum(ep08Trap.odds0_one_in)}. Probability runs from 0 to 1; odds run from 0 (never) to as large as you like (almost certain). At p = 0.5 the odds are exactly 1.`,
      run: (ctx) => formulaBuild(ctx, ep08s5State.odds, ["o-name", "o-eq", "o-frac", "o-eq2", "o-num", "o-eq3", "o-val"], { each: 300 }),
    },
    {
      caption: `Take the natural logarithm of the odds: the log-odds. ln(${motorDec(ep08Trap.odds0, 4)}) = ${ep08Signed(ep08Trap.log_odds0, 2)}. Log-odds can be any number at all, negative or positive.`,
      more: "The natural logarithm, met at the Dice Hall, turns numbers between 0 and 1 into negative numbers and numbers above 1 into positive ones: ln(1) = 0. Odds below 1 (a write-off less likely than not) give negative log-odds; odds above 1 give positive log-odds. So log-odds cover the whole number line, from minus infinity to plus infinity, with nothing forbidden.",
      run: (ctx) => formulaBuild(ctx, ep08s5State.logodds, ["l-name", "l-eq", "l-ln", "l-arg", "l-eq2", "l-val"], { each: 300 }),
    },
    {
      caption: "Logistic regression sets the log-odds equal to the linear predictor η, a sum of coefficients like any GLM's. This is the logit link from the Translator.",
      more: "In a GLM the linear predictor is η = β₀ + β₁x₁ + β₂x₂ + …: the base coefficient plus one coefficient for each rating factor level the risk has. The link function says what η equals. For frequency it was the log of the mean. For a probability it is the logit: ln(p ÷ (1 − p)). A GLM with a Bernoulli response and a logit link is called logistic regression.",
      run: (ctx) => formulaBuild(ctx, ep08s5State.link, ["k-ln", "k-arg", "k-eq", "k-eta"], { each: 350 }),
    },
    {
      caption: "Turn it round to get p = 1 ÷ (1 + e^−η), the logistic function. Whatever η is, from −100 to +100, p stays between 0 and 1.",
      more: {
        title: "Turning the logit round, step by step",
        text: [
          "Start from ln(p ÷ (1 − p)) = η. Undo the logarithm with e: p ÷ (1 − p) = e^η.",
          "Multiply both sides by (1 − p): p = e^η − p × e^η. Bring the p terms together: p + p × e^η = e^η, so p × (1 + e^η) = e^η, and p = e^η ÷ (1 + e^η).",
          "Divide top and bottom by e^η: p = 1 ÷ (e^−η + 1). Because e^−η is always positive, the bottom is always more than 1, so p is always less than 1 and more than 0. Very negative η makes e^−η huge and p near 0; very positive η makes e^−η tiny and p near 1.",
        ],
      },
      run: async (ctx) => {
        for (const d of [ep08s5State.odds, ep08s5State.logodds]) await sceneFadeOut(ctx, d.group, 250);
        await sceneFadeOut(ctx, ep08s5State.link.group, 250);
        await sceneFadeIn(ctx, ep08s5State.curve.group, 400);
        const len = 2400;
        ep08s5State.curve.curve.style.strokeDasharray = `${len}`;
        await ctx.animate(ep08s5State.curve.curve, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1400, easing: "ease-out" });
        ep08s5State.curve.curve.style.strokeDashoffset = "0";
      },
    },
  ],
};
