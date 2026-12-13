/**
 * scenes_c.js — episode 10, decision 2 and scene 5: the learner picks the
 * A/E table that can catch an older tariff (driver age only); then the
 * overdispersion check, Pearson chi-square over degrees of freedom, on a gauge.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorDec, motorNum } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum, fVar, fSup, fBigOp, fParen, fSqrt } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep10Sm, ep10Res, ep10AeChart, ep10Gauge } from "./ep10_world.js";

const ep10c2Loc = ep10Sm.ae.current_by_location;
const ep10c2Age = ep10Sm.ae.current_by_driver_age;
const ep10c2Name = { metro: "Metro", other_urban: "Other urban", rural: "Rural" };
const ep10c5D = ep10Sm.dispersion;

/* --------------------------------------------------------- decision 2 */

const ep10d2State = { group: null, card: null, chart: null };
const ep10d2Options = [
  { id: "age", label: "A/E by driver age", x: 170, y: 520, width: 400, height: 90 },
  { id: "book", label: "A/E for the whole book", x: 600, y: 520, width: 400, height: 90 },
  { id: "location", label: "A/E by location", x: 1030, y: 520, width: 400, height: 90 },
];
const ep10d2Hints = {
  age: `Driver age is in the tariff, so the balance property makes its A/E 1.00 at every age (e.g. ${ep10c2Age[0].actual} actual, ${motorDec(ep10c2Age[0].expected, 1)} expected), whatever else is wrong.`,
  book: "The base rate makes total expected claims equal total actual claims, so the whole book's A/E is always 1.00. It cannot catch anything.",
};

function ep10d2Setup(ctx) {
  ep10d2State.card = motorCard(ctx, ctx.root, 380, 110, {
    width: 840, title: "An older tariff for own-damage claim frequency", tone: "premium", size: 30,
    lines: ["Base rate × a factor for driver age.", "Nothing else: no body, location or vehicle age.", "Fitted to the same Small Motor Book."],
  });
  ep10d2State.group = ctx.el("g", {});
  ep10d2State.chart = ep10AeChart(ctx, ctx.root, {
    x: 560, y: 200, width: 700, step: 100, min: 0.6, max: 1.4,
    rows: ep10c2Loc.map((r) => ({ label: ep10c2Name[r.level], value: r.a_over_e })),
  });
  ep10d2State.chart.group.style.opacity = "0";
}

export const ep10Decision2 = {
  id: "ep10-d2",
  title: "Which A/E table can catch it?",
  kind: "decision",
  setup: ep10d2Setup,
  beats: [
    { caption: "Your call. An older tariff rates own-damage claim frequency by driver age alone. You suspect it is wrong. Which A/E table could show it?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the table that can come out different from 1.00.",
      run: async (ctx) => {
        for (;;) {
          ep10d2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep10d2State.group, prompt: "Which table?", options: ep10d2Options, answer: "location" });
          if (chosen === "location") return;
          ctx.hint(ep10d2Hints[chosen], 6500);
          await ctx.wait(6500);
        }
      },
    },
    {
      caption: `By location: metro ${motorDec(ep10c2Loc[0].a_over_e, 2)}, rural ${motorDec(ep10c2Loc[2].a_over_e, 2)}. The old tariff undercharges city drivers and overcharges rural ones: location is missing.`,
      more: {
        title: "Reading the location table",
        text: [
          ...ep10c2Loc.map((r) => `${ep10c2Name[r.level]}: ${motorNum(r.actual)} actual ÷ ${motorNum(r.expected, 1)} expected = ${motorDec(r.a_over_e, 2)}.`),
          "Metro drivers had about a fifth more claims than the old tariff expected; rural drivers about a quarter fewer. Because the tariff balances overall, the rural drivers' overcharge pays for the metro drivers' undercharge.",
          "This is how A/E earns its keep: run it for every factor you have, in the model or not, and look hardest at the ones the model leaves out.",
        ],
      },
      run: async (ctx) => {
        ep10d2State.group.replaceChildren();
        await sceneFadeOut(ctx, ep10d2State.card.group, 300);
        await sceneFadeIn(ctx, ep10d2State.chart.group, 300);
        await ep10d2State.chart.grow(450);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep10s5State = { hist: null, chi: null, ratio: null, note: null, gauge: null, numbers: null };

/** Bars of a count distribution (no figures shown: the shape is the point). */
function ep10s5Hist(ctx, parent, x, probs, tone, label) {
  const g = ctx.el("g", {}, parent);
  const max = 0.22;
  probs.forEach((p, k) => {
    const h = (p / max) * 220;
    ctx.el("rect", { x: x + k * 36, y: 420 - h, width: 28, height: h, rx: 4, style: `fill: var(--tone-${tone})` }, g);
  });
  ctx.el("line", { x1: x - 10, y1: 420, x2: x + probs.length * 36, y2: 420, style: "stroke: rgba(251,241,220,0.5); stroke-width: 3" }, g);
  sceneText(ctx, g, label, x + (probs.length * 36) / 2, 470, { anchor: "middle", cls: "scene-label", tone });
  sceneText(ctx, g, "claims in a year →", x + (probs.length * 36) / 2, 510, { anchor: "middle", cls: "scene-small" });
  return g;
}

function ep10s5Setup(ctx) {
  const mean = 4;
  const k = 4;  // negative binomial with mean 4 and k 4: variance 4 + 16/4 = 8
  const pois = [];
  const nb = [];
  let pp = Math.exp(-mean);
  let pn = (k / (k + mean)) ** k;
  for (let n = 0; n < 13; n += 1) {
    pois.push(pp);
    nb.push(pn);
    pp *= mean / (n + 1);
    pn *= ((n + k) / (n + 1)) * (mean / (k + mean));
  }
  ep10s5State.hist = ctx.el("g", {});
  ep10s5Hist(ctx, ep10s5State.hist, 140, pois, "model", "Poisson: variance = mean");
  ep10s5Hist(ctx, ep10s5State.hist, 900, nb, "claims", "Overdispersed: variance > mean");
  ep10s5State.hist.style.opacity = "0";
  ep10s5State.chi = formulaDraw(ctx, fRow([
    fText("Pearson χ²", { id: "c1", tone: "prompt" }), fOp("=", { id: "c2" }),
    fBigOp("Σ", fText("cells"), null, fSup(fParen(fFrac(fRow([fVar("y", { tone: "claims" }), fOp("−"), fVar("μ", { tone: "model" })]), fSqrt(fVar("μ", { tone: "model" })))), fNum("2")), { id: "c3" }),
  ]), { x: 800, y: 170, size: 40, align: "centre" });
  ep10s5State.ratio = formulaDraw(ctx, fRow([
    fText("dispersion", { id: "r1", tone: "prompt" }), fOp("=", { id: "r2" }),
    fFrac(fText("Pearson χ²"), fText("degrees of freedom"), { id: "r3" }), fOp("≈", { id: "r4" }), fNum("1", { id: "r5", tone: "right" }),
  ]), { x: 800, y: 380, size: 40, align: "centre" });
  formulaHide(ep10s5State.chi, ["c1", "c2", "c3"]);
  formulaHide(ep10s5State.ratio, ["r1", "r2", "r3", "r4", "r5"]);
  ep10s5State.note = sceneText(ctx, ctx.root, "for a true Poisson model", 800, 470, { anchor: "middle", tone: "muted", size: 30 });
  ep10s5State.note.style.opacity = "0";
  ep10s5State.gauge = ep10Gauge(ctx, ctx.root, 800, 480, 230, 0, 2, [0, 0.5, 1, 1.5, 2]);
  ep10s5State.gauge.group.style.opacity = "0";
  ep10s5State.numbers = sceneText(ctx, ctx.root, `${motorNum(ep10c5D.pearson_chi2, 1)} ÷ (${ep10c5D.cells} − ${ep10c5D.params}) = ${motorNum(ep10c5D.pearson_chi2, 1)} ÷ ${ep10c5D.df_resid} = ${motorDec(ep10c5D.ratio, 2)}`, 800, 600, { anchor: "middle", size: 40, tone: "right" });
  ep10s5State.numbers.style.opacity = "0";
}

export const ep10Scene5 = {
  id: "ep10-s5",
  title: "Is it really Poisson?",
  kind: "film",
  setup: ep10s5Setup,
  beats: [
    {
      caption: "At the Dice Hall, a Poisson count had variance equal to its mean. Real claim counts often vary more than that: overdispersion. Pearson residuals can test for it.",
      run: (ctx) => sceneFadeIn(ctx, ep10s5State.hist, 700),
    },
    {
      caption: "Square each cell's Pearson residual and add them up: the Pearson chi-square. For a true Poisson each square averages 1, so the total is close to the degrees of freedom.",
      more: {
        title: "Why each square averages 1",
        text: [
          "A cell's squared Pearson residual is (y − μ)² ÷ μ. On average (y − μ)² is the variance, the average squared distance from the mean.",
          "For a Poisson count the variance equals μ, so the average of (y − μ)² ÷ μ is μ ÷ μ = 1.",
          "Add up one such square per cell and you expect about one per cell, minus a little for every parameter the model fitted: fitting pulls the fitted values towards the data. That count, cells minus parameters, is the degrees of freedom from the Test Track.",
          `So Pearson χ² ÷ degrees of freedom should be near 1. Well above 1 means overdispersion. (The Tiny Book's ${motorDec(ep10Res.pearson_chi2, 2)} on 1 degree of freedom is too little to judge.)`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s5State.hist, 300);
        await formulaBuild(ctx, ep10s5State.chi, ["c1", "c2", "c3"], { each: 300 });
        await formulaBuild(ctx, ep10s5State.ratio, ["r1", "r2", "r3", "r4", "r5"], { each: 250 });
        await sceneFadeIn(ctx, ep10s5State.note, 300);
      },
    },
    {
      caption: `Small Motor Book, own-damage frequency: ${ep10c5D.cells} cells, ${ep10c5D.params} parameters, ${ep10c5D.df_resid} degrees of freedom. ${motorNum(ep10c5D.pearson_chi2, 1)} ÷ ${ep10c5D.df_resid} = ${motorDec(ep10c5D.ratio, 2)}. Close to 1: Poisson holds.`,
      more: {
        title: "The check, and what to do if it fails",
        text: [
          `Frequency Street's model has ${ep10c5D.params} parameters (1 base plus 3 + 3 + 2 + 2 factor levels) fitted to ${ep10c5D.cells} cells, leaving ${ep10c5D.cells} − ${ep10c5D.params} = ${ep10c5D.df_resid} degrees of freedom. The squared Pearson residuals add up to ${motorNum(ep10c5D.pearson_chi2, 1)}, and ${motorNum(ep10c5D.pearson_chi2, 1)} ÷ ${ep10c5D.df_resid} = ${motorDec(ep10c5D.ratio, 2)}.`,
          `Suppose it had come out at ${motorDec(ep10c5D.illustration_ratio, 1)}. The relativities would still be fine, but every standard error would be too small by a factor of √${motorDec(ep10c5D.illustration_ratio, 1)} = ${motorDec(ep10c5D.illustration_se_factor, 2)}, so intervals would look tighter than they are.`,
          `The fixes are the Dice Hall's: quasi-Poisson (keep the fit, multiply standard errors by ${motorDec(ep10c5D.illustration_se_factor, 2)}) or a negative binomial model.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s5State.chi.group, 250);
        await sceneFadeOut(ctx, ep10s5State.ratio.group, 250);
        await sceneFadeOut(ctx, ep10s5State.note, 250);
        await sceneFadeIn(ctx, ep10s5State.gauge.group, 400);
        await ep10s5State.gauge.point(ep10c5D.ratio);
        await sceneFadeIn(ctx, ep10s5State.numbers, 400);
      },
    },
  ],
};
