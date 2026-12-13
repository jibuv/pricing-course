/**
 * scenes_a.js — episode 16, scenes 1–2: arriving at the Research Lab, what a
 * GLM's shape leaves out, and a smooth age curve (a GAM) fitted as
 * deviance + λ × wiggliness.
 */

import { sceneText, sceneFadeIn, scenePill } from "../shared/scene_draw.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep16F, ep16AgeChart, ep16Flask } from "./ep16_world.js";

const ep16Gam = ep16F.gam;
const ep16Best = ep16Gam.fits[ep16Gam.best];
const ep16Band = (name) => ep16Gam.bands.find((b) => b.band === name);

/* ------------------------------------------------------------ scene 1 */

const ep16s1State = { glm: null, limits: null, flasks: [] };
const ep16s1Ids = ["g-lhs", "g-eq", "g-base", "g-x1", "g-age", "g-x2", "g-body", "g-x3", "g-place"];

function ep16s1Setup(ctx) {
  ep16s1State.glm = formulaDraw(ctx, fRow([
    fText("frequency", { id: "g-lhs", tone: "claims" }), fOp("=", { id: "g-eq" }), fText("base", { id: "g-base", tone: "model" }),
    fOp("×", { id: "g-x1" }), fText("age factor", { id: "g-age", tone: "model" }), fOp("×", { id: "g-x2" }),
    fText("body factor", { id: "g-body", tone: "model" }), fOp("×", { id: "g-x3" }), fText("place factor", { id: "g-place", tone: "model" }),
  ]), { x: 800, y: 150, size: 44, align: "centre" });
  formulaHide(ep16s1State.glm, ep16s1Ids);
  ep16s1State.limits = ctx.el("g", {});
  scenePill(ctx, ep16s1State.limits, "Ages cut into bands by hand", 470, 280, { size: 30, tone: "wrong" });
  scenePill(ctx, ep16s1State.limits, "Interactions added by hand", 1130, 280, { size: 30, tone: "wrong" });
  ep16s1State.limits.style.opacity = "0";
  const tools = [["GAM", "model"], ["Trees", "right"], ["Boosting", "sun"], ["SHAP", "rose"], ["Telematics", "sky"]];
  ep16s1State.flasks = tools.map(([word, tone], i) => {
    const f = ep16Flask(ctx, ctx.root, 240 + i * 280, 500, word, tone);
    f.style.opacity = "0";
    return f;
  });
}

export const ep16Scene1 = {
  id: "ep16-s1",
  title: "The Research Lab",
  kind: "film",
  setup: ep16s1Setup,
  beats: [
    {
      caption: "Welcome to the Research Lab. Rohan's price rests on a GLM: a base frequency times one relativity for each rating factor, read from a table.",
      run: (ctx) => formulaBuild(ctx, ep16s1State.glm, ep16s1Ids, { each: 220 }),
    },
    {
      caption: "That shape has limits. Ages must be cut into bands by hand, and each factor acts alone unless someone thinks to add an interaction.",
      run: (ctx) => sceneFadeIn(ctx, ep16s1State.limits, 600),
    },
    {
      caption: "The Lab's tools loosen it: smooth curves called GAMs, decision trees, gradient boosting, and SHAP to explain the answers. Then telematics changes the data itself.",
      more: {
        title: "What this station covers",
        text: [
          "A GAM keeps the GLM but lets a continuous factor such as age follow a smooth curve the data choose, instead of bands an analyst chose.",
          "A decision tree splits drivers by yes/no questions. Gradient boosting adds up many small trees, each one correcting the trees before it. Both can find effects that work together without being told.",
          "SHAP shares one prediction out among the factors, so that even a model with thousands of trees can say why a price is what it is.",
          "Telematics measures driving itself: distance, speed, braking, time of day. It is the data behind usage-based insurance.",
        ],
      },
      run: async (ctx) => {
        for (const f of ep16s1State.flasks) await sceneFadeIn(ctx, f, 300);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep16s2State = { chart: null, bands: null, curve: null, formula: null };
const ep16s2Ids = ["p-min", "p-dev", "p-plus", "p-lam", "p-x", "p-wig"];

function ep16s2Setup(ctx) {
  ep16s2State.chart = ep16AgeChart(ctx, ctx.root, { x: 230, y: 590, width: 1140, height: 400 });
  ep16s2State.chart.group.style.opacity = "0";
  const { sx, sy } = ep16s2State.chart;
  ep16s2State.bands = ctx.el("g", {});
  for (const b of ep16Gam.bands) {
    ctx.el("line", { x1: sx(b.lo - 0.5 < 18 ? 18 : b.lo - 0.5), y1: sy(b.frequency), x2: sx(b.hi + 0.5 > 80 ? 80 : b.hi + 0.5), y2: sy(b.frequency), style: "stroke: var(--tone-premium); stroke-width: 7; stroke-linecap: round" }, ep16s2State.bands);
  }
  ep16s2State.bands.style.opacity = "0";
  ep16s2State.curve = ep16s2State.chart.line(ep16Best.curve, "model", 7);
  ep16s2State.curve.style.opacity = "0";
  ep16s2State.formula = formulaDraw(ctx, fRow([
    fText("minimise", { id: "p-min", tone: "muted" }), fText(" deviance", { id: "p-dev", tone: "claims" }), fOp("+", { id: "p-plus" }),
    fVar("λ", { id: "p-lam", tone: "sun" }), fOp("×", { id: "p-x" }), fText("wiggliness", { id: "p-wig", tone: "model" }),
  ]), { x: 860, y: 100, size: 40, align: "centre" });
  formulaHide(ep16s2State.formula, ep16s2Ids);
}

export const ep16Scene2 = {
  id: "ep16-s2",
  title: "A smooth curve: the GAM",
  kind: "film",
  setup: ep16s2Setup,
  beats: [
    {
      caption: `An invented book of ${motorNum(ep16Gam.total_exposure)} car-years, with each driver's age in whole years. Each dot is one age's claims ÷ car-years. The dots jump about: that is noise.`,
      more: {
        title: "Why the dots jump",
        text: [
          `This book is invented for the Lab: ${motorNum(ep16Gam.total_claims)} claims in ${motorNum(ep16Gam.total_exposure)} car-years, spread over the ${ep16Gam.ages.length} ages from 18 to 80. We built it from a true curve we chose, so we can check later how close each fit comes.`,
          `Each age holds only a slice of the book. At age 18 there are ${motorNum(ep16Gam.exposure[0])} car-years and ${ep16Gam.claims[0]} claims: ${ep16Gam.claims[0]} ÷ ${motorNum(ep16Gam.exposure[0])} = ${motorDec(ep16Gam.raw[0], 4)}. With so few claims, chance alone moves a dot up or down by a lot.`,
          "So the shape we want is underneath the dots, not through every one of them.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep16s2State.chart.group, 700),
    },
    {
      caption: `Bands give every age in a band one frequency: ${motorDec(ep16Band("18-24").frequency, 4)} for 18–24, then ${motorDec(ep16Band("25-39").frequency, 4)} from 25. A driver turning 25 drops to a new price overnight.`,
      more: {
        title: "A band is an average",
        text: [
          `Each band adds up its claims and its car-years, then divides. 18–24: ${motorNum(ep16Band("18-24").claims)} ÷ ${motorNum(ep16Band("18-24").exposure)} = ${motorDec(ep16Band("18-24").frequency, 4)}. 25–39: ${motorNum(ep16Band("25-39").claims)} ÷ ${motorNum(ep16Band("25-39").exposure)} = ${motorDec(ep16Band("25-39").frequency, 4)}.`,
          "Inside a band the price is flat, though risk clearly falls from 18 to 24. At the edge it jumps. The Tuning Shop fought this with careful banding and splines, chosen by hand.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep16s2State.bands, 600),
    },
    {
      caption: "A GAM, a generalised additive model, keeps the GLM's log link and Poisson claims, but gives age a smooth fitted curve instead of hand-made bands.",
      more: {
        title: "What a GAM is",
        text: [
          "A GLM says ln(frequency) = β0 + one β per band + the other factors. A GAM swaps the age bands for a curve: ln(frequency) = β0 + s(age) + the other factors, where s is a smooth curve with a value at every age.",
          "Additive means the pieces are still added on the log scale, so they still multiply once the log is undone, exactly as in a GLM. Only the shape of the age effect is new: the data draw it, not the analyst.",
          "The same can be done for vehicle value, kilometres driven, or any factor measured on a scale.",
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep16s2State.bands, [{ opacity: 1 }, { opacity: 0.3 }], { duration: 400 });
        ep16s2State.bands.style.opacity = "0.3";
        await sceneFadeIn(ctx, ep16s2State.curve, 900);
      },
    },
    {
      caption: "The curve minimises deviance + λ × wiggliness. Wiggliness adds up every squared bend; λ, the stiffness, sets what each bend costs.",
      more: (() => {
        const b = ep16Gam.bend;
        return {
          title: "Measuring a bend",
          text: [
            "Deviance (from the Test Track) measures how far the curve sits from the dots. On its own it would pull the curve through every dot. The penalty pushes back.",
            `A bend is a change in slope. Take ages ${b.ages.join(", ")} on this curve: frequencies ${b.freq.map((v) => motorDec(v, 4)).join(", ")}, so ln values ${b.log.map((v) => motorDec(v, 3)).join(", ")}.`,
            `Slope from ${b.ages[0]} to ${b.ages[1]}: ${motorDec(b.log[1], 3)} − (${motorDec(b.log[0], 3)}) = ${motorDec(b.first, 3)}. From ${b.ages[1]} to ${b.ages[2]}: ${motorDec(b.second, 3)}. Bend = ${motorDec(b.second, 3)} − (${motorDec(b.first, 3)}) = ${motorDec(b.bend, 3)}; squared, ${motorDec(b.squared, 6)}.`,
            "Wiggliness adds one squared bend for every three neighbouring ages. A straight line has no bends, so its wiggliness is 0. It is the ridge penalty idea from the Tuning Shop, applied to bends.",
          ],
        };
      })(),
      run: (ctx) => formulaBuild(ctx, ep16s2State.formula, ep16s2Ids, { each: 260 }),
    },
  ],
};
