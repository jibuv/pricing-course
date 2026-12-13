/**
 * scenes_d.js — episode 3, scene 6 and decision 3: the Small Motor Book's
 * claim counts have a variance above their mean; a mix of careful and risky
 * drivers shows why; the learner slides the risky group's λ to find when the
 * variance equals the mean; quasi-Poisson and the negative binomial as fixes.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorPerson } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fVar, fSup, fFrac } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep03Bk = bibleFigures.ep03.book;
const ep03Mx = bibleFigures.ep03.mix;
const ep03f4 = (v) => motorDec(v, 4);

/** Two groups of drivers, careful (left) and risky (right), with their λ labels. */
function ep03Crowds(ctx, parent, y, riskyLabel) {
  const g = ctx.el("g", {}, parent);
  for (let i = 0; i < 5; i += 1) motorPerson(ctx, g, 230 + i * 70, y, { tone: "premium", scale: 0.45 });
  for (let i = 0; i < 5; i += 1) motorPerson(ctx, g, 1090 + i * 70, y, { tone: "claims", scale: 0.45 });
  sceneText(ctx, g, `Careful half: λ = ${ep03Mx.careful}`, 370, y + 50, { anchor: "middle", tone: "premium" });
  const risky = sceneText(ctx, g, riskyLabel, 1230, y + 50, { anchor: "middle", tone: "claims" });
  return { group: g, risky };
}

/* ------------------------------------------------------------ scene 6 */

const ep03s6State = { table: null, stats: null, crowds: null, f1: null, f2: null, word: null };
const ep03s6F1 = ["a-name", "a-eq", "a-val"];
const ep03s6F2 = ["b-name", "b-eq", "b-calc", "b-eq2", "b-val"];

function ep03s6Setup(ctx) {
  const rows = ep03Bk.k.map((k, i) => [String(k), motorNum(ep03Bk.counts[i]), motorNum(ep03Bk.poisson_expected[i])]);
  rows.push(["Total", motorNum(ep03Bk.policies), motorNum(ep03Bk.poisson_expected.reduce((a, b) => a + b, 0))]);
  ep03s6State.table = motorTable(ctx, ctx.root, {
    x: 200, y: 150, widths: [200, 250, 330], rowHeight: 58, size: 30,
    header: ["Claims", "Policies", "Poisson predicts"], rows, tones: [null, "claims", "model"],
  });
  ep03s6State.table.group.style.opacity = "0";
  for (const row of ep03s6State.table.cells) row[2].style.opacity = "0";
  ep03s6State.stats = ctx.el("g", {});
  sceneText(ctx, ep03s6State.stats, `Mean = ${ep03f4(ep03Bk.mean)}`, 1270, 250, { anchor: "middle", size: 44, tone: "model" });
  sceneText(ctx, ep03s6State.stats, `Variance = ${ep03f4(ep03Bk.var)}`, 1270, 330, { anchor: "middle", size: 44, tone: "claims" });
  sceneText(ctx, ep03s6State.stats, `Ratio = ${motorDec(ep03Bk.ratio, 3)}`, 1270, 410, { anchor: "middle", size: 36 });
  ep03s6State.stats.style.opacity = "0";
  ep03s6State.crowds = ep03Crowds(ctx, ctx.root, 330, `Risky half: λ = ${ep03Mx.risky}`).group;
  ep03s6State.crowds.style.opacity = "0";
  ep03s6State.f1 = formulaDraw(ctx, fRow([
    fText("Mean", { id: "a-name", tone: "model" }), fOp("=", { id: "a-eq" }),
    fRow([fFrac(fRow([fNum(String(ep03Mx.careful)), fOp("+"), fNum(String(ep03Mx.risky))]), fNum("2")), fOp("="), fNum(motorDec(ep03Mx.mean, 2), { tone: "model" })], { id: "a-val" }),
  ]), { x: 800, y: 500, size: 40, align: "centre" });
  ep03s6State.f2 = formulaDraw(ctx, fRow([
    fText("Variance", { id: "b-name", tone: "claims" }), fOp("=", { id: "b-eq" }),
    fRow([fFrac(fRow([fNum(ep03f4(ep03Mx.ex2_careful)), fOp("+"), fNum(ep03f4(ep03Mx.ex2_risky))]), fNum("2")), fOp("−"), fSup(fNum(motorDec(ep03Mx.mean, 2)), fNum("2"))], { id: "b-calc" }),
    fOp("=", { id: "b-eq2" }), fNum(motorDec(ep03Mx.var, 2), { id: "b-val", tone: "claims" }),
  ]), { x: 800, y: 630, size: 40, align: "centre" });
  formulaHide(ep03s6State.f1, ep03s6F1);
  formulaHide(ep03s6State.f2, ep03s6F2);
  ep03s6State.word = sceneText(ctx, ctx.root, "Variance > mean: overdispersion", 800, 180, { anchor: "middle", size: 54, tone: "sun" });
  ep03s6State.word.style.opacity = "0";
}

export const ep03Scene6 = {
  id: "ep03-s6",
  title: "Careful and risky drivers",
  kind: "film",
  setup: ep03s6Setup,
  beats: [
    {
      caption: `Now the Small Motor Book. Its ${motorNum(ep03Bk.policies)} full-year policies made 0 to ${ep03Bk.k[ep03Bk.k.length - 1]} claims each. Mean ${ep03f4(ep03Bk.mean)}, variance ${ep03f4(ep03Bk.var)}: close, but not equal.`,
      more: {
        title: "Mean and variance of the book's counts",
        text: [
          `We take the policies insured for a whole year, so every car has the same exposure. Claims of all kinds are counted.`,
          `Total claims: ${ep03Bk.k.slice(1).map((k, i) => `${k} × ${motorNum(ep03Bk.counts[i + 1])}`).join(" + ")} = ${motorNum(ep03Bk.claims)}. Mean = ${motorNum(ep03Bk.claims)} ÷ ${motorNum(ep03Bk.policies)} = ${ep03f4(ep03Bk.mean)}.`,
          `Squares: ${ep03Bk.k.slice(1).map((k, i) => `${k * k} × ${motorNum(ep03Bk.counts[i + 1])}`).join(" + ")} = ${motorNum(ep03Bk.sum_sq)}, so E[N²] = ${motorNum(ep03Bk.sum_sq)} ÷ ${motorNum(ep03Bk.policies)} = ${ep03f4(ep03Bk.ex2)}.`,
          `Variance = ${ep03f4(ep03Bk.ex2)} − ${ep03f4(ep03Bk.mean)}² = ${ep03f4(ep03Bk.ex2)} − ${ep03f4(ep03Bk.mean_sq)} = ${ep03f4(ep03Bk.var)}. Variance ÷ mean = ${ep03f4(ep03Bk.var)} ÷ ${ep03f4(ep03Bk.mean)} = ${motorDec(ep03Bk.ratio, 3)}. A Poisson would give exactly 1.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep03s6State.table.group, 600);
        await sceneFadeIn(ctx, ep03s6State.stats, 500);
      },
    },
    {
      caption: `A Poisson with λ = ${ep03f4(ep03Bk.mean)} predicts ${motorNum(ep03Bk.poisson_expected[0])} claim-free policies and ${motorNum(ep03Bk.poisson_expected[2])} with two claims. The book has more of both: ${motorNum(ep03Bk.counts[0])} and ${motorNum(ep03Bk.counts[2])}.`,
      more: {
        title: "Where the Poisson misses",
        text: [
          `Each prediction is ${motorNum(ep03Bk.policies)} × P(k) with λ = ${ep03f4(ep03Bk.mean)}. For k = 0: ${motorNum(ep03Bk.policies)} × e^(−${ep03f4(ep03Bk.mean)}) = ${motorNum(ep03Bk.poisson_expected[0])}.`,
          `The book has too many cars with no claim, too few with one (${motorNum(ep03Bk.counts[1])} against ${motorNum(ep03Bk.poisson_expected[1])}) and too many with two or more. Extra weight at both ends is exactly what a variance above the mean looks like.`,
        ],
      },
      run: async (ctx) => {
        for (const row of ep03s6State.table.cells) await sceneFadeIn(ctx, row[2], 150);
      },
    },
    {
      caption: `Why? Drivers differ. Mix two equal groups: careful drivers with λ = ${ep03Mx.careful} and risky ones with λ = ${ep03Mx.risky}. The mean of the mix is ${motorDec(ep03Mx.mean, 2)}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03s6State.table.group, 300);
        await sceneFadeOut(ctx, ep03s6State.stats, 300);
        await sceneFadeIn(ctx, ep03s6State.crowds, 600);
        await formulaBuild(ctx, ep03s6State.f1, ep03s6F1, { each: 300 });
      },
    },
    {
      caption: `In each group E[N²] = λ + λ². Average them: (${ep03f4(ep03Mx.ex2_careful)} + ${ep03f4(ep03Mx.ex2_risky)}) ÷ 2 = ${ep03f4(ep03Mx.ex2)}. Variance = ${ep03f4(ep03Mx.ex2)} − ${motorDec(ep03Mx.mean, 2)}² = ${motorDec(ep03Mx.var, 2)}, above the mean.`,
      more: {
        title: "The mix, step by step",
        text: [
          "Within one group the count is Poisson, so its variance is λ. Since variance = E[N²] − (mean)², we get E[N²] = variance + mean² = λ + λ².",
          `Careful: ${ep03Mx.careful} + ${ep03Mx.careful}² = ${ep03Mx.careful} + ${ep03f4(ep03Mx.careful ** 2)} = ${ep03f4(ep03Mx.ex2_careful)}. Risky: ${ep03Mx.risky} + ${ep03Mx.risky}² = ${ep03Mx.risky} + ${ep03f4(ep03Mx.risky ** 2)} = ${ep03f4(ep03Mx.ex2_risky)}.`,
          `A driver picked at random is equally likely to be from either half, so E[N²] for the mix is the average: ${ep03f4(ep03Mx.ex2)}. The mix's mean is ${motorDec(ep03Mx.mean, 2)}, so its variance is ${ep03f4(ep03Mx.ex2)} − ${ep03f4(ep03Mx.mean_sq)} = ${motorDec(ep03Mx.var, 2)}.`,
          `The extra ${motorDec(ep03Mx.extra, 2)} is the spread between the two groups' λs: each is ${motorDec((ep03Mx.risky - ep03Mx.careful) / 2, 2)} from the mean, and ${motorDec((ep03Mx.risky - ep03Mx.careful) / 2, 2)}² = ${motorDec(ep03Mx.extra, 2)}.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep03s6State.f2, ep03s6F2, { each: 300 }),
    },
    {
      caption: "A variance above the mean is called overdispersion. It is normal for claim counts, because no price list captures every difference between drivers.",
      run: (ctx) => sceneFadeIn(ctx, ep03s6State.word, 600),
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep03d3State = { crowds: null, bars: null, gap: null, slider: null, fixes: null, qp: null, nb: null, qpTitle: null, nbTitle: null };
const ep03d3Width = 760;
const ep03d3Max = 0.3;
const ep03d3Qp = ["q-name", "q-eq", "q-phi", "q-x", "q-mu", "q-num"];
const ep03d3Nb = ["n-name", "n-eq", "n-mu", "n-plus", "n-frac", "n-num"];

/** Mean and variance of the half-and-half mix for a risky λ. */
function ep03d3Mix(risky) {
  const mean = (ep03Mx.careful + risky) / 2;
  const half = (risky - ep03Mx.careful) / 2;
  return { mean, variance: mean + half * half };
}

function ep03d3Draw(risky) {
  const m = ep03d3Mix(risky);
  const s = ep03d3State;
  s.bars.mean.setAttribute("width", Math.max(2, (m.mean / ep03d3Max) * ep03d3Width));
  s.bars.variance.setAttribute("width", Math.max(2, (m.variance / ep03d3Max) * ep03d3Width));
  s.bars.meanText.textContent = ep03f4(m.mean);
  s.bars.varText.textContent = ep03f4(m.variance);
  s.gap.textContent = `Variance − mean = ${ep03f4(m.variance - m.mean)}`;
  s.crowds.risky.textContent = `Risky half: λ = ${motorDec(risky, 2)}`;
}

function ep03d3Setup(ctx) {
  const s = ep03d3State;
  s.crowds = ep03Crowds(ctx, ctx.root, 190, "");
  s.bars = ctx.el("g", {});
  const row = (y, label, tone) => {
    sceneText(ctx, s.bars, label, 470, y + 10, { anchor: "end", tone });
    ctx.el("rect", { x: 490, y: y - 20, width: ep03d3Width, height: 40, rx: 8, style: "fill: rgba(255,255,255,0.08)" }, s.bars);
    const bar = ctx.el("rect", { x: 490, y: y - 20, width: 2, height: 40, rx: 8, style: `fill: var(--tone-${tone})` }, s.bars);
    const text = sceneText(ctx, s.bars, "", 490 + ep03d3Width + 16, y + 10, { tone });
    return [bar, text];
  };
  [s.bars.mean, s.bars.meanText] = row(320, "Mean", "model");
  [s.bars.variance, s.bars.varText] = row(390, "Variance", "claims");
  s.gap = sceneText(ctx, ctx.root, "", 800, 470, { anchor: "middle", size: 32, tone: "sun" });
  s.slider = ctx.el("g", {});
  ep03d3Draw(ep03Mx.risky);
  s.fixes = ctx.el("g", {});
  s.qpTitle = sceneText(ctx, s.fixes, "Fix one: quasi-Poisson", 800, 150, { anchor: "middle", size: 40, tone: "sun" });
  s.qp = formulaDraw(ctx, fRow([
    fText("variance", { id: "q-name" }), fOp("=", { id: "q-eq" }), fVar("φ", { id: "q-phi", tone: "sun" }), fOp("×", { id: "q-x" }), fText("mean", { id: "q-mu" }),
    fRow([fText(","), fText("\u2003φ"), fOp("="), fNum(motorDec(ep03Mx.var, 2)), fOp("÷"), fNum(motorDec(ep03Mx.mean, 2)), fOp("="), fNum(motorDec(ep03Mx.phi, 3), { tone: "sun" })], { id: "q-num" }),
  ]), { x: 800, y: 240, size: 44, align: "centre", parent: s.fixes });
  s.nbTitle = sceneText(ctx, s.fixes, "Fix two: the negative binomial", 800, 400, { anchor: "middle", size: 40, tone: "premium" });
  s.nb = formulaDraw(ctx, fRow([
    fText("variance", { id: "n-name" }), fOp("=", { id: "n-eq" }), fVar("μ", { id: "n-mu" }), fOp("+", { id: "n-plus" }),
    fFrac(fSup(fVar("μ"), fNum("2")), fVar("k"), { id: "n-frac" }),
    fRow([fOp("="), fNum(motorDec(ep03Mx.mean, 2)), fOp("+"), fFrac(fNum(ep03f4(ep03Mx.mean_sq)), fNum(motorDec(ep03Mx.nb_k, 2))), fOp("="), fNum(motorDec(ep03Mx.nb_check, 2), { tone: "premium" })], { id: "n-num" }),
  ]), { x: 800, y: 520, size: 44, align: "centre", parent: s.fixes });
  formulaHide(s.qp, ep03d3Qp);
  formulaHide(s.nb, ep03d3Nb);
  s.qpTitle.style.opacity = "0";
  s.nbTitle.style.opacity = "0";
}

export const ep03Decision3 = {
  id: "ep03-d3",
  title: "When does variance equal mean?",
  kind: "decision",
  setup: ep03d3Setup,
  beats: [
    { caption: `Your call. The careful half stays at λ = ${ep03Mx.careful}. Where must the risky half's λ be for the mix's variance to equal its mean?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Drag the risky half's λ until the variance bar matches the mean bar exactly, then let go.",
      run: async (ctx) => {
        let start = ep03Mx.risky;
        for (;;) {
          ep03d3State.slider.replaceChildren();
          const r = await ctx.ask({
            type: "slider", root: ep03d3State.slider, prompt: "Risky λ", x1: 400, x2: 1200, y: 580, min: 0.05, max: 0.45, step: 0.05,
            value: start, format: (v) => `λ = ${motorDec(v, 2)}`, onChange: ep03d3Draw, target: ep03Mx.careful, tolerance: 0.001,
          });
          ep03d3Draw(r);
          start = r;
          if (Math.abs(r - ep03Mx.careful) < 0.001) return;
          const m = ep03d3Mix(r);
          ctx.hint(`At λ = ${motorDec(r, 2)} the variance is still ${ep03f4(m.variance - m.mean)} above the mean. The gap shrinks as the two halves grow alike.`, 5000);
          await ctx.wait(5000);
        }
      },
    },
    {
      caption: "Only when everyone shares one λ does the variance equal the mean. Any mix of different drivers pushes the variance up: overdispersion.",
      run: (ctx) => ctx.wait(800),
    },
    {
      caption: `Fix one: quasi-Poisson lets variance = φ × mean, with a dispersion parameter φ. For the mix, φ = ${motorDec(ep03Mx.var, 2)} ÷ ${motorDec(ep03Mx.mean, 2)} = ${motorDec(ep03Mx.phi, 3)}.`,
      more: {
        title: "Quasi-Poisson and the dispersion parameter",
        text: [
          "Quasi-Poisson keeps the Poisson's mean but lets the variance be a fixed multiple of it: variance = φ × mean. The multiple φ (the Greek letter phi) is the dispersion parameter.",
          `φ = 1 is a plain Poisson. Above 1 means overdispersion. For our mix: ${motorDec(ep03Mx.var, 2)} ÷ ${motorDec(ep03Mx.mean, 2)} = ${motorDec(ep03Mx.phi, 3)}. For the Small Motor Book's full-year policies: ${ep03f4(ep03Bk.var)} ÷ ${ep03f4(ep03Bk.mean)} = ${motorDec(ep03Bk.ratio, 3)}, only slightly overdispersed.`,
          "The expected counts do not change. What changes is how much we trust them: with φ above 1, every estimate is less certain than a plain Poisson would claim.",
        ],
      },
      run: async (ctx) => {
        for (const n of [ep03d3State.crowds.group, ep03d3State.bars, ep03d3State.gap, ep03d3State.slider]) await sceneFadeOut(ctx, n, 250);
        await sceneFadeIn(ctx, ep03d3State.qpTitle, 300);
        await formulaBuild(ctx, ep03d3State.qp, ep03d3Qp, { each: 280 });
      },
    },
    {
      caption: `Fix two: the negative binomial, with variance = μ + μ² ÷ k. With μ = ${motorDec(ep03Mx.mean, 2)} and k = ${motorDec(ep03Mx.nb_k, 2)}: ${motorDec(ep03Mx.mean, 2)} + ${ep03f4(ep03Mx.mean_sq)} ÷ ${motorDec(ep03Mx.nb_k, 2)} = ${motorDec(ep03Mx.nb_check, 2)}.`,
      more: {
        title: "The negative binomial",
        text: [
          "The negative binomial is what you get when each driver's count is Poisson but λ itself varies smoothly from driver to driver, a whole range of careful and risky drivers rather than two groups.",
          "Its variance is μ + μ² ÷ k, where μ (mu) is the mean. The first part is the Poisson's own variance; the second is the extra from drivers differing. A small k means drivers differ a lot; as k grows very large the extra vanishes and we are back to a Poisson.",
          `To match our mix we need μ² ÷ k = ${motorDec(ep03Mx.extra, 2)}, so k = ${ep03f4(ep03Mx.mean_sq)} ÷ ${motorDec(ep03Mx.extra, 2)} = ${motorDec(ep03Mx.nb_k, 2)}. Check: ${motorDec(ep03Mx.mean, 2)} + ${ep03f4(ep03Mx.mean_sq)} ÷ ${motorDec(ep03Mx.nb_k, 2)} = ${motorDec(ep03Mx.mean, 2)} + ${motorDec(ep03Mx.extra, 2)} = ${motorDec(ep03Mx.nb_check, 2)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep03d3State.nbTitle, 300);
        await formulaBuild(ctx, ep03d3State.nb, ep03d3Nb, { each: 280 });
      },
    },
  ],
};
