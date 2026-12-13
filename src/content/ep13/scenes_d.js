/**
 * scenes_d.js — episode 13, decision 2 and scene 6: the learner predicts the
 * share of full-year policies that claim nothing (e^(−λ)); then the showpiece,
 * a histogram of every full-year policy's yearly cost in the Small Motor Book:
 * a tower at zero and a thin, skewed spread to the right, zoomed in twenty times.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorPolyline } from "../shared/motor_chart.js";
import { motorEur, motorDec, motorNum, motorPct } from "../shared/motor_format.js";
import { ep13F, ep13Choose } from "./ep13_world.js";

const ep13Lu = ep13F.lump;

/* --------------------------------------------------------- decision 2 */

const ep13d2State = { group: null, cells: [], reveal: null };
const ep13d2Zero = Math.round(ep13Lu.zero_share * 100);
const ep13d2Options = [
  { id: "eleven", label: `About ${motorPct(ep13Lu.lambda, 0)}`, x: 100, y: 540, width: 450, height: 100 },
  { id: "half", label: "About 50%", x: 575, y: 540, width: 450, height: 100 },
  { id: "most", label: `About ${ep13d2Zero}%`, x: 1050, y: 540, width: 450, height: 100 },
];
const ep13d2Hints = {
  eleven: `${motorDec(ep13Lu.lambda, 4)} is claims per car-year, not the chance of none. The chance of no claim is e^(−${motorDec(ep13Lu.lambda, 4)}): close to 1 when λ is small.`,
  half: "Half would need about 0.7 claims per car-year (e^(−0.7) ≈ 0.5). Here the average is far smaller, so far more cars claim nothing.",
};

function ep13d2Setup(ctx) {
  sceneText(ctx, ctx.root, "The Small Motor Book, all perils", 90, 150, { tone: "prompt" });
  sceneText(ctx, ctx.root, `${motorNum(ep13Lu.claims)} claims ÷ ${motorNum(ep13Lu.exposure, 1)} car-years`, 90, 220, { tone: "claims" });
  sceneText(ctx, ctx.root, `λ = ${motorDec(ep13Lu.lambda, 4)} claims per car-year`, 90, 280, { size: 40, tone: "claims" });
  sceneText(ctx, ctx.root, "Chance of no claim in a year: P(N = 0) = e^(−λ)", 90, 360, {});
  ep13d2State.reveal = sceneText(ctx, ctx.root, `e^(−${motorDec(ep13Lu.lambda, 4)}) = ${motorDec(ep13Lu.e_neg_lambda, 4)}`, 90, 440, { size: 40, tone: "premium" });
  ep13d2State.reveal.style.opacity = "0";
  ep13d2State.cells = [];
  for (let i = 0; i < 100; i += 1) {
    const x = 1060 + (i % 10) * 40;
    const y = 120 + Math.floor(i / 10) * 40;
    const cell = ctx.el("rect", { x, y, width: 32, height: 32, rx: 6, style: "fill: rgba(251,241,220,0.25)" });
    ep13d2State.cells.push(cell);
  }
  sceneText(ctx, ctx.root, "100 full-year policies", 1250, 540 - 30, { anchor: "middle", cls: "scene-small" });
  ep13d2State.group = ctx.el("g", {});
}

export const ep13Decision2 = {
  id: "ep13-d2",
  title: "How many claim nothing?",
  kind: "decision",
  setup: ep13d2Setup,
  beats: [
    {
      caption: `Your call. Across the Small Motor Book a car makes ${motorDec(ep13Lu.lambda, 4)} claims a year on average, all perils together. What share of full-year policies claim nothing at all?`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Use the Poisson chance of zero, P(N = 0) = e^(−λ), and choose.",
      run: (ctx) => ep13Choose(ctx, ep13d2State.group, { prompt: "Share with no claim", options: ep13d2Options, answer: "most", hints: ep13d2Hints, ms: 7000 }),
    },
    {
      caption: `e^(−${motorDec(ep13Lu.lambda, 4)}) = ${motorDec(ep13Lu.e_neg_lambda, 4)}. In the data, ${motorNum(ep13Lu.zero)} of ${motorNum(ep13Lu.policies)} full-year policies claimed nothing: ${motorPct(ep13Lu.zero_share, 2)}. The Poisson count predicts it almost exactly.`,
      more: {
        title: "e to a small negative power",
        text: [
          `e ≈ 2.718. e^(−${motorDec(ep13Lu.lambda, 4)}) = 1 ÷ e^${motorDec(ep13Lu.lambda, 4)} = ${motorDec(ep13Lu.e_neg_lambda, 4)}. For small λ, e^(−λ) is roughly 1 − λ, so the share claiming nothing is about 1 − ${motorDec(ep13Lu.lambda, 4)}: a little more, because some cars claim twice.`,
          `Data: ${motorNum(ep13Lu.zero)} ÷ ${motorNum(ep13Lu.policies)} = ${motorDec(ep13Lu.zero_share, 4)}. We count only policies insured the whole year, so each one's exposure is exactly 1 and λ applies as it stands.`,
        ],
      },
      run: async (ctx) => {
        ep13d2State.group.replaceChildren();
        await sceneFadeIn(ctx, ep13d2State.reveal, 400);
        ep13d2State.cells.forEach((cell, i) => {
          cell.style.fill = i < ep13d2Zero ? "rgba(251,241,220,0.55)" : "var(--tone-claims)";
        });
        await ctx.wait(300);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 6 */

const ep13s6X0 = 190;
const ep13s6Base = 600;
const ep13s6W = 92;
const ep13s6Gap = 16;
const ep13s6Scale = 420 / ep13Lu.zero_share;
const ep13s6Zoom = 20;
const ep13s6Pos = [...ep13Lu.bins.map((b) => ({ share: b.share, label: `${b.lo / 1000}–${b.hi / 1000}k` })),
  { share: ep13Lu.over_share, label: `${ep13Lu.over_from / 1000}k+` }];
const ep13s6State = { zero: null, zeroText: null, bars: [], values: [], posText: null, breakMark: null, zoomTag: null, curve: null, notes: null };
const ep13s6BarX = (i) => ep13s6X0 + (i + 1) * (ep13s6W + ep13s6Gap);

function ep13s6Setup(ctx) {
  ctx.el("line", { x1: 160, y1: ep13s6Base, x2: 1520, y2: ep13s6Base, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" });
  sceneText(ctx, ctx.root, "Yearly cost of each full-year policy (€)", 1520, ep13s6Base + 70, { anchor: "end", cls: "scene-small" });
  sceneText(ctx, ctx.root, "€0", ep13s6X0 + ep13s6W / 2, ep13s6Base + 32, { anchor: "middle", cls: "scene-small", tone: "claims" });
  ep13s6State.zero = ctx.el("rect", { x: ep13s6X0, y: ep13s6Base, width: ep13s6W, height: 0, rx: 6, style: "fill: var(--tone-claims)" });
  ep13s6State.zeroText = sceneText(ctx, ctx.root, `${motorNum(ep13Lu.zero)} policies · ${motorPct(ep13Lu.zero_share, 1)}: cost €0`, ep13s6X0 + ep13s6W + 24, ep13s6Base - 420 + 30, { tone: "claims" });
  ep13s6State.zeroText.style.opacity = "0";
  ep13s6State.bars = [];
  ep13s6State.values = [];
  ep13s6Pos.forEach((b, i) => {
    const x = ep13s6BarX(i);
    sceneText(ctx, ctx.root, b.label, x + ep13s6W / 2, ep13s6Base + 32, { anchor: "middle", cls: "scene-small" });
    ep13s6State.bars.push(ctx.el("rect", { x, y: ep13s6Base, width: ep13s6W, height: 0, rx: 4, style: "fill: var(--tone-cost)" }));
    const v = sceneText(ctx, ctx.root, motorPct(b.share, 2), x + ep13s6W / 2, ep13s6Base - b.share * ep13s6Scale * ep13s6Zoom - 12, { anchor: "middle", cls: "scene-small" });
    v.style.opacity = "0";
    ep13s6State.values.push(v);
  });
  ep13s6State.posText = sceneText(ctx, ctx.root, `${motorNum(ep13Lu.claimed)} policies · ${motorPct(ep13Lu.claimed_share, 1)}: claimed`, 900, 470, { anchor: "middle", tone: "cost" });
  ep13s6State.posText.style.opacity = "0";
  const bm = ctx.el("g", {});
  ctx.el("rect", { x: ep13s6X0 - 6, y: ep13s6Base - 300, width: ep13s6W + 12, height: 22, style: "fill: var(--colour-deep-water)" }, bm);
  ctx.el("polyline", { points: `${ep13s6X0 - 6},${ep13s6Base - 284} ${ep13s6X0 + 46},${ep13s6Base - 296} ${ep13s6X0 + ep13s6W + 6},${ep13s6Base - 284}`, style: "fill: none; stroke: rgba(251,241,220,0.8); stroke-width: 3" }, bm);
  bm.style.opacity = "0";
  ep13s6State.breakMark = bm;
  ep13s6State.zoomTag = sceneText(ctx, ctx.root, `Claimed policies × ${ep13s6Zoom} taller`, 1500, 130, { anchor: "end", size: 30, tone: "sun" });
  ep13s6State.zoomTag.style.opacity = "0";
  const pts = ep13s6Pos.map((b, i) => [ep13s6BarX(i) + ep13s6W / 2, ep13s6Base - b.share * ep13s6Scale * ep13s6Zoom]);
  ep13s6State.curve = motorPolyline(ctx, ctx.root, pts.slice(0, 10), "model", 5);
  ep13s6State.curve.style.opacity = "0";
  ep13s6State.notes = sceneText(ctx, ctx.root, `Claimed: median ${motorEur(ep13Lu.median_claimed)} · mean ${motorEur(ep13Lu.mean_claimed)} · largest ${motorEur(ep13Lu.largest)}`, 1500, 270, { anchor: "end", cls: "scene-small" });
  ep13s6State.notes.style.opacity = "0";
}

async function ep13s6Grow(ctx, node, height, ms) {
  await ctx.animate(node, [{ y: `${ep13s6Base}px`, height: "0px" }, { y: `${ep13s6Base - height}px`, height: `${height}px` }], { duration: ms, easing: "ease-out" });
  node.setAttribute("y", String(ep13s6Base - height));
  node.setAttribute("height", String(height));
}

export const ep13Scene6 = {
  id: "ep13-s6",
  title: "The lump at zero",
  kind: "film",
  setup: ep13s6Setup,
  beats: [
    {
      caption: `Every full-year policy in the book, sorted by what it cost in its year. One bar towers: ${motorNum(ep13Lu.zero)} policies, ${motorPct(ep13Lu.zero_share, 1)}, cost exactly nothing.`,
      more: `This chart counts the ${motorNum(ep13Lu.policies)} policies insured for the whole year, so each one's yearly cost is also its cost per car-year. For each policy, add up the cost of all its claims in the year, any peril. ${motorNum(ep13Lu.zero)} of them had no claim at all: ${motorNum(ep13Lu.zero)} ÷ ${motorNum(ep13Lu.policies)} = ${motorPct(ep13Lu.zero_share, 2)}. That is the lump at zero.`,
      run: async (ctx) => {
        await ep13s6Grow(ctx, ep13s6State.zero, ep13Lu.zero_share * ep13s6Scale, 1200);
        await sceneFadeIn(ctx, ep13s6State.zeroText, 400);
      },
    },
    {
      caption: `The other ${motorNum(ep13Lu.claimed)} policies (${motorPct(ep13Lu.claimed_share, 1)}) spread out to the right, in bars so thin at this scale you can barely see them.`,
      run: async (ctx) => {
        await Promise.all(ep13s6State.bars.map((bar, i) => ep13s6Grow(ctx, bar, Math.max(2, ep13s6Pos[i].share * ep13s6Scale), 700)));
        await sceneFadeIn(ctx, ep13s6State.posText, 400);
      },
    },
    {
      caption: `Make them ${ep13s6Zoom} times taller. The claimed policies form a continuous, skewed shape: most cost a few thousand euros, and a long tail runs past ${motorEur(ep13Lu.over_from)}.`,
      more: {
        title: "Reading the zoomed bars",
        text: [
          `Each bar is a €1,000 band of yearly cost; the last holds everything above ${motorEur(ep13Lu.over_from)} (${motorNum(ep13Lu.over)} policies). The tallest band is ${ep13s6Pos[1].label}: ${motorPct(ep13s6Pos[1].share, 2)} of all full-year policies.`,
          `Skewed means lopsided: a peak on the left and a long tail on the right. Half the claimed policies cost less than ${motorEur(ep13Lu.median_claimed)} (the median), yet their mean is ${motorEur(ep13Lu.mean_claimed)}, pulled up by a few very large years; the largest was ${motorEur(ep13Lu.largest)}.`,
          "The €0 bar is cut with a break mark: at twenty times, it would be about twenty times the height of this screen.",
        ],
      },
      run: async (ctx) => {
        ep13s6State.posText.style.opacity = "0";
        await sceneFadeIn(ctx, ep13s6State.breakMark, 300);
        await sceneFadeIn(ctx, ep13s6State.zoomTag, 300);
        await Promise.all(ep13s6State.bars.map(async (bar, i) => {
          const from = Math.max(2, ep13s6Pos[i].share * ep13s6Scale);
          const to = ep13s6Pos[i].share * ep13s6Scale * ep13s6Zoom;
          await ctx.animate(bar, [{ y: `${ep13s6Base - from}px`, height: `${from}px` }, { y: `${ep13s6Base - to}px`, height: `${to}px` }], { duration: 1000, easing: "ease-in-out" });
          bar.setAttribute("y", String(ep13s6Base - to));
          bar.setAttribute("height", String(to));
        }));
        for (const v of ep13s6State.values) v.style.opacity = "1";
        await sceneFadeIn(ctx, ep13s6State.notes, 400);
      },
    },
    {
      caption: "So one policy's yearly cost is a mixture: a lump at exactly zero plus a continuous, skewed part. A Poisson gives only whole numbers; a Gamma can never be zero. Neither fits alone.",
      more: {
        title: "Why neither familiar model fits",
        text: [
          "The Poisson describes counts: 0, 1, 2 … It has a lump at zero, but it cannot produce €2,159.37.",
          "The Gamma describes positive amounts like claim sizes. It produces any positive figure, but the chance of exactly €0 is zero, while here most policies sit exactly at €0.",
          "The compound Poisson from Rohan's year has both: e^(−λ) of the probability sits at zero (no claims), and the rest is spread over positive sums of claims. That is the shape we need.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep13s6State.curve, 700),
    },
  ],
};
