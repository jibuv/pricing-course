/**
 * scenes_b.js — episode 1, scene 3, decision 2 and scene 4: exposure measured
 * in car-years, the learner counts one car's exposure, then frequency and
 * severity build into the pure premium, term by term.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTimeline } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep01Cars = bibleFigures.ep01.cars;
const ep01April = bibleFigures.ep01.april_car;
const ep01Crowd2 = bibleFigures.ep01.crowd;

/** Draw one insured period as a bar on a timeline, from month a to month b. */
function ep01Bar(ctx, parent, axis, a, b, y, label) {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { x: axis.monthX(a), y: y - 22, width: axis.monthX(b) - axis.monthX(a), height: 44, rx: 10, style: "fill: var(--tone-exposure)" }, g);
  sceneText(ctx, g, label, axis.monthX(12) + 30, y + 9, { tone: "exposure" });
  return g;
}

/* ------------------------------------------------------------ scene 3 */

const ep01s3State = { axis: null, bars: [], total: null };
const ep01s3Starts = [0, 6, 9, 3];  // where each car's cover begins, in months

function ep01s3Setup(ctx) {
  ep01s3State.axis = motorTimeline(ctx, ctx.root, { x: 260, y: 560, width: 960, label: "One calendar year" });
  ep01s3State.bars = ep01Cars.months.map((m, i) => {
    const bar = ep01Bar(ctx, ctx.root, ep01s3State.axis, ep01s3Starts[i], ep01s3Starts[i] + m, 150 + i * 90,
      `${m} months = ${motorDec(ep01Cars.exposures[i], 2)}`);
    bar.style.opacity = "0";
    return bar;
  });
  ep01s3State.total = sceneText(ctx, ctx.root, "", 800, 670, { anchor: "middle", tone: "exposure", size: 34 });
}

export const ep01Scene3 = {
  id: "ep01-s3",
  title: "Exposure: counting time at risk",
  kind: "film",
  setup: ep01s3Setup,
  beats: [
    {
      caption: "Not every car is insured for a whole year. So insurers count time at risk, and call it exposure.",
      run: (ctx) => ctx.wait(600),
    },
    {
      caption: "One car insured for a full year is one car-year. A car insured for six months is half a car-year.",
      more: {
        title: "Why time matters",
        text: [
          "A car insured for six months has only six months in which to crash. Comparing it with a car insured all year would be unfair: it had half the chance.",
          "So exposure measures time at risk: months insured ÷ 12. Twelve months gives 12 ÷ 12 = 1 car-year; six months gives 6 ÷ 12 = 0.5; three months gives 3 ÷ 12 = 0.25.",
          "Exposure is what we divide claims by, so claims are always compared per car-year.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s3State.bars[0], 400);
        await sceneFadeIn(ctx, ep01s3State.bars[1], 400);
      },
    },
    {
      caption: `Four cars, insured for ${ep01Cars.months.join(", ").replace(/, (\d+)$/, " and $1")} months. Their exposures add up to ${motorDec(ep01Cars.total, 1)} car-years.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s3State.bars[2], 400);
        await sceneFadeIn(ctx, ep01s3State.bars[3], 400);
        ep01s3State.total.textContent = `${ep01Cars.exposures.map((e) => motorDec(e, 2)).join(" + ")} = ${motorDec(ep01Cars.total, 2)} car-years`;
        await sceneFadeIn(ctx, ep01s3State.total, 500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep01d2State = { group: null, axis: null, bar: null };
const ep01d2Options = [
  { id: "nine", label: "9 car-years", x: 260, y: 470, width: 340, height: 90 },
  { id: "three-quarters", label: `${motorDec(ep01April.exposure, 2)} car-years`, x: 630, y: 470, width: 340, height: 90 },
  { id: "quarter", label: "0.25 car-years", x: 1000, y: 470, width: 340, height: 90 },
];
const ep01d2Hints = {
  nine: "Nine is the number of months. Exposure is measured in years: divide the months by 12.",
  quarter: "0.25 is the part of the year without cover (3 months). The car was insured for the other 9.",
};

function ep01d2Setup(ctx) {
  ep01d2State.axis = motorTimeline(ctx, ctx.root, { x: 320, y: 330, width: 960, label: "Insured from 1 April to 31 December" });
  ep01d2State.bar = ep01Bar(ctx, ctx.root, ep01d2State.axis, 3, 12, 230, "");
  ep01d2State.group = ctx.el("g", {});
}

export const ep01Decision2 = {
  id: "ep01-d2",
  title: "Count the exposure",
  kind: "decision",
  setup: ep01d2Setup,
  beats: [
    { caption: "Your call. This car was insured from 1 April to the end of December. How much exposure did it add?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose its exposure in car-years.",
      run: async (ctx) => {
        for (;;) {
          ep01d2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep01d2State.group, prompt: "How many car-years?", options: ep01d2Options, answer: "three-quarters" });
          if (chosen === "three-quarters") return;
          ctx.hint(ep01d2Hints[chosen], 5000);
          await ctx.wait(5000);
        }
      },
    },
    { caption: `April to December is ${ep01April.months} months. ${ep01April.months} ÷ 12 = ${motorDec(ep01April.exposure, 2)} car-years.`, run: (ctx) => ctx.wait(800) },
  ],
};

/* ------------------------------------------------------------ scene 4 */

const ep01s4State = { freq: null, sev: null, pure: null, numbers: null };

function ep01s4Setup(ctx) {
  ep01s4State.freq = formulaDraw(ctx, fRow([
    fText("Frequency", { id: "f-name", tone: "claims" }), fOp("=", { id: "f-eq" }),
    fFrac(fText("claims", { tone: "claims" }), fText("exposure", { tone: "exposure" }), { id: "f-frac" }),
  ]), { x: 420, y: 170, size: 46, align: "centre" });
  ep01s4State.sev = formulaDraw(ctx, fRow([
    fText("Severity", { id: "s-name", tone: "cost" }), fOp("=", { id: "s-eq" }),
    fFrac(fText("cost", { tone: "cost" }), fText("claims", { tone: "claims" }), { id: "s-frac" }),
  ]), { x: 1180, y: 170, size: 46, align: "centre" });
  ep01s4State.pure = formulaDraw(ctx, fRow([
    fText("Pure premium", { id: "p-name", tone: "premium" }), fOp("=", { id: "p-eq" }),
    fFrac(fText("claims", { tone: "claims" }), fText("exposure", { tone: "exposure" }), { id: "p-f" }), fOp("×", { id: "p-x" }),
    fFrac(fText("cost", { tone: "cost" }), fText("claims", { tone: "claims" }), { id: "p-s" }), fOp("=", { id: "p-eq2" }),
    fFrac(fText("cost", { tone: "cost" }), fText("exposure", { tone: "exposure" }), { id: "p-r" }),
  ]), { x: 800, y: 400, size: 46, align: "centre" });
  ep01s4State.numbers = formulaDraw(ctx, fRow([
    fNum(motorDec(ep01Crowd2.frequency, 2), { id: "n-f", tone: "claims" }), fOp("×", { id: "n-x" }),
    fNum(motorEur(ep01Crowd2.average_claim), { id: "n-s", tone: "cost" }), fOp("=", { id: "n-eq" }),
    fNum(motorEur(ep01Crowd2.per_driver), { id: "n-p", tone: "premium" }),
  ]), { x: 800, y: 590, size: 50, align: "centre" });
  formulaHide(ep01s4State.freq, ["f-name", "f-eq", "f-frac"]);
  formulaHide(ep01s4State.sev, ["s-name", "s-eq", "s-frac"]);
  formulaHide(ep01s4State.pure, ["p-name", "p-eq", "p-f", "p-x", "p-s", "p-eq2", "p-r"]);
  formulaHide(ep01s4State.numbers, ["n-f", "n-x", "n-s", "n-eq", "n-p"]);
}

export const ep01Scene4 = {
  id: "ep01-s4",
  title: "Frequency and severity",
  kind: "film",
  setup: ep01s4Setup,
  beats: [
    {
      caption: "The expected cost splits into two questions. First: how often do claims happen? That is the frequency.",
      run: (ctx) => formulaBuild(ctx, ep01s4State.freq, ["f-name", "f-eq", "f-frac"], { each: 400 }),
    },
    {
      caption: "Second: how big is a claim when it happens? That is the severity, the average cost of one claim.",
      run: (ctx) => formulaBuild(ctx, ep01s4State.sev, ["s-name", "s-eq", "s-frac"], { each: 400 }),
    },
    {
      caption: "Multiply them and the claims cancel, top and bottom. What is left is cost per car-year: the pure premium.",
      more: {
        title: "Why split it if the claims cancel?",
        text: [
          "Frequency × severity = (claims ÷ exposure) × (cost ÷ claims). The claims appear once on top and once underneath, so they cancel and leave cost ÷ exposure.",
          "So why not just compute cost ÷ exposure? Because frequency and severity behave differently. Young drivers crash more often (frequency); expensive cars cost more per crash (severity). Each needs its own model.",
          "The pure premium is also called the loss cost or the burning cost. It covers claims only: no running costs, no profit.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep01s4State.pure, ["p-name", "p-eq", "p-f", "p-x", "p-s", "p-eq2", "p-r"], { each: 350 }),
    },
    {
      caption: `For the ${motorNum(ep01Crowd2.drivers)} drivers: ${ep01Crowd2.claims} ÷ ${motorNum(ep01Crowd2.drivers)} = ${motorDec(ep01Crowd2.frequency, 2)} claims per car-year, times ${motorEur(ep01Crowd2.average_claim)}, gives ${motorEur(ep01Crowd2.per_driver)}.`,
      run: (ctx) => formulaBuild(ctx, ep01s4State.numbers, ["n-f", "n-x", "n-s", "n-eq", "n-p"], { each: 350 }),
    },
  ],
};
