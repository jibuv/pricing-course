/**
 * scenes_b.js — episode 4, scenes 3–4: why a straight line fails for claims
 * (a negative count, counts that are mostly zero, spread that grows with
 * size), then the three parts of a GLM built one at a time.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fVar, fOp, fSub, fText, fSup, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep04Random } from "./ep04_world.js";

const ep04Neg = bibleFigures.ep04.negative;
const ep04Counts = bibleFigures.ep04.counts;
const ep04Spread = bibleFigures.ep04.spread;

/* ------------------------------------------------------------ scene 3 */

const ep04s3State = { a: null, line: null, bad: null, b: null, c: null };

function ep04s3PanelA(ctx) {
  const g = ctx.el("g", {});
  const ax = motorAxes(ctx, g, {
    x: 200, y: 600, width: 900, height: 480, xmin: 0, xmax: 14, ymin: -5, ymax: 22,
    xticks: [0, 3, 6, 9, 12].map((v) => ({ v, t: String(v) })), yticks: [-5, 0, 5, 10, 15, 20].map((v) => ({ v, t: motorNum(v, 0) })),
    xlabel: "Years since licence", ylabel: "Claims per 100 car-years",
  });
  ctx.el("line", { x1: ax.sx(0), y1: ax.sy(0), x2: ax.sx(14), y2: ax.sy(0), style: "stroke: rgba(251,241,220,0.5); stroke-width: 2; stroke-dasharray: 8 8" }, g);
  for (const [x, y] of ep04Neg.points) ctx.el("circle", { cx: ax.sx(x), cy: ax.sy(y), r: 12, style: "fill: var(--tone-claims)" }, g);
  const line = ctx.el("g", {}, g);
  motorPolyline(ctx, line, [[ax.sx(0), ax.sy(ep04Neg.c)], [ax.sx(13), ax.sy(ep04Neg.c + ep04Neg.m * 13)]], "model");
  line.style.opacity = "0";
  const bad = ctx.el("g", {}, g);
  ctx.el("circle", { cx: ax.sx(ep04Neg.at), cy: ax.sy(ep04Neg.prediction), r: 16, style: "fill: var(--tone-wrong)" }, bad);
  sceneText(ctx, bad, `${motorNum(ep04Neg.prediction, 2)} claims?`, ax.sx(ep04Neg.at) - 30, ax.sy(ep04Neg.prediction) + 10, { anchor: "end", tone: "wrong" });
  sceneText(ctx, bad, `y = ${motorDec(ep04Neg.c, 1)} − ${motorDec(Math.abs(ep04Neg.m), 2)}x`, 1130, 200, { tone: "model", size: 36 });
  bad.style.opacity = "0";
  return { g, line, bad };
}

function ep04s3PanelB(ctx) {
  const g = ctx.el("g", {});
  const n = ep04Counts.drivers;
  const ones = new Set();
  const twos = new Set();
  const claimers = ep04Counts.one + ep04Counts.two;
  for (let k = 0; k < claimers; k += 1) {
    const i = Math.floor((k * n) / claimers + ((k * 7) % 5));
    if (k % Math.round(claimers / ep04Counts.two) === 3 && twos.size < ep04Counts.two) twos.add(i);
    else ones.add(i);
  }
  for (let i = 0; i < n; i += 1) {
    const tone = twos.has(i) ? "sun" : ones.has(i) ? "claims" : "muted";
    ctx.el("circle", { cx: 260 + (i % 50) * 22, cy: 110 + Math.floor(i / 50) * 22, r: 7.5, style: `fill: var(--tone-${tone})` }, g);
  }
  const legend = [[`${motorNum(ep04Counts.zero)} drivers: no claim`, "muted"], [`${ep04Counts.one}: one claim`, "claims"], [`${ep04Counts.two}: two claims`, "sun"]];
  legend.forEach(([t, tone], i) => sceneText(ctx, g, t, 260 + i * 400, 620, { tone: tone === "muted" ? "paper" : tone, size: 32 }));
  g.style.opacity = "0";
  return g;
}

function ep04s3PanelC(ctx) {
  const g = ctx.el("g", {});
  const ax = motorAxes(ctx, g, {
    x: 260, y: 600, width: 1100, height: 440, xmin: 0, xmax: 9000, ymin: 0, ymax: 1,
    xticks: [0, 2000, 4000, 6000, 8000].map((v) => ({ v, t: motorEur(v) })), xlabel: "Claim size",
  });
  const rand = ep04Random(4242);
  const sigma = Math.sqrt(Math.log(1 + ep04Spread.cv * ep04Spread.cv));
  [[ep04Spread.small_mean, ep04Spread.small_sd, 0.72, "Small cars"], [ep04Spread.big_mean, ep04Spread.big_sd, 0.32, "Large cars"]].forEach(([mean, sd, row, label]) => {
    const y = ax.sy(row);
    ctx.el("rect", { x: ax.sx(Math.max(0, mean - sd)), y: y - 46, width: ax.sx(mean + sd) - ax.sx(Math.max(0, mean - sd)), height: 92, rx: 12, style: "fill: var(--tone-cost); fill-opacity: 0.14" }, g);
    for (let k = 0; k < 40; k += 1) {
      const z = Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand());
      const v = Math.min(8800, mean * 2.6, (mean / Math.sqrt(1 + ep04Spread.cv * ep04Spread.cv)) * Math.exp(sigma * z));
      ctx.el("circle", { cx: ax.sx(v), cy: y + (rand() - 0.5) * 70, r: 7, style: "fill: var(--tone-cost)" }, g);
    }
    ctx.el("line", { x1: ax.sx(mean), y1: y - 56, x2: ax.sx(mean), y2: y + 56, style: "stroke: var(--tone-prompt); stroke-width: 4" }, g);
    sceneText(ctx, g, `${label}: average ${motorEur(mean)}, typical miss ${motorEur(sd)}`, ax.sx(0) + 10, y - 62, { cls: "scene-small" });
  });
  g.style.opacity = "0";
  return g;
}

function ep04s3Setup(ctx) {
  const a = ep04s3PanelA(ctx);
  Object.assign(ep04s3State, { a: a.g, line: a.line, bad: a.bad });
  ep04s3State.a.style.opacity = "0";
  ep04s3State.b = ep04s3PanelB(ctx);
  ep04s3State.c = ep04s3PanelC(ctx);
}

export const ep04Scene3 = {
  id: "ep04-s3",
  title: "Why a straight line fails for claims",
  kind: "film",
  setup: ep04s3Setup,
  beats: [
    {
      caption: `Now fit a line to claims. Drivers with more years since their licence claim less: ${ep04Neg.points.map((p) => p[1]).join(", ").replace(/, (\d+)$/, " and $1")} claims per 100 car-years.`,
      run: (ctx) => sceneFadeIn(ctx, ep04s3State.a, 600),
    },
    {
      caption: `The least squares line is y = ${motorDec(ep04Neg.c, 1)} − ${motorDec(Math.abs(ep04Neg.m), 2)}x. At ${ep04Neg.at} years it predicts ${motorNum(ep04Neg.prediction, 2)} claims. A negative number of claims is impossible.`,
      more: {
        title: "A line keeps going; claims cannot go below zero",
        text: [
          `At x = ${ep04Neg.at}: y = ${motorDec(ep04Neg.c, 1)} − ${motorDec(Math.abs(ep04Neg.m), 2)} × ${ep04Neg.at} = ${motorDec(ep04Neg.c, 1)} − ${motorDec(Math.abs(ep04Neg.m) * ep04Neg.at, 2)} = ${motorNum(ep04Neg.prediction, 2)}. A straight line falls by the same amount every year, forever, so sooner or later it crosses zero.`,
          `Look at the data again: each step of 3 years multiplies the claims by about ${ep04Neg.per_year_ratio.map((r) => motorDec(r, 2)).join(", ")}. They shrink by a similar percentage, not by a fixed amount. A percentage can never take you below zero.`,
          "Keep that thought: the model we need multiplies.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep04s3State.line, 600);
        await sceneFadeIn(ctx, ep04s3State.bad, 500);
      },
    },
    {
      caption: `Counts are also whole numbers, mostly zero. Of ${motorNum(ep04Counts.drivers)} drivers at a frequency of ${motorDec(ep04Counts.lambda, 4)}, about ${ep04Counts.zero} claim nothing, ${ep04Counts.one} claim once and ${ep04Counts.two} twice.`,
      more: {
        title: "Counts are lumpy",
        text: [
          `With a Poisson frequency of λ = ${motorDec(ep04Counts.lambda, 4)}, the chance of no claim is e^−λ = ${motorDec(Math.exp(-ep04Counts.lambda), 3)}, so about ${ep04Counts.zero} of ${motorNum(ep04Counts.drivers)} drivers. The chance of one claim is λe^−λ = ${motorDec(ep04Counts.lambda * Math.exp(-ep04Counts.lambda), 4)}, about ${ep04Counts.one} drivers; the rest, about ${ep04Counts.two}, claim twice.`,
          "Least squares treats the errors as spread evenly either side of the line, like a smooth bell. Here the answers can only be 0, 1, 2 …, almost all of them 0. The errors look nothing like a bell.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep04s3State.a, 400);
        await sceneFadeIn(ctx, ep04s3State.b, 700);
      },
    },
    {
      caption: `And claim sizes spread more as they grow: bills around ${motorEur(ep04Spread.small_mean)} typically miss by ${motorEur(ep04Spread.small_sd)}, bills around ${motorEur(ep04Spread.big_mean)} by ${motorEur(ep04Spread.big_sd)}. A straight line assumes one spread everywhere.`,
      more: {
        title: "Spread that grows with the average",
        text: [
          `The "typical miss" is the standard deviation. For both groups the coefficient of variation is the same, ${motorDec(ep04Spread.cv, 1)}: ${motorEur(ep04Spread.small_sd)} ÷ ${motorEur(ep04Spread.small_mean)} = ${motorDec(ep04Spread.cv, 1)} and ${motorEur(ep04Spread.big_sd)} ÷ ${motorEur(ep04Spread.big_mean)} = ${motorDec(ep04Spread.cv, 1)}. Double the average and the spread doubles too. That is how a Gamma distribution behaves.`,
          "Least squares gives every point the same say, as if a €500 miss on a small bill were as surprising as a €500 miss on a large one. It is not, so the line is pulled around by the big, noisy claims.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep04s3State.b, 400);
        await sceneFadeIn(ctx, ep04s3State.c, 700);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 4 */

const ep04s4State = { panels: [], eta: null, link: null, links: [] };
const ep04EtaIds = ["eta", "eq", "b0", "p1", "b1", "p2", "b2", "p3", "dots"];
const ep04LinkIds = ["ln", "mu1", "eq1", "eta1", "then", "mu2", "eq2", "exp"];

function ep04s4Panel(ctx, x, title) {
  const g = ctx.el("g", {});
  ctx.el("rect", { x, y: 100, width: 460, height: 500, rx: 22, style: "fill: rgba(255,244,214,0.07); stroke: var(--tone-premium); stroke-width: 3" }, g);
  sceneText(ctx, g, title, x + 230, 150, { anchor: "middle", tone: "premium", size: 30 });
  g.style.opacity = "0";
  return g;
}

function ep04s4Setup(ctx) {
  ep04s4State.panels = [ep04s4Panel(ctx, 50, "1 · Distribution"), ep04s4Panel(ctx, 570, "2 · Linear predictor"), ep04s4Panel(ctx, 1090, "3 · Link function")];
  const [p1, p2, p3] = ep04s4State.panels;
  const pois = [0.55, 0.33, 0.1, 0.02];
  pois.forEach((p, k) => {
    ctx.el("rect", { x: 120 + k * 80, y: 330 - p * 260, width: 50, height: p * 260, rx: 6, style: "fill: var(--tone-claims)" }, p1);
    sceneText(ctx, p1, String(k), 145 + k * 80, 360, { anchor: "middle", cls: "scene-small" });
  });
  sceneText(ctx, p1, "Poisson: claim counts", 280, 400, { anchor: "middle", cls: "scene-small", tone: "claims" });
  const pts = [];
  for (let i = 0; i <= 40; i += 1) {
    const v = i / 8;
    pts.push([110 + i * 8.5, 560 - 110 * (v * v * Math.exp(-1.6 * v)) * 2.2]);
  }
  motorPolyline(ctx, p1, pts, "cost");
  sceneText(ctx, p1, "Gamma: claim sizes", 280, 588, { anchor: "middle", cls: "scene-small", tone: "cost" });
  ep04s4State.eta = formulaDraw(ctx, fRow([
    fVar("η", { id: "eta", tone: "model" }), fOp("=", { id: "eq" }), fSub(fVar("β"), fNum("0"), { id: "b0", tone: "model" }),
    fOp("+", { id: "p1" }), fRow([fSub(fVar("β"), fNum("1")), fSub(fVar("x"), fNum("1"))], { id: "b1", tone: "model" }),
    fOp("+", { id: "p2" }), fRow([fSub(fVar("β"), fNum("2")), fSub(fVar("x"), fNum("2"))], { id: "b2", tone: "model" }),
    fOp("+", { id: "p3" }), fText("…", { id: "dots" }),
  ]), { x: 800, y: 300, size: 40, align: "centre", parent: p2 });
  formulaHide(ep04s4State.eta, ep04EtaIds);
  sceneText(ctx, p2, "one coefficient β", 800, 420, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, p2, "for each column x", 800, 455, { anchor: "middle", cls: "scene-small" });
  ep04s4State.link = formulaDraw(ctx, fRow([
    fText("ln\u00A0", { id: "ln" }), fVar("μ", { id: "mu1", tone: "premium" }), fOp("=", { id: "eq1" }), fVar("η", { id: "eta1", tone: "model" }),
    fOp("⇒", { id: "then" }), fVar("μ", { id: "mu2", tone: "premium" }), fOp("=", { id: "eq2" }), fSup(fText("e"), fVar("η", { tone: "model" }), { id: "exp" }),
  ]), { x: 1320, y: 270, size: 36, align: "centre", parent: p3 });
  formulaHide(ep04s4State.link, ep04LinkIds);
  ep04s4State.links = [["identity: μ = η", "paper"], ["log: μ = e^η", "premium"], ["logit: for probabilities", "sky"]].map(([t, tone], i) => {
    const n = sceneText(ctx, p3, t, 1130, 400 + i * 56, { tone, size: 28 });
    n.style.opacity = "0";
    return n;
  });
}

export const ep04Scene4 = {
  id: "ep04-s4",
  title: "The three parts of a GLM",
  kind: "film",
  setup: ep04s4Setup,
  beats: [
    {
      caption: "A generalised linear model, or GLM, fixes all three problems with three parts. First, the distribution: Poisson for claim counts, Gamma for claim sizes.",
      more: {
        title: "Part 1: the distribution",
        text: [
          "The distribution says what kind of numbers the answer can be, and how they scatter around their average.",
          "Poisson gives whole numbers 0, 1, 2 … with most of the weight near zero when the frequency is small: exactly what claim counts look like.",
          "Gamma gives positive amounts with a long tail to the right, and its spread grows in step with its average: exactly what claim sizes look like.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s4State.panels[0], 600),
    },
    {
      caption: "Second, the linear predictor η (eta): a sum β₀ + β₁x₁ + β₂x₂ + …, with one coefficient β for each column of data.",
      more: {
        title: "Part 2: the linear predictor",
        text: [
          "η is the Greek letter eta. It is a plain sum: start from β₀ and add each coefficient β times its x.",
          "A coefficient is just a number the model chooses, like the slope m and the crossing point c of a straight line. β₀ plays the part of c; each other β is a slope for its own column.",
          "An x can be a measurement, like a car's age in years, or a 0/1 switch that says whether a policy has some feature. Because η is a sum of β × x, it is called linear.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep04s4State.panels[1], 500);
        await formulaBuild(ctx, ep04s4State.eta, ep04EtaIds, { each: 220 });
      },
    },
    {
      caption: "Third, the link function joins η to the average μ. With the log link, ln μ = η, so μ = e^η: always positive, whatever η is.",
      more: {
        title: "Part 3: the link function",
        text: [
          "The link function says how the sum η is turned into the average μ we want to predict (a frequency, or an average claim size).",
          "With the log link, ln μ = η. Undo the logarithm by raising e to both sides: μ = e^η.",
          `e to any power is positive: e^2 = ${motorDec(Math.exp(2), 3)}, e^0 = 1, e^−3 = ${motorDec(Math.exp(-3), 3)}. So however negative η gets, the predicted frequency never drops below zero. That fixes the first failure.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep04s4State.panels[2], 500);
        await formulaBuild(ctx, ep04s4State.link, ep04LinkIds, { each: 220 });
      },
    },
    {
      caption: "Three links to know: identity, μ = η, which is the straight line; log, for counts and costs; and logit, for probabilities that must stay between 0 and 1.",
      more: {
        title: "Identity, log and logit",
        text: [
          "Identity: μ = η. The average is the sum itself. With a bell-shaped distribution, this is exactly least squares, so the straight line was a GLM all along, just the wrong one for claims.",
          "Log: ln μ = η. The average is e^η, always positive, and, as you will see shortly, built by multiplying.",
          "Logit: ln(μ ÷ (1 − μ)) = η. It keeps μ between 0 and 1, so it suits a probability, such as the chance that a damaged car cannot be repaired. It returns in later stations.",
        ],
      },
      run: async (ctx) => {
        for (const n of ep04s4State.links) await sceneFadeIn(ctx, n, 350);
      },
    },
  ],
};
