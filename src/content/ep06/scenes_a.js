/**
 * scenes_a.js — episode 6, scenes 1–2: arriving at Frequency Street with the
 * Small Motor Book's own-damage claims, then the offset: why a half-year car
 * expects half the claims, and how ln(exposure) joins the linear predictor.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar, motorCard } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fSub, fSup, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep06F, ep06Od } from "./ep06_world.js";

const ep06Port = bibleFigures.small.portfolio;
const ep06OdClaims = ep06Od.one_way_driver_age.reduce((s, r) => s + r.claims, 0);
const ep06Off = ep06F.offset;

/* ------------------------------------------------------------ scene 1 */

const ep06s1State = { cars: [], card: null };
const ep06s1Cars = [["hatchback", "sky", 560], ["sedan", "paper", 850], ["suv", "model", 1140], ["sports", "claims", 1430]];

function ep06s1Setup(ctx) {
  ctx.el("rect", { x: 0, y: 470, width: 1600, height: 120, style: "fill: rgba(0,0,0,0.22)" });
  for (let x = 40; x < 1600; x += 160) ctx.el("rect", { x, y: 526, width: 80, height: 8, rx: 4, style: "fill: rgba(251,241,220,0.5)" });
  const sign = ctx.el("g", {});
  ctx.el("rect", { x: 100, y: 90, width: 440, height: 90, rx: 14, style: "fill: var(--tone-cost)" }, sign);
  ctx.el("rect", { x: 312, y: 180, width: 16, height: 290, style: "fill: rgba(251,241,220,0.6)" }, sign);
  sceneText(ctx, sign, "Frequency Street", 320, 148, { anchor: "middle", size: 42 }).style.fill = "#14232B";
  ep06s1State.cars = ep06s1Cars.map(([body, tone, x]) => {
    const car = motorCar(ctx, ctx.root, x, 500, { body, tone, scale: 0.9 });
    car.style.opacity = "0";
    return car;
  });
  ep06s1State.card = motorCard(ctx, ctx.root, 600, 160, {
    width: 920, title: "The Small Motor Book, own-damage claims", tone: "claims", size: 28,
    lines: [`${motorNum(ep06Port.policies)} policies · ${motorNum(Math.round(ep06Port.exposure))} car-years · ${motorNum(ep06OdClaims)} claims`,
      "Rating factors: driver age, body type, location, vehicle age, value"],
  }).group;
  ep06s1State.card.style.opacity = "0";
}

export const ep06Scene1 = {
  id: "ep06-s1",
  title: "Frequency Street",
  kind: "film",
  setup: ep06s1Setup,
  beats: [
    {
      caption: "Welcome to Frequency Street. Here we build a full frequency model: how many own-damage claims should each kind of car expect in a year?",
      run: async (ctx) => {
        for (const car of ep06s1State.cars) await sceneFadeIn(ctx, car, 250);
      },
    },
    {
      caption: `The data: the Small Motor Book. ${motorNum(ep06Port.policies)} policies, ${motorNum(Math.round(ep06Port.exposure))} car-years and ${motorNum(ep06OdClaims)} own-damage claims, with five rating factors.`,
      more: {
        title: "What we are modelling",
        text: [
          "Own damage means claims for repairs to the insured car itself, including cars so badly damaged they are written off. Damage to other people and their property comes later.",
          `Over the whole book, ${motorNum(ep06OdClaims)} claims ÷ ${motorNum(ep06Port.exposure, 1)} car-years = ${motorDec(ep06OdClaims / ep06Port.exposure, 4)} claims per car-year. But a young driver in a city does not crash as often as a 50-year-old in a village. The model's job is to say how much each rating factor moves that number.`,
          "Each policy records the driver's age band, the body type, the location, the vehicle's age, its value band, the time it was insured, and its claims.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s1State.card, 600),
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep06s2State = { bars: null, halves: null, f1: null, f2: null };
const ep06s2Ids1 = ["l-lhs", "l-eq", "l-off", "l-p1", "l-b0", "l-p2", "l-b1", "l-p3", "l-dots"];
const ep06s2Ids2 = ["e-lhs", "e-eq", "e-exp", "e-x1", "e-b0", "e-x2", "e-b1", "e-x3", "e-dots"];

function ep06YearBar(ctx, parent, y, x1, x2, label, value) {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x: x1, y: y - 24, width: x2 - x1, height: 48, rx: 10, style: "fill: var(--tone-exposure)" }, g);
  sceneText(ctx, g, label, (x1 + x2) / 2, y + 9, { anchor: "middle", cls: "scene-small" }).style.fill = "#14232B";
  sceneText(ctx, g, value, x2 + 24, y + 9, { tone: "claims" });
  return g;
}

function ep06s2Setup(ctx) {
  const full = 900;
  ep06s2State.bars = ctx.el("g", {});
  ep06YearBar(ctx, ep06s2State.bars, 110, 260, 260 + full, "Insured a full year: exposure 1", `expects ${motorDec(ep06Off.rate, 4)}`);
  ep06YearBar(ctx, ep06s2State.bars, 190, 260, 260 + full / 2, "Half a year: 0.5", `expects ${motorDec(ep06Off.expected, 4)}`);
  ep06s2State.halves = ctx.el("g", {});
  ep06YearBar(ctx, ep06s2State.halves, 290, 260, 256 + full / 2, "First half", "");
  ep06YearBar(ctx, ep06s2State.halves, 290, 264 + full / 2, 260 + full, "Second half", "");
  sceneText(ctx, ep06s2State.halves, `${motorDec(ep06Off.expected, 4)} + ${motorDec(ep06Off.expected, 4)} = ${motorDec(ep06Off.two_halves, 4)}`, 1184, 299, { tone: "claims" });
  ep06s2State.halves.style.opacity = "0";
  ep06s2State.f1 = formulaDraw(ctx, fRow([
    fText("ln(expected claims)", { id: "l-lhs", tone: "claims" }), fOp("=", { id: "l-eq" }),
    fText("ln(exposure)", { id: "l-off", tone: "exposure" }), fOp("+", { id: "l-p1" }),
    fSub(fVar("β"), fNum("0"), { id: "l-b0", tone: "model" }), fOp("+", { id: "l-p2" }),
    fRow([fSub(fVar("β"), fNum("1")), fSub(fVar("x"), fNum("1"))], { id: "l-b1", tone: "model" }), fOp("+", { id: "l-p3" }),
    fText("…", { id: "l-dots" }),
  ]), { x: 800, y: 450, size: 44, align: "centre" });
  ep06s2State.f2 = formulaDraw(ctx, fRow([
    fText("expected claims", { id: "e-lhs", tone: "claims" }), fOp("=", { id: "e-eq" }),
    fText("exposure", { id: "e-exp", tone: "exposure" }), fOp("×", { id: "e-x1" }),
    fSup(fText("e"), fSub(fVar("β"), fNum("0")), { id: "e-b0", tone: "model" }), fOp("×", { id: "e-x2" }),
    fSup(fText("e"), fRow([fSub(fVar("β"), fNum("1")), fSub(fVar("x"), fNum("1"))]), { id: "e-b1", tone: "model" }), fOp("×", { id: "e-x3" }),
    fText("…", { id: "e-dots" }),
  ]), { x: 800, y: 600, size: 44, align: "centre" });
  formulaHide(ep06s2State.f1, ep06s2Ids1);
  formulaHide(ep06s2State.f2, ep06s2Ids2);
}

export const ep06Scene2 = {
  id: "ep06-s2",
  title: "The offset",
  kind: "film",
  setup: ep06s2Setup,
  beats: [
    {
      caption: `Cars are insured for different lengths of time. A car expected to have ${motorDec(ep06Off.rate, 4)} claims in a full year should expect half that, ${motorDec(ep06Off.expected, 4)}, in half a year.`,
      run: (ctx) => sceneFadeIn(ctx, ep06s2State.bars, 600),
    },
    {
      caption: `Why exactly half? Split the year in two. Each half is a Poisson count with mean ${motorDec(ep06Off.expected, 4)}, and adding Poisson counts adds their means.`,
      more: {
        title: "Adding Poisson counts",
        text: [
          "At the Dice Hall we met a useful fact: if two independent counts are Poisson with means a and b, their total is Poisson with mean a + b.",
          `A car's claims in a full year are its claims in the first half plus its claims in the second half. If each half has mean ${motorDec(ep06Off.expected, 4)}, the year has mean ${motorDec(ep06Off.expected, 4)} + ${motorDec(ep06Off.expected, 4)} = ${motorDec(ep06Off.two_halves, 4)}.`,
          "Turn it round: a car insured for half a year expects half a year's claims; one insured for a quarter expects a quarter. Expected claims = exposure × rate per car-year, exactly in proportion to time at risk.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s2State.halves, 600),
    },
    {
      caption: "So expected claims = exposure × rate. The log link turns × into +, so ln(exposure) joins the linear predictor beside the βs.",
      more: {
        title: "Taking logs of a product",
        text: [
          "The log rule from the Dice Hall: ln(a × b) = ln(a) + ln(b).",
          "Start from expected claims = exposure × rate. Take the natural logarithm of both sides: ln(expected claims) = ln(exposure) + ln(rate).",
          "With a log link, the model says ln(rate) = β0 + β1x1 + β2x2 + …, the linear predictor from the Translator. Put the two together: ln(expected claims) = ln(exposure) + β0 + β1x1 + β2x2 + ….",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep06s2State.f1, ep06s2Ids1, { each: 300 }),
    },
    {
      caption: "ln(exposure) is the offset: a term in the linear predictor whose coefficient is fixed at 1. The model does not estimate it; each car brings its own.",
      more: {
        title: "The offset, with numbers",
        text: [
          "An offset is a known amount added to each row's linear predictor. Nothing multiplies it: its coefficient is 1, fixed in advance, so fitting never changes it.",
          `A car insured a full year has ln(1) = ${motorDec(ep06Off.ln_one, 0)}: nothing is added. A car insured half a year has ln(0.5) = ${motorDec(ep06Off.ln_half, 3)}. Undoing the log, e to the power ${motorDec(ep06Off.ln_half, 3)} is 0.5, so that car's expected claims are exactly halved.`,
          "The βs are estimated as before, by maximum likelihood. They describe the rate per car-year; the offset carries each car's time at risk.",
        ],
      },
      run: (ctx) => ctx.animate(ep06s2State.f1.parts.get("l-off"), [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 1000 }),
    },
    {
      caption: "Undo the log and the sum becomes a product: expected claims = exposure × e^β0 × e^β1x1 × …, that is, exposure × base frequency × relativities.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep06s2State.halves, 300);
        await formulaBuild(ctx, ep06s2State.f2, ep06s2Ids2, { each: 300 });
      },
    },
  ],
};
