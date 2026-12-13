/**
 * scenes_c.js — episode 12, decision 2 and scene 4: the learner predicts the
 * borrowed model's intercept (injury claims per property-damage claim), then
 * the borrowed relativities are set against the direct ones and the truth,
 * on this book and on 40 re-simulated books; rural is where borrowing fails.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep12Exposure, ep12Borrow, ep12Cred, ep12Resim, ep12Keys, ep12Names, ep12Rel, ep12Choose, ep12Tabs, ep12Chart, ep12TrueTick } from "./ep12_world.js";

const ep12Ratio = motorDec(ep12Borrow.ratio, 4);
const ep12PdTotal = motorNum(ep12Borrow.pd_predicted_total, 1);

/* --------------------------------------------------------- decision 2 */

const ep12d2State = { answer: null, group: null };

function ep12d2Setup(ctx) {
  motorCard(ctx, ctx.root, 330, 50, {
    width: 940, title: "The borrowed injury model", tone: "model", size: 30,
    lines: ["ln(expected injury claims) = ln(property-damage prediction) + β0",
      `Injury claims in the book: ${ep12Borrow.bi_claims}`,
      `Property-damage predictions, added over every cell: ${ep12PdTotal}`,
      `Car-years: ${motorNum(Math.round(ep12Exposure))}`],
  });
  ep12d2State.answer = sceneText(ctx, ctx.root, "", 800, 420, { anchor: "middle", size: 40, tone: "model" });
  ep12d2State.group = ctx.el("g", {});
}

const ep12d2Hints = {
  freq: `${motorDec(ep12Borrow.bi_frequency, 4)} is injury claims per car-year. The offset already carries each cell's exposure and property-damage rate, so e^β0 counts injury claims per property-damage claim.`,
  flip: `That is upside down: property-damage claims per injury claim. Expected injury claims = e^β0 × property-damage prediction, so e^β0 must be small.`,
};

export const ep12Decision2 = {
  id: "ep12-d2",
  title: "Predict the intercept",
  kind: "decision",
  setup: ep12d2Setup,
  beats: [
    {
      caption: `Your call. The property-damage model's predictions add up to ${ep12PdTotal} claims, its actual total, as the balance property demands. The book has ${ep12Borrow.bi_claims} injury claims.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Fitting the borrowed model by maximum likelihood, what will e^β0 come out at? The balance property holds for it too.",
      run: (ctx) => ep12Choose(ctx, ep12d2State.group, {
        prompt: "e^β0 = ?",
        options: ep12Tabs(["freq", "ratio", "flip"], [motorDec(ep12Borrow.bi_frequency, 4), ep12Ratio, motorDec(ep12Borrow.pd_predicted_total / ep12Borrow.bi_claims, 2)]),
        answer: "ratio", hints: ep12d2Hints,
      }),
    },
    {
      caption: `e^β0 = ${ep12Borrow.bi_claims} ÷ ${ep12PdTotal} = ${ep12Ratio}: about ${Math.round(ep12Borrow.ratio * 100)} injury claims for every 100 property-damage claims. One number, from ${ep12Borrow.bi_claims} claims, instead of six.`,
      more: {
        title: "Why the intercept is a ratio",
        text: [
          "With only an intercept, the likelihood equation from the Balance Scales says: fitted total = actual total. Each cell's fitted injury claims are e^β0 × its property-damage prediction, so the fitted total is e^β0 × (sum of the predictions).",
          `Set that equal to the actual total: e^β0 × ${ep12PdTotal} = ${ep12Borrow.bi_claims}, so e^β0 = ${ep12Borrow.bi_claims} ÷ ${ep12PdTotal} = ${ep12Ratio}. And the property-damage predictions add up to ${ep12PdTotal} because that model obeys the balance property as well.`,
          `Its range of plausible values is ${motorDec(ep12Borrow.ratio_low, 4)} to ${motorDec(ep12Borrow.ratio_high, 4)}. The simulator's true ratio for the base cell is ${motorDec(ep12Borrow.true_ratio, 4)}, inside it. The direct model spent its ${ep12Borrow.bi_claims} claims on six numbers; this one spends them all on one.`,
        ],
      },
      run: async (ctx) => {
        ep12d2State.group.replaceChildren();
        ep12d2State.answer.textContent = `e^β0 = ${ep12Borrow.bi_claims} ÷ ${ep12PdTotal} = ${ep12Ratio}`;
        await sceneFadeIn(ctx, ep12d2State.answer, 500);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 4 */

const ep12s4State = { chart: null, ticks: [], bars: null, rows: [], rural: null };
const ep12Cmp = ep12Borrow.compare;

function ep12s4Setup(ctx) {
  ep12s4State.chart = ctx.el("g", {});
  const chart = ep12Chart(ctx, ep12s4State.chart, { x: 400, y: 120, width: 760, step: 84, lo: 0.4, hi: 2.6, ticks: [0.5, 1, 1.5, 2, 2.5], keys: ep12Keys });
  sceneText(ctx, ep12s4State.chart, "● direct", 1220, 60, { cls: "scene-small", tone: "claims" });
  sceneText(ctx, ep12s4State.chart, "● borrowed", 1340, 60, { cls: "scene-small", tone: "model" });
  ep12s4State.rows = ep12Keys.map((k, i) => {
    const y = chart.ys[i];
    const g = ctx.el("g", {}, ep12s4State.chart);
    ctx.el("circle", { cx: chart.sx(ep12Cmp[k].direct), cy: y, r: 12, style: "fill: none; stroke: var(--tone-claims); stroke-width: 5" }, g);
    ctx.el("circle", { cx: chart.sx(ep12Cmp[k].borrowed), cy: y, r: 11, style: "fill: var(--tone-model)" }, g);
    sceneText(ctx, g, `${ep12Rel(ep12Cmp[k].direct)} · ${ep12Rel(ep12Cmp[k].borrowed)}`, 1200, y + 8, { cls: "scene-small" });
    const t = ctx.el("g", {}, g);
    ep12TrueTick(ctx, t, chart, y, ep12Cmp[k].true);
    sceneText(ctx, t, `true ${motorDec(ep12Cmp[k].true, 2)}`, 1400, y + 8, { cls: "scene-small", tone: "sun" });
    t.style.opacity = "0";
    ep12s4State.ticks.push(t);
    return g;
  });
  ep12s4State.bars = ctx.el("g", {});
  sceneText(ctx, ep12s4State.bars, `Average miss from the truth over ${ep12Resim.books} simulated books`, 800, 60, { anchor: "middle", size: 30 });
  const sx = (pct) => (pct / 40) * 700;
  ep12Keys.forEach((k, i) => {
    const y = 120 + i * 100;
    sceneText(ctx, ep12s4State.bars, ep12Names[k], 420, y + 18, { anchor: "end", cls: "scene-small" });
    const d = ep12Resim.miss_pct.direct[k];
    const b = ep12Resim.miss_pct.borrowed[k];
    ctx.el("rect", { x: 450, y: y - 8, width: sx(d), height: 26, rx: 6, style: "fill: var(--tone-claims)" }, ep12s4State.bars);
    sceneText(ctx, ep12s4State.bars, `direct ${d}%`, 465 + sx(d), y + 12, { cls: "scene-small", tone: "claims" });
    ctx.el("rect", { x: 450, y: y + 24, width: sx(b), height: 26, rx: 6, style: "fill: var(--tone-model)" }, ep12s4State.bars);
    sceneText(ctx, ep12s4State.bars, `borrowed ${b}%`, 465 + sx(b), y + 44, { cls: "scene-small", tone: "model" });
  });
  ep12s4State.bars.style.opacity = "0";
  const ru = ep12Borrow.rural;
  ep12s4State.rural = sceneText(ctx, ctx.root, `Rural adjustment: ${ep12Rel(ru.adjustment)}, range ${ep12Rel(ru.low)} to ${ep12Rel(ru.high)}`, 800, 640, { anchor: "middle", size: 32, tone: "model" });
  ep12s4State.rural.style.opacity = "0";
}

const ep12Ru = ep12Borrow.rural;

export const ep12Scene4 = {
  id: "ep12-s4",
  title: "Did borrowing work?",
  kind: "film",
  setup: ep12s4Setup,
  beats: [
    {
      caption: `Each row: the direct model (ring), the borrowed one (dot) and the truth (yellow tick). For drivers 60+, borrowed ${ep12Rel(ep12Cmp["driver_age=60+"].borrowed)} beats direct ${ep12Rel(ep12Cmp["driver_age=60+"].direct)}; metro is almost exact.`,
      run: async (ctx) => {
        for (const t of ep12s4State.ticks) await sceneFadeIn(ctx, t, 200);
      },
    },
    {
      caption: `One book can flatter either method. So simulate ${ep12Resim.books} fresh books and refit both. On average the direct relativities miss the truth by ${ep12Resim.average.direct}%, the borrowed ones by ${ep12Resim.average.borrowed}%.`,
      more: {
        title: "The re-simulation, step by step",
        text: [
          `The simulator drew ${ep12Resim.books} new Small Motor Books with the same true rules and different luck. On each, both models were refitted, and each relativity's miss was measured as |fitted ÷ true − 1|. A fitted 1.10 against a true 1.00 misses by 10%.`,
          `Averaged over the ${ep12Resim.books} books: ${ep12Keys.map((k) => `${ep12Names[k]} direct ${ep12Resim.miss_pct.direct[k]}%, borrowed ${ep12Resim.miss_pct.borrowed[k]}%`).join("; ")}.`,
          `Borrowed wins on ${ep12Resim.borrowed_closer} of ${ep12Resim.count} levels. The direct model is right on average but wobbles from book to book; the borrowed one wobbles far less. Only real companies cannot do this check: it needs a known truth.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s4State.chart, 300);
        await sceneFadeIn(ctx, ep12s4State.bars, 600);
      },
    },
    {
      caption: `Except rural: borrowed misses by ${ep12Resim.miss_pct.borrowed["location=rural"]}%. In the simulator, rural crashes injure more often (injury ${motorDec(ep12Cmp["location=rural"].true, 2)}, property damage ${motorDec(ep12Cmp["location=rural"].pd_true, 2)}). Borrowing assumes the shapes match.`,
      more: {
        title: "When the shapes differ",
        text: [
          `Borrowing hands injury the property-damage relativity. That is right only if the two perils move together. For rural areas they do not: the simulator's rural relativity is ${motorDec(ep12Cmp["location=rural"].pd_true, 2)} for property damage but ${motorDec(ep12Cmp["location=rural"].true, 2)} for injury, ${motorDec(ep12Ru.true_gap, 3)} times as high.`,
          "A plausible reason: country roads are faster, so a crash there is more likely to hurt someone than a city bump at walking pace.",
          "However many books we simulate, the borrowed rural relativity stays wrong: this is bias, not noise. More data of the same kind does not cure it; only an adjustment does.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s4State.bars, 300);
        await sceneFadeIn(ctx, ep12s4State.chart, 400);
        ep12s4State.rows.forEach((g, i) => { if (ep12Keys[i] !== "location=rural") g.style.opacity = "0.3"; });
      },
    },
    {
      caption: `One adjustment can help: add a rural term to the injury model. It estimates ${ep12Rel(ep12Ru.adjustment)}, but its range, ${ep12Rel(ep12Ru.low)} to ${ep12Rel(ep12Ru.high)}, includes 1: ${ep12Cred.rural.n} rural claims cannot prove it alone.`,
      more: {
        title: "One adjustment, and why only one",
        text: [
          `The adjusted model is ln(expected injury claims) = ln(property-damage prediction) + β0 + β1 × (rural). It now estimates two numbers. β1 says how much more often rural crashes injure than the property-damage shape suggests: e^β1 = ${ep12Rel(ep12Ru.adjustment)}.`,
          `Rural becomes ${ep12Rel(ep12Cmp["location=rural"].borrowed)} × ${ep12Rel(ep12Ru.adjustment)} = ${ep12Rel(ep12Ru.rural_relativity)}, near the true ${motorDec(ep12Cmp["location=rural"].true, 2)}, and the ratio for other areas drops to ${motorDec(ep12Ru.other_ratio, 4)}. But the deviance falls by only ${motorDec(ep12Ru.drop, 2)}, below the ${motorDec(ep12Ru.cut, 2)} a likelihood ratio test needs.`,
          "Every adjustment spends some of the thin data, and its own estimate is noisy. So allow one, where there is a reason outside the data, and keep the rest of the shape borrowed.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep12s4State.rural, 500),
    },
  ],
};
