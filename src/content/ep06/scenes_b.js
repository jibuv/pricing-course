/**
 * scenes_b.js — episode 6, decision 1 and scene 3: the learner slides the
 * number in front of ln(exposure) until a half-year car expects half the
 * claims; then the Small Motor Book's fitted relativities, their ranges of
 * plausible values, the true values, and a puzzle to keep.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep06F, ep06Model, ep06Names, ep06Rel, ep06RangeChart } from "./ep06_world.js";

const ep06d1Off = ep06F.offset;
const ep06Grouped = ep06F.grouped;
const ep06Plant = ep06F.plant;
const ep06Base = bibleFigures.small.base_levels;

/* --------------------------------------------------------- decision 1 */

const ep06d1State = { bar: null, value: null, sum: null, power: null, group: null };
const ep06d1X = 300;
const ep06d1Full = 900;
const ep06d1Stops = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((v) => ({ value: v, label: Number.isInteger(v) ? String(v) : "" }));

/** Expected claims of the half-year car when ln(exposure) has coefficient c. */
const ep06d1Expect = (c) => ep06d1Off.rate * Math.pow(0.5, c);

function ep06d1Draw(c) {
  const w = (ep06d1Expect(c) / ep06d1Off.rate) * ep06d1Full;
  ep06d1State.bar.setAttribute("width", String(Math.max(4, w)));
  ep06d1State.value.textContent = motorDec(ep06d1Expect(c), 4);
  ep06d1State.sum.textContent = `Half-year car: ${motorDec(ep06d1Off.rate, 4)} × 0.5^${motorDec(c, 2)} = ${motorDec(ep06d1Expect(c), 4)}`;
  ep06d1State.value.setAttribute("x", String(ep06d1X + Math.max(w, 0) + 24));
}

function ep06d1Setup(ctx) {
  const y1 = 150;
  const y2 = 260;
  ctx.el("rect", { x: ep06d1X, y: y1 - 24, width: ep06d1Full, height: 48, rx: 10, style: "fill: var(--tone-claims)" });
  sceneText(ctx, ctx.root, "Full year", ep06d1X - 20, y1 + 9, { anchor: "end" });
  sceneText(ctx, ctx.root, motorDec(ep06d1Off.rate, 4), ep06d1X + ep06d1Full + 24, y1 + 9, { tone: "claims" });
  sceneText(ctx, ctx.root, "Half a year", ep06d1X - 20, y2 + 9, { anchor: "end" });
  ep06d1State.bar = ctx.el("rect", { x: ep06d1X, y: y2 - 24, width: ep06d1Full, height: 48, rx: 10, style: "fill: var(--tone-model)" });
  ep06d1State.value = sceneText(ctx, ctx.root, "", 0, y2 + 9, { tone: "model" });
  const half = ep06d1X + ep06d1Full / 2;
  ctx.el("line", { x1: half, y1: y1 + 34, x2: half, y2: y2 + 44, style: "stroke: var(--tone-sun); stroke-width: 4; stroke-dasharray: 10 8" });
  sceneText(ctx, ctx.root, `half a year's claims: ${motorDec(ep06d1Off.expected, 4)}`, half, y2 + 76, { anchor: "middle", cls: "scene-small", tone: "sun" });
  ep06d1State.power = sceneText(ctx, ctx.root, "ln(expected claims) = c × ln(exposure) + ln(rate)", 800, 400, { anchor: "middle", size: 34 });
  ep06d1State.sum = sceneText(ctx, ctx.root, "", 800, 456, { anchor: "middle", size: 30, tone: "model" });
  sceneText(ctx, ctx.root, "Number in front of ln(exposure), c", 800, 520, { anchor: "middle", cls: "scene-small" });
  ep06d1State.group = ctx.el("g", {});
  ep06d1Draw(0);
}

export const ep06Decision1 = {
  id: "ep06-d1",
  title: "Fix the number in front",
  kind: "decision",
  setup: ep06d1Setup,
  beats: [
    {
      caption: "Your call. Suppose the model could choose the number c in front of ln(exposure). At c = 0, the half-year car expects a full year's claims.",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Drag c until the half-year car's bar stops exactly at the dashed line: half a full year's claims.",
      more: {
        title: "Where 0.5 to the power c comes from",
        text: [
          "With a number c in front, ln(expected claims) = c × ln(0.5) + ln(rate) for a car insured half a year.",
          "Undo the log on both sides. A number times a log is the log of a power: c × ln(0.5) = ln(0.5^c). So expected claims = 0.5^c × rate.",
          `At c = 0, 0.5^0 = 1: the car expects ${motorDec(ep06d1Off.rate, 4)}, as if insured all year. At c = 2, 0.5^2 = 0.25: only ${motorDec(ep06d1Expect(2), 4)}, a quarter. Only one value gives exactly half.`,
        ],
      },
      run: async (ctx) => {
        ep06d1State.group.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep06d1State.group, prompt: "Number in front of ln(exposure)", x1: 400, x2: 1200, y: 580,
          min: 0, max: 2, step: 0.25, value: 0, stops: ep06d1Stops, format: (v) => `c = ${motorDec(v, 2)}`,
          onChange: (v) => {
            ep06d1Draw(v);
            if (Math.abs(v - 1) > 1e-9 && !ctx.reducedMotion) ctx.hint(v < 1 ? "Too long: the half-year car still expects more than half." : "Too short: now it expects less than half.", 1800);
          },
          until: (v) => Math.abs(v - 1) < 1e-9, answer: 1,
        });
        ep06d1State.group.replaceChildren();
        ep06d1Draw(1);
      },
    },
    {
      caption: `Only c = 1 works: ${motorDec(ep06d1Off.rate, 4)} × 0.5 = ${motorDec(ep06d1Off.expected, 4)}. Claims grow in step with time at risk, so the coefficient of ln(exposure) is fixed at 1, never estimated.`,
      run: async (ctx) => {
        ep06d1State.group.replaceChildren();
        ep06d1Draw(1);
        ep06d1State.power.textContent = "ln(expected claims) = 1 × ln(exposure) + ln(rate)";
        await ctx.animate(ep06d1State.power, [{ opacity: 0.2 }, { opacity: 1 }], { duration: 600 });
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 3 */

const ep06s3Keys = ["driver_age=18-24", "driver_age=40-59", "driver_age=60+", "body=hatchback", "body=suv", "body=sports",
  "location=metro", "location=rural", "vehicle_age=0-2", "vehicle_age=8+"];
const ep06s3State = { chart: null, base: null };
const ep06BaseCar = `${ep06Names[`driver_age=${ep06Base.driver_age}`].toLowerCase()}, ${ep06Names[`body=${ep06Base.body}`].toLowerCase()}, ${ep06Names[`location=${ep06Base.location}`].toLowerCase()}, ${ep06Names[`vehicle_age=${ep06Base.vehicle_age}`].toLowerCase()}`;

function ep06s3Setup(ctx) {
  ep06s3State.base = sceneText(ctx, ctx.root, `Base car: ${ep06BaseCar} · ${motorDec(ep06Model.base_frequency, 4)} claims per car-year`, 800, 52, { anchor: "middle", size: 28, tone: "model" });
  ep06s3State.base.style.opacity = "0";
  ep06s3State.chart = ep06RangeChart(ctx, ctx.root, { x: 470, y: 110, width: 760, step: 50, lo: 0.6, hi: 2.2, keys: ep06s3Keys });
  for (const row of ep06s3State.chart.rows) row.g.style.opacity = "0";
}

const ep06Sp = ep06Plant["body=sports"];
const ep06Yg = ep06Plant["driver_age=18-24"];

export const ep06Scene3 = {
  id: "ep06-s3",
  title: "The Small Motor Book's frequency model",
  kind: "film",
  setup: ep06s3Setup,
  beats: [
    {
      caption: `The own-damage model, fitted by maximum likelihood with the offset. Its base car: ${ep06BaseCar}. Base frequency ${motorDec(ep06Model.base_frequency, 4)}.`,
      more: {
        title: "Fitted to cells or to policies: the same answer",
        text: [
          `The fit used four factors: driver age, body type, location and vehicle age. It was run on ${ep06Grouped.cell_rows} rating cells, each with its total exposure and claims, and an offset of ln(cell exposure).`,
          `Fitting all ${motorNum(ep06Grouped.policy_rows)} policies one row each, with ln(policy exposure) as the offset, gives exactly the same estimates: base ${motorDec(ep06Grouped.policy.intercept, 4)} both ways, drivers 18–24 ${ep06Rel(ep06Grouped.policy["driver_age=18-24"])} both ways, sports ${ep06Rel(ep06Grouped.policy["body=sports"])} both ways.`,
          "Why: the balance equations only use totals. For each level, fitted claims must add up to actual claims, and both totals are the same whether you add policies or cells. Grouping saves time; it loses nothing.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s3State.base, 500),
    },
    {
      caption: `Each dot is a fitted relativity. Drivers aged 18–24: ${ep06Rel(ep06Model.relativities["driver_age=18-24"].fitted)}, about ${Math.round((ep06Model.relativities["driver_age=18-24"].fitted - 1) * 100)}% more claims than the base driver, everything else equal.`,
      run: async (ctx) => {
        for (const row of ep06s3State.chart.rows) await sceneFadeIn(ctx, row.g, 140);
      },
    },
    {
      caption: "Each bar is a range of plausible values: the data are partly luck, so the truth could lie anywhere in the bar. Episode 9 explains how it is worked out.",
      more: {
        title: "Why a range?",
        text: [
          `Claims are random. Run the same ${motorNum(ep06Grouped.policy_rows)} policies through another year and the counts would differ a little, so the fitted relativities would too.`,
          `The bar shows how far the estimate could reasonably move. Sports cars: fitted ${ep06Rel(ep06Sp.fitted)}, range ${ep06Rel(ep06Sp.low)} to ${ep06Rel(ep06Sp.high)}. Levels with more exposure get narrower bars; rare levels get wide ones.`,
          "For now, read a bar as \"the true value is very probably in here\". At the Test Track, episode 9, you will see how the bars are built and what \"very probably\" means.",
        ],
      },
      run: async (ctx) => {
        for (const row of ep06s3State.chart.rows) await sceneFadeIn(ctx, row.range, 120);
      },
    },
    {
      caption: `This book was simulated, so we know the truth: the yellow ticks. The model finds it closely. All ${ep06Plant.inside} true values sit inside their ranges.`,
      run: async (ctx) => {
        for (const row of ep06s3State.chart.rows) {
          row.value.style.opacity = "0";
          await sceneFadeIn(ctx, row.truth, 120);
        }
      },
    },
    {
      caption: `Yet look at two: sports cars ${ep06Rel(ep06Sp.fitted)} against a true ${motorDec(ep06Sp.true, 2)}, and drivers 18–24 ${ep06Rel(ep06Yg.fitted)} against ${motorDec(ep06Yg.true, 2)}. Both above the truth. Keep that puzzle.`,
      more: {
        title: "A puzzle to keep",
        text: [
          `Sports cars: ${ep06Rel(ep06Sp.fitted)} ÷ ${motorDec(ep06Sp.true, 2)} = ${motorDec(ep06Sp.fitted / ep06Sp.true, 3)}, about ${motorDec(ep06Sp.gap_pct, 1)}% above the truth. Drivers 18–24: ${ep06Rel(ep06Yg.fitted)} ÷ ${motorDec(ep06Yg.true, 2)} = ${motorDec(ep06Yg.fitted / ep06Yg.true, 3)}, about ${motorDec(ep06Yg.gap_pct, 1)}% above.`,
          "Both truths are still inside their ranges, so luck could explain each one. But both are high, and they are the two levels Rohan sits in.",
          "Is it luck, or is the model missing something? Hold on to the question. We come back to it at the Tuning Shop.",
        ],
      },
      run: async (ctx) => {
        for (const row of ep06s3State.chart.rows) {
          const keep = row.key === "body=sports" || row.key === "driver_age=18-24";
          if (keep) row.value.style.opacity = "1";
          await ctx.animate(row.g, [{ opacity: 1 }, { opacity: keep ? 1 : 0.3 }], { duration: 300 });
          row.g.style.opacity = keep ? "1" : "0.3";
        }
      },
    },
  ],
};
