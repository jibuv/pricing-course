/**
 * scenes_c.js — episode 5, decision 2 and scenes 5–6: the learner slides λ to
 * find where the tangent lies flat; the algebra λ̂ = N/E; then two factors,
 * where each slope set to zero becomes a balance equation.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorGrid } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fNum, fFrac, fSub, fParen, fBigOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep05Hill, ep05Slope, ep05Scale, ep05HatOver } from "./ep05_world.js";

const ep05Bk2 = bibleFigures.ep05.book;
const ep05Raw2 = bibleFigures.tiny.raw;
const ep05N2 = motorNum(ep05Bk2.claims);
const ep05E2 = motorNum(ep05Bk2.exposure);
const ep05Hat = motorDec(ep05Bk2.hat_shown, 4);

/* --------------------------------------------------------- decision 2 */

const ep05d2State = { hill: null, group: null, guide: null };

function ep05d2Guide(lam) {
  const m = Math.round(ep05Slope(lam));
  if (m > 0) return "still climbing: move right";
  if (m < 0) return "going downhill: move left";
  return "flat: the top of the hill";
}

function ep05d2Setup(ctx) {
  ep05d2State.hill = ep05Hill(ctx, ctx.root, { x: 300, y: 500, width: 1000, height: 360 });
  ep05d2State.hill.showCurve();
  ep05d2State.hill.at(ep05Bk2.stops[0].lam);
  ep05d2State.guide = sceneText(ctx, ctx.root, ep05d2Guide(ep05Bk2.stops[0].lam), ep05d2State.hill.axes.sx(0.105), 470, { anchor: "middle", tone: "prompt", size: 28 });
  ep05d2State.group = ctx.el("g", {});
}

export const ep05Decision2 = {
  id: "ep05-d2",
  title: "Find the top",
  kind: "decision",
  setup: ep05d2Setup,
  beats: [
    { caption: "Your call. Move λ along the curve and watch the tangent line. Find the point where its slope is exactly zero.", run: (ctx) => ctx.wait(400) },
    {
      caption: "Drag the handle, or use the arrow keys, until the tangent lies flat at the top of the hill.",
      run: async (ctx) => {
        ep05d2State.group.replaceChildren();
        const stops = ep05Bk2.stops.map((s) => s.lam);
        await ctx.ask({
          type: "slider", root: ep05d2State.group, prompt: "Move λ to the top",
          x1: ep05d2State.hill.axes.sx(stops[0]), x2: ep05d2State.hill.axes.sx(stops[stops.length - 1]), y: 665,
          min: stops[0], max: stops[stops.length - 1], step: 0, value: stops[0], stops,
          format: (v) => `λ = ${motorDec(v, 4)}`,
          onChange: (v) => {
            ep05d2State.hill.at(v);
            ep05d2State.guide.textContent = ep05d2Guide(v);
          },
          until: (v) => Math.abs(v - ep05Bk2.hat) < 1e-9,
        });
      },
    },
    {
      caption: `At λ = ${ep05Hat} the tangent is flat: slope 0, height ℓ = ${motorDec(ep05Bk2.ll_hat, 1)}. Any other λ makes the Tiny Motor Book's record less likely.`,
      more: {
        title: "What the slider showed",
        text: [
          `Slope = ${ep05N2}/λ − ${ep05E2}. At λ = 0.10: ${ep05N2} ÷ 0.10 = ${motorNum(ep05Bk2.claims / 0.1)}, minus ${ep05E2} gives +${motorNum(ep05Bk2.claims / 0.1 - ep05Bk2.exposure)}: still climbing. At λ = 0.11: ${ep05N2} ÷ 0.11 = ${motorNum(ep05Bk2.claims / 0.11, 1)}, minus ${ep05E2} gives ${motorNum(ep05Bk2.claims / 0.11 - ep05Bk2.exposure, 1)}: already falling.`,
          `So the top lies between 0.10 and 0.11. The stop marked ${ep05Hat} is exactly ${ep05N2} ÷ ${ep05E2} (shown rounded); there ${ep05N2} ÷ λ is exactly ${ep05E2} and the slope is 0.`,
        ],
      },
      run: async (ctx) => {
        ep05d2State.hill.at(ep05Bk2.hat);
        ep05d2State.guide.textContent = ep05d2Guide(ep05Bk2.hat);
        await ctx.animate(ep05d2State.hill.dot, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 900 });
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep05s5State = { lines: [], general: null };

function ep05s5Setup(ctx) {
  const rows = [
    fRow([fFrac(fNum(ep05N2, { tone: "claims" }), fVar("λ")), fOp("−"), fNum(ep05E2, { tone: "exposure" }), fOp("="), fNum("0")]),
    fRow([fFrac(fNum(ep05N2, { tone: "claims" }), fVar("λ")), fOp("="), fNum(ep05E2, { tone: "exposure" })]),
    fRow([fNum(ep05N2, { tone: "claims" }), fOp("="), fNum(ep05E2, { tone: "exposure" }), fVar("λ")]),
    fRow([fVar("λ", { id: "hat-a", tone: "model" }), fOp("="), fFrac(fNum(ep05N2, { tone: "claims" }), fNum(ep05E2, { tone: "exposure" })), fOp("="), fNum(ep05Hat, { tone: "model" })]),
  ];
  ep05s5State.lines = rows.map((row, i) => {
    const d = formulaDraw(ctx, row, { x: 800, y: 150 + i * 135, size: 48, align: "centre" });
    ep05HatOver(ctx, d, "hat-a");
    d.group.style.opacity = "0";
    return d;
  });
  ep05s5State.general = formulaDraw(ctx, fRow([fText("In general:\u00A0\u00A0"), fVar("λ", { id: "hat-b", tone: "model" }), fOp("="), fFrac(fVar("N", { tone: "claims" }), fVar("E", { tone: "exposure" }))]),
    { x: 800, y: 660, size: 40, align: "centre" });
  ep05HatOver(ctx, ep05s5State.general, "hat-b");
  ep05s5State.general.group.style.opacity = "0";
}

export const ep05Scene5 = {
  id: "ep05-s5",
  title: "The obvious answer, proved",
  kind: "film",
  setup: ep05s5Setup,
  beats: [
    {
      caption: `Now solve it by algebra. Set the slope to zero, add ${ep05E2} to both sides, then multiply both sides by λ: ${ep05N2} = ${ep05E2}λ.`,
      run: async (ctx) => {
        for (const d of ep05s5State.lines.slice(0, 3)) await sceneFadeIn(ctx, d.group, 500);
      },
    },
    {
      caption: `Divide by ${ep05E2}: λ̂ = ${ep05N2} ÷ ${ep05E2} = ${ep05Hat}. The hat marks the best estimate. Claims ÷ exposure, the frequency from episode 1, is the maximum likelihood answer.`,
      more: {
        title: "The general proof, in letters",
        text: [
          "With N claims in E car-years, the log-likelihood is ℓ(λ) = N ln λ − λE.",
          "Its slope, by the two rules: N × 1/λ − E = N/λ − E.",
          "Set the slope to 0: N/λ = E. Multiply both sides by λ: N = Eλ. Divide both sides by E: λ̂ = N/E.",
          "To check it is a top and not a bottom: for λ below N/E the slope is positive (climbing), and above it negative (falling). So N/E is the highest point.",
          "This is reassuring. The frequency everyone already used, claims divided by exposure, is not just a sensible guess: it is the number that makes the observed claims most probable under the Poisson model.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep05s5State.lines[3].group, 600);
        await sceneFadeIn(ctx, ep05s5State.general.group, 500);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 6 */

const ep05s6State = { grid: null, sum: null, slope: null, young: null, eqs: [], scales: [], youngEq: null };
const ep05X6 = ep05Raw2.cells.map((c) => motorNum(c.exposure));
const ep05N6 = ep05Raw2.cells.map((c) => c.claims);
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
    const c = ep05Raw2.cells[i];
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
    const n = cells.map((k) => ep05Raw2.cells[k].claims);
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
          `The slope for the base b gives: all ${ep05N2} actual claims = μ₁ + μ₂ + μ₃ + μ₄. Take away the young equation and the older drivers balance too. The slope for s gives the sports balance; take it from the total and standard cars balance.`,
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
