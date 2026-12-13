/**
 * scenes_b.js — episode 11, scene 2: the young × sports interaction term, its
 * refit, the combined relativity, Rohan's own frequency, the parameter count
 * (a − 1)(b − 1) and the Tiny Motor Book's corner.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorDec } from "../shared/motor_format.js";
import { motorGrid } from "../shared/motor_chart.js";
import { fRow, fText, fOp, fNum, fSub, fVar, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep11Fig, ep11RohanWith, ep11RohanWithout, ep11TinyFit, ep11TinyTest, ep11RelBars, ep11F4 } from "./ep11_world.js";

const ep11s2Int = ep11Fig.interaction;
const ep11bFw = ep11RohanWith.factors;
const ep11bFo = ep11RohanWithout.factors;
const ep11s2Ys = ep11s2Int.groups.find((g) => g.young && g.sports);

/* ------------------------------------------------------------ scene 2 */

const ep11s2State = { eta: null, products: null, bars: null, combo: null, rohan: null, grid: null, tiny: null };

/** Driver age × body type: the base row and column grey, the 3 × 3 interaction cells lit, young × sports bright. */
function ep11ParamGrid(ctx, parent) {
  const g = ctx.el("g", {}, parent);
  const ages = ["18-24", "25-39", "40-59", "60+"];
  const bodies = ["hatchback", "sedan", "suv", "sports"];
  bodies.forEach((b, j) => sceneText(ctx, g, b, 490 + j * 170 + 75, 200, { anchor: "middle", cls: "scene-small" }));
  ages.forEach((a, i) => {
    sceneText(ctx, g, a, 460, 260 + i * 100, { anchor: "end", cls: "scene-small" });
    bodies.forEach((b, j) => {
      const base = a === "25-39" || b === "sedan";
      const ys = a === "18-24" && b === "sports";
      ctx.el("rect", { x: 490 + j * 170, y: 220 + i * 100, width: 150, height: 80, rx: 10, style: `fill: ${base ? "rgba(255,244,214,0.04)" : ys ? "var(--tone-model)" : "rgba(183,156,255,0.25)"}; stroke: rgba(251,241,220,0.3); stroke-width: 2` }, g);
    });
  });
  sceneText(ctx, g, "Base row and column: no extra parameter; lit: the 9 interaction cells", 490, 640, { cls: "scene-small", tone: "muted" });
  return g;
}
const ep11EtaIds = ["e-l", "e-eq", "e-0", "e-p1", "e-a", "e-p2", "e-b", "e-p3", "e-ab"];
const ep11ComboIds = ["c-a", "c-x1", "c-b", "c-x2", "c-i", "c-eq", "c-r", "c-was"];
const ep11RohanIds = ["r-base", "r-x1", "r-a", "r-x2", "r-b", "r-x3", "r-m", "r-x4", "r-i", "r-eq", "r-f"];

function ep11s2Setup(ctx) {
  ep11s2State.eta = formulaDraw(ctx, fRow([
    fVar("η", { id: "e-l" }), fOp("=", { id: "e-eq" }), fSub(fVar("β"), fNum("0"), { id: "e-0" }),
    fOp("+", { id: "e-p1" }), fRow([fSub(fVar("β"), fText("young")), fSub(fVar("x"), fText("young", { tone: "claims" }))], { id: "e-a" }),
    fOp("+", { id: "e-p2" }), fRow([fSub(fVar("β"), fText("sports")), fSub(fVar("x"), fText("sports", { tone: "cost" }))], { id: "e-b" }),
    fOp("+", { id: "e-p3" }), fRow([fSub(fVar("β"), fText("both")), fParen(fRow([fSub(fVar("x"), fText("young", { tone: "claims" })), fOp("×"), fSub(fVar("x"), fText("sports", { tone: "cost" }))]))], { id: "e-ab" }),
  ]), { x: 800, y: 140, size: 40, align: "centre" });
  formulaHide(ep11s2State.eta, ep11EtaIds);
  ep11s2State.products = ctx.el("g", {});
  [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, b], i) => {
    const x = 230 + i * 300;
    ctx.el("rect", { x, y: 250, width: 260, height: 150, rx: 14, style: `fill: rgba(255,244,214,0.07); stroke: ${a && b ? "var(--tone-model)" : "rgba(251,241,220,0.35)"}; stroke-width: ${a && b ? 4 : 2}` }, ep11s2State.products);
    sceneText(ctx, ep11s2State.products, `${a ? "young" : "older"}, ${b ? "sports" : "other"}`, x + 130, 290, { anchor: "middle", cls: "scene-small" });
    sceneText(ctx, ep11s2State.products, `${a} × ${b} = ${a * b}`, x + 130, 360, { anchor: "middle", size: 40, tone: a && b ? "model" : "muted" });
  });
  ep11s2State.products.style.opacity = "0";
  ep11s2State.bars = ep11RelBars(ctx, ctx.root, { x: 470, y: 270, width: 760, max: 2.2, step: 90, rows: [
    { label: "Driver 18-24", value: ep11bFw["driver_age=18-24"], truth: ep11s2Int.true_age },
    { label: "Sports car", value: ep11bFw["body=sports"], truth: ep11s2Int.true_sports },
    { label: "Young × sports", value: ep11bFw.young_x_sports, truth: ep11s2Int.true_interaction },
  ] });
  ep11s2State.bars.group.style.opacity = "0";
  const c = ep11Fig.combined;
  ep11s2State.combo = formulaDraw(ctx, fRow([
    fNum(motorDec(ep11bFw["driver_age=18-24"], 3), { id: "c-a", tone: "claims" }), fOp("×", { id: "c-x1" }),
    fNum(motorDec(ep11bFw["body=sports"], 3), { id: "c-b", tone: "cost" }), fOp("×", { id: "c-x2" }),
    fNum(motorDec(ep11bFw.young_x_sports, 3), { id: "c-i", tone: "model" }), fOp("=", { id: "c-eq" }),
    fNum(motorDec(c.with, 3), { id: "c-r" }), fText(`\u00A0\u00A0(was ${motorDec(c.without, 3)})`, { id: "c-was", tone: "muted" }),
  ]), { x: 800, y: 600, size: 44, align: "centre" });
  formulaHide(ep11s2State.combo, ep11ComboIds);
  ep11s2State.rohan = formulaDraw(ctx, fRow([
    fNum(motorDec(ep11RohanWith.base, 3), { id: "r-base" }), fOp("×", { id: "r-x1" }),
    fNum(motorDec(ep11bFw["driver_age=18-24"], 3), { id: "r-a", tone: "claims" }), fOp("×", { id: "r-x2" }),
    fNum(motorDec(ep11bFw["body=sports"], 3), { id: "r-b", tone: "cost" }), fOp("×", { id: "r-x3" }),
    fNum(motorDec(ep11bFw["location=metro"], 3), { id: "r-m" }), fOp("×", { id: "r-x4" }),
    fNum(motorDec(ep11bFw.young_x_sports, 3), { id: "r-i", tone: "model" }), fOp("=", { id: "r-eq" }),
    fNum(ep11F4(ep11RohanWith.frequency), { id: "r-f", tone: "claims" }),
  ]), { x: 800, y: 600, size: 44, align: "centre" });
  formulaHide(ep11s2State.rohan, ep11RohanIds);
  ep11s2State.grid = ep11ParamGrid(ctx, ctx.root);
  ep11s2State.grid.style.opacity = "0";
  const tiny = motorGrid(ctx, ctx.root, { x: 260, y: 170, cell: [380, 170], gap: 20 });
  ep11TinyFit.cells.forEach((tc, i) => {
    const box = tiny.boxes[Math.floor(i / 2)][i % 2];
    sceneText(ctx, box, `${tc.actual} actual, ${motorDec(tc.fitted, 1)} fitted`, 190, 60, { anchor: "middle", cls: "scene-small" });
    if (i === 3) sceneText(ctx, box, `factor ${motorDec(ep11TinyFit.interaction_factor, 3)}`, 190, 125, { anchor: "middle", tone: "model", size: 38 });
  });
  ep11s2State.tiny = tiny.group;
  ep11s2State.tiny.style.opacity = "0";
}

export const ep11Scene2 = {
  id: "ep11-s2",
  title: "The interaction term",
  kind: "film",
  setup: ep11s2Setup,
  beats: [
    {
      caption: "The fix is an interaction term: one more column, the product of the two dummies. It is 1 only for young drivers in sports cars.",
      more: {
        title: "An interaction is a product of dummies",
        text: [
          "A dummy is 1 when a policy has a level and 0 when it does not. Multiply the young dummy by the sports dummy: 0 × 0 = 0, 0 × 1 = 0, 1 × 0 = 0, and only 1 × 1 = 1.",
          "So the new column switches on in one corner only. Its coefficient β both is added to the linear predictor just there, and e to the power β both becomes an extra factor that multiplies the young and sports factors for those drivers alone.",
          "Everyone else's price is still base × age factor × body factor, as before.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep11s2State.eta, ep11EtaIds, { each: 300 });
        await sceneFadeIn(ctx, ep11s2State.products, 500);
      },
    },
    {
      caption: `Refit with it. 18-24 becomes ${motorDec(ep11bFw["driver_age=18-24"], 3)}, sports ${motorDec(ep11bFw["body=sports"], 3)}, and the interaction factor is ${motorDec(ep11bFw.young_x_sports, 3)}. All three now sit near the truth.`,
      more: {
        title: "Is the new term worth it?",
        text: [
          `The likelihood ratio test from the Test Track answers that. Adding the term lowers the deviance by ${motorDec(ep11s2Int.deviance_drop, 2)}, for ${ep11s2Int.df} extra parameter. The 5% line for 1 degree of freedom is ${motorDec(ep11s2Int.critical_5pct, 2)}; ${motorDec(ep11s2Int.deviance_drop, 2)} is well past it (p-value ${motorDec(ep11s2Int.p_value, 4)}).`,
          `The interaction factor's 95% interval is ${motorDec(ep11s2Int.low, 2)} to ${motorDec(ep11s2Int.high, 2)}. It contains the true ${motorDec(ep11s2Int.true_interaction, 2)} and excludes 1, so the effect is real, though its exact size is uncertain.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s2State.products, 300);
        await sceneFadeIn(ctx, ep11s2State.bars.group, 600);
      },
    },
    {
      caption: `A young driver in a sports car: ${motorDec(ep11bFw["driver_age=18-24"], 3)} × ${motorDec(ep11bFw["body=sports"], 3)} × ${motorDec(ep11bFw.young_x_sports, 3)} = ${motorDec(ep11Fig.combined.with, 3)}, against ${motorDec(ep11Fig.combined.without, 3)} without the term. The truth is ${motorDec(ep11s2Int.true_combined, 3)}.`,
      more: {
        title: "The combined relativity, worked",
        text: [
          `With the term: ${motorDec(ep11bFw["driver_age=18-24"], 3)} × ${motorDec(ep11bFw["body=sports"], 3)} = ${motorDec(ep11bFw["driver_age=18-24"] * ep11bFw["body=sports"], 3)}, then × ${motorDec(ep11bFw.young_x_sports, 3)} = ${motorDec(ep11Fig.combined.with, 3)}.`,
          `Without it: ${motorDec(ep11bFo["driver_age=18-24"], 3)} × ${motorDec(ep11bFo["body=sports"], 3)} = ${motorDec(ep11Fig.combined.without, 3)}.`,
          `The truth built into the book: ${motorDec(ep11s2Int.true_age, 2)} × ${motorDec(ep11s2Int.true_sports, 2)} × ${motorDec(ep11s2Int.true_interaction, 2)} = ${motorDec(ep11s2Int.true_combined, 3)}. Without the term the corner is underpriced; with it the estimate is a little high, within the noise of ${ep11s2Ys.actual} claims.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep11s2State.combo, ep11ComboIds, { each: 250 }),
    },
    {
      caption: `Rohan's own-damage frequency becomes ${ep11F4(ep11RohanWith.frequency)} claims a year, not ${ep11F4(ep11RohanWithout.frequency)}. Without the interaction, his price was too low.`,
      more: {
        title: "Rohan's frequency, factor by factor",
        text: [
          `Rohan is 18-24, drives a sports car, lives in a metro area, and his car is 3-7 years old (the base level, factor 1).`,
          `With the term: base ${motorDec(ep11RohanWith.base, 3)} × 18-24 ${motorDec(ep11bFw["driver_age=18-24"], 3)} × sports ${motorDec(ep11bFw["body=sports"], 3)} × metro ${motorDec(ep11bFw["location=metro"], 3)} × young-sports ${motorDec(ep11bFw.young_x_sports, 3)} = ${ep11F4(ep11RohanWith.frequency)}.`,
          `Without it: ${motorDec(ep11RohanWithout.base, 4)} × ${motorDec(ep11bFo["driver_age=18-24"], 3)} × ${motorDec(ep11bFo["body=sports"], 3)} × ${motorDec(ep11bFo["location=metro"], 3)} = ${ep11F4(ep11RohanWithout.frequency)}. That is ${motorDec((ep11RohanWith.frequency / ep11RohanWithout.frequency - 1) * 100, 0)}% lower, money the insurer would not collect from drivers like him.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s2State.combo.group, 300);
        await formulaBuild(ctx, ep11s2State.rohan, ep11RohanIds, { each: 200 });
      },
    },
    {
      caption: `Interactions cost parameters: factors with a and b levels need (a − 1)(b − 1). Age × body in full is ${ep11s2Int.levels_age - 1} × ${ep11s2Int.levels_body - 1} = ${ep11s2Int.full_df}. We added just one.`,
      more: {
        title: "Counting the parameters of an interaction",
        text: [
          `Driver age has ${ep11s2Int.levels_age} levels, so ${ep11s2Int.levels_age - 1} dummies; body type has ${ep11s2Int.levels_body}, so ${ep11s2Int.levels_body - 1} dummies. A full interaction multiplies every age dummy by every body dummy: ${ep11s2Int.levels_age - 1} × ${ep11s2Int.levels_body - 1} = ${ep11s2Int.full_df} new columns, each costing a degree of freedom.`,
          "Nine more parameters spread the same claims over more cells, so each estimate gets noisier. Fitting only the one corner that matters, young × sports, costs a single degree of freedom.",
          "At the Test Track the Tiny Motor Book's age × body test had (2 − 1)(2 − 1) = 1 degree of freedom for the same reason.",
        ],
      },
      run: async (ctx) => {
        for (const n of [ep11s2State.eta.group, ep11s2State.bars.group, ep11s2State.rohan.group]) await sceneFadeOut(ctx, n, 250);
        await sceneFadeIn(ctx, ep11s2State.grid, 600);
      },
    },
    {
      caption: `The Tiny Motor Book has the same corner. Its factor is only ${motorDec(ep11TinyFit.interaction_factor, 3)}, and at the Test Track it was not significant: four cells are too few to see it.`,
      more: {
        title: "The Tiny Motor Book's interaction",
        text: [
          `In the Tiny Motor Book, young drivers in sports cars had ${ep11TinyFit.cells[3].actual} claims; the main-effects fit expected ${motorDec(ep11TinyFit.cells[3].fitted, 1)}. Their ratio, ${ep11TinyFit.cells[3].actual} ÷ ${motorDec(ep11TinyFit.cells[3].fitted, 1)} = ${motorDec(ep11TinyFit.interaction_factor, 3)}, is the interaction factor that cell would get.`,
          `The likelihood ratio test gave a deviance drop of ${motorDec(ep11TinyTest.deviance_drop, 2)}, below ${motorDec(ep11TinyTest.critical_5pct, 2)} (p-value ${motorDec(ep11TinyTest.p_value, 3)}): not significant. With ten times the data the same pattern was significant.`,
          `The Small Motor Book has far more claims, so a 25% extra risk in one corner shows up clearly. Whether an interaction is worth adding depends on how much data stands behind it.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s2State.grid, 300);
        await sceneFadeIn(ctx, ep11s2State.tiny, 600);
      },
    },
  ],
};
