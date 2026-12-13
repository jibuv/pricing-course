/**
 * scenes_e.js — episode 13, scene 7 and decision 3: the Tweedie family, its
 * variance φμ^p, the three shapes it spans, and a slider for p that redraws
 * the variance function; then the learner chooses p by profile likelihood,
 * sliding through fits of the Small Motor Book at eight values of p.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorEur, motorDec, motorNum, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fSup } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep13F } from "./ep13_world.js";

const ep13Pf = ep13F.profile;
const ep13Pw = ep13F.power;
const ep13Lump = ep13F.lump;
const ep13PowerOf = (p) => ep13Pw.find((r) => Math.abs(r.p - p) < 1e-9);

/* ------------------------------------------------------------ scene 7 */

const ep13s7State = { formula: null, tiles: null, chart: null, curve: null, read1: null, read2: null, band: null, group: null };
const ep13s7Ids = ["t-lhs", "t-eq", "t-phi", "t-x", "t-mu"];

function ep13s7Tile(ctx, parent, x, title, sub, draw) {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x, y: 230, width: 420, height: 300, rx: 16, style: "fill: rgba(255,244,214,0.06); stroke: rgba(251,241,220,0.3); stroke-width: 2" }, g);
  sceneText(ctx, g, title, x + 210, 274, { anchor: "middle", tone: "prompt" });
  sceneText(ctx, g, sub, x + 210, 510, { anchor: "middle", cls: "scene-small" });
  ctx.el("line", { x1: x + 40, y1: 460, x2: x + 380, y2: 460, style: "stroke: rgba(251,241,220,0.5); stroke-width: 2" }, g);
  draw(g, x + 50, 460);
  return g;
}

const ep13s7Curve = (p) => {
  const pts = [];
  for (let m = 0; m <= 3.0001; m += 0.05) pts.push([m, Math.pow(m, p)]);
  return pts;
};

function ep13s7Setup(ctx) {
  ep13s7State.formula = formulaDraw(ctx, fRow([
    fText("variance", { id: "t-lhs", tone: "premium" }), fOp("=", { id: "t-eq" }), fVar("φ", { id: "t-phi", tone: "model" }), fOp("×", { id: "t-x" }),
    fSup(fVar("μ"), fVar("p"), { id: "t-mu", tone: "cost" }),
  ]), { x: 800, y: 150, size: 54, align: "centre" });
  formulaHide(ep13s7State.formula, ep13s7Ids);
  const tiles = ctx.el("g", {});
  ep13s7Tile(ctx, tiles, 110, "p = 1: Poisson", "whole numbers only", (g, x0, y0) => {
    [150, 70, 25, 8].forEach((h, i) => ctx.el("rect", { x: x0 + i * 80, y: y0 - h, width: 14, height: h, style: "fill: var(--tone-claims)" }, g));
  });
  ep13s7Tile(ctx, tiles, 590, "1 < p < 2: compound", "lump at 0 + skewed curve", (g, x0, y0) => {
    ctx.el("rect", { x: x0, y: y0 - 150, width: 14, height: 150, style: "fill: var(--tone-claims)" }, g);
    ctx.el("path", { d: `M${x0 + 30} ${y0} C${x0 + 70} ${y0 - 120} ${x0 + 110} ${y0 - 90} ${x0 + 180} ${y0 - 40} S${x0 + 280} ${y0 - 6} ${x0 + 320} ${y0 - 3}`, style: "fill: none; stroke: var(--tone-cost); stroke-width: 6" }, g);
  });
  ep13s7Tile(ctx, tiles, 1070, "p = 2: Gamma", "positive amounts, never 0", (g, x0, y0) => {
    ctx.el("path", { d: `M${x0} ${y0} C${x0 + 40} ${y0 - 150} ${x0 + 90} ${y0 - 120} ${x0 + 160} ${y0 - 60} S${x0 + 280} ${y0 - 8} ${x0 + 320} ${y0 - 4}`, style: "fill: none; stroke: var(--tone-cost); stroke-width: 6" }, g);
  });
  tiles.style.opacity = "0";
  ep13s7State.tiles = tiles;
  const chart = ctx.el("g", {});
  const ax = motorAxes(ctx, chart, { x: 200, y: 590, width: 640, height: 380, xmin: 0, xmax: 3, ymin: 0, ymax: 9,
    xticks: [0, 1, 2, 3].map((v) => ({ v, t: String(v) })), yticks: [0, 3, 6, 9].map((v) => ({ v, t: String(v) })),
    xlabel: "mean μ", ylabel: "μ to the power p" });
  const toPts = (p) => ep13s7Curve(p).map(([m, v]) => [ax.sx(m), ax.sy(v)]);
  ep13s7State.band = ctx.el("polygon", { points: [...toPts(1.5), ...toPts(1.7).reverse()].map((q) => q.join(",")).join(" "), style: "fill: var(--tone-premium); fill-opacity: 0.3" }, chart);
  ep13s7State.band.style.opacity = "0";
  motorPolyline(ctx, chart, toPts(1), "claims", 3).style.strokeDasharray = "10 8";
  motorPolyline(ctx, chart, toPts(2), "cost", 3).style.strokeDasharray = "10 8";
  sceneText(ctx, chart, "p = 2", ax.sx(3) + 12, ax.sy(9) + 8, { cls: "scene-small", tone: "cost" });
  sceneText(ctx, chart, "p = 1", ax.sx(3) + 12, ax.sy(3) + 8, { cls: "scene-small", tone: "claims" });
  ep13s7State.curve = motorPolyline(ctx, chart, toPts(1.5), "model", 6);
  ep13s7State.toPts = toPts;
  ep13s7State.read1 = sceneText(ctx, chart, "", 1240, 240, { anchor: "middle", size: 44, tone: "model" });
  ep13s7State.read2 = sceneText(ctx, chart, "", 1240, 310, { anchor: "middle" });
  chart.style.opacity = "0";
  ep13s7State.chart = chart;
  ep13s7State.group = ctx.el("g", {});
  ep13s7Draw(1.5);
}

function ep13s7Draw(p) {
  ep13s7State.curve.setAttribute("points", ep13s7State.toPts(p).map((q) => q.join(",")).join(" "));
  ep13s7State.read1.textContent = `p = ${motorDec(p, 1)}`;
  ep13s7State.read2.textContent = `Double the mean: variance × 2^${motorDec(p, 1)} = ${motorDec(ep13PowerOf(p).double, 2)}`;
}

const ep13s7Stops = ep13Pw.map((r) => ({ value: r.p, label: [1, 1.5, 2].includes(r.p) ? motorDec(r.p, 1) : "" }));

export const ep13Scene7 = {
  id: "ep13-s7",
  title: "Tweedie",
  kind: "film",
  setup: ep13s7Setup,
  beats: [
    {
      caption: "One family of distributions covers it: the Tweedie family. Each member has a mean μ and a variance φ × μ^p. The number p is called the variance power.",
      more: {
        title: "The parts of φμ^p",
        text: [
          "μ is the expected value: for a policy, its pure premium. φ is the dispersion parameter from the Dice Hall: one number for the whole model that scales every variance up or down.",
          "μ^p is the variance function from the Translator: it says how the spread grows as the mean grows. A Tweedie GLM uses a log link like the others, so its relativities multiply exactly as before.",
          "Tweedie is the name of the statistician who described the family. Its members differ only in p.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep13s7State.formula, ep13s7Ids, { each: 280 }),
    },
    {
      caption: "p = 1 is the Poisson; p = 2 is the Gamma. Every p between 1 and 2 is exactly a compound Poisson count of Gamma-sized claims: a lump at zero plus a skewed curve.",
      more: {
        title: "Between 1 and 2: a compound Poisson in disguise",
        text: [
          "For 1 < p < 2, a Tweedie amount behaves exactly like S = X1 + … + XN, with N a Poisson count and each X a Gamma-distributed amount. So it has e^(−λ) of its probability at exactly zero, and a continuous, skewed spread above zero.",
          "The number of claims, λ, follows from the other three: λ = μ^(2 − p) ÷ (φ × (2 − p)). You will meet a fitted example once p has been chosen.",
          "This is why actuaries use it for pure premiums: one distribution with the shape of the histogram you just saw.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s7State.tiles, 600),
    },
    {
      caption: "Slide p. The curve is the variance function μ^p: double the mean and the variance is multiplied by 2^p. Compare the dashed Poisson and Gamma lines.",
      more: `At p = 1 (Poisson), double the mean and the variance doubles. At p = 2 (Gamma), the variance goes up 2² = 4 times, because the standard deviation grows in step with the mean. At p = ${motorDec(1.5, 1)}: 2^1.5 = 2 × √2 ≈ ${motorDec(ep13PowerOf(1.5).double, 2)}. Policies with bigger expected costs are noisier, more than a Poisson count would say and less than a Gamma would.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep13s7State.tiles, 300);
        await sceneFadeIn(ctx, ep13s7State.chart, 500);
        ep13s7State.group.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep13s7State.group, prompt: "Variance power p", x1: 1000, x2: 1480, y: 520,
          min: 1, max: 2, step: 0.1, value: 1.5, stops: ep13s7Stops, format: (v) => `p = ${motorDec(v, 1)}`,
          onChange: (v) => ep13s7Draw(v), until: (v, visited) => visited.size >= 3, answer: 1.5,
        });
        ep13s7State.group.replaceChildren();
      },
    },
    {
      caption: "Motor books usually land between p = 1.5 and 1.7, the green band: claim counts bring the lump at zero, claim sizes bring the skew.",
      run: async (ctx) => {
        ep13s7State.group.replaceChildren();
        ep13s7Draw(1.6);
        await sceneFadeIn(ctx, ep13s7State.band, 600);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep13d3State = { ax: null, dots: new Map(), read: [], group: null, best: null, extra: null };
const ep13d3Lo = -50500;
const ep13d3Hi = -46500;

function ep13d3Setup(ctx) {
  ep13d3State.dots = new Map();
  ep13d3State.ax = motorAxes(ctx, ctx.root, { x: 220, y: 520, width: 860, height: 380, xmin: 1.15, xmax: 1.95, ymin: ep13d3Lo, ymax: ep13d3Hi,
    yticks: [-50000, -49000, -48000, -47000].map((v) => ({ v, t: motorNum(v) })), ylabel: "Log-likelihood of the fit (higher is better)" });
  ep13d3State.read = [sceneText(ctx, ctx.root, "", 1340, 210, { anchor: "middle", size: 44, tone: "model" }),
    sceneText(ctx, ctx.root, "", 1340, 280, { anchor: "middle" }),
    sceneText(ctx, ctx.root, "", 1340, 340, { anchor: "middle", tone: "premium" })];
  ep13d3State.best = sceneText(ctx, ctx.root, "", 1340, 420, { anchor: "middle", tone: "sun" });
  ep13d3State.extra = ctx.el("g", {});
  sceneText(ctx, ep13d3State.extra, `Read as a compound Poisson at the book's average ${motorEur(ep13Pf.mean, 2)}:`, 1340, 470, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, ep13d3State.extra, `λ = ${motorDec(ep13Pf.lambda, 4)} · no claim ${motorPct(ep13Pf.zero, 2)}`, 1340, 510, { anchor: "middle", cls: "scene-small", tone: "claims" });
  sceneText(ctx, ep13d3State.extra, `data: ${motorPct(ep13Lump.zero_share, 2)}`, 1340, 550, { anchor: "middle", cls: "scene-small" });
  ep13d3State.extra.style.opacity = "0";
  ep13d3State.group = ctx.el("g", {});
}

function ep13d3Show(ctx, p) {
  const g = ep13Pf.grid.find((r) => Math.abs(r.p - p) < 1e-9);
  if (!g) return;
  if (!ep13d3State.dots.has(g.p)) {
    const x = ep13d3State.ax.sx(g.p);
    const y = ep13d3State.ax.sy(g.loglik);
    ctx.el("line", { x1: x, y1: 520, x2: x, y2: y, style: "stroke: var(--tone-model); stroke-width: 4; stroke-opacity: 0.45" });
    ep13d3State.dots.set(g.p, ctx.el("circle", { cx: x, cy: y, r: 13, style: "fill: var(--tone-model)" }));
  }
  ep13d3State.read[0].textContent = `p = ${motorDec(g.p, 1)}`;
  ep13d3State.read[1].textContent = `best φ = ${motorNum(g.phi)}`;
  ep13d3State.read[2].textContent = `log-likelihood ${motorNum(g.loglik)}`;
}

const ep13d3Near = (visited, t) => [...visited].some((v) => Math.abs(v - t) < 1e-9);
const ep13d3Best = ep13Pf.grid.find((r) => r.p === ep13Pf.best);
const ep13d3Left = ep13Pf.grid.find((r) => Math.abs(r.p - (ep13Pf.best - 0.1)) < 1e-9);
const ep13d3Right = ep13Pf.grid.find((r) => Math.abs(r.p - (ep13Pf.best + 0.1)) < 1e-9);

export const ep13Decision3 = {
  id: "ep13-d3",
  title: "Choose p",
  kind: "decision",
  setup: ep13d3Setup,
  beats: [
    {
      caption: "How is p chosen? By profile likelihood: fit the Tweedie model at each p, find its best φ, and note how likely the data are under that fit. Keep the p that does best.",
      more: {
        title: "Profile likelihood, as a recipe",
        text: [
          `The fits here: the ${motorNum(ep13Pf.policies)} full-year policies of the Small Motor Book, all five rating factors, yearly cost capped at ${motorEur(ep13Pf.cap)} per policy, a log link.`,
          "Step 1. Pick a value of p, say 1.2. Fit the model by maximum likelihood, as at the Balance Scales. Try values of φ too and keep the one that makes the data most likely.",
          "Step 2. Write down that best log-likelihood: one number saying how well a Tweedie with this p explains the data.",
          "Step 3. Repeat for p = 1.3, 1.4, … 1.9. Plot the numbers against p. The top of the curve is the p to use.",
          "'Profile' because for each p we take only the best the other numbers can do, like tracing the ridge of a hill.",
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Your call. Slide p: each fit's log-likelihood appears as a dot. Higher is better. Find the best p, and check its neighbours on both sides.",
      run: async (ctx) => {
        ep13d3State.group.replaceChildren();
        let warned = false;
        const stops = ep13Pf.grid.map((r) => ({ value: r.p, label: motorDec(r.p, 1) }));
        await ctx.ask({
          type: "slider", root: ep13d3State.group, prompt: "Variance power p", x1: ep13d3State.ax.sx(1.2), x2: ep13d3State.ax.sx(1.9), y: 620,
          min: 1.2, max: 1.9, step: 0.1, value: 1.2, stops, format: (v) => `p = ${motorDec(v, 1)}`,
          onChange: (v) => {
            ep13d3Show(ctx, v);
            if (!warned && Math.abs(v - ep13Pf.best) < 1e-9 && !ctx.reducedMotion) {
              warned = true;
              ctx.hint("Is this the top? Make sure both neighbours are lower.", 2500);
            }
          },
          until: (v, visited) => Math.abs(v - ep13Pf.best) < 1e-9 && ep13d3Near(visited, ep13Pf.best - 0.1) && ep13d3Near(visited, ep13Pf.best + 0.1),
          answer: ep13Pf.best,
        });
        ep13d3State.group.replaceChildren();
        for (const r of ep13Pf.grid) ep13d3Show(ctx, r.p);
        ep13d3Show(ctx, ep13Pf.best);
      },
    },
    {
      caption: `p = ${motorDec(ep13Pf.best, 1)} wins: log-likelihood ${motorNum(ep13d3Best.loglik)}, ${motorNum(ep13d3Right.gap)} above p = ${motorDec(ep13d3Right.p, 1)} and ${motorNum(ep13d3Left.gap)} above p = ${motorDec(ep13d3Left.p, 1)}. Its best φ is ${motorNum(ep13Pf.best_phi)}.`,
      more: {
        title: "Reading the curve",
        text: [
          `Each dot is a whole fitted model. At p = ${motorDec(ep13Pf.best, 1)} the log-likelihood is ${motorNum(ep13d3Best.loglik)}; at ${motorDec(ep13d3Right.p, 1)} it is ${motorNum(ep13d3Right.loglik)}, lower by ${motorNum(ep13d3Right.gap)}; at ${motorDec(ep13d3Left.p, 1)} it is ${motorNum(ep13d3Left.loglik)}, lower by ${motorNum(ep13d3Left.gap)}.`,
          "Log-likelihoods are big negative numbers because they add a log of a small chance for every policy. Only the differences matter.",
          `The relativities hardly move with p: drivers 18–24 come out at ${motorDec(ep13Pf.grid[0].young, 3)} at p = ${motorDec(ep13Pf.grid[0].p, 1)} and ${motorDec(ep13Pf.grid[ep13Pf.grid.length - 1].young, 3)} at p = ${motorDec(ep13Pf.grid[ep13Pf.grid.length - 1].p, 1)}. p mostly decides how much weight big and small policies get, so a rough choice in 1.5–1.7 is usually fine.`,
        ],
      },
      run: async (ctx) => {
        const dot = ep13d3State.dots.get(ep13Pf.best);
        if (dot) dot.style.fill = "var(--tone-sun)";
        ep13d3State.best.textContent = `Best: p = ${motorDec(ep13Pf.best, 1)}`;
        await sceneFadeIn(ctx, ep13d3State.best, 400);
      },
    },
    {
      caption: `Read as a compound Poisson, this fit expects ${motorPct(ep13Pf.zero, 1)} of policies to claim nothing; the data show ${motorPct(ep13Lump.zero_share, 1)}. One model, and the lump at zero comes out right.`,
      more: `With μ = ${motorDec(ep13Pf.mean, 2)} (the average capped yearly cost), p = ${motorDec(ep13Pf.best, 1)} and φ = ${motorNum(ep13Pf.best_phi)}: λ = μ^(2 − p) ÷ (φ × (2 − p)) = ${motorDec(ep13Pf.mean, 2)}^0.5 ÷ (${motorNum(ep13Pf.best_phi)} × 0.5) = ${motorDec(ep13Pf.lambda, 4)} claims. Chance of none: e^(−${motorDec(ep13Pf.lambda, 4)}) = ${motorDec(ep13Pf.zero, 4)}. Each claim then averages μ ÷ λ ≈ ${motorEur(ep13Pf.claim_mean)}. The model never saw claim counts, only yearly costs, yet it rebuilds them.`,
      run: (ctx) => sceneFadeIn(ctx, ep13d3State.extra, 600),
    },
  ],
};
