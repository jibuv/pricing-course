/**
 * scenes_b.js — episode 16, decision 1 and scene 3: the learner sets the
 * GAM's stiffness by watching next year's deviance; then a decision tree is
 * grown on the Small Motor Book's own-damage claims, split by split, each
 * split chosen by the largest drop in deviance.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorBars } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fVar, fSub, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep16F, ep16AgeChart, ep16Node, ep16Question, ep16Grow, ep16NodeLines } from "./ep16_world.js";

const ep16GamD1 = ep16F.gam;
const ep16BestD1 = ep16GamD1.fits[ep16GamD1.best];
const ep16Lam = (v) => motorNum(v);
const ep16Tr = ep16F.tree;
const ep16Bh = ep16Tr.by_hand;

/* --------------------------------------------------------- decision 1 */

const ep16d1State = { chart: null, curve: null, truth: null, slider: null, read: [], note: null };

function ep16d1Draw(i) {
  const f = ep16GamD1.fits[i];
  const { sx, sy } = ep16d1State.chart;
  ep16d1State.curve.setAttribute("points", ep16GamD1.ages.map((a, k) => `${sx(a)},${sy(f.curve[k])}`).join(" "));
  ep16d1State.read[0].textContent = `λ = ${ep16Lam(f.lam)}`;
  ep16d1State.read[1].textContent = `This year: ${motorDec(f.deviance, 1)}`;
  ep16d1State.read[2].textContent = `Next year: ${motorDec(f.next_year, 1)}`;
  const words = ["Chases every dot", "Still wobbly", "Smooth, still bends", "Too stiff", "Almost a straight line"];
  ep16d1State.note.textContent = words[i];
}

function ep16d1Setup(ctx) {
  ep16d1State.chart = ep16AgeChart(ctx, ctx.root, { x: 200, y: 470, width: 960, height: 350, xlabel: "" });
  ep16d1State.curve = ep16d1State.chart.line(ep16GamD1.fits[0].curve, "model", 6);
  ep16d1State.truth = ep16d1State.chart.line(ep16GamD1.truth, "sun", 4);
  ep16d1State.truth.style.strokeDasharray = "12 10";
  ep16d1State.truth.style.opacity = "0";
  sceneText(ctx, ctx.root, "Deviance", 1240, 160, { cls: "scene-small" });
  ep16d1State.read = [
    sceneText(ctx, ctx.root, "", 1240, 220, { size: 34, tone: "sun" }),
    sceneText(ctx, ctx.root, "", 1240, 290, { size: 30, tone: "claims" }),
    sceneText(ctx, ctx.root, "", 1240, 350, { size: 30, tone: "right" }),
  ];
  ep16d1State.note = sceneText(ctx, ctx.root, "", 1240, 420, { cls: "scene-small", tone: "model" });
  ep16d1State.slider = ctx.el("g", {});
  ep16d1Draw(0);
}

export const ep16Decision1 = {
  id: "ep16-d1",
  title: "How stiff?",
  kind: "decision",
  setup: ep16d1Setup,
  beats: [
    {
      caption: "Your call. With λ tiny, the curve chases every dot; with λ huge, it is forced almost straight. Next year's claims, which the curve never saw, will judge.",
      more: {
        title: "Two deviances",
        text: [
          "This year is the data the curve was fitted to. Next year is a second invented year from the same true curve: same drivers, fresh luck.",
          "A curve that copies this year's noise scores well on this year and badly on next year, because next year's noise falls elsewhere. That is overfitting, from the Inspection Bay, and next year is out-of-sample data.",
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Move λ from 1 to 100 million. Stop where the deviance on next year's claims is lowest.",
      run: async (ctx) => {
        ep16d1State.slider.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep16d1State.slider, prompt: "Stiffness λ", x1: 300, x2: 1300, y: 600, min: 0, max: ep16GamD1.lambdas.length - 1, step: 1, value: 0,
          stops: ep16GamD1.lambdas.map((lam, i) => ({ value: i, label: ["1", "100", "10 thousand", "1 million", "100 million"][i] })),
          format: (i) => `λ = ${ep16Lam(ep16GamD1.lambdas[i])}`, onChange: (i) => ep16d1Draw(i), until: (v) => v === ep16GamD1.best,
        });
      },
    },
    {
      caption: `λ = ${ep16Lam(ep16BestD1.lam)} wins: next year's deviance ${motorDec(ep16BestD1.next_year, 1)}, against ${motorDec(ep16GamD1.fits[0].next_year, 1)} for the wiggliest curve and ${motorDec(ep16GamD1.fits[4].next_year, 1)} for the stiffest. Dashed: the true curve.`,
      more: {
        title: "Why the middle wins",
        text: [
          `This year's deviance only falls as λ shrinks: ${ep16GamD1.fits.map((f) => motorDec(f.deviance, 1)).reverse().join(", ")} from stiffest to wiggliest. At λ = 1 the curve nearly passes through every dot.`,
          `Next year's deviance falls and then rises: ${ep16GamD1.fits.map((f) => motorDec(f.next_year, 1)).join(", ")} from λ = 1 up to 100 million. Too wiggly learns this year's luck; too stiff cannot bend at the young ages.`,
          "In practice nobody waits a year: GAM software picks λ by cross-validation or a similar score, the Tuning Shop's idea. The dashed true curve, which we know only because we invented it, sits close to the winner.",
        ],
      },
      run: async (ctx) => {
        ep16d1State.slider.replaceChildren();
        ep16d1Draw(ep16GamD1.best);
        await sceneFadeIn(ctx, ep16d1State.truth, 700);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 3 */

const ep16s3State = { root: null, bars: null, words: null, nums: null, sum: null, level1: null, level2: null };
const ep16s3W = ["w-lhs", "w-eq", "w-two", "w-l", "w-plus", "w-r"];
const ep16s3N = ["n-two", "n-l", "n-plus", "n-r"];
function ep16s3Setup(ctx) {
  ep16s3State.root = ep16Node(ctx, ctx.root, 800, 120, { title: "All drivers", lines: ep16NodeLines(ep16Tr.root), tone: "claims", width: 340 });
  ep16s3State.root.style.opacity = "0";
  ep16s3State.bars = motorBars(ctx, ctx.root, {
    x: 700, y: 300, width: 560, step: 62, max: ep16Tr.candidates[0].reduction,
    rows: ep16Tr.candidates.map((c) => ({ label: ep16Question(c), value: c.reduction, text: motorDec(c.reduction, 1), tone: "model" })),
  });
  const sub = (v, s) => fSub(fVar(v), fText(s));
  ep16s3State.words = formulaDraw(ctx, fRow([
    fText("drop", { id: "w-lhs", tone: "model" }), fOp("=", { id: "w-eq" }), fRow([fNum("2"), fOp("×"), fText("[")], { id: "w-two" }),
    fRow([sub("N", "L"), fText(" ln"), fParen(fRow([sub("f", "L"), fOp("÷"), fVar("f")]))], { id: "w-l" }), fOp("+", { id: "w-plus" }),
    fRow([sub("N", "R"), fText(" ln"), fParen(fRow([sub("f", "R"), fOp("÷"), fVar("f")])), fText("]")], { id: "w-r" }),
  ]), { x: 800, y: 330, size: 42, align: "centre" });
  ep16s3State.nums = formulaDraw(ctx, fRow([
    fRow([fNum("2"), fOp("×"), fText("[")], { id: "n-two" }),
    fRow([fNum(motorNum(ep16Tr.children[0].node.claims), { tone: "claims" }), fText(" ln"), fParen(fRow([fNum(motorDec(ep16Bh.f_l, ep16Bh.places)), fOp("÷"), fNum(motorDec(ep16Bh.f, ep16Bh.places))]))], { id: "n-l" }),
    fOp("+", { id: "n-plus" }),
    fRow([fNum(motorNum(ep16Tr.children[1].node.claims), { tone: "claims" }), fText(" ln"), fParen(fRow([fNum(motorDec(ep16Bh.f_r, ep16Bh.places)), fOp("÷"), fNum(motorDec(ep16Bh.f, ep16Bh.places))])), fText("]")], { id: "n-r" }),
  ]), { x: 800, y: 450, size: 34, align: "centre" });
  formulaHide(ep16s3State.words, ep16s3W);
  formulaHide(ep16s3State.nums, ep16s3N);
  ep16s3State.sum = sceneText(ctx, ctx.root, `= 2 × (${motorDec(ep16Bh.term_l, 2)} − ${motorDec(-ep16Bh.term_r, 2)}) = 2 × ${motorDec(ep16Bh.sum, 2)} = ${motorDec(ep16Bh.total, 1)}`, 800, 560, { anchor: "middle", size: 34, tone: "model" });
  ep16s3State.sum.style.opacity = "0";
  const [c0, c1] = ep16Tr.children;
  ep16s3State.level1 = ep16Grow(ctx, ctx.root, 800, 222, ep16Tr.split, [c0.node, c1.node], [420, 1180], 340, 340);
  ep16s3State.level2 = ctx.el("g", {});
  ep16Grow(ctx, ep16s3State.level2, 420, 442, c0.split, c0.leaves, [205, 595], 565, 330).style.opacity = "1";
  ep16Grow(ctx, ep16s3State.level2, 1180, 442, c1.split, c1.leaves, [1005, 1395], 565, 330).style.opacity = "1";
  ep16s3State.level2.style.opacity = "0";
}

const ep16Leaves = () => ep16Tr.children.flatMap((c) => c.leaves.map((l) => l.frequency));

export const ep16Scene3 = {
  id: "ep16-s3",
  title: "A decision tree",
  kind: "film",
  setup: ep16s3Setup,
  beats: [
    {
      caption: `A decision tree prices by asking yes/no questions. It starts with the whole Small Motor Book: ${motorNum(ep16Tr.root.claims)} own-damage claims in ${motorNum(ep16Tr.root.exposure, 1)} car-years, frequency ${motorDec(ep16Tr.root.frequency, 4)}.`,
      more: {
        title: "What a tree is",
        text: [
          "A decision tree sorts every driver down a series of yes/no questions until they land in a final group, called a leaf. Everyone in a leaf gets the same frequency.",
          `A leaf's frequency is its claims ÷ its car-years: the maximum likelihood answer λ̂ = N ÷ E from the Balance Scales. At the start there is one group, so one frequency: ${motorNum(ep16Tr.root.claims)} ÷ ${motorNum(ep16Tr.root.exposure, 1)} = ${motorDec(ep16Tr.root.frequency, 4)}.`,
          "Own damage here means both partial repairs and total losses, as at Frequency Street.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep16s3State.root, 600),
    },
    {
      caption: "The first question? Try every way to split each factor's levels into two groups, and score each split by how much it lowers the deviance. The best split for each factor:",
      more: {
        title: "How many splits?",
        text: [
          "A factor with 4 levels can be split into two groups in 7 ways (for example 18–24 against the rest, or 18–24 and 60+ against the rest). A factor with 3 levels has 3 ways.",
          "Driver age and body type have 4 levels each; location, vehicle age and vehicle value have 3 each. So 7 + 7 + 3 + 3 + 3 = 23 candidate splits are scored, and the bars show the best one per factor.",
        ],
      },
      run: (ctx) => ep16s3State.bars.grow(900),
    },
    {
      caption: `The score is the drop in deviance, 2 × [N ln(group frequency ÷ overall frequency)] added over both groups. For driver 18–24 it is ${motorDec(ep16Bh.total, 1)}.`,
      more: {
        title: "Where the score comes from",
        text: [
          "From the Test Track, the deviance for claim counts adds 2 × [y ln(y ÷ μ) − (y − μ)] over the data. With one frequency per group, each group's fitted claims add up to its actual claims, so the (y − μ) parts cancel and the drop from splitting is 2 × [N_L ln(f_L ÷ f) + N_R ln(f_R ÷ f)].",
          `Frequencies per 1,000 car-years: all ${motorDec(ep16Bh.f, ep16Bh.places)}, young ${motorDec(ep16Bh.f_l, ep16Bh.places)}, the rest ${motorDec(ep16Bh.f_r, ep16Bh.places)}. ln(${motorDec(ep16Bh.f_l, ep16Bh.places)} ÷ ${motorDec(ep16Bh.f, ep16Bh.places)}) = ${motorDec(ep16Bh.ln_l, 5)}; × ${ep16Tr.children[0].node.claims} = ${motorDec(ep16Bh.term_l, 2)}.`,
          `ln(${motorDec(ep16Bh.f_r, ep16Bh.places)} ÷ ${motorDec(ep16Bh.f, ep16Bh.places)}) = ${motorDec(ep16Bh.ln_r, 5)}; × ${motorNum(ep16Tr.children[1].node.claims)} = ${motorDec(ep16Bh.term_r, 2)}. Sum ${motorDec(ep16Bh.sum, 2)}; doubled, ${motorDec(ep16Bh.total, 1)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep16s3State.bars.group, 300);
        await formulaBuild(ctx, ep16s3State.words, ep16s3W, { each: 260 });
        await formulaBuild(ctx, ep16s3State.nums, ep16s3N, { each: 260 });
        await sceneFadeIn(ctx, ep16s3State.sum, 400);
      },
    },
    {
      caption: `Driver 18–24 wins by far: ${motorDec(ep16Tr.candidates[0].reduction, 1)}, against ${motorDec(ep16Tr.candidates[1].reduction, 1)} for the next best. The tree splits there, then asks again inside each branch.`,
      run: async (ctx) => {
        for (const n of [ep16s3State.words.group, ep16s3State.nums.group, ep16s3State.sum]) n.style.opacity = "0";
        await sceneFadeIn(ctx, ep16s3State.level1, 700);
      },
    },
    {
      caption: `Inside young drivers, sports car wins (${motorDec(ep16Tr.children[0].split.reduction, 1)}); inside the rest, metro (${motorDec(ep16Tr.children[1].split.reduction, 1)}). Four leaves, four prices, from ${motorDec(Math.min(...ep16Leaves()), 4)} to ${motorDec(Math.max(...ep16Leaves()), 4)}.`,
      more: {
        title: "The second level, and why stop",
        text: [
          `Each branch runs the same search on its own drivers. Young drivers: ${ep16Tr.children[0].candidates.map((c) => `${ep16Question(c)} ${motorDec(c.reduction, 1)}`).join(", ")}.`,
          `The rest: ${ep16Tr.children[1].candidates.map((c) => `${ep16Question(c)} ${motorDec(c.reduction, 1)}`).join(", ")}.`,
          `Every split makes the leaves smaller: young drivers in sports cars have only ${motorNum(ep16Tr.children[0].leaves[1].exposure, 1)} car-years. Grow too deep and leaves follow noise, so trees are kept shallow or checked on unseen data.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep16s3State.level2, 700),
    },
  ],
};
