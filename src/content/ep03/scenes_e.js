/**
 * scenes_e.js — episode 3, scene 7: yes-or-no questions. One car claims or
 * not (a Bernoulli trial, mean p, variance p(1 − p)); three cars give a
 * binomial count, worked for exactly one claim.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut, scenePill } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fSup } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep03Yn = bibleFigures.ep03.yes_no;
const ep03Bi = ep03Yn.binom;
const ep03y4 = (v) => motorDec(v, 4);

const ep03s7State = { one: null, f1: null, f2: null, three: null, f3: null, line: null };
const ep03s7F1 = ["m1", "m2", "m3"];
const ep03s7F2 = ["v1", "v2", "v3", "v4", "v5"];
const ep03s7F3 = ["b1", "b2", "b3", "b4", "b5"];

function ep03s7Setup(ctx) {
  const s = ep03s7State;
  s.one = ctx.el("g", {});
  motorCar(ctx, s.one, 800, 360, { body: "hatchback", tone: "sky", scale: 1.1, label: "One car, one year" });
  scenePill(ctx, s.one, "1 = yes, it claimed", 340, 240, { size: 34, tone: "claims" });
  scenePill(ctx, s.one, "0 = no claim", 1260, 240, { size: 34, tone: "muted" });
  sceneText(ctx, s.one, `chance p = ${ep03y4(ep03Yn.p)}`, 340, 320, { anchor: "middle", tone: "claims" });
  sceneText(ctx, s.one, `chance 1 − p = ${ep03y4(ep03Yn.q)}`, 1260, 320, { anchor: "middle", tone: "muted" });
  s.one.style.opacity = "0";
  s.f1 = formulaDraw(ctx, fRow([fText("Mean", { id: "m1", tone: "model" }), fOp("=", { id: "m2" }), fRow([fVar("p"), fOp("="), fNum(ep03y4(ep03Yn.p), { tone: "model" })], { id: "m3" })]),
    { x: 800, y: 530, size: 42, align: "centre" });
  s.f2 = formulaDraw(ctx, fRow([
    fText("Variance", { id: "v1", tone: "claims" }), fOp("=", { id: "v2" }), fText("p(1 − p)", { id: "v3" }), fOp("=", { id: "v4" }),
    fRow([fNum(ep03y4(ep03Yn.p)), fOp("×"), fNum(ep03y4(ep03Yn.q)), fOp("="), fNum(ep03y4(ep03Yn.var), { tone: "claims" })], { id: "v5" }),
  ]), { x: 800, y: 630, size: 42, align: "centre" });
  formulaHide(s.f1, ep03s7F1);
  formulaHide(s.f2, ep03s7F2);
  s.three = ctx.el("g", {});
  const each = ep03Bi.p * ep03Bi.q * ep03Bi.q;
  [0, 1, 2].forEach((yes, row) => {
    const y = 200 + row * 110;
    [0, 1, 2].forEach((c) => motorCar(ctx, s.three, 260 + c * 190, y, { body: "sedan", tone: c === yes ? "claims" : "muted", scale: 0.6 }));
    const parts = [0, 1, 2].map((c) => (c === yes ? motorDec(ep03Bi.p, 1) : motorDec(ep03Bi.q, 1))).join(" × ");
    sceneText(ctx, s.three, `${parts} = ${motorDec(each, 3)}`, 840, y - 10, { size: 34 });
  });
  s.three.style.opacity = "0";
  s.f3 = formulaDraw(ctx, fRow([
    fText("P(exactly 1)", { id: "b1", tone: "claims" }), fOp("=", { id: "b2" }),
    fRow([fNum(String(ep03Bi.ways[1])), fOp("×"), fNum(motorDec(ep03Bi.p, 1)), fOp("×"), fSup(fNum(motorDec(ep03Bi.q, 1)), fNum("2"))], { id: "b3" }),
    fOp("=", { id: "b4" }), fNum(motorDec(ep03Bi.probs[1], 3), { id: "b5", tone: "claims" }),
  ]), { x: 800, y: 540, size: 44, align: "centre" });
  formulaHide(s.f3, ep03s7F3);
  s.line = sceneText(ctx, ctx.root, `Binomial, n = ${ep03Bi.n}, p = ${motorDec(ep03Bi.p, 1)}:  mean np = ${motorDec(ep03Bi.mean, 1)},  variance np(1 − p) = ${motorDec(ep03Bi.var, 2)}`, 800, 640, { anchor: "middle", size: 32, tone: "model" });
  s.line.style.opacity = "0";
}

export const ep03Scene7 = {
  id: "ep03-s7",
  title: "Yes or no",
  kind: "film",
  setup: ep03s7Setup,
  beats: [
    {
      caption: `Some questions have only two answers. Did this car claim this year? Score yes as 1, no as 0. One such trial is a Bernoulli trial, here with p = ${ep03y4(ep03Yn.p)}.`,
      more: {
        title: "A Bernoulli trial",
        text: [
          "A Bernoulli trial is one go at something with two outcomes: yes or no, scored 1 or 0. Tossing a coin is one; so is asking whether a car made at least one claim this year.",
          `We take p from the Poisson at λ = 0.1: the chance of at least one claim is 1 − e^(−0.1) = ${ep03y4(ep03Yn.p)}, and the chance of none is ${ep03y4(ep03Yn.q)}. The two must add to 1.`,
          "Scoring the answers as numbers turns a yes/no question into a random variable, so the tools from the start of this station work on it.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s7State.one, 600),
    },
    {
      caption: `Its mean is p and its variance is p(1 − p). For p = ${ep03y4(ep03Yn.p)}: variance = ${ep03y4(ep03Yn.p)} × ${ep03y4(ep03Yn.q)} = ${ep03y4(ep03Yn.var)}.`,
      more: {
        title: "Mean and variance of a Bernoulli",
        text: [
          `Mean: 0 × (1 − p) + 1 × p = p = ${ep03y4(ep03Yn.p)}.`,
          "E[X²]: since 0² = 0 and 1² = 1, the squares are the same as the values, so E[X²] = p too.",
          `Variance = E[X²] − (E[X])² = p − p² = p(1 − p) = ${ep03y4(ep03Yn.p)} × ${ep03y4(ep03Yn.q)} = ${ep03y4(ep03Yn.var)}. The standard deviation is √${ep03y4(ep03Yn.var)} = ${motorDec(ep03Yn.sd, 3)}.`,
          "The variance is largest when p = 0.5 (0.5 × 0.5 = 0.25) and shrinks towards zero when p is near 0 or 1, when the answer is nearly certain.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep03s7State.f1, ep03s7F1, { each: 280 });
        await formulaBuild(ctx, ep03s7State.f2, ep03s7F2, { each: 280 });
      },
    },
    {
      caption: `Count the yeses in n independent trials and you have a binomial. Three cars, each with p = ${motorDec(ep03Bi.p, 1)}: exactly one claims with chance ${ep03Bi.ways[1]} × ${motorDec(ep03Bi.p, 1)} × ${motorDec(ep03Bi.q, 1)}² = ${motorDec(ep03Bi.probs[1], 3)}.`,
      more: {
        title: "The binomial, step by step",
        text: [
          `One particular pattern, say the first car claims and the other two do not, has chance ${motorDec(ep03Bi.p, 1)} × ${motorDec(ep03Bi.q, 1)} × ${motorDec(ep03Bi.q, 1)} = ${motorDec(ep03Bi.p * ep03Bi.q * ep03Bi.q, 3)}. There are ${ep03Bi.ways[1]} patterns with exactly one yes, so the chance is ${ep03Bi.ways[1]} × ${motorDec(ep03Bi.p * ep03Bi.q * ep03Bi.q, 3)} = ${motorDec(ep03Bi.probs[1], 3)}.`,
          `In general P(k yeses) = (number of patterns) × pᵏ × (1 − p)ⁿ⁻ᵏ. For three cars the pattern counts are ${ep03Bi.ways.join(", ")}, giving chances ${ep03Bi.probs.map((p) => motorDec(p, 3)).join(", ")} for 0, 1, 2 and 3 claims. They add to 1.`,
          `A binomial is n Bernoulli trials added up, so its mean is n × p = ${motorDec(ep03Bi.mean, 1)} and its variance n × p(1 − p) = ${motorDec(ep03Bi.var, 2)}. Later in the course a yes/no question returns: is a damaged car repaired or written off?`,
        ],
      },
      run: async (ctx) => {
        for (const n of [ep03s7State.one, ep03s7State.f1.group, ep03s7State.f2.group]) await sceneFadeOut(ctx, n, 250);
        await sceneFadeIn(ctx, ep03s7State.three, 600);
        await formulaBuild(ctx, ep03s7State.f3, ep03s7F3, { each: 280 });
        await sceneFadeIn(ctx, ep03s7State.line, 400);
      },
    },
  ],
};
