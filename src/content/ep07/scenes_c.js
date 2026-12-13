/**
 * scenes_c.js — episode 7, scene 4 and decision 2: the Small Motor Book's
 * repair claims drawn as a skewed histogram, the median and the mean marked,
 * a ladder of percentiles, and the learner picks the average a price needs.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorEur, motorNum } from "../shared/motor_format.js";

const ep07Rep = bibleFigures.ep07.repairs;
const ep07P = (p) => ep07Rep.percentiles.find((x) => x.p === p).value;

/* ------------------------------------------------------------ scene 4 */

const ep07s4Slot = 76;
const ep07s4X = (v) => 250 + (v / ep07Rep.bin_width) * ep07s4Slot;
const ep07s4Max = Math.max(...ep07Rep.bins);
const ep07s4State = { bars: [], median: null, mean: null, ladder: [], ladderHead: null, cap: null };

function ep07s4Marker(ctx, v, label, tone, y, left = false) {
  const g = ctx.el("g", {});
  ctx.el("line", { x1: ep07s4X(v), y1: 120, x2: ep07s4X(v), y2: 560, style: `stroke: var(--tone-${tone}); stroke-width: 5` }, g);
  sceneText(ctx, g, label, ep07s4X(v) + (left ? -14 : 14), y, { tone, size: 28, anchor: left ? "end" : "start" });
  g.style.opacity = "0";
  return g;
}

function ep07s4Setup(ctx) {
  ctx.el("line", { x1: 240, y1: 560, x2: 1250, y2: 560, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" });
  ep07s4State.bars = ep07Rep.bins.map((n, i) => {
    const h = (n / ep07s4Max) * 400;
    return ctx.el("rect", { x: ep07s4X(i * ep07Rep.bin_width) + 4, y: 560 - h, width: ep07s4Slot - 8, height: h, rx: 5, style: "fill: var(--tone-cost); opacity: 0" });
  });
  for (let v = 0; v <= 12000; v += 2000) sceneText(ctx, ctx.root, v === 12000 ? "€12k+" : `€${v / 1000}k`, ep07s4X(v), 600, { anchor: "middle", cls: "scene-small", tone: "muted" });
  sceneText(ctx, ctx.root, `${motorNum(ep07Rep.claims)} repair claims, counted in €1,000 steps`, 1250, 100, { anchor: "end", cls: "scene-small", tone: "muted" });
  ep07s4State.median = ep07s4Marker(ctx, ep07Rep.median, `median ${motorEur(ep07Rep.median)}`, "prompt", 128, true);
  ep07s4State.mean = ep07s4Marker(ctx, ep07Rep.mean, `mean ${motorEur(ep07Rep.mean)}`, "claims", 230);
  ep07s4State.ladder = [75, 90, 95, 99].map((p, i) => {
    const t = sceneText(ctx, ctx.root, `${p}th: ${motorEur(ep07P(p))}`, 1330, 260 + i * 64, { size: 28, tone: p === 99 ? "sun" : undefined });
    t.style.opacity = "0";
    return t;
  });
  ep07s4State.ladderHead = sceneText(ctx, ctx.root, "Percentiles", 1330, 200, { cls: "scene-small", tone: "muted" });
  ep07s4State.ladderHead.style.opacity = "0";
  ep07s4State.cap = ep07s4Marker(ctx, ep07P(99), "", "sun", 330);
}

export const ep07Scene4 = {
  id: "ep07-s4",
  title: "Mean, median and percentiles",
  kind: "film",
  setup: ep07s4Setup,
  beats: [
    {
      caption: `Here are all ${motorNum(ep07Rep.claims)} repair claims by size. They are skewed: lots of small claims, a long thin tail of large ones reaching ${motorEur(ep07Rep.largest)}.`,
      run: async (ctx) => {
        for (const b of ep07s4State.bars) await ctx.animate(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 90 });
        for (const b of ep07s4State.bars) b.style.opacity = "1";
      },
    },
    {
      caption: `The median is the middle claim: half the claims are smaller, half are bigger. Here it is ${motorEur(ep07Rep.median)}.`,
      more: {
        title: "Finding the median",
        text: [
          "The median is the middle value once the claims are sorted from smallest to largest.",
          `There are ${motorNum(ep07Rep.claims)} claims, an even number, so there are two middle claims: number ${motorNum(ep07Rep.claims / 2)} and number ${motorNum(ep07Rep.claims / 2 + 1)}. The median is halfway between them: ${motorEur(ep07Rep.median)}.`,
          "The median ignores how big the largest claims are. Make the biggest claim ten times bigger and the median does not move.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep07s4State.median, 500),
    },
    {
      caption: `The mean is ${motorEur(ep07Rep.mean)}, well above the median. The few large claims pull it to the right: ${motorNum(ep07Rep.below_mean)} of the ${motorNum(ep07Rep.claims)} claims are below the mean.`,
      more: {
        title: "Why the mean sits above the median",
        text: [
          `Mean = total cost ÷ number of claims = ${motorEur(ep07Rep.total)} ÷ ${motorNum(ep07Rep.claims)} = ${motorEur(ep07Rep.mean)}.`,
          "Every euro of every claim counts in the mean, so a handful of large claims drags it upwards. In a skewed distribution with a long right tail, the mean is above the median.",
          `So most claims, ${motorNum(ep07Rep.below_mean)} of ${motorNum(ep07Rep.claims)}, cost less than the "average" claim.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep07s4State.mean, 500),
    },
    {
      caption: `A percentile says how far up the line a claim sits. The 90th percentile is ${motorEur(ep07P(90))}: nine claims in ten are smaller than that.`,
      more: {
        title: "Percentiles by the nearest-rank rule",
        text: [
          "To find the p-th percentile: sort the claims, work out p% of the number of claims, round up, and read off the claim at that position.",
          `90th: 90% × ${motorNum(ep07Rep.claims)} = ${motorNum(0.9 * ep07Rep.claims, 1)}, rounded up to ${motorNum(Math.ceil(0.9 * ep07Rep.claims))}. Claim number ${motorNum(Math.ceil(0.9 * ep07Rep.claims))} costs ${motorEur(ep07P(90))}.`,
          `99th: 99% × ${motorNum(ep07Rep.claims)} = ${motorNum(0.99 * ep07Rep.claims, 2)}, rounded up to ${motorNum(Math.ceil(0.99 * ep07Rep.claims))}: ${motorEur(ep07P(99))}.`,
          "The median is the 50th percentile (with an even count, halfway between the two middle claims).",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s4State.ladderHead, 250);
        for (const t of ep07s4State.ladder) await sceneFadeIn(ctx, t, 250);
      },
    },
    {
      caption: `To choose a cap, look high up the ladder. Only one repair in a hundred costs more than the 99th percentile, ${motorEur(ep07P(99))}: a natural place to start.`,
      run: (ctx) => sceneFadeIn(ctx, ep07s4State.cap, 500),
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep07d2State = { group: null, answer: null };
const ep07d2Options = [
  { id: "median", label: `Median ${motorEur(ep07Rep.median)}`, x: 200, y: 540, width: 380, height: 90 },
  { id: "mean", label: `Mean ${motorEur(ep07Rep.mean)}`, x: 610, y: 540, width: 380, height: 90 },
  { id: "largest", label: `Largest ${motorEur(ep07Rep.largest)}`, x: 1020, y: 540, width: 380, height: 90 },
];
const ep07d2Short = ep07Rep.total - ep07Rep.median_times_claims;
const ep07d2Hints = {
  median: `${motorEur(ep07Rep.median)} × ${motorNum(ep07Rep.claims)} = ${motorEur(ep07Rep.median_times_claims)}, but the claims cost ${motorEur(ep07Rep.total)}. ${motorEur(ep07d2Short)} would go unpaid.`,
  largest: `${motorEur(ep07Rep.largest)} × ${motorNum(ep07Rep.claims)} = ${motorEur(ep07Rep.largest * ep07Rep.claims)}: many times what the claims cost.`,
};

function ep07d2Setup(ctx) {
  sceneText(ctx, ctx.root, `${motorNum(ep07Rep.claims)} repair claims`, 800, 200, { anchor: "middle", size: 52, tone: "claims" });
  sceneText(ctx, ctx.root, `Total paid: ${motorEur(ep07Rep.total)}`, 800, 290, { anchor: "middle", size: 52, tone: "cost" });
  ep07d2State.answer = sceneText(ctx, ctx.root, "", 800, 420, { anchor: "middle", size: 42, tone: "right" });
  ep07d2State.group = ctx.el("g", {});
}

export const ep07Decision2 = {
  id: "ep07-d2",
  title: "Which average goes into the price?",
  kind: "decision",
  setup: ep07d2Setup,
  beats: [
    { caption: "Your call. The insurer must pay every claim, small or large. Which figure should the severity in the price be built on?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the figure that, times the number of claims, pays for all of them.",
      run: async (ctx) => {
        for (;;) {
          ep07d2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep07d2State.group, prompt: "Which figure?", options: ep07d2Options, answer: "mean" });
          if (chosen === "mean") return;
          ctx.hint(ep07d2Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `The mean: ${motorEur(ep07Rep.total)} ÷ ${motorNum(ep07Rep.claims)} = ${motorEur(ep07Rep.mean)}. The mean pays the bills; the median only describes a typical claim.`,
      run: async (ctx) => {
        ep07d2State.group.replaceChildren();
        ep07d2State.answer.textContent = `${motorEur(ep07Rep.total)} ÷ ${motorNum(ep07Rep.claims)} = ${motorEur(ep07Rep.mean)} per claim`;
        await sceneFadeIn(ctx, ep07d2State.answer, 500);
      },
    },
  ],
};
