/**
 * scenes_f.js — episode 7, scene 7: the payoff. Rohan's sports car meets the
 * severity model, his repair severity is built from the base and the sports
 * relativity, and the garage's tools are gathered up.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar, motorPerson, motorCard } from "../shared/motor_objects.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep07Ro = bibleFigures.ep07.rohan;
const ep07Prof = bibleFigures.rohan.profile;
const ep07RoPartial = bibleFigures.rohan.od_severity.partial_severity;
const ep07RoInj = bibleFigures.ep07.injury;

const ep07s7State = { card: null, formula: null, extra: null, tools: null, scene: null };
const ep07s7Ids = ["r-base", "r-x1", "r-body", "r-x2", "r-value", "r-x3", "r-age", "r-eq", "r-res"];

function ep07s7Setup(ctx) {
  const scene = ctx.el("g", {});
  ctx.el("rect", { x: 0, y: 330, width: 1600, height: 5, style: "fill: rgba(251,241,220,0.25)" }, scene);
  motorPerson(ctx, scene, 220, 330, { tone: "paper", scale: 0.8, label: "Rohan, 22" });
  motorCar(ctx, scene, 470, 330, { body: "sports", tone: "claims", scale: 0.9 });
  ep07s7State.scene = scene;
  ep07s7State.card = motorCard(ctx, ctx.root, 760, 90, {
    width: 720, title: "Rohan's car, through the severity model", tone: "cost", size: 26,
    lines: [`Body: sports → ×${motorDec(ep07Ro.sports, 3)}`, `Value ${motorEur(ep07Prof.value)}: band €15k–40k, the base → ×1`, "Four years old: age 3–7, the base → ×1"],
  }).group;
  ep07s7State.card.style.opacity = "0";
  ep07s7State.formula = formulaDraw(ctx, fRow([
    fNum(motorEur(ep07Ro.base), { id: "r-base", tone: "cost" }), fOp("×", { id: "r-x1" }), fNum(motorDec(ep07Ro.sports, 3), { id: "r-body", tone: "model" }),
    fOp("×", { id: "r-x2" }), fNum("1", { id: "r-value", tone: "model" }), fOp("×", { id: "r-x3" }), fNum("1", { id: "r-age", tone: "model" }),
    fOp("=", { id: "r-eq" }), fNum(motorEur(ep07Ro.shown), { id: "r-res", tone: "cost" }),
  ]), { x: 800, y: 470, size: 54, align: "centre" });
  formulaHide(ep07s7State.formula, ep07s7Ids);
  ep07s7State.extra = sceneText(ctx, ctx.root, `${motorEur(ep07Ro.extra)} more per repair than the base sedan`, 800, 560, { anchor: "middle", size: 32, tone: "prompt" });
  ep07s7State.extra.style.opacity = "0";
  const tools = ctx.el("g", {});
  [["Fit on claiming policies", "averages, weighted by claims"], ["Gamma GLM, log link", "factors multiply"],
    ["Trend, then cap", `injuries at ${motorEur(ep07RoInj.cap)}`], ["Excess loading", "puts the cut back fairly"]].forEach(([t, l], i) => {
    motorCard(ctx, tools, 110 + i * 350, 400, { width: 330, title: t, tone: ["cost", "model", "prompt", "right"][i], size: 22, lines: [l] });
  });
  tools.style.opacity = "0";
  ep07s7State.tools = tools;
}

export const ep07Scene7 = {
  id: "ep07-s7",
  title: "Rohan's repair bill",
  kind: "film",
  setup: ep07s7Setup,
  beats: [
    {
      caption: `Back to Rohan. His sports car is worth ${motorEur(ep07Prof.value)} and is four years old, so its value band and vehicle age are both base levels.`,
      run: (ctx) => sceneFadeIn(ctx, ep07s7State.card, 600),
    },
    {
      caption: `Only the body moves his repair severity: ${motorEur(ep07Ro.base)} × ${motorDec(ep07Ro.sports, 3)} = ${motorEur(ep07Ro.shown)} per claim. Before rounding, the model gives ${motorEur(ep07RoPartial)}.`,
      more: {
        title: "Rohan's repair severity, step by step",
        text: [
          `Start from the base: a sedan worth €15k–40k, aged 3–7, expects ${motorEur(ep07Ro.base)} per repair claim.`,
          `Rohan's car differs from the base in one way only, its body. Sports relativity ×${motorDec(ep07Ro.sports, 3)}; value band ×1; vehicle age ×1. So ${motorEur(ep07Ro.base)} × ${motorDec(ep07Ro.sports, 3)} × 1 × 1 = ${motorEur(ep07Ro.shown)}.`,
          `The model keeps more decimals than the screen shows. Multiplying its unrounded base and relativity gives ${motorEur(ep07RoPartial)}, and that is the figure that travels with Rohan's quote.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep07s7State.formula, ep07s7Ids, { each: 260 }),
    },
    {
      caption: `The sports body adds ${motorEur(ep07Ro.extra)} to every repair, a ${motorNum((ep07Ro.sports - 1) * 100, 1)}% rise: the sports relativity in action. Frequency said how often Rohan claims; now we know how much.`,
      run: (ctx) => sceneFadeIn(ctx, ep07s7State.extra, 500),
    },
    {
      caption: "The garage's tools: fit on claiming policies with claim-count weights, a Gamma GLM with a log link, trend then cap, and an excess loading to put the cut back.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep07s7State.formula.group, 300);
        await sceneFadeOut(ctx, ep07s7State.extra, 300);
        await sceneFadeIn(ctx, ep07s7State.tools, 700);
      },
    },
  ],
};
