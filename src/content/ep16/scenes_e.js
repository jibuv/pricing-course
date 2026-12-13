/**
 * scenes_e.js — episode 16, scenes 6 and 7: boosting against the GLM on real
 * data (the Lab's guide 10), what better ranking costs, boosting as a scout
 * for the GLM; then SHAP: one prediction of the Tiny Motor Book's model
 * built up by adding what is known, in both orders.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut, scenePill } from "../shared/scene_draw.js";
import { motorBars } from "../shared/motor_chart.js";
import { motorCard, motorArrow, motorCar, motorPerson } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep16F } from "./ep16_world.js";

const ep16Lab = ep16F.lab;
const ep16Fre = bibleFigures.fremtpl2;
const ep16Sh = ep16F.shapley;

/** A Shapley share: one decimal when that is exact, else two. */
export const ep16Share = (v) => motorDec(v, Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? 1 : 2);

/**
 * The four predictions as a diamond: nothing known (bottom), young only (left),
 * sports only (right), both (top); arrows carry what each addition adds.
 *
 * @returns {{group: Element, boxes: Element[], left: Element, right: Element}} Boxes in order none, young, sports, both; the two paths.
 */
export function ep16Lattice(ctx, parent, top, gap) {
  const group = ctx.el("g", {}, parent);
  const spots = [[800, top + 2 * gap, "Nothing known", ep16Sh.average, "muted"], [430, top + gap, "Young only", ep16Sh.age_only, "claims"],
    [1170, top + gap, "Sports only", ep16Sh.body_only, "cost"], [800, top, "Young and sports", ep16Sh.both, "model"]];
  const boxes = spots.map(([x, y, label, v, tone]) => {
    const g = ctx.el("g", { transform: `translate(${x} ${y})` }, group);
    ctx.el("rect", { x: -160, y: -44, width: 320, height: 88, rx: 16, style: `fill: rgba(255,244,214,0.08); stroke: var(--tone-${tone}); stroke-width: 3` }, g);
    sceneText(ctx, g, label, 0, -10, { anchor: "middle", cls: "scene-small" });
    sceneText(ctx, g, motorDec(v, 1), 0, 28, { anchor: "middle", size: 32, tone });
    return g;
  });
  const path = (a, b, c, t1, t2, tone1, tone2, side) => {
    const g = ctx.el("g", {}, group);
    motorArrow(ctx, g, a[0], a[1] - 46, b[0] + side * 60, b[1] + 46, tone1);
    motorArrow(ctx, g, b[0] + side * 60, b[1] - 46, c[0] + side * 40, c[1] + 46, tone2);
    sceneText(ctx, g, t1, (a[0] + b[0]) / 2 + side * 70, (a[1] + b[1]) / 2 + 30, { anchor: "middle", size: 30, tone: tone1 });
    sceneText(ctx, g, t2, (b[0] + c[0]) / 2 + side * 70, (b[1] + c[1]) / 2 - 10, { anchor: "middle", size: 30, tone: tone2 });
    g.style.opacity = "0";
    return g;
  };
  const xy = spots.map(([x, y]) => [x, y]);
  const left = path(xy[0], xy[1], xy[3], `age +${motorDec(ep16Sh.age_first, 1)}`, `sports +${motorDec(ep16Sh.body_second, 1)}`, "claims", "cost", -1);
  const right = path(xy[0], xy[2], xy[3], `sports +${motorDec(ep16Sh.body_first, 1)}`, `age +${motorDec(ep16Sh.age_second, 1)}`, "cost", "claims", 1);
  return { group, boxes, left, right };
}

/* ------------------------------------------------------------ scene 6 */

const ep16s6State = { bars: null, glm: null, box: null, scout: null };

function ep16s6Setup(ctx) {
  ep16s6State.bars = motorBars(ctx, ctx.root, {
    x: 560, y: 200, width: 640, step: 110, max: 0.35,
    rows: [{ label: "GLM", value: ep16Fre.test_gini, text: `Gini ${motorDec(ep16Fre.test_gini, 3)}`, tone: "model" },
      { label: "Gradient boosting", value: ep16Lab.boosting, text: `Gini ${motorDec(ep16Lab.boosting, 3)}`, tone: "sun" }],
  });
  ep16s6State.glm = motorCard(ctx, ctx.root, 140, 380, {
    width: 520, title: "GLM: a short table", tone: "model", size: 26,
    lines: ["Base frequency", "× one factor per level", "Anyone can check a price"],
  }).group;
  ep16s6State.box = ctx.el("g", {});
  ctx.el("rect", { x: 900, y: 380, width: 560, height: 250, rx: 18, style: "fill: #0A1A24; stroke: var(--tone-sun); stroke-width: 3" }, ep16s6State.box);
  sceneText(ctx, ep16s6State.box, "Boosting: hundreds of trees", 1180, 430, { anchor: "middle", tone: "sun" });
  for (let i = 0; i < 24; i += 1) {
    const x = 950 + (i % 8) * 65;
    const y = 470 + Math.floor(i / 8) * 50;
    ctx.el("path", { d: `M${x} ${y} L${x - 18} ${y + 30} L${x + 18} ${y + 30} Z`, style: "fill: var(--tone-sun); opacity: 0.5" }, ep16s6State.box);
  }
  for (const n of [ep16s6State.glm, ep16s6State.box]) n.style.opacity = "0";
  ep16s6State.scout = ctx.el("g", {});
  scenePill(ctx, ep16s6State.scout, "Boosting finds young × sports", 800, 360, { size: 28, tone: "sun" });
  motorArrow(ctx, ep16s6State.scout, 800, 400, 800, 480, "prompt");
  scenePill(ctx, ep16s6State.scout, "Test it, then add it to the GLM", 800, 530, { size: 28, tone: "model" });
  ep16s6State.scout.style.opacity = "0";
}

export const ep16Scene6 = {
  id: "ep16-s6",
  title: "Better ranking, harder to explain",
  kind: "film",
  setup: ep16s6Setup,
  beats: [
    {
      caption: `On real data: the Lab's guide 10 boosts freMTPL2, a French book of ${motorNum(ep16Fre.rows)} policies. On the test policies its Gini is ${motorDec(ep16Lab.boosting, 3)}, against the GLM's ${motorDec(ep16Fre.test_gini, 3)}.`,
      more: {
        title: "Reading the comparison",
        text: [
          "From the Inspection Bay: the Gini measures how well a model ranks risks, from 0 (no better than random) upwards. It is measured on test policies the model never saw.",
          `Both models were fitted on the same ${motorNum(ep16Fre.train_rows)} training policies of freMTPL2 and scored on the same ${motorNum(ep16Fre.test_rows)} test policies. Boosting: ${motorDec(ep16Lab.boosting, 3)}. GLM: ${motorDec(ep16Fre.test_gini, 3)}. Gap: ${motorDec(ep16Lab.boosting, 3)} − ${motorDec(ep16Fre.test_gini, 3)} = ${motorDec(ep16Lab.gain, 3)}, about ${motorDec(ep16Lab.gain_pct, 0)}% higher.`,
          "Better ranking means the high-risk drivers are picked out more sharply, so prices can follow risk more closely. You can run both models yourself in the Lab.",
        ],
      },
      run: (ctx) => ep16s6State.bars.grow(900),
    },
    {
      caption: "Better ranking has a price. A GLM is a short table of factors. Boosting is hundreds of trees, and nobody can read off why one driver pays more.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep16s6State.glm, 500);
        await sceneFadeIn(ctx, ep16s6State.box, 500);
      },
    },
    {
      caption: "Tariffs and rate filings are written as factor tables a regulator can check. So many insurers keep the GLM as the price and use boosting as a scout.",
      more: {
        title: "Why the table still matters",
        text: [
          "At the Regulator's Gate, prices had to be filed and explained. A factor table shows every customer's price as a product anyone can redo, and makes it easy to check that no factor is a stand-in for something forbidden.",
          "Underwriters and sales teams also work from tables: they can quote by hand and see what a change will do. A tree model gives none of that without extra tools.",
        ],
      },
      run: (ctx) => ctx.animate(ep16s6State.glm, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 900 }),
    },
    {
      caption: "The scout points to what the GLM missed, such as young × sports. The actuary tests it, and if it earns its place, adds it to the GLM as an interaction.",
      more: `How the scouting works: fit both models, then look where boosting's predictions differ most from the GLM's. Group those drivers by their factors and look for a pattern, often with SHAP, coming next. Then write the pattern into the GLM as an interaction and test it with the likelihood ratio test from the Test Track. That is just what the Tuning Shop did for young × sports: a deviance drop of ${motorDec(bibleFigures.ep11.interaction.deviance_drop, 2)} on 1 degree of freedom.`,
      run: async (ctx) => {
        for (const n of [ep16s6State.bars.group, ep16s6State.glm, ep16s6State.box]) await sceneFadeOut(ctx, n, 250);
        await sceneFadeIn(ctx, ep16s6State.scout, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 7 */

const ep16s7State = { intro: null, lattice: null };

function ep16s7Setup(ctx) {
  ep16s7State.intro = ctx.el("g", {});
  motorPerson(ctx, ep16s7State.intro, 420, 470, { tone: "claims", scale: 1, label: "young driver" });
  motorCar(ctx, ep16s7State.intro, 680, 470, { body: "sports", tone: "cost", scale: 1 });
  sceneText(ctx, ep16s7State.intro, `Predicted: ${motorDec(ep16Sh.both, 1)}`, 1150, 330, { anchor: "middle", size: 40, tone: "model" });
  sceneText(ctx, ep16s7State.intro, `Average driver: ${motorDec(ep16Sh.average, 1)}`, 1150, 400, { anchor: "middle", size: 34, tone: "muted" });
  sceneText(ctx, ep16s7State.intro, `Gap to share out: ${motorDec(ep16Sh.gap, 1)}`, 1150, 470, { anchor: "middle", size: 34, tone: "prompt" });
  sceneText(ctx, ep16s7State.intro, "claims per 1,000 car-years", 1150, 530, { anchor: "middle", cls: "scene-small" });
  ep16s7State.intro.style.opacity = "0";
  ep16s7State.lattice = ep16Lattice(ctx, ctx.root, 120, 200);
  ep16s7State.lattice.group.style.opacity = "0";
}

export const ep16Scene7 = {
  id: "ep16-s7",
  title: "Sharing a prediction: SHAP",
  kind: "film",
  setup: ep16s7Setup,
  beats: [
    {
      caption: "A tree model still has to explain one price. SHAP shares a prediction out among the variables, using Shapley values from the mathematics of sharing fairly.",
      more: {
        title: "SHAP and Shapley",
        text: [
          "SHAP stands for SHapley Additive exPlanations. It splits one prediction into an amount per variable, so that the amounts add up to the gap between this prediction and the average one.",
          "The rule comes from game theory, the mathematics of how a team should share a prize fairly when its players contribute different amounts; the shares are named Shapley values after the mathematician who found it. Here the players are the variables and the prize is the gap.",
          "It works with any model, GLM or boosting. We use the Tiny Motor Book's GLM, where you can check every number by hand.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep16s7State.intro, 600),
    },
    {
      caption: `The Tiny Book model, per 1,000 car-years. Knowing nothing: ${motorDec(ep16Sh.average, 1)}. Young only: ${motorDec(ep16Sh.age_only, 1)}. Sports only: ${motorDec(ep16Sh.body_only, 1)}. Young and sports: ${motorDec(ep16Sh.both, 1)}.`,
      more: (() => {
        const c = ep16Sh.cells;
        const e = ep16Sh.exposure;
        return {
          title: "Where the four numbers come from",
          text: [
            `The model's frequencies per 1,000 car-years: older standard ${motorDec(c.older_standard, 1)}, older sports ${motorDec(c.older_sports, 1)}, young standard ${motorDec(c.young_standard, 1)}, young sports ${motorDec(c.young_sports, 1)} (base × factors, as at the Balance Scales).`,
            `Knowing only "young", average over young drivers, weighted by car-years: (${motorDec(c.young_standard, 1)} × ${e.young_standard} + ${motorDec(c.young_sports, 1)} × ${e.young_sports}) ÷ ${e.young_standard + e.young_sports} = ${motorDec(ep16Sh.age_only, 1)}.`,
            `Only "sports": (${motorDec(c.older_sports, 1)} × ${e.older_sports} + ${motorDec(c.young_sports, 1)} × ${e.young_sports}) ÷ ${e.older_sports + e.young_sports} = ${motorDec(ep16Sh.body_only, 1)}. Nothing known: all four cells, weighted, ÷ ${motorNum(e.older_standard + e.older_sports + e.young_standard + e.young_sports)} = ${motorDec(ep16Sh.average, 1)}.`,
          ],
        };
      })(),
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep16s7State.intro, 300);
        await sceneFadeIn(ctx, ep16s7State.lattice.group, 600);
      },
    },
    {
      caption: `Add age first: +${motorDec(ep16Sh.age_first, 1)}, then sports +${motorDec(ep16Sh.body_second, 1)}. Add sports first: +${motorDec(ep16Sh.body_first, 1)}, then age +${motorDec(ep16Sh.age_second, 1)}. Each share depends on the order.`,
      more: `Age first: ${motorDec(ep16Sh.age_only, 1)} − ${motorDec(ep16Sh.average, 1)} = ${motorDec(ep16Sh.age_first, 1)}; then sports: ${motorDec(ep16Sh.both, 1)} − ${motorDec(ep16Sh.age_only, 1)} = ${motorDec(ep16Sh.body_second, 1)}. Sports first: ${motorDec(ep16Sh.body_only, 1)} − ${motorDec(ep16Sh.average, 1)} = ${motorDec(ep16Sh.body_first, 1)}; then age: ${motorDec(ep16Sh.both, 1)} − ${motorDec(ep16Sh.body_only, 1)} = ${motorDec(ep16Sh.age_second, 1)}. Each variable adds more when it comes first, because young drivers own more sports cars: knowing one tells you a little about the other.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep16s7State.lattice.left, 500);
        await sceneFadeIn(ctx, ep16s7State.lattice.right, 500);
      },
    },
  ],
};
