/**
 * scenes_e.js — episode 7, scene 6 and decision 4: third-party injury claims
 * with one claim that dwarfs the rest, the €100,000 cap and its loading, and
 * the learner puts trend and capping in the right order.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCard, motorCar, motorPerson } from "../shared/motor_objects.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { ep07ClaimBars } from "./ep07_world.js";

const ep07Inj = bibleFigures.ep07.injury;
const ep07TpLargest = bibleFigures.small.portfolio.perils.tp_injury.largest;
const ep07Tr = bibleFigures.ep07.trend;

/* ------------------------------------------------------------ scene 6 */

const ep07s6State = { intro: null, chart: null, big: null, sum: null };

function ep07s6Setup(ctx) {
  const intro = ctx.el("g", {});
  motorCar(ctx, intro, 330, 330, { body: "sports", tone: "claims", scale: 0.9 });
  motorCard(ctx, intro, 160, 400, { width: 520, title: "Own damage", tone: "cost", size: 26, lines: ["repairs to the insured's own car", "biggest repair claim: " + motorEur(ep07Inj.repair_largest)] });
  motorPerson(ctx, intro, 1180, 340, { tone: "rose", scale: 1 });
  motorCard(ctx, intro, 880, 400, { width: 600, title: "Third party", tone: "rose", size: 26, lines: ["harm to others: their property,", "and injuries to people"] });
  intro.style.opacity = "0";
  ep07s6State.intro = intro;
  ep07s6State.chart = ep07ClaimBars(ctx, ctx.root, { x: 140, y: 540, width: 1200, height: 400, max: 140000, claims: ep07Inj.costs, bar: 5 });
  ep07s6State.chart.group.style.opacity = "0";
  for (let v = 0; v <= 120000; v += 40000) sceneText(ctx, ep07s6State.chart.group, v === 0 ? "€0" : `€${v / 1000}k`, 125, ep07s6State.chart.sy(v) + 8, { anchor: "end", cls: "scene-small", tone: "muted" });
  const i = ep07Inj.costs.indexOf(ep07TpLargest);
  const big = ctx.el("g", {});
  ctx.el("rect", { x: ep07s6State.chart.xOf(i) - 4, y: ep07s6State.chart.sy(ep07TpLargest) - 4, width: 13, height: 540 - ep07s6State.chart.sy(ep07TpLargest) + 4, rx: 4, style: "fill: none; stroke: var(--tone-sun); stroke-width: 3" }, big);
  sceneText(ctx, big, `largest ${motorEur(ep07TpLargest)}`, ep07s6State.chart.xOf(i) + 2, ep07s6State.chart.sy(ep07TpLargest) - 16, { anchor: "middle", tone: "sun", size: 26 });
  big.style.opacity = "0";
  ep07s6State.big = big;
  ep07s6State.sum = sceneText(ctx, ctx.root, `${motorEur(ep07Inj.total)} ÷ ${motorEur(ep07Inj.capped_total)} = ${motorDec(ep07Inj.loading, 4)} · limited expected value ${motorEur(ep07Inj.lev)}`, 740, 620, { anchor: "middle", size: 32, tone: "prompt" });
  ep07s6State.sum.style.opacity = "0";
}

export const ep07Scene6 = {
  id: "ep07-s6",
  title: "Injuries to people",
  kind: "film",
  setup: ep07s6Setup,
  beats: [
    {
      caption: "Own damage pays for the insured's own car. Third party pays for harm done to others, including injuries to people, and those claims can be enormous.",
      run: (ctx) => sceneFadeIn(ctx, ep07s6State.intro, 700),
    },
    {
      caption: `Here are the book's ${ep07Inj.claims} third-party injury claims. The largest, ${motorEur(ep07TpLargest)}, is ${motorDec(ep07Inj.largest_times_median, 1)} times the median of ${motorEur(ep07Inj.median)}.`,
      more: {
        title: "A heavy tail",
        text: [
          `Injury claims have a much heavier tail than repairs. Their median is ${motorEur(ep07Inj.median)} but their mean is ${motorEur(ep07Inj.mean)}, about twice as much; for repairs the mean was only about a third above the median.`,
          `The largest injury claim, ${motorEur(ep07TpLargest)}, is ${motorEur(ep07TpLargest)} ÷ ${motorEur(ep07Inj.median)} = ${motorDec(ep07Inj.largest_times_median, 1)} times the median, and more than five times the biggest repair claim (${motorEur(ep07Inj.repair_largest)}). A car can only be worth so much; an injured person's care and lost income have no such ceiling.`,
          "With so few claims, one of them can decide a whole group's average. The Desert Crossing deals with these claims in depth.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep07s6State.intro, 300);
        await sceneFadeIn(ctx, ep07s6State.chart.group, 800);
        await sceneFadeIn(ctx, ep07s6State.big, 500);
      },
    },
    {
      caption: `We cap them at ${motorEur(ep07Inj.cap)}. That sits above the 98th percentile (${motorEur(ep07Inj.p98)}): only ${ep07Inj.over_cap} of the ${ep07Inj.claims} claims are cut.`,
      more: {
        title: "Choosing the cap from a percentile",
        text: [
          `By the nearest-rank rule the 98th percentile is claim number 98% × ${ep07Inj.claims} = ${Math.ceil(Math.round(ep07Inj.claims * 98) / 100)}, which costs ${motorEur(ep07Inj.p98)}; the 99th is claim number ${Math.ceil(ep07Inj.claims * 0.99)}, ${motorEur(ep07Inj.p99)}.`,
          `A round cap of ${motorEur(ep07Inj.cap)} sits between them, so ${ep07PctWhole(ep07Inj.below_cap_share)} of the claims are untouched and only the ${ep07Inj.over_cap} largest are cut. Remember this cap: it returns at the Desert Crossing.`,
        ],
      },
      run: async (ctx) => {
        ep07s6State.chart.setCap(ep07Inj.cap);
        await sceneFadeIn(ctx, ep07s6State.chart.capLine, 400);
      },
    },
    {
      caption: `Capped, they total ${motorEur(ep07Inj.capped_total)} against ${motorEur(ep07Inj.total)}: an excess loading of ${motorDec(ep07Inj.loading, 4)}. The limited expected value at ${motorEur(ep07Inj.cap)} is ${motorEur(ep07Inj.lev)}.`,
      more: {
        title: "The loading and the limited expected value",
        text: [
          `The three claims above the cap lose ${motorEur(ep07Inj.excess)} between them: ${motorEur(ep07Inj.total)} − ${motorEur(ep07Inj.excess)} = ${motorEur(ep07Inj.capped_total)}.`,
          `Excess loading = ${motorNum(ep07Inj.total)} ÷ ${motorNum(ep07Inj.capped_total)} = ${motorDec(ep07Inj.loading, 4)}: about 2% on top of the capped cost.`,
          `Limited expected value at ${motorEur(ep07Inj.cap)} = ${motorNum(ep07Inj.capped_total)} ÷ ${ep07Inj.claims} = ${motorEur(ep07Inj.lev)}. That is the average injury claim if no claim ever cost more than ${motorEur(ep07Inj.cap)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep07s6State.sum, 500),
    },
  ],
};

/** A share as a whole percentage, e.g. 0.98 → "98%". */
function ep07PctWhole(share) {
  return `${Math.round(share * 100)}%`;
}

/* --------------------------------------------------------- decision 4 */

const ep07d4State = { group: null, right: null, wrong: null };
const ep07d4Options = [
  { id: "old", label: motorEur(ep07Tr.claim), x: 200, y: 540, width: 380, height: 90 },
  { id: "capped", label: motorEur(ep07Tr.right), x: 610, y: 540, width: 380, height: 90 },
  { id: "trended", label: motorEur(ep07Tr.trended), x: 1020, y: 540, width: 380, height: 90 },
];
const ep07d4Hints = {
  old: `${motorEur(ep07Tr.claim)} is in old money. Brought to today's costs it is ${motorEur(ep07Tr.claim)} × ${motorDec(ep07Tr.factor, 4)} = ${motorEur(ep07Tr.trended)}.`,
  trended: `${motorEur(ep07Tr.trended)} is trended but not capped. The ${motorEur(ep07Tr.cap)} cap applies to today's money.`,
};
const ep07Pct = `${Math.round(ep07Tr.rate * 100)}%`;
const ep07Fac = `${motorDec(1 + ep07Tr.rate, 2)} × ${motorDec(1 + ep07Tr.rate, 2)} = ${motorDec(ep07Tr.factor, 4)}`;

function ep07d4Setup(ctx) {
  motorCard(ctx, ctx.root, 140, 110, { width: 420, title: "The claim", tone: "cost", size: 28, lines: [motorEur(ep07Tr.claim), "two years ago"] });
  motorCard(ctx, ctx.root, 590, 110, { width: 440, title: "Trend factor", tone: "exposure", size: 28, lines: [`${ep07Pct} a year for 2 years`, ep07Fac] });
  motorCard(ctx, ctx.root, 1060, 110, { width: 400, title: "The cap", tone: "prompt", size: 28, lines: [motorEur(ep07Tr.cap), "in today's money"] });
  ep07d4State.right = sceneText(ctx, ctx.root, `Trend, then cap: ${motorEur(ep07Tr.claim)} × ${motorDec(ep07Tr.factor, 4)} = ${motorEur(ep07Tr.trended)} → capped: ${motorEur(ep07Tr.right)}`, 800, 400, { anchor: "middle", size: 32, tone: "right" });
  ep07d4State.wrong = sceneText(ctx, ctx.root, `Cap, then trend: ${motorEur(ep07Tr.wrong_capped)} stays ${motorEur(ep07Tr.wrong_capped)} → × ${motorDec(ep07Tr.factor, 4)} = ${motorEur(ep07Tr.wrong)}, over the cap`, 800, 470, { anchor: "middle", size: 32, tone: "wrong" });
  ep07d4State.right.style.opacity = "0";
  ep07d4State.wrong.style.opacity = "0";
  ep07d4State.group = ctx.el("g", {});
}

export const ep07Decision4 = {
  id: "ep07-d4",
  title: "Trend first, then cap",
  kind: "decision",
  setup: ep07d4Setup,
  beats: [
    { caption: `Your call. A ${motorEur(ep07Tr.claim)} claim happened two years ago. Claims inflation has run at ${ep07Pct} a year, so its trend factor is ${ep07Fac}.`, run: (ctx) => ctx.wait(400) },
    {
      caption: `The cap is ${motorEur(ep07Tr.cap)}, set in today's money. What amount should this claim count for in the data used to price next year?`,
      run: async (ctx) => {
        for (;;) {
          ep07d4State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep07d4State.group, prompt: "Amount in the data?", options: ep07d4Options, answer: "capped" });
          if (chosen === "capped") return;
          ctx.hint(ep07d4Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `Trend first: ${motorEur(ep07Tr.claim)} × ${motorDec(ep07Tr.factor, 4)} = ${motorEur(ep07Tr.trended)}. Then cap: ${motorEur(ep07Tr.right)}. Capping first keeps ${motorEur(ep07Tr.claim)}, which trends to ${motorEur(ep07Tr.wrong)}: over the cap.`,
      run: async (ctx) => {
        ep07d4State.group.replaceChildren();
        await sceneFadeIn(ctx, ep07d4State.right, 500);
        await sceneFadeIn(ctx, ep07d4State.wrong, 500);
      },
    },
    {
      caption: "In the wrong order, trended claims slip over the cap, so the capped total and the excess loading come out wrong. Always trend, then cap.",
      more: {
        title: "Why the order matters, with a bigger claim",
        text: [
          `Take a claim of ${motorEur(ep07Tr.big)} from two years ago. Right order: ${motorEur(ep07Tr.big)} × ${motorDec(ep07Tr.factor, 4)} = ${motorEur(ep07Tr.big_trended)}, then capped to ${motorEur(ep07Tr.big_right)}.`,
          `Wrong order: capped to ${motorEur(ep07Tr.cap)} first, then × ${motorDec(ep07Tr.factor, 4)} = ${motorEur(ep07Tr.big_wrong)}. That is ${motorEur(ep07Tr.big_wrong - ep07Tr.cap)} above the cap, money that belongs in the excess.`,
          "The cap is a line drawn in today's money. Old claims must first be brought to today's money by the trend factor; only then can they be compared with the line. Otherwise old claims are capped at a lower real level than new ones, and the excess loading no longer matches the capped data.",
        ],
      },
      run: (ctx) => ctx.wait(600),
    },
  ],
};
