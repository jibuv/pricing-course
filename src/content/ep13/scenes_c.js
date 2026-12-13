/**
 * scenes_c.js — episode 13, scenes 4–5: the pure premium built peril by peril
 * (a recap of the Salvage Yard) and Rohan's own-damage line as a product; then
 * his year as a compound Poisson: a random number of random claims, its mean
 * and its variance, worked with his own numbers.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorPerson, motorCar } from "../shared/motor_objects.js";
import { motorEur, motorDec, motorNum, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fSub, fSup, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep13F, ep13Perils } from "./ep13_world.js";

const ep13Pr = ep13F.perils;
const ep13Ro = ep13F.rohan;

/* ------------------------------------------------------------ scene 4 */

const ep13s4State = { table: null, stack: null, formula: null, notes: null, rohan: null };
const ep13s4Ids = ["r-pp", "r-eq", "r-f", "r-x", "r-s"];
const ep13s4Tones = ["claims", "cost", "exposure", "model"];

function ep13s4Setup(ctx) {
  ep13s4State.table = motorTable(ctx, ctx.root, {
    x: 90, y: 110, widths: [380, 180, 180, 200], rowHeight: 56, size: 26,
    header: ["Small Motor Book peril", "Frequency", "Severity", "Pure premium"],
    rows: [...ep13Pr.rows.map((r) => [ep13Perils[r.peril], motorDec(r.frequency, 5), motorEur(r.severity), motorEur(r.pure_premium, 2)]),
      ["All perils", "", "", motorEur(ep13Pr.total, 2)]],
    tones: [null, "claims", "cost", "premium"],
  });
  ep13s4State.stack = ctx.el("g", {});
  let y = 620;
  const scale = 420 / ep13Pr.total;
  ep13Pr.rows.forEach((r, i) => {
    const h = r.pure_premium * scale;
    y -= h;
    ctx.el("rect", { x: 1260, y, width: 160, height: h - 3, rx: 6, style: `fill: var(--tone-${ep13s4Tones[i]})` }, ep13s4State.stack);
    sceneText(ctx, ep13s4State.stack, motorEur(r.pure_premium), 1440, y + h / 2 + 8, { cls: "scene-small" });
  });
  sceneText(ctx, ep13s4State.stack, motorEur(ep13Pr.total, 2), 1340, y - 20, { anchor: "middle", tone: "premium" });
  ep13s4State.stack.style.opacity = "0";
  ep13s4State.notes = ctx.el("g", {});
  sceneText(ctx, ep13s4State.notes, "Tuning Shop: includes young × sports", 480, 650, { anchor: "middle", cls: "scene-small", tone: "claims" });
  sceneText(ctx, ep13s4State.notes, `Salvage Yard: ${motorPct(bibleFigures.rohan.od_severity.p_total_loss, 2)} total-loss chance mixed in`, 1120, 650, { anchor: "middle", cls: "scene-small", tone: "cost" });
  ep13s4State.notes.style.opacity = "0";
  ep13s4State.rohan = ctx.el("g", {});
  motorPerson(ctx, ep13s4State.rohan, 620, 420, { tone: "sky", scale: 1.1, label: "Rohan, 22" });
  motorCar(ctx, ep13s4State.rohan, 940, 420, { body: "sports", tone: "claims", scale: 1, label: "sports car, metro" });
  ep13s4State.rohan.style.opacity = "0";
  ep13s4State.formula = formulaDraw(ctx, fRow([
    fText(motorEur(ep13Ro.mean, 2), { id: "r-pp", tone: "premium" }), fOp("=", { id: "r-eq" }),
    fText(`${motorDec(ep13Ro.lambda, 4)} claims`, { id: "r-f", tone: "claims" }), fOp("×", { id: "r-x" }),
    fText(`${motorEur(ep13Ro.mu)} per claim`, { id: "r-s", tone: "cost" }),
  ]), { x: 800, y: 560, size: 50, align: "centre" });
  formulaHide(ep13s4State.formula, ep13s4Ids);
}

export const ep13Scene4 = {
  id: "ep13-s4",
  title: "Peril by peril, and Rohan",
  kind: "film",
  setup: ep13s4Setup,
  beats: [
    {
      caption: `Recall the Salvage Yard: each peril has its own frequency and severity. Multiply within each peril, then add the perils: ${motorEur(ep13Pr.total, 2)} per car-year for the whole book.`,
      more: {
        title: "Adding the perils",
        text: [
          `Each row is claims ÷ ${motorNum(ep13Pr.exposure, 1)} car-years (five decimals) × the average cost of that peril's claims. For example, repairs: ${motorDec(ep13Pr.rows[0].frequency, 5)} × ${motorNum(ep13Pr.rows[0].severity)} = ${motorDec(ep13Pr.rows[0].pure_premium, 2)}.`,
          `Sum: ${ep13Pr.rows.map((r) => motorDec(r.pure_premium, 2)).join(" + ")} = ${motorDec(ep13Pr.total, 2)}.`,
          `Dividing the book's total cost straight by its car-years gives ${motorEur(ep13Pr.book_total, 2)}; the few cents' gap is only rounding of the frequencies and severities. Pure premium = Σ over perils of frequency × severity.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep13s4State.stack, 700);
      },
    },
    {
      caption: `Now one driver. Rohan's own damage: he is expected to make ${motorDec(ep13Ro.lambda, 4)} claims a year, each costing ${motorEur(ep13Ro.mu)} on average. Multiply: ${motorEur(ep13Ro.mean, 2)}.`,
      more: {
        title: "Where his two numbers came from",
        text: [
          `Frequency ${motorDec(ep13Ro.lambda, 4)}: the own-damage frequency model with the young × sports interaction from the Tuning Shop, for a driver aged 22 in a sports car in a metro area.`,
          `Severity ${motorNum(ep13Ro.mu)}: from the Salvage Yard, a mix of a small chance of a total loss and a much larger chance of an ordinary repair.`,
          `${motorDec(ep13Ro.lambda, 4)} × ${motorNum(ep13Ro.mu)} = ${motorDec(ep13Ro.mean, 2)}: his own-damage pure premium.`,
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep13s4State.table.group, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
        ep13s4State.table.group.style.opacity = "0";
        ep13s4State.stack.style.opacity = "0";
        await sceneFadeIn(ctx, ep13s4State.rohan, 400);
        await formulaBuild(ctx, ep13s4State.formula, ep13s4Ids, { each: 320 });
      },
    },
    {
      caption: "Both numbers carry earlier work: the interaction raised his frequency, and the total-loss chance raised his severity. The product inherits both.",
      run: (ctx) => sceneFadeIn(ctx, ep13s4State.notes, 600),
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep13s5State = { bars: null, cond: null, f1: null, f2: null, f3: null, sd: null };
const ep13s5Ids1 = ["s-lhs", "s-eq", "s-x1", "s-p1", "s-x2", "s-p2", "s-dots", "s-p3", "s-xn"];
const ep13s5Ids2 = ["m-lhs", "m-eq", "m-n", "m-x", "m-xx", "m-num"];
const ep13s5Ids3 = ["v-lhs", "v-eq", "v-l", "v-x", "v-par", "v-num"];
const ep13s5Labels = ["0 claims", "1 claim", "2 claims", "3 or more"];

function ep13s5Setup(ctx) {
  ep13s5State.bars = ctx.el("g", {});
  sceneText(ctx, ep13s5State.bars, `Rohan's claims in a year: Poisson, mean ${motorDec(ep13Ro.lambda, 4)}`, 90, 70, { cls: "scene-small", tone: "claims" });
  ep13s5State.cond = ctx.el("g", {});
  sceneText(ctx, ep13s5State.cond, "Expected cost if so", 1060, 70, { cls: "scene-small", tone: "cost" });
  ep13Ro.p_n.forEach((p, i) => {
    const y = 110 + i * 52;
    sceneText(ctx, ep13s5State.bars, ep13s5Labels[i], 250, y + 9, { anchor: "end", cls: "scene-small" });
    ctx.el("rect", { x: 270, y: y - 16, width: Math.max(3, p * 560), height: 32, rx: 6, style: "fill: var(--tone-claims)" }, ep13s5State.bars);
    sceneText(ctx, ep13s5State.bars, motorPct(p, 2), 290 + Math.max(3, p * 560), y + 9, { cls: "scene-small" });
    sceneText(ctx, ep13s5State.cond, i < 3 ? `${i} × ${motorNum(ep13Ro.mu)} = ${motorEur(ep13Ro.conditional[i])}` : `3 × ${motorNum(ep13Ro.mu)} = ${motorEur(ep13Ro.conditional[3])} or more`, 1060, y + 9, { cls: "scene-small", tone: "cost" });
  });
  ep13s5State.cond.style.opacity = "0";
  ep13s5State.f1 = formulaDraw(ctx, fRow([
    fVar("S", { id: "s-lhs", tone: "premium" }), fOp("=", { id: "s-eq" }),
    fSub(fVar("X"), fText("1"), { id: "s-x1", tone: "cost" }), fOp("+", { id: "s-p1" }), fSub(fVar("X"), fText("2"), { id: "s-x2", tone: "cost" }),
    fOp("+", { id: "s-p2" }), fText("…", { id: "s-dots" }), fOp("+", { id: "s-p3" }), fSub(fVar("X"), fVar("N"), { id: "s-xn", tone: "cost" }),
  ]), { x: 800, y: 380, size: 46, align: "centre" });
  ep13s5State.f2 = formulaDraw(ctx, fRow([
    fText("E[S]", { id: "m-lhs", tone: "premium" }), fOp("=", { id: "m-eq" }), fText("E[N]", { id: "m-n", tone: "claims" }), fOp("×", { id: "m-x" }),
    fText("E[X]", { id: "m-xx", tone: "cost" }), fText(`= ${motorDec(ep13Ro.lambda, 4)} × ${motorNum(ep13Ro.mu)} = ${motorEur(ep13Ro.mean, 2)}`, { id: "m-num" }),
  ]), { x: 800, y: 480, size: 40, align: "centre" });
  ep13s5State.f3 = formulaDraw(ctx, fRow([
    fText("Var[S]", { id: "v-lhs", tone: "premium" }), fOp("=", { id: "v-eq" }), fVar("λ", { id: "v-l", tone: "claims" }), fOp("×", { id: "v-x" }),
    fParen(fRow([fSup(fVar("μ"), fText("2")), fOp("+"), fSup(fVar("σ"), fText("2"))]), "(", { id: "v-par", tone: "cost" }),
    fText(`= ${motorDec(ep13Ro.lambda, 4)} × (${motorNum(ep13Ro.mu2)} + ${motorNum(ep13Ro.sigma2)}) = ${motorNum(ep13Ro.var)}`, { id: "v-num" }),
  ]), { x: 800, y: 580, size: 36, align: "centre" });
  formulaHide(ep13s5State.f1, ep13s5Ids1);
  formulaHide(ep13s5State.f2, ep13s5Ids2);
  formulaHide(ep13s5State.f3, ep13s5Ids3);
  ep13s5State.sd = sceneText(ctx, ctx.root, `Standard deviation √${motorNum(ep13Ro.var)} = ${motorEur(ep13Ro.sd)} · about ${motorDec(ep13Ro.sd_over_mean, 1)} × the mean`, 800, 660, { anchor: "middle", tone: "sun" });
  ep13s5State.sd.style.opacity = "0";
}

export const ep13Scene5 = {
  id: "ep13-s5",
  title: "A year of claims",
  kind: "film",
  setup: ep13s5Setup,
  beats: [
    {
      caption: `${motorEur(ep13Ro.mean, 2)} is an average. In a real year Rohan makes N claims, a Poisson count with mean ${motorDec(ep13Ro.lambda, 4)}: ${motorPct(ep13Ro.p_n[0], 2)} of the time, none at all.`,
      more: {
        title: "The Poisson chances",
        text: [
          `From the Dice Hall: P(N = n) = e^(−λ) × λ^n ÷ n!. With λ = ${motorDec(ep13Ro.lambda, 4)}:`,
          `P(N = 0) = e^(−${motorDec(ep13Ro.lambda, 4)}) = ${motorDec(ep13Ro.p_n[0], 4)}. P(N = 1) = ${motorDec(ep13Ro.p_n[0], 4)} × ${motorDec(ep13Ro.lambda, 4)} ≈ ${motorDec(ep13Ro.p_n[1], 4)}. P(N = 2) = P(N = 0) × λ² ÷ 2 ≈ ${motorDec(ep13Ro.p_n[2], 4)}. Three or more: what is left, ${motorDec(ep13Ro.p_n[3], 4)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s5State.bars, 600),
    },
    {
      caption: "The year's cost S is the sum of his claims: S = X1 + X2 + … + XN, a random number of random amounts. That is a compound Poisson. With N = 0, S = 0.",
      more: "A compound Poisson is a total made of a Poisson number of separate amounts, each drawn from the same claim-size distribution and independent of how many there are. The count says how many claims; each X says how much one claim costs. If N is 0 the sum has no terms, so S is exactly 0.",
      run: (ctx) => formulaBuild(ctx, ep13s5State.f1, ep13s5Ids1, { each: 200 }),
    },
    {
      caption: `The mean, step by step: with n claims, expect n × ${motorEur(ep13Ro.mu)}. Average that over n and you get E[S] = E[N] × E[X] = ${motorEur(ep13Ro.mean, 2)}.`,
      more: {
        title: "Why E[S] = E[N] × E[X]",
        text: [
          `Step 1. Suppose we knew he made exactly n claims. Each costs ${motorNum(ep13Ro.mu)} on average, so their total averages n × ${motorNum(ep13Ro.mu)}.`,
          "Step 2. We do not know n, so average step 1 over all n, weighting each by its chance: E[S] = Σ P(N = n) × n × μ.",
          "Step 3. μ is in every term, so take it outside: E[S] = μ × Σ n P(N = n). That sum is just the mean number of claims, E[N] = λ.",
          `So E[S] = λ × μ = ${motorDec(ep13Ro.lambda, 4)} × ${motorNum(ep13Ro.mu)} = ${motorDec(ep13Ro.mean, 2)}: frequency × severity was right all along.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep13s5State.cond, 500);
        await formulaBuild(ctx, ep13s5State.f2, ep13s5Ids2, { each: 250 });
      },
    },
    {
      caption: `The swing: Var[S] = λ × E[X²] = λ(μ² + σ²). Assume one claim's coefficient of variation is ${motorDec(ep13Ro.cv, 1)}, so σ = ${motorEur(ep13Ro.sigma)}.`,
      more: {
        title: "Why Var[S] = λ(μ² + σ²)",
        text: [
          "S wobbles for two reasons: how many claims come, and how big each one is.",
          "Size wobble: with n claims, the variance of their total is n × σ² (variances of independent amounts add). Averaged over n: E[N] × σ² = λσ².",
          "Count wobble: the expected total n × μ itself moves with n. Its variance is μ² × Var[N], and for a Poisson Var[N] = λ, giving λμ².",
          "Add the two: Var[S] = λσ² + λμ² = λ(μ² + σ²). Since σ² = E[X²] − μ², the bracket is E[X²].",
          `Assumption (labelled): coefficient of variation ${motorDec(ep13Ro.cv, 1)}, so σ = ${motorNum(ep13Ro.sigma)}. The book's own mix of repairs and total losses for his car implies about ${motorDec(ep13Ro.cv_mix, 2)}. Then ${motorDec(ep13Ro.lambda, 4)} × (${motorNum(ep13Ro.mu2)} + ${motorNum(ep13Ro.sigma2)}) = ${motorDec(ep13Ro.lambda, 4)} × ${motorNum(ep13Ro.ex2)} = ${motorNum(ep13Ro.var)}.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep13s5State.f3, ep13s5Ids3, { each: 250 }),
    },
    {
      caption: `Its square root, the standard deviation, is ${motorEur(ep13Ro.sd)}: about ${motorDec(ep13Ro.sd_over_mean, 1)} times the mean. One driver's year is wildly uncertain; only across many cars does the average settle.`,
      more: `√${motorNum(ep13Ro.var)} = ${motorNum(ep13Ro.sd)}, and ${motorNum(ep13Ro.sd)} ÷ ${motorDec(ep13Ro.mean, 2)} ≈ ${motorDec(ep13Ro.sd_over_mean, 1)}. Most years Rohan costs nothing; a few years he costs thousands. For a thousand drivers like him, the variance of the total is a thousand times bigger, but the standard deviation only √1,000 ≈ 32 times bigger, while the mean is a thousand times bigger. So the average per driver settles down: that is why an insurer can price on the mean.`,
      run: (ctx) => sceneFadeIn(ctx, ep13s5State.sd, 600),
    },
  ],
};
