/**
 * scenes_e.js — episode 9, scene 7 and decision 3: intervals for the Tiny
 * Book's relativities built on the log scale and exponentiated (lopsided),
 * the Wald z, and the learner's Wald test on the young-sports factor.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorDec } from "../shared/motor_format.js";
import { ep09F, ep09Interval, ep09Choose } from "./ep09_world.js";

const ep09eY = ep09F.intervals.young;
const ep09eS = ep09F.intervals.sports;
const ep09eZ = ep09F.z95;

/** An axis line with ticks and a title, mapping [lo, hi] onto x 300–1300. */
function ep09eAxis(ctx, parent, y, lo, hi, ticks, title, places) {
  const sx = (v) => 300 + ((v - lo) / (hi - lo)) * 1000;
  ctx.el("line", { x1: 300, y1: y, x2: 1300, y2: y, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, parent);
  for (const t of ticks) {
    ctx.el("line", { x1: sx(t), y1: y - 8, x2: sx(t), y2: y + 8, style: "stroke: rgba(251,241,220,0.6); stroke-width: 2" }, parent);
    sceneText(ctx, parent, motorDec(t, places), sx(t), y + 36, { anchor: "middle", cls: "scene-small" });
  }
  sceneText(ctx, parent, title, 280, y + 8, { anchor: "end", cls: "scene-small" });
  return sx;
}

/* ------------------------------------------------------------ scene 7 */

const ep09s7State = { top: null, bottom: null, links: null, sides: null, sports: null, z: null };

function ep09s7Setup(ctx) {
  const g1 = ctx.el("g", {});
  const sb = ep09eAxis(ctx, g1, 230, 0, 0.8, [0, 0.2, 0.4, 0.6, 0.8], "log scale, β", 1);
  ep09Interval(ctx, g1, sb, 180, ep09eY.ln_low, ep09eY.ln_high, ep09eY.beta, "model");
  sceneText(ctx, g1, motorDec(ep09eY.ln_low, 3), sb(ep09eY.ln_low), 150, { anchor: "middle", tone: "model" });
  sceneText(ctx, g1, motorDec(ep09eY.ln_high, 3), sb(ep09eY.ln_high), 150, { anchor: "middle", tone: "model" });
  sceneText(ctx, g1, `young: β = ${motorDec(ep09eY.beta, 3)}`, sb(ep09eY.beta), 120, { anchor: "middle" });
  const g2 = ctx.el("g", {});
  const sr = ep09eAxis(ctx, g2, 480, 1, 2.2, [1, 1.2, 1.4, 1.6, 1.8, 2, 2.2], "relativity, e^β", 1);
  ep09Interval(ctx, g2, sr, 430, ep09eY.low, ep09eY.high, ep09eY.relativity, "premium");
  sceneText(ctx, g2, motorDec(ep09eY.low, 2), sr(ep09eY.low), 400, { anchor: "middle", tone: "premium" });
  sceneText(ctx, g2, motorDec(ep09eY.high, 2), sr(ep09eY.high), 400, { anchor: "middle", tone: "premium" });
  const links = ctx.el("g", {});
  for (const [a, b] of [[ep09eY.ln_low, ep09eY.low], [ep09eY.beta, ep09eY.relativity], [ep09eY.ln_high, ep09eY.high]]) {
    ctx.el("line", { x1: sb(a), y1: 192, x2: sr(b), y2: 418, style: "stroke: rgba(251,241,220,0.45); stroke-width: 2; stroke-dasharray: 6 6" }, links);
  }
  const sides = ctx.el("g", {});
  sceneText(ctx, sides, `${motorDec(ep09eY.below, 2)} below`, (sr(ep09eY.low) + sr(ep09eY.relativity)) / 2, 380, { anchor: "middle", tone: "sun" });
  sceneText(ctx, sides, `${motorDec(ep09eY.above, 2)} above`, (sr(ep09eY.relativity) + sr(ep09eY.high)) / 2, 380, { anchor: "middle", tone: "sun" });
  const sports = ctx.el("g", {});
  ep09Interval(ctx, sports, sr, 560, ep09eS.low, ep09eS.high, ep09eS.relativity, "sky");
  sceneText(ctx, sports, `sports ${motorDec(ep09eS.low, 2)} to ${motorDec(ep09eS.high, 2)}`, sr(ep09eS.high) + 24, 568, { tone: "sky" });
  ctx.el("line", { x1: sr(1), y1: 530, x2: sr(1), y2: 590, style: "stroke: var(--tone-wrong); stroke-width: 3; stroke-dasharray: 8 6" }, sports);
  sceneText(ctx, sports, "1 = no effect", sr(1), 620, { anchor: "middle", cls: "scene-small", tone: "wrong" });
  const z = sceneText(ctx, ctx.root, `Wald z: young ${motorDec(ep09eY.beta, 3)} ÷ ${motorDec(ep09eY.se, 2)} = ${motorDec(ep09eY.z, 2)} · sports ${motorDec(ep09eS.beta, 3)} ÷ ${motorDec(ep09eS.se, 3)} = ${motorDec(ep09eS.z, 2)} · both beyond ${motorDec(ep09eZ, 2)}`, 800, 670, { anchor: "middle", tone: "right" });
  Object.assign(ep09s7State, { top: g1, bottom: g2, links, sides, sports, z });
  for (const n of [g1, g2, links, sides, sports, z]) n.style.opacity = "0";
}

export const ep09Scene7 = {
  id: "ep09-s7",
  title: "Intervals for relativities",
  kind: "film",
  setup: ep09s7Setup,
  beats: [
    {
      caption: `The model gives the young factor β = ${motorDec(ep09eY.beta, 3)} with standard error ${motorDec(ep09eY.se, 2)}. On the log scale: ${motorDec(ep09eY.beta, 3)} ± 1.96 × ${motorDec(ep09eY.se, 2)} = ${motorDec(ep09eY.ln_low, 3)} to ${motorDec(ep09eY.ln_high, 3)}.`,
      more: `The standard errors of β come from the curvature of the log-likelihood, just as for a single rate; with several parameters the computer works them out from the same IRLS sums that fitted the model. Here: 1.96 × ${motorDec(ep09eY.se, 2)} = ${motorDec(ep09eY.half, 3)}. Low end ${motorDec(ep09eY.beta, 3)} − ${motorDec(ep09eY.half, 3)} = ${motorDec(ep09eY.ln_low, 3)}; high end ${motorDec(ep09eY.beta, 3)} + ${motorDec(ep09eY.half, 3)} = ${motorDec(ep09eY.ln_high, 3)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep09s7State.top, 600),
    },
    {
      caption: `Then exponentiate each end: e^${motorDec(ep09eY.ln_low, 3)} = ${motorDec(ep09eY.low, 2)} and e^${motorDec(ep09eY.ln_high, 3)} = ${motorDec(ep09eY.high, 2)}. The young relativity ${motorDec(ep09eY.relativity, 3)} has a 95% interval of ${motorDec(ep09eY.low, 2)} to ${motorDec(ep09eY.high, 2)}.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09s7State.links, 400);
        await sceneFadeIn(ctx, ep09s7State.bottom, 600);
      },
    },
    {
      caption: `The interval is lopsided: ${motorDec(ep09eY.below, 2)} below ${motorDec(ep09eY.relativity, 3)} but ${motorDec(ep09eY.above, 2)} above. Exponentials stretch big values more than small ones, and a relativity can never drop below 0.`,
      more: {
        title: "Why build on the log scale?",
        text: [
          "β, the coefficient on the log scale, has a roughly bell-shaped error, the same size either side. So the interval is symmetric there: ± the same half-width.",
          `The relativity is e^β. Equal steps in β become growing steps in e^β, because each step multiplies rather than adds. So the symmetric interval for β turns into a lopsided one: ${motorDec(ep09eY.relativity, 3)} − ${motorDec(ep09eY.low, 2)} = ${motorDec(ep09eY.below, 2)} below, ${motorDec(ep09eY.high, 2)} − ${motorDec(ep09eY.relativity, 3)} = ${motorDec(ep09eY.above, 2)} above.`,
          "Building ± directly on the relativity would be wrong: for a weak factor it could even give a negative lower end, and no relativity can be negative.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s7State.sides, 500),
    },
    {
      caption: `The Wald test asks how many standard errors β sits from 0, meaning no effect: z = β ÷ SE. Young: ${motorDec(ep09eY.z, 2)}; sports: ${motorDec(ep09eS.z, 2)}. Beyond ${motorDec(ep09eZ, 2)}, both factors belong.`,
      more: {
        title: "The Wald test",
        text: [
          `If a factor had no effect, β would be 0 and the relativity 1. The Wald z counts the standard errors between β and 0: young ${motorDec(ep09eY.beta, 3)} ÷ ${motorDec(ep09eY.se, 2)} = ${motorDec(ep09eY.z, 2)}; sports ${motorDec(ep09eS.beta, 3)} ÷ ${motorDec(ep09eS.se, 3)} = ${motorDec(ep09eS.z, 2)}.`,
          `By chance alone, z lands beyond ±${motorDec(ep09eZ, 2)} only 5% of the time, the same 1.96 that builds the interval. So |z| > ${motorDec(ep09eZ, 2)} and "the 95% interval leaves out 1" are the same test: young ${motorDec(ep09eY.low, 2)} to ${motorDec(ep09eY.high, 2)} and sports ${motorDec(ep09eS.low, 2)} to ${motorDec(ep09eS.high, 2)} both stay clear of 1.`,
          "The Wald test needs only one fitted model, which makes it quick: every parameter's z comes free with the fit.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09s7State.sports, 500);
        await sceneFadeIn(ctx, ep09s7State.z, 500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep09d3State = { group: null, needle: null, ten: null };
const ep09d3Ys1 = ep09F.x1.young_sports;
const ep09d3Ys10 = ep09F.x10.young_sports;
const ep09d3Options = [
  { id: "no", label: "No evidence yet", x: 110, y: 520, width: 420, height: 90 },
  { id: "beta", label: "Yes: β is above 0", x: 590, y: 520, width: 420, height: 90 },
  { id: "factor", label: `Yes: ${motorDec(ep09d3Ys1.factor, 2)} is above 1`, x: 1070, y: 520, width: 420, height: 90 },
];
const ep09d3Hints = {
  beta: `Chance alone can push β above 0. Divide by its standard error: ${motorDec(ep09d3Ys1.beta, 2)} ÷ ${motorDec(ep09d3Ys1.se, 3)} = ${motorDec(ep09d3Ys1.z, 2)}, inside ±${motorDec(ep09eZ, 2)}.`,
  factor: `${motorDec(ep09d3Ys1.factor, 2)} is e^${motorDec(ep09d3Ys1.beta, 2)}: being above 1 is not enough. Check z = ${motorDec(ep09d3Ys1.beta, 2)} ÷ ${motorDec(ep09d3Ys1.se, 3)} against ${motorDec(ep09eZ, 2)}.`,
};

function ep09d3Setup(ctx) {
  sceneText(ctx, ctx.root, `Young-sports factor: β = ${motorDec(ep09d3Ys1.beta, 2)}, standard error ${motorDec(ep09d3Ys1.se, 3)}`, 800, 130, { anchor: "middle", size: 36, tone: "prompt" });
  const sx = (v) => 800 + v * 125;
  ctx.el("rect", { x: sx(-ep09eZ), y: 312, width: sx(ep09eZ) - sx(-ep09eZ), height: 36, rx: 8, style: "fill: rgba(127,200,255,0.25)" });
  for (const [a, b] of [[-4, -ep09eZ], [ep09eZ, 4]]) ctx.el("rect", { x: sx(a), y: 312, width: sx(b) - sx(a), height: 36, rx: 8, style: "fill: rgba(255,79,109,0.35)" });
  for (let v = -4; v <= 4; v += 1) sceneText(ctx, ctx.root, motorDec(v, 0), sx(v), 384, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, ctx.root, `chance zone: −${motorDec(ep09eZ, 2)} to ${motorDec(ep09eZ, 2)}`, 800, 337, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, ctx.root, "Wald z = β ÷ SE", 800, 220, { anchor: "middle", tone: "sun" });
  const mark = (v, tone, text) => {
    const g = ctx.el("g", {});
    ctx.el("polygon", { points: `${sx(v)},308 ${sx(v) - 16},276 ${sx(v) + 16},276`, style: `fill: var(--tone-${tone})` }, g);
    sceneText(ctx, g, text, sx(v), 264, { anchor: "middle", tone });
    g.style.opacity = "0";
    return g;
  };
  ep09d3State.needle = mark(ep09d3Ys1.z, "claims", `1×: ${motorDec(ep09d3Ys1.z, 2)}`);
  ep09d3State.ten = mark(ep09d3Ys10.z, "sky", `10×: ${motorDec(ep09d3Ys10.z, 2)}`);
  ep09d3State.group = ctx.el("g", {});
}

export const ep09Decision3 = {
  id: "ep09-d3",
  title: "What does Wald say?",
  kind: "decision",
  setup: ep09d3Setup,
  beats: [
    {
      caption: `Your call. In the four-parameter model the young-sports factor has β = ${motorDec(ep09d3Ys1.beta, 2)} with standard error ${motorDec(ep09d3Ys1.se, 3)}. Work out z in your head.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Is there evidence, at the Tiny Book's real size, that young drivers in sports cars need a factor of their own? Choose.",
      run: (ctx) => ep09Choose(ctx, ep09d3State.group, "Evidence for the factor?", ep09d3Options, "no", ep09d3Hints),
    },
    {
      caption: `z = ${motorDec(ep09d3Ys1.z, 2)}, and z² = ${motorDec(ep09d3Ys1.z_squared, 2)}: the same verdict as the likelihood ratio test's drop of ${motorDec(ep09F.x1.drop, 2)}. At 10× the data, z = ${motorDec(ep09d3Ys10.z, 2)}.`,
      more: `${motorDec(ep09d3Ys1.beta, 2)} ÷ ${motorDec(ep09d3Ys1.se, 3)} = ${motorDec(ep09d3Ys1.z, 2)}, well inside ±${motorDec(ep09eZ, 2)}. Squaring it, ${motorDec(ep09d3Ys1.z, 2)}² = ${motorDec(ep09d3Ys1.z_squared, 2)}, almost exactly the likelihood ratio drop: for one parameter the two tests nearly always agree, and ${motorDec(ep09eZ, 2)}² = ${motorDec(ep09eZ * ep09eZ, 2)} is the familiar cut-off. With ten times the data the standard error shrinks by √10: ${motorDec(ep09d3Ys10.se, 3)}, so z = ${motorDec(ep09d3Ys10.beta, 2)} ÷ ${motorDec(ep09d3Ys10.se, 3)} = ${motorDec(ep09d3Ys10.z, 2)}, beyond ${motorDec(ep09eZ, 2)}.`,
      run: async (ctx) => {
        ep09d3State.group.replaceChildren();
        await sceneFadeIn(ctx, ep09d3State.needle, 500);
        await sceneFadeIn(ctx, ep09d3State.ten, 500);
      },
    },
  ],
};
