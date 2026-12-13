/**
 * scenes_f.js — episode 3, scene 8 and decision 4: the Small Motor Book's
 * partial-damage claim sizes as a skewed histogram, a density and area as
 * probability, the Gamma distribution and its constant coefficient of
 * variation; the learner predicts the spread of claims with twice the mean.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fVar, fSup, fFrac, fSqrt } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep03Histogram } from "./ep03_world.js";

const ep03Sz = bibleFigures.ep03.sizes;
const ep03Sp = bibleFigures.ep03.spread;

/* ------------------------------------------------------------ scene 8 */

const ep03s8State = { axes: null, hist: null, mean: null, notes: [], curve: null, area: null, cv: null };
const ep03s8Cv = ["c1", "c2", "c3", "c4", "c5", "c6"];

/** The density curve's height at x, read between its plotted points. */
function ep03s8At(x) {
  const pts = ep03Sz.curve;
  for (let i = 1; i < pts.length; i += 1) {
    if (pts[i][0] >= x) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return pts[pts.length - 1][1];
}

function ep03s8Setup(ctx) {
  const s = ep03s8State;
  const w = ep03Sz.bin_width;
  s.axes = motorAxes(ctx, ctx.root, {
    x: 190, y: 590, width: 1200, height: 430, xmin: 0, xmax: 13 * w, ymin: 0, ymax: 900,
    xticks: [0, 2, 4, 6, 8, 10, 12].map((k) => ({ v: k * w, t: k === 12 ? "€12,000+" : motorEur(k * w) })),
    yticks: [0, 200, 400, 600, 800].map((v) => ({ v, t: motorNum(v) })), ylabel: "Claims in each €1,000 band",
  });
  s.hist = ep03Histogram(ctx, ctx.root, { axes: s.axes, values: ep03Sz.bins, width: w, tone: "cost" });
  const mx = s.axes.sx(ep03Sz.mean);
  s.mean = ctx.el("g", {});
  ctx.el("line", { x1: mx, y1: 150, x2: mx, y2: 590, style: "stroke: var(--tone-paper); stroke-width: 3; stroke-dasharray: 8 8" }, s.mean);
  sceneText(ctx, s.mean, `mean ${motorEur(ep03Sz.mean)}`, mx + 12, 170, { cls: "scene-small" });
  s.mean.style.opacity = "0";
  const lines = [
    [`${motorPct(ep03Sz.below_mean_share, 1)} of claims are below the mean`, "paper", 140],
    [`€1,000 to €3,000: ${motorPct(ep03Sz.one_to_three_share, 1)} of the area`, "sky", 190],
    ["Gamma: mean αθ, variance αθ²", "model", 240],
    [`α = ${motorDec(ep03Sz.alpha, 2)},  θ = ${motorEur(ep03Sz.theta)}`, "model", 285],
  ];
  s.notes = lines.map(([t, tone, y]) => {
    const n = sceneText(ctx, ctx.root, t, 1080, y, { anchor: "middle", size: 30, tone });
    n.style.opacity = "0";
    return n;
  });
  const inside = ep03Sz.curve.filter(([x]) => x >= w && x <= 3 * w);
  const ends = [w, 3 * w].map((x) => ep03s8At(x));
  const ring = [[w, 0], [w, ends[0]], ...inside, [3 * w, ends[1]], [3 * w, 0]];
  s.area = ctx.el("polygon", { points: ring.map(([x, y]) => `${s.axes.sx(x)},${s.axes.sy(y)}`).join(" "), style: "fill: var(--tone-sky); fill-opacity: 0.55" });
  s.area.style.opacity = "0";
  s.curve = motorPolyline(ctx, ctx.root, ep03Sz.curve.map(([x, y]) => [s.axes.sx(x), s.axes.sy(y)]), "model", 5);
  s.curve.style.opacity = "0";
  s.cv = formulaDraw(ctx, fRow([
    fText("CV", { id: "c1", tone: "model" }), fOp("=", { id: "c2" }),
    fFrac(fText("SD"), fText("mean"), { id: "c3" }), fOp("=", { id: "c4" }),
    fFrac(fSqrt(fRow([fVar("α"), fSup(fVar("θ"), fNum("2"))])), fRow([fVar("α"), fVar("θ")]), { id: "c5" }),
    fRow([fOp("="), fFrac(fNum("1"), fSqrt(fVar("α")), { tone: "model" })], { id: "c6" }),
  ]), { x: 1080, y: 380, size: 38, align: "centre" });
  formulaHide(s.cv, ep03s8Cv);
}

export const ep03Scene8 = {
  id: "ep03-s8",
  title: "How big is a claim?",
  kind: "film",
  setup: ep03s8Setup,
  beats: [
    {
      caption: `Now claim sizes. Here are the Small Motor Book's ${motorNum(ep03Sz.claims)} partial-damage repair claims in €1,000 bands. Most are small; a few are very large.`,
      run: (ctx) => ep03s8State.hist.grow(1300),
    },
    {
      caption: `The shape is skewed, with a long tail to the right. The mean is ${motorEur(ep03Sz.mean)}, yet ${motorPct(ep03Sz.below_mean_share, 1)} of claims are below it, pulled up by the biggest, ${motorEur(ep03Sz.largest)}.`,
      more: {
        title: "Skewed amounts",
        text: [
          "A skewed distribution is lopsided. Repair costs cannot go below zero, but they can stretch far upwards, so the bars pile up on the left and trail off in a long tail to the right.",
          `In a lopsided pile the mean is dragged towards the tail. Here the mean is ${motorEur(ep03Sz.mean)}, but ${motorNum(ep03Sz.below_mean)} of the ${motorNum(ep03Sz.claims)} claims (${motorPct(ep03Sz.below_mean_share, 1)}) cost less. A few big repairs, up to ${motorEur(ep03Sz.largest)}, lift the average.`,
          `The spread is large too: the standard deviation is ${motorEur(ep03Sz.sd)}, almost as big as the mean.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep03s8State.mean, 400);
        await sceneFadeIn(ctx, ep03s8State.notes[0], 400);
      },
    },
    {
      caption: `A cost can be any amount, so we draw a smooth curve, a density. Probability is area under it: ${motorPct(ep03Sz.one_to_three_share, 1)} of claims fall between €1,000 and €3,000.`,
      more: {
        title: "Density: probability as area",
        text: [
          "A claim count takes whole values, so each value gets its own chance. A cost can be €1,234.56 or any amount in between, so the chance of one exact amount is zero. Instead we ask for the chance of a range.",
          "Picture the bars drawn so their total area is 1. Shrink the bands narrower and narrower and their tops become a smooth curve: the density. The chance of a cost between two amounts is the area under the curve between them.",
          `From the bars: ${motorNum(ep03Sz.bins[1])} + ${motorNum(ep03Sz.bins[2])} = ${motorNum(ep03Sz.one_to_three)} of ${motorNum(ep03Sz.claims)} claims lie between €1,000 and €3,000, so that area is ${motorNum(ep03Sz.one_to_three)} ÷ ${motorNum(ep03Sz.claims)} = ${motorPct(ep03Sz.one_to_three_share, 1)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep03s8State.curve, 700);
        await sceneFadeIn(ctx, ep03s8State.area, 500);
        await sceneFadeIn(ctx, ep03s8State.notes[1], 400);
      },
    },
    {
      caption: `The Gamma distribution is a skewed curve for positive amounts. With shape α and scale θ, mean = αθ and variance = αθ². Here α = ${motorDec(ep03Sz.alpha, 2)} and θ = ${motorEur(ep03Sz.theta)}.`,
      more: {
        title: "Fitting a Gamma to the book",
        text: [
          "A Gamma has two settings: the shape α (alpha) and the scale θ (theta). Its mean is α × θ and its variance α × θ².",
          `Match them to the book. Coefficient of variation = SD ÷ mean = ${motorNum(ep03Sz.sd)} ÷ ${motorNum(ep03Sz.mean)} = ${motorDec(ep03Sz.cv, 3)}. For a Gamma this equals 1 ÷ √α, so α = 1 ÷ ${motorDec(ep03Sz.cv, 3)}² = ${motorDec(ep03Sz.alpha, 2)}.`,
          `Then θ = mean ÷ α = ${motorNum(ep03Sz.mean)} ÷ ${motorDec(ep03Sz.alpha, 2)} = ${motorEur(ep03Sz.theta)}. Check: ${motorDec(ep03Sz.alpha, 2)} × ${motorNum(ep03Sz.theta)} = ${motorEur(ep03Sz.check_mean)}.`,
          "The curve follows the bars well; it is not perfect, because the book mixes cheap and expensive cars.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03s8State.area, 300);
        await sceneFadeIn(ctx, ep03s8State.notes[2], 300);
        await sceneFadeIn(ctx, ep03s8State.notes[3], 300);
      },
    },
    {
      caption: "Its coefficient of variation, SD ÷ mean, is 1 ÷ √α: the same at every mean. So the spread grows with the mean, just as claim costs do.",
      more: {
        title: "Why the coefficient of variation is constant",
        text: [
          "The standard deviation is the square root of the variance: √(αθ²) = θ√α. Divide by the mean αθ: θ√α ÷ (αθ) = √α ÷ α = 1 ÷ √α. The θ cancels.",
          "So if α stays the same, a group of claims with twice the mean has twice the standard deviation. Expensive cars have bigger and more variable repair bills, which is what we see in practice.",
          "The other skewed curve you will meet for claim sizes is the lognormal: amounts whose natural logarithm follows the familiar bell-shaped normal curve. Its tail is usually heavier than the Gamma's.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep03s8State.cv, ep03s8Cv, { each: 300 }),
    },
  ],
};

/* --------------------------------------------------------- decision 4 */

const ep03d4State = { group: null, second: null, answer: null, wrap: null, chart: null };
const [ep03Lo, ep03Hi] = ep03Sp.rows;
const ep03d4Options = [
  { id: "same", label: motorEur(ep03Lo.sd), x: 260, y: 520, width: 340, height: 90 },
  { id: "double", label: motorEur(ep03Hi.sd), x: 630, y: 520, width: 340, height: 90 },
  { id: "four", label: motorEur(4 * ep03Lo.sd), x: 1000, y: 520, width: 340, height: 90 },
];
const ep03d4Hints = {
  same: `The same SD would make the CV ${motorEur(ep03Lo.sd)} ÷ €4,000, half of ${motorDec(ep03Sp.cv, 3)}. With α unchanged the CV stays ${motorDec(ep03Sp.cv, 3)}.`,
  four: "Four times is what happens to the variance. The SD is its square root, so it grows by √4 = 2.",
};

function ep03d4Setup(ctx) {
  const s = ep03d4State;
  s.chart = ctx.el("g", {});
  const axes = motorAxes(ctx, s.chart, {
    x: 200, y: 430, width: 1100, height: 290, xmin: 0, xmax: 16000, ymin: 0, ymax: 400,
    xticks: [0, 4000, 8000, 12000, 16000].map((v) => ({ v, t: motorEur(v) })),
  });
  const pts = (row) => row.curve.map(([x, y]) => [axes.sx(x), axes.sy(y)]);
  motorPolyline(ctx, s.chart, pts(ep03Lo), "premium", 5);
  s.second = motorPolyline(ctx, s.chart, pts(ep03Hi), "claims", 5);
  sceneText(ctx, s.chart, `Mean ${motorEur(ep03Lo.mean)}, SD ${motorEur(ep03Lo.sd)}`, 330, 175, { tone: "premium" });
  sceneText(ctx, s.chart, `Mean ${motorEur(ep03Hi.mean)}, SD = ?`, 640, 270, { tone: "claims" });
  sceneText(ctx, s.chart, `Both Gamma, α = ${ep03Sp.alpha}:  CV = 1 ÷ √${ep03Sp.alpha} = ${motorDec(ep03Sp.cv, 3)}`, 1300, 360, { anchor: "end", tone: "model" });
  s.group = ctx.el("g", {});
  s.answer = sceneText(ctx, ctx.root, "", 800, 580, { anchor: "middle", size: 40, tone: "right" });
  s.wrap = ctx.el("g", {});
  const items = [["How many claims?", "Poisson, or negative binomial when drivers differ", "claims"],
    ["How big is each claim?", "Gamma: skewed, spread grows with the mean", "cost"],
    ["Yes or no?", "Bernoulli, and binomial for many trials", "model"]];
  items.forEach(([q, a, tone], i) => {
    sceneText(ctx, s.wrap, q, 220, 200 + i * 140, { size: 40, tone });
    sceneText(ctx, s.wrap, a, 220, 250 + i * 140, { size: 30 });
  });
  s.wrap.style.opacity = "0";
}

export const ep03Decision4 = {
  id: "ep03-d4",
  title: "Twice the mean",
  kind: "decision",
  setup: ep03d4Setup,
  beats: [
    { caption: `Your call. Sports car repairs average ${motorEur(ep03Hi.mean)}, twice the ${motorEur(ep03Lo.mean)} of small cars. Both follow a Gamma with α = ${ep03Sp.alpha}. What is the sports car SD?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the standard deviation of the sports car repairs.",
      run: async (ctx) => {
        for (;;) {
          ep03d4State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep03d4State.group, prompt: "Sports car SD?", options: ep03d4Options, answer: "double" });
          if (chosen === "double") return;
          ctx.hint(ep03d4Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `SD = CV × mean = ${motorDec(ep03Sp.cv, 3)} × ${motorEur(ep03Hi.mean)} = ${motorEur(ep03Hi.sd)}. Double the mean, double the spread; the variance grows with the mean squared.`,
      more: {
        title: "The arithmetic",
        text: [
          `With α = ${ep03Sp.alpha}, θ = mean ÷ α: ${motorNum(ep03Lo.mean)} ÷ ${ep03Sp.alpha} = ${motorNum(ep03Lo.theta)} for small cars and ${motorNum(ep03Hi.mean)} ÷ ${ep03Sp.alpha} = ${motorNum(ep03Hi.theta)} for sports cars.`,
          `Variance = αθ²: ${ep03Sp.alpha} × ${motorNum(ep03Lo.theta)}² = ${motorNum(ep03Lo.var)} and ${ep03Sp.alpha} × ${motorNum(ep03Hi.theta)}² = ${motorNum(ep03Hi.var)}, four times as much. Their square roots: ${motorEur(ep03Lo.sd)} and ${motorEur(ep03Hi.sd)}, twice as much.`,
          `Quicker: CV = 1 ÷ √${ep03Sp.alpha} = ${motorDec(ep03Sp.cv, 3)} for both, so SD = ${motorDec(ep03Sp.cv, 3)} × mean. A Poisson is different: there the variance equals the mean, so it grows only in step with it.`,
        ],
      },
      run: async (ctx) => {
        ep03d4State.group.replaceChildren();
        ep03d4State.answer.textContent = `SD = ${motorDec(ep03Sp.cv, 3)} × ${motorEur(ep03Hi.mean)} = ${motorEur(ep03Hi.sd)}`;
        await sceneFadeIn(ctx, ep03d4State.answer, 500);
      },
    },
    {
      caption: "The Dice Hall's toolkit: Poisson for how many claims, allowing for overdispersion; Gamma for how big; Bernoulli and binomial for yes or no.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03d4State.chart, 300);
        await sceneFadeOut(ctx, ep03d4State.answer, 300);
        await sceneFadeIn(ctx, ep03d4State.wrap, 600);
      },
    },
  ],
};
