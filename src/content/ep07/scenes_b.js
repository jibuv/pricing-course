/**
 * scenes_b.js — episode 7, decision 1 and scene 3: the learner weighs two
 * averages by their claim counts, then the Gamma GLM with a log link is fitted
 * to the Small Motor Book and set beside the true relativities built into it.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCard, motorCoin } from "../shared/motor_objects.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep07Trust = bibleFigures.ep07.trust;
const ep07Sev = bibleFigures.small.od_partial_severity;
const ep07True = bibleFigures.ep07.true_sev;
const ep07Pfit = bibleFigures.ep07.policy_fit;
const ep07Avg = bibleFigures.ep07.book_average;

/* --------------------------------------------------------- decision 1 */

const ep07d1State = { group: null, answer: null };
const ep07d1Options = [
  { id: "same", label: "The same weight", x: 230, y: 540, width: 360, height: 90 },
  { id: "four", label: "4 times the weight", x: 620, y: 540, width: 360, height: 90 },
  { id: "sixteen", label: "16 times the weight", x: 1010, y: 540, width: 360, height: 90 },
];
const ep07d1Hints = {
  same: `B's average comes from ${ep07Trust.b_claims} claims. It wobbles far less than a single claim, so it deserves more say.`,
  four: `4 is how much smaller B's spread is: √${ep07Trust.b_claims} = 4. Weights follow the variance, σ² ÷ ${ep07Trust.b_claims}, which is ${ep07Trust.b_claims} times smaller.`,
};

function ep07d1Setup(ctx) {
  motorCard(ctx, ctx.root, 230, 130, { width: 520, title: "Policy A", tone: "cost", size: 30, lines: [`${ep07Trust.a_claims} claim`, `average ${motorEur(ep07Trust.a_average)}`] });
  motorCard(ctx, ctx.root, 850, 130, { width: 520, title: "Policy B", tone: "cost", size: 30, lines: [`${ep07Trust.b_claims} claims`, `average ${motorEur(ep07Trust.b_average)}`] });
  motorCoin(ctx, ctx.root, 490, 350, 14, "claims");
  for (let i = 0; i < ep07Trust.b_claims; i += 1) motorCoin(ctx, ctx.root, 885 + (i % 8) * 64, 335 + Math.floor(i / 8) * 34, 14, "claims");
  ep07d1State.answer = sceneText(ctx, ctx.root, "", 800, 460, { anchor: "middle", size: 40, tone: "right" });
  ep07d1State.group = ctx.el("g", {});
}

export const ep07Decision1 = {
  id: "ep07-d1",
  title: "How much to trust an average",
  kind: "decision",
  setup: ep07d1Setup,
  beats: [
    { caption: `Your call. Policy A had one claim of ${motorEur(ep07Trust.a_average)}. Policy B had ${ep07Trust.b_claims} claims averaging ${motorEur(ep07Trust.b_average)}. Both go into the severity model.`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Compared with A's average, how much weight should B's average get?",
      run: async (ctx) => {
        for (;;) {
          ep07d1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep07d1State.group, prompt: "B's weight compared with A's?", options: ep07d1Options, answer: "sixteen" });
          if (chosen === "sixteen") return;
          ctx.hint(ep07d1Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `Weight ${ep07Trust.b_claims}. Together: (${ep07Trust.a_claims} × ${motorEur(ep07Trust.a_average)} + ${ep07Trust.b_claims} × ${motorEur(ep07Trust.b_average)}) ÷ ${ep07Trust.a_claims + ep07Trust.b_claims} = ${motorEur(ep07Trust.combined)}, not the plain average of ${motorEur(ep07Trust.plain_mean)}.`,
      more: {
        title: "The weighted average, step by step",
        text: [
          `A's average is worth ${ep07Trust.a_claims} claim; B's is worth ${ep07Trust.b_claims}. Weighted average = (${ep07Trust.a_claims} × ${motorNum(ep07Trust.a_average)} + ${ep07Trust.b_claims} × ${motorNum(ep07Trust.b_average)}) ÷ (${ep07Trust.a_claims} + ${ep07Trust.b_claims}) = (${motorNum(ep07Trust.a_claims * ep07Trust.a_average)} + ${motorNum(ep07Trust.b_claims * ep07Trust.b_average)}) ÷ ${ep07Trust.a_claims + ep07Trust.b_claims} = ${motorEur(ep07Trust.combined)}.`,
          `The top line is simply the total cost of all ${ep07Trust.a_claims + ep07Trust.b_claims} claims, and the bottom is the number of claims. The plain average of the two averages, (${motorNum(ep07Trust.a_average)} + ${motorNum(ep07Trust.b_average)}) ÷ 2 = ${motorEur(ep07Trust.plain_mean)}, lets one claim count as much as sixteen.`,
        ],
      },
      run: async (ctx) => {
        ep07d1State.group.replaceChildren();
        await ctx.countTo(ep07d1State.answer, ep07Trust.plain_mean, ep07Trust.combined, 1000, (v) => `weighted average ${motorEur(v)}`);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 3 */

const ep07s3Rows = [
  ["body=hatchback", "Hatchback"], ["body=suv", "SUV"], ["body=sports", "Sports"],
  ["value_band=under_15k", "Value under €15k"], ["value_band=over_40k", "Value over €40k"],
  ["vehicle_age=0-2", "Vehicle age 0–2"], ["vehicle_age=8+", "Vehicle age 8+"],
];
const ep07s3X = (v) => 560 + ((v - 0.7) / 1.0) * 640;
const ep07s3State = { cards: null, formula: null, chart: null, dots: [], ranges: [], truths: [], texts: [] };
const ep07s3Ids = ["m-sev", "m-eq", "m-base", "m-x1", "m-body", "m-x2", "m-value", "m-x3", "m-age"];

function ep07s3Setup(ctx) {
  const cards = ctx.el("g", {});
  [["Response", "average claim size", "cost"], ["Weight", "number of claims", "claims"], ["Model", "Gamma, log link", "model"]].forEach(([t, l, tone], i) => {
    motorCard(ctx, cards, 160 + i * 440, 130, { width: 400, title: t, tone, size: 30, lines: [l] });
  });
  cards.style.opacity = "0";
  ep07s3State.cards = cards;
  ep07s3State.formula = formulaDraw(ctx, fRow([
    fText("severity", { id: "m-sev", tone: "cost" }), fOp("=", { id: "m-eq" }), fNum(motorEur(ep07Sev.base_severity), { id: "m-base", tone: "cost" }),
    fOp("×", { id: "m-x1" }), fText("body", { id: "m-body", tone: "model" }), fOp("×", { id: "m-x2" }),
    fText("value band", { id: "m-value", tone: "model" }), fOp("×", { id: "m-x3" }), fText("vehicle age", { id: "m-age", tone: "model" }),
  ]), { x: 800, y: 470, size: 46, align: "centre" });
  formulaHide(ep07s3State.formula, ep07s3Ids);
  const chart = ctx.el("g", {});
  ep07s3State.chart = chart;
  ctx.el("line", { x1: ep07s3X(1), y1: 100, x2: ep07s3X(1), y2: 570, style: "stroke: rgba(251,241,220,0.35); stroke-width: 2; stroke-dasharray: 8 8" }, chart);
  for (const v of [0.8, 1.0, 1.2, 1.4, 1.6]) sceneText(ctx, chart, motorDec(v, 1), ep07s3X(v), 610, { anchor: "middle", cls: "scene-small", tone: "muted" });
  ep07s3State.dots = [];
  ep07s3State.ranges = [];
  ep07s3State.truths = [];
  ep07s3State.texts = [];
  ep07s3Rows.forEach(([key, label], i) => {
    const y = 130 + i * 66;
    const r = ep07Sev.relativities[key];
    sceneText(ctx, chart, label, 520, y + 8, { anchor: "end", cls: "scene-small" });
    const range = ctx.el("rect", { x: ep07s3X(r.low), y: y - 10, width: ep07s3X(r.high) - ep07s3X(r.low), height: 20, rx: 10, style: "fill: var(--tone-model); opacity: 0" }, chart);
    const truth = ctx.el("line", { x1: ep07s3X(ep07True[key]), y1: y - 22, x2: ep07s3X(ep07True[key]), y2: y + 22, style: "stroke: var(--tone-right); stroke-width: 6; stroke-linecap: round; opacity: 0" }, chart);
    const dot = ctx.el("circle", { cx: ep07s3X(r.fitted), cy: y, r: 11, style: "fill: var(--tone-prompt)" }, chart);
    const text = sceneText(ctx, chart, `×${motorDec(r.fitted, 3)}`, 1240, y + 8, { size: 24 });
    ep07s3State.ranges.push(range);
    ep07s3State.truths.push(truth);
    ep07s3State.dots.push(dot);
    ep07s3State.texts.push(text);
  });
  chart.style.opacity = "0";
}

const ep07s3Pct = (key) => `${motorDec(ep07Sev.relativities[key].low, 2)} to ${motorDec(ep07Sev.relativities[key].high, 2)}`;

export const ep07Scene3 = {
  id: "ep07-s3",
  title: "The Gamma GLM",
  kind: "film",
  setup: ep07s3Setup,
  beats: [
    {
      caption: "The model is a Gamma GLM with a log link. Its response is each policy's average claim size; its weight is the number of claims.",
      more: {
        title: "The Gamma GLM",
        text: [
          "A Gamma GLM is a GLM whose response follows a Gamma distribution, the shape met in the Dice Hall: always positive, with a long tail to the right. Claim sizes look exactly like that.",
          "In a Gamma model the spread grows with the mean: the variance is φ × μ², where μ is the expected claim and φ the dispersion parameter. A €10,000 claim wobbles more in euros than a €1,000 claim, but about the same in percentage terms.",
          "For an average of n claims the variance becomes φ × μ² ÷ n, which is why each policy's weight is its number of claims.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep07s3State.cards, 700),
    },
    {
      caption: "With a log link the factors multiply, just as in the frequency model: severity = base × body factor × value band factor × vehicle age factor.",
      run: (ctx) => formulaBuild(ctx, ep07s3State.formula, ep07s3Ids, { each: 250 }),
    },
    {
      caption: `Fitted on the ${motorNum(ep07Pfit.policies_with_claims)} claiming policies: base ${motorEur(ep07Sev.base_severity)} per claim, sports cars ×${motorDec(ep07Sev.relativities["body=sports"].fitted, 3)}, cars over €40k ×${motorDec(ep07Sev.relativities["value_band=over_40k"].fitted, 3)}.`,
      more: {
        title: "Reading the relativities",
        text: [
          `The base is a sedan worth €15k to €40k, aged 3 to 7 years: its expected repair claim is ${motorEur(ep07Sev.base_severity)}. Every other car multiplies that by its factors.`,
          `A sports car worth over €40k and eight or more years old: ${motorEur(ep07Sev.base_severity)} × ${motorDec(ep07Sev.relativities["body=sports"].fitted, 3)} × ${motorDec(ep07Sev.relativities["value_band=over_40k"].fitted, 3)} × ${motorDec(ep07Sev.relativities["vehicle_age=8+"].fitted, 3)} = ${motorEur(ep07Sev.base_severity * ep07Sev.relativities["body=sports"].fitted * ep07Sev.relativities["value_band=over_40k"].fitted * ep07Sev.relativities["vehicle_age=8+"].fitted)}.`,
          `Fitting one row per claim, or one row per policy with its average and a weight equal to its claim count, gives exactly the same answer: base ${motorEur(ep07Pfit.base)}, sports ×${motorDec(ep07Pfit.relativities["body=sports"].fitted, 3)}. The weights make the two the same.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep07s3State.cards, 300);
        await sceneFadeOut(ctx, ep07s3State.formula.group, 300);
        await sceneFadeIn(ctx, ep07s3State.chart, 700);
      },
    },
    {
      caption: "Each purple bar is the model's range of plausible values; the green tick is the true value built into the book. Every tick lies inside its bar: the model finds the truth.",
      more: {
        title: "Model against truth",
        text: [
          `The bars show the range of values the data could reasonably support, given how much the claims wobble. Sports: fitted ${motorDec(ep07Sev.relativities["body=sports"].fitted, 3)}, range ${ep07s3Pct("body=sports")}, true ${motorDec(ep07True["body=sports"], 2)}. Value over €40k: fitted ${motorDec(ep07Sev.relativities["value_band=over_40k"].fitted, 3)}, range ${ep07s3Pct("value_band=over_40k")}, true ${motorDec(ep07True["value_band=over_40k"], 2)}.`,
          `The base comes out a little high: ${motorEur(ep07Sev.base_severity)} against a true ${motorEur(ep07True.base)}, while the value-band factors sit a little low. They lean on each other, so predictions stay close: across all the book's repair claims the model's average expected claim is ${motorEur(ep07Avg.fitted)}; the truth is ${motorEur(ep07Avg.true)}.`,
          "How often a range misses by chance is a question for the Test Track.",
        ],
      },
      run: async (ctx) => {
        for (const r of ep07s3State.ranges) await ctx.animate(r, [{ opacity: 0 }, { opacity: 0.55 }], { duration: 150 });
        for (const r of ep07s3State.ranges) r.style.opacity = "0.55";
        for (const t of ep07s3State.truths) t.style.opacity = "1";
        ep07s3Rows.forEach(([key], i) => { ep07s3State.texts[i].textContent = `×${motorDec(ep07Sev.relativities[key].fitted, 3)} · true ${motorDec(ep07True[key], 2)}`; });
        await ctx.wait(400);
      },
    },
  ],
};
