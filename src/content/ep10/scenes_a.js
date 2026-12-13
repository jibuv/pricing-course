/**
 * scenes_a.js — episode 10, scene 1, scene 2 and decision 1: a model rolls
 * onto the inspection lift; the Tiny Motor Book's raw and Pearson residuals
 * are measured on a ruler per cell; the learner finds the worst-fitting cell.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum, fSqrt, fVar } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep10Res, ep10TinyFit, ep10Ramp, ep10Board, ep10Signed, ep10CellName } from "./ep10_world.js";

const ep10Rel = ep10TinyFit.relativities;
const ep10Os = ep10Res.cells[0];
const ep10Sp = ep10Res.cells[1];

/* ------------------------------------------------------------ scene 1 */

const ep10s1State = { ramp: null, card: null, formula: null };
const ep10s1Checks = ["1  Residuals", "2  Actual versus expected", "3  Dispersion", "4  Lift chart and Gini", "5  Validation on unseen data"];

function ep10s1Setup(ctx) {
  ep10s1State.ramp = ep10Ramp(ctx, ctx.root, 560, 600);
  ep10s1State.card = motorCard(ctx, ctx.root, 1060, 150, { width: 460, title: "The inspection", tone: "cost", size: 26, lines: ep10s1Checks });
  ep10s1State.card.group.style.opacity = "0";
  for (const t of ep10s1State.card.texts) t.style.opacity = "0";
  ep10s1State.formula = formulaDraw(ctx, fRow([
    fText("fitted claims", { id: "f1", tone: "model" }), fOp("=", { id: "f2" }), fText("exposure", { id: "f3", tone: "exposure" }),
    fOp("×", { id: "f4" }), fNum(motorDec(ep10Rel.base, 4), { id: "f5", tone: "model" }), fOp("×", { id: "f6" }),
    fNum(motorDec(ep10Rel.young, 3), { id: "f7" }), fOp("×", { id: "f8" }), fNum(motorDec(ep10Rel.sports, 3), { id: "f9" }),
  ]), { x: 800, y: 110, size: 40, align: "centre" });
  formulaHide(ep10s1State.formula, ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9"]);
}

export const ep10Scene1 = {
  id: "ep10-s1",
  title: "Into the Inspection Bay",
  kind: "film",
  setup: ep10s1Setup,
  beats: [
    {
      caption: "The Test Track asked whether a model fits overall. The Inspection Bay asks where it fits badly, and whether it works on drivers it has never seen.",
      run: async (ctx) => {
        await ctx.animate(ep10s1State.ramp.lift, [{ transform: "translateY(0px)" }, { transform: "translateY(-150px)" }], { duration: 1400, easing: "ease-in-out" });
        ep10s1State.ramp.lift.setAttribute("transform", "translate(0 -150)");
      },
    },
    {
      caption: "Five checks, like a mechanic under a car: residuals, actual versus expected, dispersion, the lift chart and Gini, and validation on unseen data.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10s1State.card.group, 400);
        for (const t of ep10s1State.card.texts) await sceneFadeIn(ctx, t, 260);
      },
    },
    {
      caption: `First on the lift: the Tiny Motor Book's fit. Base ${motorDec(ep10Rel.base, 4)} claims per car-year, young ×${motorDec(ep10Rel.young, 3)}, sports ×${motorDec(ep10Rel.sports, 3)}.`,
      more: {
        title: "The model under inspection",
        text: [
          `At the Balance Scales we fitted the Tiny Motor Book with two rating factors: driver age and body type. Every cell's frequency is the base ${motorDec(ep10Rel.base, 4)}, times ${motorDec(ep10Rel.young, 3)} if the driver is young, times ${motorDec(ep10Rel.sports, 3)} if the car is a sports car.`,
          `Multiplying by each cell's exposure gives its fitted claims: ${ep10Res.cells.map((c) => `${ep10CellName[c.cell].toLowerCase()} ${motorDec(c.fitted, 1)}`).join(", ")}.`,
          "Each factor acts on its own: the model has no separate allowance for young drivers in sports cars. The checks in this bay will show whether that matters.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep10s1State.formula, ["f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9"], { each: 220 }),
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep10s2State = { board: null, pearson: null, numbers: null };
const ep10s2Ids = ["p1", "p2", "p3", "p4"];
const ep10s2Nums = ["n1", "n2", "n3", "n4", "n5"];

function ep10s2Setup(ctx) {
  ep10s2State.board = ep10Board(ctx, ctx.root, { x: 335, y: 70 });
  for (const c of ep10s2State.board.cells) for (const n of [c.band, c.dot, c.arrow, c.head]) n.style.opacity = "0";
  ep10s2State.pearson = formulaDraw(ctx, fRow([
    fText("Pearson residual", { id: "p1", tone: "prompt" }), fOp("=", { id: "p2" }),
    fFrac(fRow([fVar("y", { tone: "claims" }), fOp("−"), fVar("μ", { tone: "model" })]), fSqrt(fVar("μ", { tone: "model" })), { id: "p3" }),
    fText("(Poisson)", { id: "p4", tone: "muted" }),
  ]), { x: 800, y: 590, size: 42, align: "centre" });
  formulaHide(ep10s2State.pearson, ep10s2Ids);
  ep10s2State.numbers = formulaDraw(ctx, fRow([
    fFrac(fRow([fNum(ep10Os.actual, { tone: "claims" }), fOp("−"), fNum(motorDec(ep10Os.fitted, 1), { tone: "model" })]), fSqrt(fNum(motorDec(ep10Os.fitted, 1), { tone: "model" })), { id: "n1" }),
    fOp("=", { id: "n2" }), fFrac(fNum(motorDec(ep10Os.raw, 1)), fNum(motorDec(ep10Os.root_fitted, 2)), { id: "n3" }),
    fOp("=", { id: "n4" }), fNum(ep10Signed(ep10Os.pearson, 2), { id: "n5", tone: "blade" }),
  ]), { x: 800, y: 590, size: 42, align: "centre" });
  formulaHide(ep10s2State.numbers, ep10s2Nums);
}

export const ep10Scene2 = {
  id: "ep10-s2",
  title: "Residuals",
  kind: "film",
  setup: ep10s2Setup,
  beats: [
    {
      caption: `In each cell, set the actual claims against the fitted claims. Older drivers in standard cars: ${ep10Os.actual} actual against ${motorDec(ep10Os.fitted, 1)} fitted.`,
      run: async (ctx) => {
        for (const c of ep10s2State.board.cells) {
          await sceneFadeIn(ctx, c.head, 250);
          await sceneFadeIn(ctx, c.dot, 250);
        }
      },
    },
    {
      caption: `A residual is what is left over. The raw residual is actual minus fitted: ${ep10Os.actual} − ${motorDec(ep10Os.fitted, 1)} = +${motorDec(ep10Os.raw, 1)}. All four cells miss by ${motorDec(ep10Os.raw, 1)}, two up and two down.`,
      more: {
        title: "Why every miss is the same size",
        text: [
          "The raw residual y − μ is the actual count y minus the fitted count μ (the Greek letter mu, read \"mew\").",
          `Here: ${ep10Res.cells.map((c) => `${c.actual} − ${motorDec(c.fitted, 1)} = ${ep10Signed(c.raw, 1)}`).join("; ")}.`,
          "The balance property from the Balance Scales forces this. In each row (older, young) and each column (standard, sports) fitted claims add up to actual claims, so the misses in a row or column must cancel. In a 2 × 2 grid that leaves one size of miss: +, −, −, +.",
        ],
      },
      run: async (ctx) => {
        for (const c of ep10s2State.board.cells) await sceneFadeIn(ctx, c.arrow, 300);
        ep10s2State.board.cells.forEach((c, i) => { c.note.textContent = `raw ${ep10Signed(ep10Res.cells[i].raw, 1)}`; });
      },
    },
    {
      caption: `But a miss of ${motorDec(ep10Os.raw, 1)} means more in a small cell. A Poisson count with mean μ has variance μ, so its typical spread is √μ: the shaded band.`,
      more: {
        title: "Measuring a miss in standard deviations",
        text: [
          "At the Dice Hall we met the Poisson rule: variance = mean. A cell expecting μ claims has variance μ, and the standard deviation is the square root of the variance, √μ.",
          `So the typical spread is √${motorDec(ep10Os.fitted, 1)} = ${motorDec(ep10Os.root_fitted, 2)} claims for older drivers in standard cars, but only √${motorDec(ep10Sp.fitted, 1)} = ${motorDec(ep10Sp.root_fitted, 2)} for older drivers in sports cars.`,
          "The Pearson residual divides the miss by that spread. In general it is (y − μ) ÷ √V(μ), with V the variance function from the Translator; for Poisson V(μ) = μ.",
        ],
      },
      run: async (ctx) => {
        for (const c of ep10s2State.board.cells) await sceneFadeIn(ctx, c.band, 300);
        await formulaBuild(ctx, ep10s2State.pearson, ep10s2Ids, { each: 300 });
      },
    },
    {
      caption: `Older, standard: ${motorDec(ep10Os.raw, 1)} ÷ ${motorDec(ep10Os.root_fitted, 2)} = ${motorDec(ep10Os.pearson, 2)} standard deviations. Pearson residuals within about ±2 are ordinary chance.`,
      more: {
        title: "Pearson residual, step by step",
        text: [
          `Older drivers in standard cars: y = ${ep10Os.actual}, μ = ${motorDec(ep10Os.fitted, 1)}. Miss: ${ep10Os.actual} − ${motorDec(ep10Os.fitted, 1)} = ${motorDec(ep10Os.raw, 1)}. Spread: √${motorDec(ep10Os.fitted, 1)} = ${motorDec(ep10Os.root_fitted, 2)}. Pearson residual: ${motorDec(ep10Os.raw, 1)} ÷ ${motorDec(ep10Os.root_fitted, 2)} = ${motorDec(ep10Os.pearson, 2)}.`,
          "Why ±2? For counts this large a Poisson count behaves roughly like a bell curve, and about 95% of bell-curve values fall within 2 standard deviations of the mean, the same 1.96 you met with confidence intervals at the Test Track.",
          `A Pearson residual of ${motorDec(ep10Os.pearson, 2)} is about a third of one standard deviation: nothing to worry about.`,
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep10s2State.pearson.group, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
        ep10s2State.pearson.group.style.opacity = "0";
        await formulaBuild(ctx, ep10s2State.numbers, ep10s2Nums, { each: 280 });
      },
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep10d1State = { board: null, group: null };
const ep10d1Options = [
  { id: "older_standard", label: "Older, standard", x: 170, y: 560, width: 400, height: 90 },
  { id: "older_sports", label: "Older, sports", x: 600, y: 560, width: 400, height: 90 },
  { id: "same", label: "All four equally", x: 1030, y: 560, width: 400, height: 90 },
];
const ep10d1Hints = {
  older_standard: `It is the biggest cell, so ${motorDec(ep10Os.raw, 1)} out of ${motorDec(ep10Os.fitted, 1)} is a small slip: ${motorDec(ep10Os.raw, 1)} ÷ ${motorDec(ep10Os.root_fitted, 2)} = ${motorDec(ep10Os.pearson, 2)}.`,
  same: "The raw misses are equal, but the cells' spreads are not: divide each miss by √fitted before comparing.",
};

function ep10d1Setup(ctx) {
  ep10d1State.board = ep10Board(ctx, ctx.root, { x: 335, y: 70 });
  ep10d1State.board.cells.forEach((c, i) => {
    c.band.style.opacity = "0";
    c.note.textContent = `raw ${ep10Signed(ep10Res.cells[i].raw, 1)}`;
  });
  ep10d1State.group = ctx.el("g", {});
}

export const ep10Decision1 = {
  id: "ep10-d1",
  title: "Which cell fits worst?",
  kind: "decision",
  setup: ep10d1Setup,
  beats: [
    { caption: `Your call. Every cell misses by ${motorDec(ep10Os.raw, 1)} claims. Using the fitted counts, which cell does the model fit worst?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the cell whose Pearson residual is furthest from zero, ignoring its sign.",
      run: async (ctx) => {
        for (;;) {
          ep10d1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep10d1State.group, prompt: "Worst fit?", options: ep10d1Options, answer: "older_sports" });
          if (chosen === "older_sports") return;
          ctx.hint(ep10d1Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `Older, sports: ${motorDec(ep10Sp.raw, 1)} ÷ ${motorDec(ep10Sp.root_fitted, 2)} = ${motorDec(ep10Sp.pearson, 2)}, the largest. The same miss is bigger news where fewer claims are expected.`,
      more: {
        title: "All four Pearson residuals",
        text: [
          ...ep10Res.cells.map((c) => `${ep10CellName[c.cell]}: ${ep10Signed(c.raw, 1)} ÷ √${motorDec(c.fitted, 1)} = ${ep10Signed(c.raw, 1)} ÷ ${motorDec(c.root_fitted, 2)} = ${ep10Signed(c.pearson, 2)}.`),
          "All four are well inside ±2, so none is alarming on its own. Their signs, though, tell a story of their own.",
        ],
      },
      run: async (ctx) => {
        ep10d1State.group.replaceChildren();
        ep10d1State.board.cells.forEach((c, i) => { c.note.textContent = `Pearson ${ep10Signed(ep10Res.cells[i].pearson, 2)}`; });
        for (const c of ep10d1State.board.cells) await sceneFadeIn(ctx, c.band, 300);
        sceneText(ctx, ctx.root, "Same miss, narrower band: further out in standard deviations", 800, 600, { anchor: "middle", tone: "prompt", size: 30 });
      },
    },
  ],
};
