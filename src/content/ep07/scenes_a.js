/**
 * scenes_a.js — episode 7, scenes 1–2: Rohan's car rolls into
 * the Severity Garage, only policies with claims tell us about claim size,
 * and averages of more claims wobble less.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar, motorCard } from "../shared/motor_objects.js";
import { motorEur, motorNum } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum, fVar, fSup, fSqrt } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep07Garage } from "./ep07_world.js";

const ep07Fit = bibleFigures.ep07.policy_fit;
const ep07Pol = bibleFigures.ep07.example_policy;
const ep07Wob = bibleFigures.ep07.wobble;
const ep07Book = bibleFigures.small.portfolio;
const ep07Lit = Math.round(ep07Fit.policies_with_claims / 100);
const ep07Counts = ep07Fit.claim_counts;

/* ------------------------------------------------------------ scene 1 */

const ep07s1State = { garage: null, car: null, dots: [], legend: null, card: null };

function ep07s1Setup(ctx) {
  ep07s1State.garage = ep07Garage(ctx, ctx.root, 1020, 560);
  ctx.el("rect", { x: -1020, y: 0, width: 1600, height: 6, style: "fill: rgba(251,241,220,0.25)" }, ep07s1State.garage.group);
  ep07s1State.car = motorCar(ctx, ctx.root, 300, 560, { body: "sports", tone: "claims", scale: 1.1 });
  ep07s1State.car.style.opacity = "0";
  const g = ctx.el("g", {});
  ep07s1State.dots = [];
  for (let i = 0; i < 500; i += 1) {
    ep07s1State.dots.push(ctx.el("circle", { cx: 350 + (i % 25) * 36, cy: 110 + Math.floor(i / 25) * 25, r: 9, style: "fill: var(--tone-exposure); opacity: 0.35" }, g));
  }
  ep07s1State.legend = g;
  sceneText(ctx, g, "each dot = 100 policies", 1260, 160, { cls: "scene-small", tone: "exposure" });
  sceneText(ctx, g, `lit: ${motorNum(ep07Fit.policies_with_claims)} with a repair claim`, 1260, 200, { cls: "scene-small", tone: "claims" });
  g.style.opacity = "0";
  ep07s1State.card = motorCard(ctx, ctx.root, 380, 200, {
    width: 840, title: `Policy ${ep07Pol.policy_id}: two repair claims`, tone: "cost", size: 30,
    lines: [`Claims: ${motorEur(ep07Pol.costs[0])} and ${motorEur(ep07Pol.costs[1])}`,
      `Response: average claim (${motorEur(ep07Pol.costs[0])} + ${motorEur(ep07Pol.costs[1])}) ÷ 2 = ${motorEur(ep07Pol.average)}`,
      `Weight: ${ep07Pol.weight}, the number of claims behind that average`],
  }).group;
  ep07s1State.card.style.opacity = "0";
}

export const ep07Scene1 = {
  id: "ep07-s1",
  title: "The Severity Garage",
  kind: "film",
  setup: ep07s1Setup,
  beats: [
    {
      caption: "Welcome to the Severity Garage. Frequency told us how often claims happen. Here we ask the other half: when a claim happens, how big is it?",
      run: async (ctx) => {
        ep07s1State.car.style.opacity = "1";
        await ctx.animate(ep07s1State.car, [{ transform: "translate(200px, 560px) scale(1.1)" }, { transform: "translate(1020px, 560px) scale(1.1)" }], { duration: 1800, easing: "ease-in-out" });
        ep07s1State.car.setAttribute("transform", "translate(1020 560) scale(1.1)");
      },
    },
    {
      caption: `The Small Motor Book has ${motorNum(ep07Book.policies)} policies. Only ${motorNum(ep07Fit.policies_with_claims)} had a repair claim on their own car. The rest tell us nothing about claim size.`,
      more: {
        title: "Why the severity model uses claiming policies only",
        text: [
          "Severity is cost ÷ claims. A policy with no claim has no claim size at all: its cost is €0 and its claim count is 0, and 0 ÷ 0 means nothing. Such a policy tells us about frequency, not about severity.",
          `So the severity model is fitted only on the ${motorNum(ep07Fit.policies_with_claims)} policies with at least one repair claim on the insured's own car (own damage). The other ${motorNum(ep07Fit.policies_without)} are left out.`,
          `Of those ${motorNum(ep07Fit.policies_with_claims)}: ${motorNum(ep07Counts["1"])} had one claim, ${ep07Counts["2"]} had two and ${ep07Counts["3"]} had three. That is ${motorNum(ep07Counts["1"])} + ${ep07Counts["2"] * 2} + ${ep07Counts["3"] * 3} = ${motorNum(ep07Fit.claims)} claims.`,
          `In the picture each dot stands for 100 policies, so ${motorNum(ep07Fit.policies_with_claims)} ÷ 100 ≈ ${ep07Lit} dots light up.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep07s1State.car, 300);
        await sceneFadeOut(ctx, ep07s1State.garage.group, 300);
        await sceneFadeIn(ctx, ep07s1State.legend, 500);
        for (let k = 0; k < ep07Lit; k += 1) {
          const dot = ep07s1State.dots[(k * 137 + 11) % 500];
          dot.style.fill = "var(--tone-claims)";
          dot.style.opacity = "1";
        }
        await ctx.wait(500);
      },
    },
    {
      caption: `For each of them we keep two numbers: the average claim size, and how many claims went into that average. Policy ${ep07Pol.policy_id} gives ${motorEur(ep07Pol.average)}, with weight ${ep07Pol.weight}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep07s1State.legend, 300);
        await sceneFadeIn(ctx, ep07s1State.card, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep07s2State = { rows: [], axis: null, formula: null, numbers: null, weight: null };
const ep07s2X = (v) => 330 + (Math.min(v, 12000) / 12000) * 940;
const ep07s2Names = ["single claims", "averages of 4", "averages of 16"];

function ep07s2Setup(ctx) {
  ep07s2State.rows = ep07Wob.groups.map((grp, r) => {
    const y = 170 + r * 150;
    const g = ctx.el("g", {});
    sceneText(ctx, g, ep07s2Names[r], 300, y + 8, { anchor: "end", cls: "scene-small" });
    ctx.el("line", { x1: 330, y1: y, x2: 1270, y2: y, style: "stroke: rgba(251,241,220,0.25); stroke-width: 2" }, g);
    grp.dots.forEach((v, i) => {
      ctx.el("circle", { cx: ep07s2X(v), cy: y + ((i * 13) % 5 - 2) * 9, r: 9, style: "fill: var(--tone-cost); opacity: 0.75" }, g);
    });
    sceneText(ctx, g, `spread ${motorEur(grp.sd)}`, 1300, y + 8, { tone: "cost" });
    g.style.opacity = "0";
    return g;
  });
  const axis = ctx.el("g", {});
  for (let v = 0; v <= 12000; v += 2000) sceneText(ctx, axis, motorEur(v), ep07s2X(v), 610, { anchor: "middle", cls: "scene-small", tone: "muted" });
  ep07s2State.axis = axis;
  ep07s2State.formula = formulaDraw(ctx, fRow([
    fText("Variance of an average of\u00a0", { id: "v-a" }), fVar("n", { id: "v-n" }), fText("\u00a0claims", { id: "v-b" }), fOp("=", { id: "v-eq" }),
    fFrac(fSup(fVar("σ"), fNum("2")), fVar("n"), { id: "v-frac", tone: "cost" }),
  ]), { x: 800, y: 250, size: 48, align: "centre" });
  ep07s2State.numbers = formulaDraw(ctx, fRow([
    fText("spread", { id: "s-a" }), fOp("=", { id: "s-eq" }), fFrac(fVar("σ"), fSqrt(fVar("n")), { id: "s-frac" }), fText("; for n = 16:", { id: "s-c" }),
    fFrac(fNum(motorEur(ep07Wob.sd_single)), fSqrt(fNum("16")), { id: "s-num" }), fOp("=", { id: "s-eq2" }),
    fNum(motorEur(ep07Wob.groups[2].theory), { id: "s-res", tone: "cost" }),
  ]), { x: 800, y: 420, size: 44, align: "centre" });
  ep07s2State.weight = sceneText(ctx, ctx.root, "weight = n, the number of claims", 800, 590, { anchor: "middle", size: 40, tone: "claims" });
  ep07s2State.weight.style.opacity = "0";
  formulaHide(ep07s2State.formula, ["v-a", "v-n", "v-b", "v-eq", "v-frac"]);
  formulaHide(ep07s2State.numbers, ["s-a", "s-eq", "s-frac", "s-c", "s-num", "s-eq2", "s-res"]);
}

export const ep07Scene2 = {
  id: "ep07-s2",
  title: "Averages that wobble",
  kind: "film",
  setup: ep07s2Setup,
  beats: [
    {
      caption: "Take repair claims in the order they arrived. A single claim can land anywhere, from a few euros to over ten thousand.",
      run: (ctx) => sceneFadeIn(ctx, ep07s2State.rows[0], 700),
    },
    {
      caption: `Now average them four at a time. The averages huddle closer to the middle: their spread falls from ${motorEur(ep07Wob.groups[0].sd)} to ${motorEur(ep07Wob.groups[1].sd)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep07s2State.rows[1], 700),
    },
    {
      caption: `Sixteen at a time, the spread falls to ${motorEur(ep07Wob.groups[2].sd)}. Each time the number of claims is multiplied by four, the spread roughly halves.`,
      more: {
        title: "Why an average of n claims wobbles less",
        text: [
          "Call the spread (standard deviation) of one claim σ, so its variance is σ². Claims are independent, and variances of independent amounts add: the sum of n claims has variance n × σ².",
          "The average is the sum divided by n. Dividing an amount by n divides its variance by n × n. So the variance of the average is n × σ² ÷ n² = σ² ÷ n, and its spread is σ ÷ √n.",
          `Here σ = ${motorEur(ep07Wob.sd_single)}. For averages of 4: ${motorEur(ep07Wob.sd_single)} ÷ √4 = ${motorEur(ep07Wob.sd_single)} ÷ 2 = ${motorEur(ep07Wob.groups[1].theory)}; the book measures ${motorEur(ep07Wob.groups[1].sd)}. For 16: ${motorEur(ep07Wob.sd_single)} ÷ 4 = ${motorEur(ep07Wob.groups[2].theory)}; measured ${motorEur(ep07Wob.groups[2].sd)}.`,
          "The measured spreads are a little wider because the claims come from different cars with different typical sizes. The pattern holds: four times the claims, half the spread.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep07s2State.rows[2], 700),
    },
    {
      caption: "So an average of n claims has variance σ² ÷ n. The model should trust it n times as much as one claim: its weight is n.",
      more: {
        title: "Weights",
        text: [
          "In a weighted fit every row counts as many times as its weight. A row whose variance is n times smaller carries n times the information, so it gets weight n.",
          "For severity the weight is the number of claims behind each average. This is the rule from the Quote Desk again: averaging the averages with claim-count weights gives total cost ÷ total claims. Add the tops and the bottoms, then divide.",
        ],
      },
      run: async (ctx) => {
        for (const row of ep07s2State.rows) await sceneFadeOut(ctx, row, 200);
        await sceneFadeOut(ctx, ep07s2State.axis, 200);
        await formulaBuild(ctx, ep07s2State.formula, ["v-a", "v-n", "v-b", "v-eq", "v-frac"], { each: 350 });
        await formulaBuild(ctx, ep07s2State.numbers, ["s-a", "s-eq", "s-frac", "s-c", "s-num", "s-eq2", "s-res"], { each: 300 });
        await sceneFadeIn(ctx, ep07s2State.weight, 500);
      },
    },
  ],
};
