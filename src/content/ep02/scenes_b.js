/**
 * scenes_b.js — episode 2, scene 3 and decision 2: a one-year policy sold on
 * 1 October straddles two calendar years; its exposure is earned day by day
 * (92 ÷ 365 in the first year), and written premium becomes earned premium.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorEur, motorDec } from "../shared/motor_format.js";
import { ep02YearAxis } from "./ep02_world.js";

const ep02Earn = bibleFigures.ep02.earned;

/** The policy bar across two years, split where the calendar year ends. */
function ep02PolicyBar(ctx, parent, axis, y) {
  const g = ctx.el("g", {}, parent);
  const a = axis.dateX(2025, 10, 1);
  const m = axis.dateX(2026, 1, 1);
  const b = axis.dateX(2026, 10, 1);
  const first = ctx.el("rect", { x: a, y: y - 30, width: m - a, height: 60, rx: 10, style: "fill: var(--tone-exposure)" }, g);
  const second = ctx.el("rect", { x: m, y: y - 30, width: b - m, height: 60, rx: 10, style: "fill: var(--tone-exposure); fill-opacity: 0.55" }, g);
  return { group: g, first, second, a, m, b };
}

/* ------------------------------------------------------------ scene 3 */

const ep02s3State = { axis: null, bar: null, dates: null, days: null, earned: null, written: null };

function ep02s3Setup(ctx) {
  ep02s3State.axis = ep02YearAxis(ctx, ctx.root, { x: 160, y: 420, width: 1280, from: 2025, years: 2 });
  const bar = ep02PolicyBar(ctx, ctx.root, ep02s3State.axis, 330);
  ep02s3State.bar = bar;
  bar.group.style.opacity = "0";
  ep02s3State.dates = ctx.el("g", {});
  sceneText(ctx, ep02s3State.dates, "Sold 1 Oct 2025", bar.a, 270, { anchor: "middle", cls: "scene-small", tone: "prompt" });
  sceneText(ctx, ep02s3State.dates, "Ends 30 Sep 2026", bar.b, 270, { anchor: "middle", cls: "scene-small", tone: "prompt" });
  ep02s3State.dates.style.opacity = "0";
  ep02s3State.days = ctx.el("g", {});
  sceneText(ctx, ep02s3State.days, `2025: ${ep02Earn.month_days.join(" + ")} = ${ep02Earn.days_first} days`, 760, 540, { anchor: "end", tone: "exposure", size: 34 });
  sceneText(ctx, ep02s3State.days, `2026: ${ep02Earn.days_second} days`, 760, 610, { anchor: "end", tone: "exposure", size: 34 });
  ep02s3State.days.style.opacity = "0";
  ep02s3State.earned = ctx.el("g", {});
  sceneText(ctx, ep02s3State.earned, `→ ${ep02Earn.days_first} ÷ 365 = ${motorDec(ep02Earn.earned_first, 4)} car-years`, 800, 540, { tone: "exposure", size: 34 });
  sceneText(ctx, ep02s3State.earned, `→ ${ep02Earn.days_second} ÷ 365 = ${motorDec(ep02Earn.earned_second, 4)} car-years`, 800, 610, { tone: "exposure", size: 34 });
  ep02s3State.earned.style.opacity = "0";
  ep02s3State.written = ctx.el("g", {});
  ctx.el("rect", { x: bar.a - 150, y: 110, width: 300, height: 80, rx: 16, style: "fill: rgba(255,244,214,0.08); stroke: var(--tone-premium); stroke-width: 3" }, ep02s3State.written);
  sceneText(ctx, ep02s3State.written, `Written: ${motorEur(ep02Earn.written)}`, bar.a, 162, { anchor: "middle", tone: "premium", size: 34 });
  ctx.el("line", { x1: bar.a, y1: 190, x2: bar.a, y2: 250, style: "stroke: var(--tone-premium); stroke-width: 4" }, ep02s3State.written);
  ep02s3State.written.style.opacity = "0";
}

export const ep02Scene3 = {
  id: "ep02-s3",
  title: "Written and earned",
  kind: "film",
  setup: ep02s3Setup,
  beats: [
    {
      caption: `A one-year policy is sold on ${ep02Earn.sold}. Its cover runs to 30 September 2026, so it spans two calendar years.`,
      run: async (ctx) => {
        await ctx.animate(ep02s3State.bar.group, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
        ep02s3State.bar.group.style.opacity = "1";
        await sceneFadeIn(ctx, ep02s3State.dates, 400);
      },
    },
    {
      caption: `In 2025 the car is at risk for October, November and December: ${ep02Earn.month_days.join(" + ")} = ${ep02Earn.days_first} days. The other ${ep02Earn.days_second} days fall in 2026.`,
      run: async (ctx) => {
        await ctx.animate(ep02s3State.bar.first, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 800 });
        await sceneFadeIn(ctx, ep02s3State.days, 500);
      },
    },
    {
      caption: `Each day is one 365th of a car-year. So 2025 earns ${ep02Earn.days_first} ÷ 365 = ${motorDec(ep02Earn.earned_first, 4)} car-years and 2026 the rest. This is earned exposure.`,
      more: {
        title: "Earned exposure, day by day",
        text: [
          "Earned exposure is the part of a policy's time at risk that falls inside the period you are studying, usually a calendar year. It is counted in days and divided by 365.",
          `This policy: 1 October to 31 December is 31 + 30 + 31 = ${ep02Earn.days_first} days, so 2025 earns ${ep02Earn.days_first} ÷ 365 = ${motorDec(ep02Earn.earned_first, 4)} car-years. 1 January to 30 September 2026 is ${ep02Earn.days_second} days: ${ep02Earn.days_second} ÷ 365 = ${motorDec(ep02Earn.earned_second, 4)}. Together ${ep02Earn.days_first + ep02Earn.days_second} ÷ 365 = 1 car-year.`,
          `Leap years: a policy sold on 1 October 2027 runs over 29 February 2028, so it has ${ep02Earn.leap.total_days} days. Dividing by 365 gives ${motorDec(ep02Earn.leap.total_365, 4)} car-years; some insurers divide by 366 in a leap year so that a full policy year is exactly 1. Either is fine if used consistently.`,
          "Counting months (3 ÷ 12 = 0.25) is close but not exact, because months differ in length.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s3State.earned, 500),
    },
    {
      caption: `Premium works the same way. All ${motorEur(ep02Earn.written)} is written premium on the day of sale; it is earned day by day as the cover is given.`,
      more: {
        title: "Written premium and earned premium",
        text: [
          `Written premium is the full price of a policy, booked on the day it is sold. Here that is ${motorEur(ep02Earn.written)} on ${ep02Earn.sold}.`,
          `Earned premium is the part of it that pays for cover already given. Each day of cover earns the same share: ${motorEur(ep02Earn.written)} ÷ 365 = ${motorEur(ep02Earn.premium_per_day, 2)} a day here.`,
          "Claims in a year should be compared with the premium earned in that year, because both belong to the same days of cover. Written premium belongs partly to next year's cover.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s3State.written, 500),
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep02d2State = { group: null, answer: null };
const ep02d2Options = [
  { id: "written", label: motorEur(ep02Earn.written), x: 160, y: 520, width: 300, height: 90 },
  { id: "months", label: motorEur(ep02Earn.months_guess, 2), x: 490, y: 520, width: 300, height: 90 },
  { id: "days", label: motorEur(ep02Earn.earned_premium_first), x: 820, y: 520, width: 300, height: 90 },
  { id: "second", label: motorEur(ep02Earn.earned_premium_second), x: 1150, y: 520, width: 300, height: 90 },
];
const ep02d2Hints = {
  written: `${motorEur(ep02Earn.written)} is the written premium, booked on the day of sale. Only the days of cover given in 2025 are earned in 2025.`,
  months: `Three twelfths treats every month as equal. Count days instead: ${ep02Earn.days_first} of the 365 fall in 2025.`,
  second: `${motorEur(ep02Earn.earned_premium_second)} is for the ${ep02Earn.days_second} days in 2026. In 2025 the policy gives only ${ep02Earn.days_first} days of cover.`,
};

function ep02d2Setup(ctx) {
  const axis = ep02YearAxis(ctx, ctx.root, { x: 160, y: 330, width: 1280, from: 2025, years: 2 });
  const bar = ep02PolicyBar(ctx, ctx.root, axis, 250);
  sceneText(ctx, ctx.root, `${ep02Earn.days_first} days`, (bar.a + bar.m) / 2, 190, { anchor: "middle", tone: "exposure", size: 30 });
  sceneText(ctx, ctx.root, `${ep02Earn.days_second} days`, (bar.m + bar.b) / 2, 190, { anchor: "middle", tone: "exposure", size: 30 });
  sceneText(ctx, ctx.root, `Written premium ${motorEur(ep02Earn.written)} on ${ep02Earn.sold}`, 800, 120, { anchor: "middle", tone: "premium", size: 36 });
  ep02d2State.group = ctx.el("g", {});
  ep02d2State.answer = sceneText(ctx, ctx.root, "", 800, 470, { anchor: "middle", tone: "premium", size: 40 });
}

export const ep02Decision2 = {
  id: "ep02-d2",
  title: "Earned in 2025",
  kind: "decision",
  setup: ep02d2Setup,
  beats: [
    { caption: `Your call. The policy was sold for ${motorEur(ep02Earn.written)}. How much of that premium is earned in 2025?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the premium earned in calendar year 2025.",
      run: async (ctx) => {
        for (;;) {
          ep02d2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep02d2State.group, prompt: "Earned in 2025?", options: ep02d2Options, answer: "days" });
          if (chosen === "days") return;
          ctx.hint(ep02d2Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `${motorEur(ep02Earn.written)} × ${ep02Earn.days_first} ÷ 365 = ${motorEur(ep02Earn.earned_premium_first)} earned in 2025; the other ${motorEur(ep02Earn.earned_premium_second)} is earned in 2026. Earned premium sits beside earned exposure.`,
      run: async (ctx) => {
        ep02d2State.group.replaceChildren();
        ep02d2State.answer.textContent = `2025: ${motorEur(ep02Earn.earned_premium_first)} earned · 2026: ${motorEur(ep02Earn.earned_premium_second)} earned`;
        await sceneFadeIn(ctx, ep02d2State.answer, 500);
      },
    },
  ],
};
