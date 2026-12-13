/**
 * scenes_f.js — episode 9, decision 4 and scene 8: the learner predicts how
 * many of 20 re-simulated 95% intervals miss the truth, the 20 intervals
 * draw around the true line; then scaled deviance, a whole-factor test on the
 * Small Motor Book, and the toolkit.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fVar } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep09F, ep09Interval, ep09Choose, ep09And } from "./ep09_world.js";

const ep09fR = ep09F.resim;
const ep09fMissed = ep09fR.runs.map((r, i) => ({ ...r, run: i + 1 })).filter((r) => r.miss);
const ep09fSx = (v) => 300 + ((v - 0.62) / 0.4) * 1000;
const ep09fRowY = (i) => 140 + i * 23;

/* --------------------------------------------------------- decision 4 */

const ep09d4State = { truth: null, rows: [], group: null, count: null, tally: null };
const ep09d4Options = [
  { id: "none", label: "None", x: 160, y: 300, width: 300, height: 90 },
  { id: "one", label: "About 1", x: 490, y: 300, width: 300, height: 90 },
  { id: "five", label: "About 5", x: 820, y: 300, width: 300, height: 90 },
  { id: "ten", label: "About 10", x: 1150, y: 300, width: 300, height: 90 },
];
const ep09d4Hints = {
  none: `95% is not 100%. By design about 5% of intervals miss: 0.05 × ${ep09fR.count} = ${motorDec(ep09fR.expected_misses, 0)}.`,
  five: `That would be 25% missing. A 95% interval misses 5% of the time: 0.05 × ${ep09fR.count} = ${motorDec(ep09fR.expected_misses, 0)}.`,
  ten: `That would be half of them. A 95% interval misses 5% of the time: 0.05 × ${ep09fR.count} = ${motorDec(ep09fR.expected_misses, 0)}.`,
};

function ep09d4Setup(ctx) {
  const axisY = ep09fRowY(19) + 30;
  ctx.el("line", { x1: 300, y1: axisY, x2: 1300, y2: axisY, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" });
  for (const t of [0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1]) {
    sceneText(ctx, ctx.root, motorDec(t, 2), ep09fSx(t), axisY + 34, { anchor: "middle", cls: "scene-small" });
  }
  sceneText(ctx, ctx.root, "rural relativity", 1300, axisY + 66, { anchor: "end", cls: "scene-small" });
  ep09d4State.truth = ctx.el("g", {});
  ctx.el("line", { x1: ep09fSx(ep09fR.truth), y1: 112, x2: ep09fSx(ep09fR.truth), y2: axisY, style: "stroke: var(--tone-right); stroke-width: 4" }, ep09d4State.truth);
  sceneText(ctx, ep09d4State.truth, `truth ${motorDec(ep09fR.truth, 2)}`, ep09fSx(ep09fR.truth), 100, { anchor: "middle", tone: "right" });
  ep09d4State.truth.style.opacity = "0";
  ep09d4State.rows = ep09fR.runs.map((r, i) => {
    const g = ctx.el("g", {});
    ep09Interval(ctx, g, ep09fSx, ep09fRowY(i), r.low, r.high, r.fitted, r.miss ? "wrong" : "model", 9);
    sceneText(ctx, g, `run ${i + 1}`, 280, ep09fRowY(i) + 6, { anchor: "end", size: 18, tone: r.miss ? "wrong" : "muted" });
    g.style.opacity = "0";
    return g;
  });
  ep09d4State.group = ctx.el("g", {});
  ep09d4State.count = sceneText(ctx, ctx.root, `${ep09fR.misses} of ${ep09fR.count} missed`, 1230, 300, { tone: ep09fR.misses ? "wrong" : "right", size: 36 });
  ep09d4State.count.style.opacity = "0";
  const t = ep09fR.tally;
  ep09d4State.tally = ctx.el("g", {});
  [`All ${t.relativities} relativities:`, `${t.misses} of ${t.intervals} missed`, `5% predicts ${motorDec(t.expected, 0)}`].forEach((line, i) => {
    sceneText(ctx, ep09d4State.tally, line, 1230, 380 + i * 36, { tone: i === 1 ? "sun" : "prompt" });
  });
  ep09d4State.tally.style.opacity = "0";
}

export const ep09Decision4 = {
  id: "ep09-d4",
  title: "One in twenty",
  kind: "decision",
  setup: ep09d4Setup,
  beats: [
    {
      caption: `A 95% interval should catch the truth in 95% of repeats. The Small Motor Book lets us check, because we know its true rural relativity: ${motorDec(ep09fR.truth, 2)}.`,
      more: {
        title: "Re-running the world",
        text: [
          `With real data we see one year and never learn the truth. The Small Motor Book was simulated from known true relativities, so we can do what is impossible in real life: run the year again. We simulate a fresh book of ${motorNum(50000)} policies ${ep09fR.count} times, each with a new seed and the same truth, and refit the own-damage frequency model each time.`,
          `Each refit gives its own estimate of the rural relativity and its own 95% interval. The question is how many of the ${ep09fR.count} intervals contain the true ${motorDec(ep09fR.truth, 2)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09d4State.truth, 600),
    },
    {
      caption: `Predict before the reveal: on average, how many of the ${ep09fR.count} re-simulated 95% intervals should miss the true ${motorDec(ep09fR.truth, 2)}?`,
      run: (ctx) => ep09Choose(ctx, ep09d4State.group, "How many miss?", ep09d4Options, "one", ep09d4Hints),
    },
    {
      caption: ep09fMissed.length
        ? `Here they are. ${ep09fR.count - ep09fR.misses} intervals cross the truth line; ${ep09And(ep09fMissed.map((r) => `run ${r.run} (${motorDec(r.low, 3)} to ${motorDec(r.high, 3)})`))} ${ep09fMissed.length > 1 ? "miss" : "misses"} it entirely.`
        : `Here they are. All ${ep09fR.count} intervals cross the truth line this time; over many repeats about 1 in 20 would miss.`,
      more: `Each bar is one refit: the dot is the fitted relativity, the bar its 95% interval. The bars wobble left and right because each simulated year has its own luck. Most straddle ${motorDec(ep09fR.truth, 2)}; a miss is a year whose luck pushed the estimate far enough that even 1.96 standard errors could not reach back to the truth. Nothing is wrong with that run's model: misses are part of the recipe.`,
      run: async (ctx) => {
        ep09d4State.group.replaceChildren();
        for (const g of ep09d4State.rows) await ctx.animate(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 }).then(() => { g.style.opacity = "1"; });
        await sceneFadeIn(ctx, ep09d4State.count, 500);
      },
    },
    {
      caption: `Across all ${ep09fR.tally.relativities} relativities the model is built to recover, ${ep09fR.tally.misses} of ${ep09fR.tally.intervals} intervals missed, close to the ${motorDec(ep09fR.tally.expected, 0)} that 5% predicts. That is what 95% means.`,
      more: {
        title: "What 95% does and does not promise",
        text: [
          `${ep09fR.tally.relativities} relativities × ${ep09fR.count} runs = ${ep09fR.tally.intervals} intervals; 5% of ${ep09fR.tally.intervals} is ${motorDec(ep09fR.tally.expected, 0)}, and ${ep09fR.tally.misses} missed. Two relativities, young drivers and sports cars, are left out of the tally: the model is missing something about young drivers in sports cars, which pulls both away from the truth. The Tuning Shop deals with it.`,
          "95% describes the recipe over many repeats, not one interval. Any single interval either contains the truth or does not; we just never know which. Over a whole tariff of many relativities, expect about 1 in 20 to be off.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09d4State.tally, 600),
    },
  ],
};

/* ------------------------------------------------------------ scene 8 */

const ep09s8State = { scaled: null, example: null, factor: null, kit: null };
const ep09s8Ids = ["sd-name", "sd-eq", "sd-frac"];
const ep09fSc = ep09F.scaled;
const ep09fFt = ep09F.factor_test;

function ep09s8Setup(ctx) {
  ep09s8State.scaled = formulaDraw(ctx, fRow([
    fText("scaled deviance", { id: "sd-name", tone: "sun" }), fOp("=", { id: "sd-eq" }),
    fFrac(fVar("D"), fVar("φ", { tone: "model" }), { id: "sd-frac" }),
  ]), { x: 800, y: 140, size: 44, align: "centre" });
  formulaHide(ep09s8State.scaled, ep09s8Ids);
  ep09s8State.example = sceneText(ctx, ctx.root, `φ = ${motorDec(ep09fSc.phi, 1)}: ${motorDec(ep09fSc.drop, 2)} ÷ ${motorDec(ep09fSc.phi, 1)} = ${motorDec(ep09fSc.scaled_drop, 2)}, still beyond ${motorDec(ep09F.cuts.df1, 2)}`, 800, 240, { anchor: "middle", tone: "prompt" });
  ep09s8State.factor = motorCard(ctx, ctx.root, 330, 280, {
    width: 940, title: "Does location belong in the Small Book's own-damage model?", tone: "exposure", size: 26,
    lines: [`Deviance without location ${motorDec(ep09fFt.deviance_without, 1)}, with it ${motorDec(ep09fFt.deviance_with, 1)}: a drop of ${motorDec(ep09fFt.drop, 1)}`,
      `${ep09fFt.levels} levels, so ${ep09fFt.df} degrees of freedom; 5% cut-off ${motorDec(ep09fFt.cut, 2)}. Location belongs.`],
  }).group;
  ep09s8State.kit = ctx.el("g", {});
  const signs = [["Deviance", "how far from the data"], ["LR test", "is the drop beyond luck?"], ["AIC · BIC", "fit minus a penalty"], ["Standard error", "how sure, ±1.96"]];
  signs.forEach(([a, b], i) => {
    const x = 160 + i * 330;
    ctx.el("rect", { x, y: 520, width: 300, height: 110, rx: 16, style: "fill: rgba(127,231,255,0.10); stroke: var(--tone-sky); stroke-width: 3" }, ep09s8State.kit);
    sceneText(ctx, ep09s8State.kit, a, x + 150, 565, { anchor: "middle", tone: "sky" });
    sceneText(ctx, ep09s8State.kit, b, x + 150, 605, { anchor: "middle", cls: "scene-small" });
  });
  for (const n of [ep09s8State.example, ep09s8State.factor, ep09s8State.kit]) n.style.opacity = "0";
}

export const ep09Scene8 = {
  id: "ep09-s8",
  title: "Scaled deviance and the toolkit",
  kind: "film",
  setup: ep09s8Setup,
  beats: [
    {
      caption: "When claims vary more than Poisson allows, divide the deviance by the dispersion parameter φ before testing. The result is the scaled deviance.",
      more: {
        title: "Scaled deviance",
        text: [
          "The chi-square cut-offs assume the claims vary exactly as the distribution says. For Poisson, φ = 1 and the scaled deviance is the deviance itself.",
          `With overdispersion, met in the Dice Hall, claims vary more, and drops in deviance are bigger by chance alone. Dividing by φ shrinks them back to the chi-square scale. Invented example: if φ were ${motorDec(ep09fSc.phi, 1)}, the 10× drop of ${motorDec(ep09fSc.drop, 2)} would become ${motorDec(ep09fSc.drop, 2)} ÷ ${motorDec(ep09fSc.phi, 1)} = ${motorDec(ep09fSc.scaled_drop, 2)}: smaller, but still beyond ${motorDec(ep09F.cuts.df1, 2)}.`,
          "Gamma severity models always have a φ to estimate, so their tests use the scaled deviance.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep09s8State.scaled, ep09s8Ids, { each: 380 });
        await sceneFadeIn(ctx, ep09s8State.example, 500);
      },
    },
    {
      caption: `On the Small Book, dropping location raises the deviance by ${motorDec(ep09fFt.drop, 1)} on ${ep09fFt.df} degrees of freedom, far past the cut-off of ${motorDec(ep09fFt.cut, 2)}. Location earns its place.`,
      more: `A rating factor with ${ep09fFt.levels} levels adds ${ep09fFt.levels} − 1 = ${ep09fFt.df} parameters (metro and rural; other urban is the base level), so the test has ${ep09fFt.df} degrees of freedom. Drop: ${motorDec(ep09fFt.deviance_without, 1)} − ${motorDec(ep09fFt.deviance_with, 1)} = ${motorDec(ep09fFt.drop, 1)}. A side check: the full model's deviance, ${motorDec(ep09fFt.deviance_with, 1)}, on ${motorNum(ep09fFt.df_resid)} degrees of freedom left over, gives a ratio of ${motorDec(ep09fFt.ratio_to_df, 2)}, close to 1, so φ near 1 and Poisson looks fair here.`,
      run: (ctx) => sceneFadeIn(ctx, ep09s8State.factor, 600),
    },
    {
      caption: "The toolkit: deviance measures fit; the likelihood ratio test, AIC and BIC decide whether a variable belongs; standard errors say how sure. On to the Inspection Bay.",
      run: (ctx) => sceneFadeIn(ctx, ep09s8State.kit, 700),
    },
  ],
};
