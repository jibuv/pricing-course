/**
 * scenes_b.js — episode 12, decision 1 and scene 3: the learner judges the
 * direct model's drivers-60+ relativity (it points the wrong way), then
 * borrowing strength: fit property damage first, and give the injury model
 * ln(property-damage prediction) as its offset with only an intercept.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar, motorPerson } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fSub, fSup, fVar, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep12Thin, ep12Borrow, ep12Cred, ep12Keys, ep12Rel, ep12Choose, ep12Tabs, ep12Chart, ep12RangeMark, ep12TrueTick } from "./ep12_world.js";

const ep12PdModel = bibleFigures.small.tp_property.relativities;
const ep12d1R = ep12Thin.direct["driver_age=60+"];
const ep12d1Sixty = ep12Thin.levels.find((l) => l.key === "driver_age=60+");

/* --------------------------------------------------------- decision 1 */

const ep12d1State = { rows: [], ticks: [], group: null };

function ep12d1Setup(ctx) {
  const chart = ep12Chart(ctx, ctx.root, { x: 400, y: 90, width: 760, step: 72, lo: 0.4, hi: 3.4, ticks: [0.5, 1, 1.5, 2, 2.5, 3], keys: ep12Keys });
  ep12d1State.rows = ep12Keys.map((k, i) => {
    const r = ep12Thin.direct[k];
    const g = ep12RangeMark(ctx, ctx.root, chart, chart.ys[i], r, "claims");
    sceneText(ctx, g, `${ep12Rel(r.fitted)} (${ep12Rel(r.low)} to ${ep12Rel(r.high)})`, chart.sx(3.4) + 20, chart.ys[i] + 8, { cls: "scene-small", tone: "claims" });
    if (k !== "driver_age=60+") g.style.opacity = "0.35";
    return g;
  });
  ep12d1State.ticks = ep12Keys.map((k, i) => {
    const g = ctx.el("g", {});
    ep12TrueTick(ctx, g, chart, chart.ys[i], ep12Thin.direct[k].true);
    sceneText(ctx, g, `true ${motorDec(ep12Thin.direct[k].true, 2)}`, chart.sx(ep12Thin.direct[k].true), chart.ys[i] - 28, { anchor: "middle", cls: "scene-small", tone: "sun" });
    g.style.opacity = "0";
    return g;
  });
  ep12d1State.group = ctx.el("g", {});
}

const ep12d1Hints = {
  yes: `The range runs from ${ep12Rel(ep12d1R.low)} to ${ep12Rel(ep12d1R.high)}: from ${-ep12d1R.low_pct}% fewer to ${ep12d1R.high_pct}% more. It includes 1, so the data cannot tell safer from riskier.`,
  enough: `Full credibility needs ${motorNum(ep12Cred.full)} claims. ${ep12d1Sixty.bi_claims} claims earn Z = √(${ep12d1Sixty.bi_claims} ÷ ${motorNum(ep12Cred.full)}) = ${motorDec(Math.sqrt(ep12d1Sixty.bi_claims / ep12Cred.full), 2)}: very little trust.`,
};

export const ep12Decision1 = {
  id: "ep12-d1",
  title: "Are older drivers safer?",
  kind: "decision",
  setup: ep12d1Setup,
  beats: [
    {
      caption: `Your call. The direct model says drivers 60+ cause ${-ep12d1R.effect_pct}% fewer injury claims: ${ep12Rel(ep12d1R.fitted)}, range ${ep12Rel(ep12d1R.low)} to ${ep12Rel(ep12d1R.high)}, from ${ep12d1Sixty.bi_claims} claims.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Is that evidence that older drivers injure fewer people? Look at the range and the number of claims before you answer.",
      run: (ctx) => ep12Choose(ctx, ep12d1State.group, {
        prompt: "Evidence that drivers 60+ are safer?",
        options: ep12Tabs(["yes", "no", "enough"], [`Yes: ${-ep12d1R.effect_pct}% fewer`, "No: the range spans 1", `Yes: ${ep12d1Sixty.bi_claims} claims will do`]),
        answer: "no", hints: ep12d1Hints,
      }),
    },
    {
      caption: `Right. The simulator's truth for drivers 60+ is ${motorDec(ep12d1R.true, 2)}: ${Math.round((ep12d1R.true - 1) * 100)}% more injuries, not fewer. Thin data can point the wrong way and still look precise.`,
      more: {
        title: "All five against the truth",
        text: [
          `Because the Small Motor Book was simulated, we know what each relativity should be. ${ep12Keys.map((k) => `${ep12Rel(ep12Thin.direct[k].fitted)} against a true ${motorDec(ep12Thin.direct[k].true, 2)}`).join("; ")} (in the chart's order).`,
          `Every true value sits inside its range, so nothing is broken: the ranges are honest. They are just too wide to be useful. A relativity of ${ep12Rel(ep12d1R.fitted)} printed in a tariff would charge older drivers too little for injuries.`,
          "The fix is not a cleverer formula on the same 150 claims. It is more information, from somewhere else.",
        ],
      },
      run: async (ctx) => {
        ep12d1State.group.replaceChildren();
        for (const g of ep12d1State.rows) g.style.opacity = "1";
        for (const t of ep12d1State.ticks) await sceneFadeIn(ctx, t, 200);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 3 */

const ep12s3State = { crash: null, burst: null, chart: null, f1: null, f2: null };
const ep12s3Ids1 = ["a-lhs", "a-eq", "a-off", "a-plus", "a-b0"];
const ep12s3Ids2 = ["b-lhs", "b-eq", "b-e", "b-x", "b-pd"];

function ep12s3Setup(ctx) {
  ep12s3State.crash = ctx.el("g", {});
  motorCar(ctx, ep12s3State.crash, 540, 330, { body: "sedan", tone: "sky", scale: 0.9 });
  const other = motorCar(ctx, ep12s3State.crash, 1000, 330, { body: "hatchback", tone: "paper", scale: 0.9 });
  other.setAttribute("transform", "translate(1000 330) scale(-0.9 0.9)");
  ep12s3State.burst = ctx.el("polygon", { points: "770,190 790,240 840,230 805,265 830,310 780,285 755,330 745,280 700,290 735,255 705,215 755,232", style: "fill: var(--tone-cost)" }, ep12s3State.crash);
  motorPerson(ctx, ep12s3State.crash, 1280, 330, { tone: "claims", scale: 0.8 });
  ctx.el("rect", { x: 1262, y: 170, width: 36, height: 12, style: "fill: #fff" }, ep12s3State.crash);
  ctx.el("rect", { x: 1274, y: 158, width: 12, height: 36, style: "fill: #fff" }, ep12s3State.crash);
  sceneText(ctx, ep12s3State.crash, `Property damage: ${motorNum(ep12Borrow.pd_predicted_total)} claims`, 620, 430, { anchor: "middle", tone: "sky", size: 30 });
  sceneText(ctx, ep12s3State.crash, `Injury: ${ep12Borrow.bi_claims} claims`, 1280, 430, { anchor: "middle", tone: "claims", size: 30 });
  ep12s3State.crash.style.opacity = "0";
  ep12s3State.chart = ctx.el("g", {});
  const chart = ep12Chart(ctx, ep12s3State.chart, { x: 400, y: 100, width: 760, step: 62, lo: 0.4, hi: 3.4, ticks: [0.5, 1, 1.5, 2, 2.5, 3], keys: ep12Keys });
  ep12Keys.forEach((k, i) => {
    const r = ep12PdModel[k];
    const g = ep12RangeMark(ctx, ep12s3State.chart, chart, chart.ys[i], r, "sky");
    sceneText(ctx, g, `${ep12Rel(r.fitted)} (${ep12Rel(r.low)} to ${ep12Rel(r.high)})`, chart.sx(3.4) + 20, chart.ys[i] + 8, { cls: "scene-small", tone: "sky" });
  });
  ep12s3State.chart.style.opacity = "0";
  ep12s3State.f1 = formulaDraw(ctx, fRow([
    fText("ln(expected injury claims)", { id: "a-lhs", tone: "claims" }), fOp("=", { id: "a-eq" }),
    fText("ln(property-damage prediction)", { id: "a-off", tone: "sky" }), fOp("+", { id: "a-plus" }),
    fSub(fVar("β"), fNum("0"), { id: "a-b0", tone: "model" }),
  ]), { x: 800, y: 500, size: 38, align: "centre" });
  ep12s3State.f2 = formulaDraw(ctx, fRow([
    fText("expected injury claims", { id: "b-lhs", tone: "claims" }), fOp("=", { id: "b-eq" }),
    fSup(fText("e"), fSub(fVar("β"), fNum("0")), { id: "b-e", tone: "model" }), fOp("×", { id: "b-x" }),
    fText("predicted property-damage claims", { id: "b-pd", tone: "sky" }),
  ]), { x: 800, y: 610, size: 38, align: "centre" });
  formulaHide(ep12s3State.f1, ep12s3Ids1);
  formulaHide(ep12s3State.f2, ep12s3Ids2);
}

const ep12PdMetro = ep12PdModel["location=metro"];

export const ep12Scene3 = {
  id: "ep12-s3",
  title: "Borrowing strength",
  kind: "film",
  setup: ep12s3Setup,
  beats: [
    {
      caption: `Almost every crash that injures someone also damages a car or a wall. So injury claims follow property damage, which has ${Math.round(ep12Borrow.pd_predicted_total / ep12Borrow.bi_claims)} times as many claims.`,
      more: {
        title: "Borrowing strength",
        text: [
          "Borrowing strength means steadying an estimate built on few claims with a related quantity that has many. The related quantity lends its shape; the thin data only fine-tune it.",
          "Property damage is the natural lender here. A crash that hurts a pedestrian or another driver almost always also hits a car, a wall or a lamp post. The same drivers, in the same places, cause both.",
          `So if young drivers in cities cause more property-damage claims, they very likely cause more injury claims too. Property damage has ${motorNum(ep12Borrow.pd_predicted_total)} claims; injury ${ep12Borrow.bi_claims}. ${motorNum(ep12Borrow.pd_predicted_total)} ÷ ${ep12Borrow.bi_claims} = ${motorDec(ep12Borrow.pd_predicted_total / ep12Borrow.bi_claims, 1)} times as many.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep12s3State.crash, 600);
        await ctx.animate(ep12s3State.burst, [{ opacity: 0.2 }, { opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }], { duration: 900 });
      },
    },
    {
      caption: `Step one: fit property damage on its own, with the same two factors. Its ${motorNum(ep12Borrow.pd_predicted_total)} claims give narrow ranges: metro ${ep12Rel(ep12PdMetro.fitted)}, from ${ep12Rel(ep12PdMetro.low)} to ${ep12Rel(ep12PdMetro.high)}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s3State.crash, 300);
        await sceneFadeIn(ctx, ep12s3State.chart, 600);
      },
    },
    {
      caption: "Step two: the injury model takes ln(property-damage prediction) as its offset, as ln(exposure) was at Frequency Street, and estimates only one number, the intercept β0.",
      more: {
        title: "The offset pays off",
        text: [
          "At Frequency Street the offset was ln(exposure): a known amount added to each row's linear predictor, with its coefficient fixed at 1.",
          `Here each rating cell first gets its property-damage prediction from step one: exposure × ${motorDec(ep12Borrow.pd_base, 4)} × the driver-age relativity × the location relativity. Its natural log becomes the injury model's offset.`,
          "The injury model then estimates nothing but β0. No driver-age or location coefficients: those effects arrive through the offset, already measured on the plentiful property-damage claims. Exposure arrives through it too, because the prediction already contains it.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep12s3State.f1, ep12s3Ids1, { each: 350 }),
    },
    {
      caption: "Undo the log: expected injury claims = e^β0 × predicted property-damage claims. The shape comes from property damage; the injury claims set only the level.",
      run: (ctx) => formulaBuild(ctx, ep12s3State.f2, ep12s3Ids2, { each: 350 }),
    },
  ],
};
