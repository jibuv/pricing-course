/**
 * scenes_b.js — episode 3, scenes 2 and 3: the number e found by growing €1 in
 * ever smaller steps, exp and ln as a pair, the two rules that make powers and
 * logs add; then factorials and the Poisson distribution worked at λ = 0.1.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut, scenePill } from "../shared/scene_draw.js";
import { motorBars } from "../shared/motor_chart.js";
import { motorArrow } from "../shared/motor_objects.js";
import { motorDec, motorNum } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fVar, fSup, fFrac, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep03LiveBars } from "./ep03_world.js";

const ep03E = bibleFigures.ep03.e;
const ep03Half = ep03E.exp_neg_half;
const ep03P = bibleFigures.ep03.poisson;
const ep03Fact = bibleFigures.ep03.factorials;
const ep03d4 = (v) => motorDec(v, 4);
const ep03d3 = (v) => motorDec(v, 3);

/* ------------------------------------------------------------ scene 2 */

const ep03s2State = { bars: null, limit: null, machine: null, rule1: null, nums1: null, rule2: null, nums2: null };
const ep03s2Rule1 = ["r1-a", "r1-x", "r1-b", "r1-eq", "r1-c"];
const ep03s2Nums1 = ["n1-a", "n1-x", "n1-b", "n1-eq", "n1-c", "n1-eq2", "n1-d"];
const ep03s2Rule2 = ["r2-a", "r2-eq", "r2-b", "r2-plus", "r2-c"];
const ep03s2Nums2 = ["n2-a", "n2-plus", "n2-b", "n2-eq", "n2-c", "n2-eq2", "n2-d"];

function ep03s2Setup(ctx) {
  const max = 2.9;
  ep03s2State.bars = motorBars(ctx, ctx.root, {
    x: 470, y: 150, width: 780, step: 76, max,
    rows: ep03E.compound.map((c) => ({ label: `${motorNum(c.n)} step${c.n > 1 ? "s" : ""}`, value: c.value, text: `€${c.value.toFixed(4).replace(/\.?0+$/, "")}`, tone: "cost" })),
  });
  const ex = 470 + (ep03E.e / max) * 780;
  ep03s2State.limit = ctx.el("g", {});
  ctx.el("line", { x1: ex, y1: 100, x2: ex, y2: 500, style: "stroke: var(--tone-sun); stroke-width: 4; stroke-dasharray: 10 8" }, ep03s2State.limit);
  sceneText(ctx, ep03s2State.limit, `e ≈ ${ep03d3(ep03E.e)}`, ex, 560, { anchor: "middle", tone: "sun", size: 40 });
  ep03s2State.limit.style.opacity = "0";
  const m = ctx.el("g", {});
  ep03s2State.machine = m;
  scenePill(ctx, m, "x = 2", 420, 300, { size: 46, tone: "prompt" });
  scenePill(ctx, m, `e² = ${ep03d3(ep03E.exp2)}`, 1180, 300, { size: 46, tone: "sun" });
  motorArrow(ctx, m, 560, 250, 1000, 250, "sun");
  motorArrow(ctx, m, 1000, 360, 560, 360, "model");
  sceneText(ctx, m, "exp: raise e to the power", 780, 220, { anchor: "middle", tone: "sun" });
  sceneText(ctx, m, "ln: which power of e gives this?", 780, 410, { anchor: "middle", tone: "model" });
  m.style.opacity = "0";
  ep03s2State.rule1 = formulaDraw(ctx, fRow([
    fSup(fVar("e"), fVar("a"), { id: "r1-a" }), fOp("×", { id: "r1-x" }), fSup(fVar("e"), fVar("b"), { id: "r1-b" }), fOp("=", { id: "r1-eq" }),
    fSup(fVar("e"), fRow([fVar("a"), fOp("+"), fVar("b")]), { id: "r1-c" }),
  ]), { x: 800, y: 190, size: 52, align: "centre" });
  ep03s2State.nums1 = formulaDraw(ctx, fRow([
    fSup(fVar("e"), fNum(motorDec(-ep03Half.a, 2)), { id: "n1-a" }), fOp("×", { id: "n1-x" }), fSup(fVar("e"), fNum(motorDec(-ep03Half.a, 2)), { id: "n1-b" }),
    fOp("=", { id: "n1-eq" }), fRow([fNum(ep03d4(ep03Half.value)), fOp("×"), fNum(ep03d4(ep03Half.value))], { id: "n1-c" }),
    fOp("=", { id: "n1-eq2" }), fRow([fNum(ep03d4(ep03Half.product), { tone: "sun" }), fOp("="), fSup(fVar("e"), fNum(motorDec(-2 * ep03Half.a, 1)))], { id: "n1-d" }),
  ]), { x: 800, y: 300, size: 44, align: "centre" });
  ep03s2State.rule2 = formulaDraw(ctx, fRow([
    fRow([fText("ln"), fParen(fRow([fVar("a"), fOp("×"), fVar("b")]))], { id: "r2-a" }), fOp("=", { id: "r2-eq" }),
    fRow([fText("ln\u00a0"), fVar("a")], { id: "r2-b" }), fOp("+", { id: "r2-plus" }), fRow([fText("ln\u00a0"), fVar("b")], { id: "r2-c" }),
  ]), { x: 800, y: 470, size: 52, align: "centre" });
  ep03s2State.nums2 = formulaDraw(ctx, fRow([
    fText("ln 2", { id: "n2-a" }), fOp("+", { id: "n2-plus" }), fText("ln 3", { id: "n2-b" }), fOp("=", { id: "n2-eq" }),
    fRow([fNum(ep03d3(ep03E.ln2)), fOp("+"), fNum(ep03d3(ep03E.ln3))], { id: "n2-c" }), fOp("=", { id: "n2-eq2" }),
    fRow([fNum(ep03d3(ep03E.ln6), { tone: "model" }), fOp("="), fText("ln 6")], { id: "n2-d" }),
  ]), { x: 800, y: 580, size: 44, align: "centre" });
  formulaHide(ep03s2State.rule1, ep03s2Rule1);
  formulaHide(ep03s2State.nums1, ep03s2Nums1);
  formulaHide(ep03s2State.rule2, ep03s2Rule2);
  formulaHide(ep03s2State.nums2, ep03s2Nums2);
}

export const ep03Scene2 = {
  id: "ep03-s2",
  title: "e, exp and ln",
  kind: "film",
  setup: ep03s2Setup,
  beats: [
    {
      caption: `First, one special number. Grow €1 by 100% in one step: €2. In two half-steps: €${motorDec(ep03E.compound[1].value, 2)}. In ever smaller steps it creeps towards ${ep03d3(ep03E.e)}.`,
      more: {
        title: "Where e comes from",
        text: [
          "Suppose €1 earns 100% interest in a year. Paid in one step, you end with 1 × 2 = €2.",
          `Paid in two halves of 50%, the second half earns interest on the first: 1.5 × 1.5 = €${ep03d4(ep03E.compound[1].value)}. In ten steps of 10%: 1.1 multiplied by itself ten times = €${ep03d4(ep03E.compound[2].value)}. In 100 steps of 1%: 1.01¹⁰⁰ = €${ep03d4(ep03E.compound[3].value)}. In 1,000 steps: €${ep03d4(ep03E.compound[4].value)}.`,
          `In general, n steps give (1 + 1/n)ⁿ. However large n gets, the answer never passes ${ep03d3(ep03E.e)}…; it settles on a fixed number called e. It turns up wherever things happen continuously, such as claims arriving at any moment of the year.`,
        ],
      },
      run: async (ctx) => {
        await ep03s2State.bars.grow(1200);
        await sceneFadeIn(ctx, ep03s2State.limit, 500);
      },
    },
    {
      caption: `That limit is e ≈ ${ep03d3(ep03E.e)}. Raising e to a power x is written eˣ or exp(x). The natural logarithm, ln, undoes it: ln(eˣ) = x.`,
      more: {
        title: "exp and ln: a pair that undo each other",
        text: [
          `exp(x) means e multiplied by itself x times (for whole numbers): e² = ${ep03d3(ep03E.e)} × ${ep03d3(ep03E.e)} ≈ ${ep03d3(ep03E.exp2)}. It works for any x, including fractions and negatives: e⁻ˣ = 1 ÷ eˣ.`,
          `The natural logarithm asks the opposite question: which power of e gives this number? ln ${ep03d3(ep03E.exp2)} = 2, ln e = 1, and ln 1 = 0 because e⁰ = 1.`,
          "ln only works on positive numbers, since e to any power is positive. That suits claim frequencies and prices, which are never negative.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03s2State.bars.group, 300);
        await sceneFadeOut(ctx, ep03s2State.limit, 300);
        await sceneFadeIn(ctx, ep03s2State.machine, 600);
      },
    },
    {
      caption: `Powers add when you multiply: eᵃ × eᵇ = eᵃ⁺ᵇ. Check: e^(${motorDec(-ep03Half.a, 2)}) × e^(${motorDec(-ep03Half.a, 2)}) = ${ep03d4(ep03Half.value)} × ${ep03d4(ep03Half.value)} = ${ep03d4(ep03Half.product)} = e^(${motorDec(-2 * ep03Half.a, 1)}).`,
      more: {
        title: "Why powers add",
        text: [
          "e³ × e² means (e × e × e) × (e × e): five e's multiplied together, which is e⁵. The powers 3 and 2 simply add.",
          `The same holds for any powers, even negative fractions. e to the power ${motorDec(-ep03Half.a, 2)} is ${ep03d4(ep03Half.value)}; multiplying two of them gives ${ep03d4(ep03Half.value)} × ${ep03d4(ep03Half.value)} = ${ep03d4(ep03Half.product)}, which is e to the power ${motorDec(-2 * ep03Half.a, 1)}, because ${motorDec(-ep03Half.a, 2)} + (${motorDec(-ep03Half.a, 2)}) = ${motorDec(-2 * ep03Half.a, 1)}.`,
          "Keep this check in mind: these very numbers return when we split a year into two halves.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03s2State.machine, 300);
        await formulaBuild(ctx, ep03s2State.rule1, ep03s2Rule1, { each: 300 });
        await formulaBuild(ctx, ep03s2State.nums1, ep03s2Nums1, { each: 280 });
      },
    },
    {
      caption: `So logs turn multiplying into adding: ln(a × b) = ln a + ln b. Check: ln 2 + ln 3 = ${ep03d3(ep03E.ln2)} + ${ep03d3(ep03E.ln3)} = ${ep03d3(ep03E.ln6)} = ln 6.`,
      more: {
        title: "The log rule, and why it matters",
        text: [
          "If a = eᵖ and b = e^q, then a × b = e^(p + q) by the power rule. Taking ln of both sides: ln(a × b) = p + q = ln a + ln b.",
          `With numbers: ln 2 = ${ep03d3(ep03E.ln2)} and ln 3 = ${ep03d3(ep03E.ln3)}. Their sum is ${ep03d3(ep03E.ln6)}, and ln 6 is also ${ep03d3(ep03E.ln6)}, since 2 × 3 = 6.`,
          "Prices in motor insurance are built by multiplying factors together. These two rules let us switch between multiplying and adding, which you will need at the Translator.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep03s2State.rule2, ep03s2Rule2, { each: 300 });
        await formulaBuild(ctx, ep03s2State.nums2, ep03s2Nums2, { each: 280 });
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 3 */

const ep03s3State = { facts: null, formula: null, bars: null, mean: null, atLeast: null };
const ep03s3Ids = ["p-lhs", "p-eq", "p-e", "p-lam", "p-k"];

function ep03s3Setup(ctx) {
  ep03s3State.facts = ctx.el("g", {});
  ep03Fact.forEach((f, k) => {
    scenePill(ctx, ep03s3State.facts, `${k}! = ${motorNum(f)}`, 230 + k * 228, 130, { size: 34, tone: k === 0 ? "sun" : "prompt" });
  });
  for (const pill of ep03s3State.facts.children) pill.style.opacity = "0";
  ep03s3State.formula = formulaDraw(ctx, fRow([
    fText("P(N = k)", { id: "p-lhs", tone: "claims" }), fOp("=", { id: "p-eq" }),
    fFrac(fRow([fSup(fVar("e"), fRow([fOp("−"), fVar("λ")]), { id: "p-e" }), fText(" "), fSup(fVar("λ"), fVar("k"), { id: "p-lam" })]), fRow([fVar("k"), fText("!")]), { id: "p-k" }),
  ]), { x: 800, y: 300, size: 56, align: "centre" });
  formulaHide(ep03s3State.formula, ep03s3Ids);
  ep03s3State.bars = ep03LiveBars(ctx, ctx.root, {
    x: 560, y: 440, width: 700, step: 62, labels: ["P(0)", "P(1)", "P(2)"], tones: ["muted", "claims", "sun"],
    format: (p) => (p >= 0.01 ? motorDec(p, 3) : motorDec(p, 4)),
  });
  ep03s3State.bars.group.style.opacity = "0";
  ep03s3State.mean = sceneText(ctx, ctx.root, `Mean = λ = ${ep03P.lam}   ·   Variance = λ = ${ep03P.lam}`, 800, 650, { anchor: "middle", size: 40, tone: "model" });
  ep03s3State.atLeast = sceneText(ctx, ctx.root, `P(at least one) = 1 − ${ep03d4(ep03P.e_neg)} = ${ep03d4(ep03P.at_least_one)}`, 800, 650, { anchor: "middle", size: 40, tone: "claims" });
  ep03s3State.mean.style.opacity = "0";
  ep03s3State.atLeast.style.opacity = "0";
}

export const ep03Scene3 = {
  id: "ep03-s3",
  title: "The Poisson distribution",
  kind: "film",
  setup: ep03s3Setup,
  beats: [
    {
      caption: `A tool first: the factorial. k! means 1 × 2 × … × k. So 3! = ${ep03Fact[3]} and 4! = ${ep03Fact[4]}, and by agreement 0! = 1.`,
      more: {
        title: "Factorials",
        text: [
          `k! (said "k factorial") multiplies every whole number from 1 up to k: 3! = 1 × 2 × 3 = ${ep03Fact[3]}; 4! = 1 × 2 × 3 × 4 = ${ep03Fact[4]}; 5! = ${ep03Fact[4]} × 5 = ${ep03Fact[5]}. Each one is the one before times the next number.`,
          `It counts orderings: three cars can be parked in a row in ${ep03Fact[3]} different orders (3 choices for the first space, 2 for the second, 1 for the last).`,
          "0! is set to 1: there is exactly one way to arrange nothing, and it keeps the formulas that use factorials working when k = 0.",
        ],
      },
      run: async (ctx) => {
        for (const pill of ep03s3State.facts.children) await sceneFadeIn(ctx, pill, 220);
      },
    },
    {
      caption: "Claims that happen independently, at a steady average rate λ, follow the Poisson distribution: the chance of exactly k claims is e^(−λ) λᵏ ÷ k!.",
      more: {
        title: "When claim counts are Poisson",
        text: [
          "λ (the Greek letter lambda) is the expected number of claims in the period: the frequency times the exposure.",
          "The Poisson fits when claims arrive one at a time, independently of each other, at a steady average rate. One car's crashes are roughly like that: a crash in March does not make one in July more or less likely.",
          "The formula gives a chance for every count k = 0, 1, 2, 3 and so on. The chances add up to 1 over all k.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep03s3State.formula, ep03s3Ids, { each: 380 }),
    },
    {
      caption: `Try λ = ${ep03P.lam}. P(0) = e^(−${ep03P.lam}) = ${ep03d4(ep03P.e_neg)} ≈ ${ep03d3(ep03P.p_show[0])}. P(1) = ${ep03P.lam} × ${ep03d4(ep03P.e_neg)} ≈ ${ep03d3(ep03P.p_show[1])}. P(2) = ${motorDec(ep03P.lam ** 2, 2)} × ${ep03d4(ep03P.e_neg)} ÷ 2 ≈ ${ep03d4(ep03P.p_show[2])}.`,
      more: {
        title: "The Poisson at λ = 0.1, step by step",
        text: [
          `First e^(−${ep03P.lam}) = ${ep03d4(ep03P.e_neg)} (a calculator's exp key).`,
          `k = 0: λ⁰ = 1 and 0! = 1, so P(0) = ${ep03d4(ep03P.e_neg)}. k = 1: λ¹ = ${ep03P.lam} and 1! = 1, so P(1) = ${ep03P.lam} × ${ep03d4(ep03P.e_neg)} = ${ep03d4(ep03P.p[1])}. k = 2: λ² = ${motorDec(ep03P.lam ** 2, 2)} and 2! = 2, so P(2) = ${motorDec(ep03P.lam ** 2, 2)} × ${ep03d4(ep03P.e_neg)} ÷ 2 = ${motorDec(ep03P.p[2], 6)}. k = 3: ${motorDec(ep03P.lam ** 3, 3)} × ${ep03d4(ep03P.e_neg)} ÷ 6 = ${motorDec(ep03P.p[3], 6)}.`,
          "Each step multiplies the previous chance by λ ÷ k. With λ this small, every extra claim is about ten to thirty times less likely than one fewer.",
        ],
      },
      run: async (ctx) => {
        ep03s3State.bars.group.style.opacity = "1";
        await ep03s3State.bars.grow(ep03P.p_show, 900);
      },
    },
    {
      caption: `A Poisson has a neat property: its mean and its variance are both λ. Here both are ${ep03P.lam} claims.`,
      more: {
        title: "Checking mean = variance = λ",
        text: [
          `Use the chances just found. Mean = 0 × ${ep03d4(ep03P.p[0])} + 1 × ${ep03d4(ep03P.p[1])} + 2 × ${motorDec(ep03P.p[2], 6)} + 3 × ${motorDec(ep03P.p[3], 6)} = ${ep03d4(ep03P.mean_check)}.`,
          `E[N²] = 1 × ${ep03d4(ep03P.p[1])} + 4 × ${motorDec(ep03P.p[2], 6)} + 9 × ${motorDec(ep03P.p[3], 6)} = ${ep03d4(ep03P.ex2_check)}. Variance = ${ep03d4(ep03P.ex2_check)} − ${ep03d4(ep03P.mean_check)}² = ${ep03d4(ep03P.ex2_check)} − ${ep03d4(ep03P.mean_check ** 2)} = ${ep03d4(ep03P.var_check)}.`,
          "Both come to λ. This is true for every λ, and it gives us a test: if real claim counts have a variance well above their mean, they are not plain Poisson.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s3State.mean, 500),
    },
    {
      caption: `The chance of at least one claim is everything except zero: 1 − e^(−λ) = 1 − ${ep03d4(ep03P.e_neg)} = ${ep03d4(ep03P.at_least_one)}, about one car in ${Math.round(1 / ep03P.at_least_one)}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03s3State.mean, 300);
        await sceneFadeIn(ctx, ep03s3State.atLeast, 500);
      },
    },
  ],
};
