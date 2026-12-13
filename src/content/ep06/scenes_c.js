/**
 * scenes_c.js — episode 6, scene 4 and decision 2: pricing one car. Rohan's
 * expected own-damage claims built term by term from the rounded factors,
 * then the learner predicts the claims of a second car insured six months.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCar, motorCard, motorPerson } from "../shared/motor_objects.js";
import { motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep06F, ep06Names, ep06Rel, ep06Choose } from "./ep06_world.js";

const ep06R = ep06F.rohan;
const ep06Car2 = ep06F.second_car;

/* ------------------------------------------------------------ scene 4 */

const ep06s4State = { word: null, nums: null, tags: null };
const ep06s4W = ["w-lhs", "w-eq", "w-exp", "w-x1", "w-base", "w-x2", "w-age", "w-x3", "w-body", "w-x4", "w-loc"];
const ep06s4N = ["n-exp", "n-x1", "n-base", "n-x2", "n-age", "n-x3", "n-body", "n-x4", "n-loc", "n-eq", "n-ans"];

function ep06s4Setup(ctx) {
  motorPerson(ctx, ctx.root, 330, 330, { tone: "paper", scale: 0.9, label: "Rohan, 22" });
  motorCar(ctx, ctx.root, 640, 330, { body: "sports", tone: "claims", scale: 1.1 });
  ep06s4State.tags = ctx.el("g", {});
  const tags = [["Driver 18–24", ep06R.age, "model"], ["Sports car", ep06R.body, "model"], ["Metro", ep06R.location, "model"], ["Car 3–7 years old: base", 1, "muted"]];
  tags.forEach(([label, v, tone], i) => {
    sceneText(ctx, ep06s4State.tags, `${label}`, 900, 130 + i * 56, { size: 28 });
    sceneText(ctx, ep06s4State.tags, `× ${ep06Rel(v)}`, 1380, 130 + i * 56, { anchor: "end", size: 28, tone });
  });
  ep06s4State.tags.style.opacity = "0";
  ep06s4State.word = formulaDraw(ctx, fRow([
    fText("expected claims", { id: "w-lhs", tone: "claims" }), fOp("=", { id: "w-eq" }),
    fText("exposure", { id: "w-exp", tone: "exposure" }), fOp("×", { id: "w-x1" }), fText("base", { id: "w-base", tone: "model" }),
    fOp("×", { id: "w-x2" }), fText("age", { id: "w-age", tone: "model" }), fOp("×", { id: "w-x3" }),
    fText("body", { id: "w-body", tone: "model" }), fOp("×", { id: "w-x4" }), fText("place", { id: "w-loc", tone: "model" }),
  ]), { x: 800, y: 480, size: 42, align: "centre" });
  ep06s4State.nums = formulaDraw(ctx, fRow([
    fNum("1", { id: "n-exp", tone: "exposure" }), fOp("×", { id: "n-x1" }), fNum(motorDec(ep06R.base, 4), { id: "n-base", tone: "model" }),
    fOp("×", { id: "n-x2" }), fNum(ep06Rel(ep06R.age), { id: "n-age", tone: "model" }), fOp("×", { id: "n-x3" }),
    fNum(ep06Rel(ep06R.body), { id: "n-body", tone: "model" }), fOp("×", { id: "n-x4" }), fNum(ep06Rel(ep06R.location), { id: "n-loc", tone: "model" }),
    fOp("=", { id: "n-eq" }), fNum(motorDec(ep06R.frequency, 4), { id: "n-ans", tone: "claims" }),
  ]), { x: 800, y: 590, size: 46, align: "centre" });
  formulaHide(ep06s4State.word, ep06s4W);
  formulaHide(ep06s4State.nums, ep06s4N);
}

export const ep06Scene4 = {
  id: "ep06-s4",
  title: "Pricing one car",
  kind: "film",
  setup: ep06s4Setup,
  beats: [
    {
      caption: "Now price one car. Expected claims = exposure × base frequency × the relativity for each factor at the car's own level.",
      run: (ctx) => formulaBuild(ctx, ep06s4State.word, ep06s4W, { each: 220 }),
    },
    {
      caption: `Rohan: aged 22, a sports car, a metro area, a car four years old, which is the base level, so × 1. Insured for a full year, exposure 1.`,
      run: (ctx) => sceneFadeIn(ctx, ep06s4State.tags, 600),
    },
    {
      caption: `1 × ${motorDec(ep06R.base, 4)} × ${ep06Rel(ep06R.age)} × ${ep06Rel(ep06R.body)} × ${ep06Rel(ep06R.location)} = ${motorDec(ep06R.frequency, 4)} claims a year: about one claim every ${motorDec(1 / ep06R.frequency, 1)} years.`,
      more: {
        title: "Multiplying it out, step by step",
        text: [
          `Start with the base frequency, ${motorDec(ep06R.base, 4)}: the base car's claims per car-year.`,
          `× ${ep06Rel(ep06R.age)} for a driver aged 18–24 = ${motorDec(ep06R.steps[1], 5)}. × ${ep06Rel(ep06R.body)} for a sports car = ${motorDec(ep06R.steps[2], 5)}. × ${ep06Rel(ep06R.location)} for metro = ${motorDec(ep06R.steps[3], 5)}, which rounds to ${motorDec(ep06R.frequency, 4)}. Vehicle age 3–7 is the base level: × 1 changes nothing.`,
          `Exposure 1 (a full year) leaves it at ${motorDec(ep06R.frequency, 4)} expected claims. 1 ÷ ${motorDec(ep06R.frequency, 4)} = ${motorDec(1 / ep06R.frequency, 2)}, so on average one claim in about five years.`,
          "Keep this number: it is Rohan's own-damage frequency from this model. Remember the puzzle about sports cars and young drivers, though; we return to it at the Tuning Shop.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep06s4State.nums, ep06s4N, { each: 200 }),
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep06d2State = { group: null, answer: null };
const ep06d2Options = [
  { id: "rate", label: motorDec(ep06Car2.forgot_exposure, 4), x: 260, y: 520, width: 340, height: 90 },
  { id: "right", label: motorDec(ep06Car2.expected, 4), x: 630, y: 520, width: 340, height: 90 },
  { id: "added", label: motorDec(ep06Car2.added_factors, 4), x: 1000, y: 520, width: 340, height: 90 },
];
const ep06d2Hints = {
  rate: `${motorDec(ep06Car2.rate, 4)} is the rate for a full car-year. This car is insured for 6 months: multiply by its exposure, ${motorDec(ep06Car2.exposure, 1)}.`,
  added: "That adds the relativities. The βs add on the log scale; once the log is undone, relativities multiply.",
};

function ep06d2Setup(ctx) {
  const lines = ep06Car2.keys.map((k, i) => `${ep06Names[k]}: × ${ep06Rel(ep06Car2.factors[i])}`);
  motorCard(ctx, ctx.root, 330, 60, {
    width: 600, title: "Second car, insured 6 months", tone: "exposure", size: 28,
    lines: [`Base frequency: ${motorDec(ep06Car2.base, 4)}`, ...lines],
  });
  motorCar(ctx, ctx.root, 1150, 300, { body: "suv", tone: "model", scale: 1 });
  ep06d2State.answer = sceneText(ctx, ctx.root, "", 800, 470, { anchor: "middle", size: 38, tone: "claims" });
  ep06d2State.group = ctx.el("g", {});
}

export const ep06Decision2 = {
  id: "ep06-d2",
  title: "Price a second car",
  kind: "decision",
  setup: ep06d2Setup,
  beats: [
    {
      caption: "Your call. A second car: driver aged 45, an SUV, kept in a rural town, ten years old, and insured for only six months.",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "How many own-damage claims should it expect over its six months? The base and its relativities are on the card.",
      run: (ctx) => ep06Choose(ctx, ep06d2State.group, { prompt: "Expected claims?", options: ep06d2Options, answer: "right", hints: ep06d2Hints }),
    },
    {
      caption: `${motorDec(ep06Car2.exposure, 1)} × ${motorDec(ep06Car2.base, 4)} × ${ep06Car2.factors.map(ep06Rel).join(" × ")} = ${motorDec(ep06Car2.expected, 4)} expected claims.`,
      more: {
        title: "The second car, step by step",
        text: [
          `Rate per car-year: ${motorDec(ep06Car2.base, 4)} × ${ep06Car2.factors.map(ep06Rel).join(" × ")} = ${motorDec(ep06Car2.rate, 4)}. Two factors pull it down (a driver aged 40–59, a rural town) and two push it up a little (an SUV, a car over eight years old).`,
          `Then the exposure: 6 months is 6 ÷ 12 = ${motorDec(ep06Car2.exposure, 1)} car-years. ${motorDec(ep06Car2.exposure, 1)} × ${motorDec(ep06Car2.rate, 4)} = ${motorDec(ep06Car2.expected, 4)}.`,
          `So among many cars like this, each insured for six months, about ${Math.round(ep06Car2.expected * 1000)} claims per 1,000 cars. The offset is what brings the exposure in: ln(${motorDec(ep06Car2.exposure, 1)}) is added to this car's linear predictor.`,
        ],
      },
      run: async (ctx) => {
        ep06d2State.group.replaceChildren();
        ep06d2State.answer.textContent = `Expected claims: ${motorDec(ep06Car2.expected, 4)}`;
        await sceneFadeIn(ctx, ep06d2State.answer, 500);
      },
    },
  ],
};
