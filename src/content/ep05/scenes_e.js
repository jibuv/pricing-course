/**
 * scenes_e.js — episode 5, scene 6: with two factors, each slope set to zero
 * becomes a balance equation; every level of every factor balances.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorGrid } from "../shared/motor_chart.js";
import { motorNum } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fNum, fFrac, fSub, fParen, fBigOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { ep05Scale } from "./ep05_world.js";

const ep05Raw2x6 = bibleFigures.tiny.raw;
const ep05N2x6 = motorNum(ep05Raw2x6.total.claims);

/* ------------------------------------------------------------ scene 6 */

const ep05s6State = { grid: null, sum: null, slope: null, young: null, eqs: [], scales: [], youngEq: null };
const ep05X6 = ep05Raw2x6.cells.map((c) => motorNum(c.exposure));
const ep05N6 = ep05Raw2x6.cells.map((c) => c.claims);
const ep05Young6 = ep05N6[2] + ep05N6[3];
const ep05Cells6 = [
  [0, 0, `μ₁ = ${ep05X6[0]} × b`], [0, 1, `μ₂ = ${ep05X6[1]} × b × s`], [1, 0, `μ₃ = ${ep05X6[2]} × b × y`], [1, 1, `μ₄ = ${ep05X6[3]} × b × y × s`],
];
const ep05Margin6 = [
  ["Older", [0, 1], [1, 2]], ["Young", [2, 3], [3, 4]], ["Standard", [0, 2], [1, 3]], ["Sports", [1, 3], [2, 4]],
];

function ep05s6Setup(ctx) {
  ep05s6State.grid = motorGrid(ctx, ctx.root, { x: 330, y: 110, cell: [380, 120], gap: 18 });
  ep05Cells6.forEach(([a, b, text], i) => {
    const c = ep05Raw2x6.cells[i];
    ep05s6State.grid.fill(a, b, [`n = ${c.claims} claims`, text], "claims");
  });
  ep05s6State.sum = formulaDraw(ctx, fRow([
    fVar("ℓ", { tone: "cost" }), fOp("="),
    fBigOp("Σ", fText("4 cells"), null, fParen(fRow([fVar("n", { tone: "claims" }), fText("\u00A0ln\u00A0"), fVar("μ", { tone: "model" }), fOp("−"), fVar("μ", { tone: "model" })]))),
  ]), { x: 800, y: 470, size: 44, align: "centre" });
  ep05s6State.slope = formulaDraw(ctx, fRow([
    fText("slope for\u00A0"), fVar("y"), fOp("="),
    fFrac(fRow([fNum(String(ep05N6[2]), { tone: "claims" }), fOp("+"), fNum(String(ep05N6[3]), { tone: "claims" }), fOp("−"), fSub(fVar("μ"), fNum("3"), { tone: "model" }), fOp("−"), fSub(fVar("μ"), fNum("4"), { tone: "model" })]), fVar("y")),
  ]), { x: 800, y: 600, size: 42, align: "centre" });
  ep05s6State.slope.group.style.opacity = "0";
  ep05s6State.youngEq = sceneText(ctx, ctx.root, `${ep05N6[2]} + ${ep05N6[3]} = μ₃ + μ₄`, 800, 200, { anchor: "middle", size: 48, tone: "prompt" });
  ep05s6State.young = ep05Scale(ctx, ctx.root, 800, 560, { label: "Young drivers", places: 0, scale: 1.1 });
  ep05s6State.young.set(ep05Young6, ep05Young6);
  ep05s6State.scales = ep05Margin6.map(([label], i) => {
    const s = ep05Scale(ctx, ctx.root, 260 + i * 360, 600, { label, places: 0, scale: 0.85 });
    const actual = bibleFigures.tiny.fit.margins[i].actual;
    s.set(actual, actual);
    s.group.style.opacity = "0";
    return s;
  });
  ep05s6State.eqs = ep05Margin6.map(([, cells, mus], i) => {
    const n = cells.map((k) => ep05Raw2x6.cells[k].claims);
    const t = sceneText(ctx, ctx.root, `${n[0]} + ${n[1]} = μ${"₀₁₂₃₄"[mus[0]]} + μ${"₀₁₂₃₄"[mus[1]]}`, 260 + i * 360, 230, { anchor: "middle", size: 32, tone: "prompt" });
    t.style.opacity = "0";
    return t;
  });
  for (const n of [ep05s6State.young.group, ep05s6State.youngEq]) n.style.opacity = "0";
}

export const ep05Scene6 = {
  id: "ep05-s6",
  title: "Two factors: the balance equations",
  kind: "film",
  setup: ep05s6Setup,
  beats: [
    {
      caption: "With two factors, each cell has its own predicted claims μ: exposure × base b × its factors. The log-likelihood adds up n ln μ − μ over the four cells.",
      more: {
        title: "One cell's log-likelihood",
        text: [
          `b is the base frequency (older drivers, standard cars), y the young factor and s the sports factor. A cell's predicted claims μ is its exposure times its frequency, for example μ₄ = ${ep05X6[3]} × b × y × s.`,
          "A cell is many car-years added together, and Poisson counts add: the cell's claims are Poisson with mean μ. So its chance of n claims is e^−μ μ^n ÷ n!.",
          "Its log is n ln μ − μ − ln n!. The last part is a fixed number (it has no b, y or s in it), so it never moves the top and we drop it. Cells are independent, so the log-likelihood adds the four cells.",
        ],
      },
      run: (ctx) => ctx.wait(800),
    },
    {
      caption: `Three numbers now, so three slopes. Take the young factor y. Only the two young cells contain it, and their slope is (${ep05N6[2]} + ${ep05N6[3]} − μ₃ − μ₄) ÷ y.`,
      more: {
        title: "The slope for y, with no step skipped",
        text: [
          `Young, standard cell: ln μ₃ = ln ${ep05X6[2]} + ln b + ln y (a log of a product is a sum of logs). Only ln y changes when y moves; the rest are fixed numbers with slope 0.`,
          `So the slope of ${ep05N6[2]} × ln μ₃ is ${ep05N6[2]} × 1/y = ${ep05N6[2]}/y (rule one).`,
          `μ₃ = (${ep05X6[2]} × b) × y is a fixed number times y, so its slope is ${ep05X6[2]} × b (rule two), which is μ₃ ÷ y.`,
          `The young, sports cell works the same way: ${ep05N6[3]}/y and μ₄/y. The older cells have no y, so their slope is 0.`,
          `Adding: slope = ${ep05N6[2]}/y − μ₃/y + ${ep05N6[3]}/y − μ₄/y = (${ep05N6[2]} + ${ep05N6[3]} − μ₃ − μ₄) ÷ y.`,
        ],
      },
      run: async (ctx) => {
        for (const [a, b] of [[1, 0], [1, 1]]) ctx.animate(ep05s6State.grid.boxes[a][b], [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 900 });
        await sceneFadeIn(ctx, ep05s6State.slope.group, 600);
      },
    },
    {
      caption: `Set it to zero: ${ep05N6[2]} + ${ep05N6[3]} = μ₃ + μ₄. Young drivers' predicted claims must add up to their ${ep05Young6} actual claims. The scale must balance.`,
      run: async (ctx) => {
        for (const n of [ep05s6State.grid.group, ep05s6State.sum.group, ep05s6State.slope.group]) await sceneFadeOut(ctx, n, 250);
        await sceneFadeIn(ctx, ep05s6State.youngEq, 400);
        await sceneFadeIn(ctx, ep05s6State.young.group, 600);
      },
    },
    {
      caption: "The same works for every level of every factor: actual total = predicted total. This is the balance property. Actuaries know it as Bailey's minimum bias method.",
      more: {
        title: "Balance property and minimum bias",
        text: [
          `The slope for the base b gives: all ${ep05N2x6} actual claims = μ₁ + μ₂ + μ₃ + μ₄. Take away the young equation and the older drivers balance too. The slope for s gives the sports balance; take it from the total and standard cars balance.`,
          "So a Poisson model with a log link, fitted by maximum likelihood, always reproduces the actual claims for each level of each factor. This is the balance property.",
          "Long before computers, the actuary Bailey proposed choosing factors so that no level is over- or under-charged in total: minimum bias. His equations are exactly these.",
          "Notice what they add up: totals of claims and totals of predictions, never averages of cell frequencies. The episode 1 rule, add tops and bottoms, never average ratios, is built into the maths.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep05s6State.young.group, 250);
        await sceneFadeOut(ctx, ep05s6State.youngEq, 200);
        for (let i = 0; i < 4; i += 1) {
          await sceneFadeIn(ctx, ep05s6State.scales[i].group, 300);
          await sceneFadeIn(ctx, ep05s6State.eqs[i], 200);
        }
      },
    },
  ],
};
