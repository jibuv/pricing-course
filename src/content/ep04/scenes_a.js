/**
 * scenes_a.js — episode 4, scenes 1–2 and decision 1: the Translator turns a
 * model's coefficients into a tariff; the straight line y = mx + c on four
 * cars, its errors drawn as squares; the learner slides the slope to find the
 * least squares line.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fVar, fOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep04Machine, ep04Spin, ep04CarPlot, ep04DrawFit, ep04LineText } from "./ep04_world.js";

const ep04Fit = bibleFigures.tiny.fit;
const ep04Line = bibleFigures.ep04.line;
const ep04Start = ep04Line.slopes[0];

/* ------------------------------------------------------------ scene 1 */

const ep04s1State = { machine: null, input: null, output: null };

function ep04s1Setup(ctx) {
  ep04s1State.machine = ep04Machine(ctx, ctx.root, 625, 380, { scale: 1.25 });
  ep04s1State.input = motorCard(ctx, ctx.root, 70, 230, {
    width: 430, title: "Numbers out of a model", tone: "model", size: 40,
    lines: [motorDec(ep04Fit.beta.base, 3), motorDec(ep04Fit.beta.young, 3), motorDec(ep04Fit.beta.sports, 3)],
  }).group;
  ep04s1State.output = motorCard(ctx, ctx.root, 1090, 230, {
    width: 460, title: "A tariff", tone: "premium", size: 32,
    lines: [`Base: ${motorDec(ep04Fit.relativities.base, 4)} claims`, `Young driver: × ${motorDec(ep04Fit.relativities.young, 3)}`, `Sports car: × ${motorDec(ep04Fit.relativities.sports, 3)}`],
  }).group;
  for (const n of [ep04s1State.input, ep04s1State.output]) n.style.opacity = "0";
}

export const ep04Scene1 = {
  id: "ep04-s1",
  title: "The Translator",
  kind: "film",
  setup: ep04s1Setup,
  beats: [
    {
      caption: `Behind Rohan's quote sits a model. Out of it come numbers like ${motorDec(ep04Fit.beta.base, 3)}, ${motorDec(ep04Fit.beta.young, 3)} and ${motorDec(ep04Fit.beta.sports, 3)}. On their own, they mean nothing to a customer.`,
      run: (ctx) => sceneFadeIn(ctx, ep04s1State.input, 600),
    },
    {
      caption: `This station, the Translator, turns them into a tariff: a base of ${motorDec(ep04Fit.relativities.base, 4)} claims per car-year, × ${motorDec(ep04Fit.relativities.young, 3)} for young drivers, × ${motorDec(ep04Fit.relativities.sports, 3)} for sports cars.`,
      run: async (ctx) => {
        await ep04Spin(ctx, ep04s1State.machine.gears, 1400);
        await sceneFadeIn(ctx, ep04s1State.output, 600);
      },
    },
    {
      caption: "The machine inside is a generalised linear model, or GLM. To see why actuaries need it, start with the straight line from school.",
      more: {
        title: "Where these numbers come from",
        text: [
          "The numbers on the left belong to the Tiny Motor Book: its four cells of older and young drivers in standard and sports cars. A model was fitted to them, and these are its coefficients: the numbers the model chose.",
          `By the end of this station you will be able to read them: ${motorDec(ep04Fit.beta.base, 3)} becomes a base frequency of ${motorDec(ep04Fit.relativities.base, 4)} claims per car-year, and ${motorDec(ep04Fit.beta.young, 3)} becomes "young drivers × ${motorDec(ep04Fit.relativities.young, 3)}".`,
          "How the model finds these numbers is the work of the next station, the Balance Scales. Here we learn what the model is made of, and why its output is a tariff that multiplies.",
        ],
      },
      run: (ctx) => ep04Spin(ctx, ep04s1State.machine.gears, 900),
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep04s2State = { plot: null, fit: null, formula: null, readout: null };
const ep04s2Ids = ["y", "eq", "m", "x", "plus", "c"];

function ep04s2Setup(ctx) {
  ep04s2State.plot = ep04CarPlot(ctx, ctx.root, ep04Line.points);
  ep04s2State.plot.group.style.opacity = "0";
  ep04s2State.fit = ctx.el("g", {});
  ep04s2State.formula = formulaDraw(ctx, fRow([
    fVar("y", { id: "y", tone: "cost" }), fOp("=", { id: "eq" }), fVar("m", { id: "m", tone: "model" }),
    fVar("x", { id: "x", tone: "exposure" }), fOp("+", { id: "plus" }), fVar("c", { id: "c", tone: "model" }),
  ]), { x: 1240, y: 200, size: 72, align: "centre" });
  formulaHide(ep04s2State.formula, ep04s2Ids);
  ep04s2State.readout = ctx.el("g", {});
}

/** The errors of the starting line, from the figures shown on screen. */
function ep04s2Errors() {
  return ep04Line.points.map(([x, y]) => Math.round((y - (ep04Start.m * x + ep04Start.c)) * 100) / 100);
}

export const ep04Scene2 = {
  id: "ep04-s2",
  title: "A straight line, by least squares",
  kind: "film",
  setup: ep04s2Setup,
  beats: [
    {
      caption: "Four cars. Across: each car's value, in €10,000s. Up: its repair bill, in €1,000s. Dearer cars, bigger bills, roughly along a line.",
      run: (ctx) => sceneFadeIn(ctx, ep04s2State.plot.group, 700),
    },
    {
      caption: "A straight line is y = mx + c. The slope m says how much y rises for each step of x; c is where the line crosses the upright axis.",
      more: {
        title: "Reading y = mx + c",
        text: [
          "Take y = 2x + 1. When x = 0, y = 2 × 0 + 1 = 1: so c = 1 is the height where the line crosses the upright axis.",
          "When x goes from 0 to 1, y goes from 1 to 3: it rises by 2. Every step of 1 in x adds m = 2 to y. That is the slope.",
          "Two numbers, m and c, pin down the whole line. Choosing a line to describe some data means choosing m and c.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep04s2State.formula, ep04s2Ids, { each: 300 }),
    },
    {
      caption: `Try m = ${motorDec(ep04Start.m, 1)} and c = ${motorDec(ep04Start.c, 1)}. The dashed gaps between points and line are the errors: what the line gets wrong for each car.`,
      run: async (ctx) => {
        ep04DrawFit(ctx, ep04s2State.fit, ep04s2State.plot, ep04Line.points, ep04Start.m, ep04Start.c, { squares: false });
        ep04s2State.readout.replaceChildren();
        const t = sceneText(ctx, ep04s2State.readout, ep04LineText(ep04Start.m, ep04Start.c), 1240, 330, { anchor: "middle", tone: "model", size: 40 });
        const e = sceneText(ctx, ep04s2State.readout, `Errors: ${ep04s2Errors().map((v) => motorNum(v, 1)).join(", ")}`, 1240, 400, { anchor: "middle", tone: "rose", size: 32 });
        await sceneFadeIn(ctx, ep04s2State.fit, 500);
        await sceneFadeIn(ctx, t, 300);
        await sceneFadeIn(ctx, e, 300);
      },
    },
    {
      caption: "Square each error and draw it as a real square. Least squares means choosing the line that makes the squares' total area as small as possible.",
      more: {
        title: "Why square the errors?",
        text: (() => {
          const e = ep04s2Errors();
          const sq = e.map((v) => Math.round(v * v * 100) / 100);
          return [
            "Some errors are above the line (positive) and some below (negative). Simply adding them would let them cancel: a terrible line could score zero.",
            `Squaring makes every error count as positive, and punishes big misses much more than small ones. Here the errors are ${e.map((v) => motorNum(v, 1)).join(", ")}. Their squares are ${sq.map((v) => motorDec(v, 2)).join(" + ")} = ${motorDec(ep04Start.sse, 2)}.`,
            "That total is the sum of squared errors. The least squares line is the one with the smallest possible total.",
          ];
        })(),
      },
      run: async (ctx) => {
        const r = ep04DrawFit(ctx, ep04s2State.fit, ep04s2State.plot, ep04Line.points, ep04Start.m, ep04Start.c);
        const t = sceneText(ctx, ep04s2State.readout, `Total area = ${motorDec(r.sse, 2)}`, 1240, 480, { anchor: "middle", tone: "rose", size: 44 });
        await sceneFadeIn(ctx, t, 400);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep04d1State = { plot: null, fit: null, eq: null, total: null, block: null, status: null, slider: null, last: null };
const ep04Best = ep04Line.slopes.find((s) => s.m === ep04Line.m);

function ep04d1Draw(ctx, m) {
  const s = ep04Line.slopes.find((v) => Math.abs(v.m - m) < 1e-9) || ep04Start;
  const r = ep04DrawFit(ctx, ep04d1State.fit, ep04d1State.plot, ep04Line.points, s.m, s.c);
  ep04d1State.eq.textContent = ep04LineText(s.m, s.c);
  ep04d1State.total.textContent = motorDec(r.sse, 2);
  const side = Math.sqrt(r.sse) * ep04d1State.plot.unit;
  ep04d1State.block.setAttribute("x", 1180 - side / 2);
  ep04d1State.block.setAttribute("y", 400 - side / 2);
  ep04d1State.block.setAttribute("width", side);
  ep04d1State.block.setAttribute("height", side);
  if (ep04d1State.last !== null && r.sse > ep04d1State.last) ep04d1State.status.textContent = "The squares grew: turn the other way.";
  else if (ep04d1State.last !== null && r.sse < ep04d1State.last) ep04d1State.status.textContent = "Smaller. Keep going?";
  else ep04d1State.status.textContent = "";
  ep04d1State.last = r.sse;
}

function ep04d1Setup(ctx) {
  ep04d1State.last = null;
  ep04d1State.plot = ep04CarPlot(ctx, ctx.root, ep04Line.points, { x: 130, y: 610 });
  const p = ep04d1State.plot;
  ctx.el("circle", { cx: p.sx(ep04Line.xbar), cy: p.sy(ep04Line.ybar), r: 9, style: "fill: none; stroke: var(--tone-prompt); stroke-width: 3" });
  ep04d1State.fit = ctx.el("g", {});
  ep04d1State.eq = sceneText(ctx, ctx.root, "", 1180, 140, { anchor: "middle", tone: "model", size: 40 });
  sceneText(ctx, ctx.root, "Total area of the squares", 1180, 210, { anchor: "middle", cls: "scene-small" });
  ep04d1State.total = sceneText(ctx, ctx.root, "", 1180, 280, { anchor: "middle", tone: "rose", size: 60 });
  ep04d1State.block = ctx.el("rect", { style: "fill: var(--tone-rose); fill-opacity: 0.35; stroke: var(--tone-rose); stroke-width: 2" });
  ep04d1State.status = sceneText(ctx, ctx.root, "", 1180, 490, { anchor: "middle", cls: "scene-small", tone: "prompt" });
  ep04d1State.slider = ctx.el("g", {});
  ep04d1Draw(ctx, ep04Start.m);
}

export const ep04Decision1 = {
  id: "ep04-d1",
  title: "Find the least squares line",
  kind: "decision",
  setup: ep04d1Setup,
  beats: [
    {
      caption: `Your call. The line now turns about the average car, (${motorDec(ep04Line.xbar, 1)}, ${motorDec(ep04Line.ybar, 0)}), the ring. Change its slope and watch the squares on the right add up.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Drag the slope handle until the total area of the squares is as small as it can be.",
      run: async (ctx) => {
        ep04d1State.slider.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep04d1State.slider, prompt: "Slope of the line", x1: 940, x2: 1440, y: 600,
          min: ep04Line.slopes[0].m, max: ep04Line.slopes[ep04Line.slopes.length - 1].m, step: 0.2, value: ep04Start.m,
          stops: ep04Line.slopes.map((s) => ({ value: s.m, label: [0, 4, 8].includes(ep04Line.slopes.indexOf(s)) ? motorDec(s.m, 1) : "" })),
          format: (v) => `m = ${motorDec(v, 1)}`,
          onChange: (v) => ep04d1Draw(ctx, v),
          until: (v, visited) => Math.abs(v - ep04Best.m) < 1e-9 && visited.size >= 3,
          answer: ep04Best.m,
        });
        ep04d1Draw(ctx, ep04Best.m);
        ep04d1State.slider.replaceChildren();
        ep04d1State.status.textContent = "The smallest total.";
      },
    },
    {
      caption: `At m = ${motorDec(ep04Best.m, 1)} and c = ${motorDec(ep04Best.c, 1)} the squares total just ${motorDec(ep04Best.sse, 2)}, the least possible. This is the least squares line.`,
      more: {
        title: "Finding the best slope without a slider",
        text: (() => {
          const L = ep04Line;
          const dx = L.points.map(([x]) => x - L.xbar);
          const dy = L.points.map(([, y]) => y - L.ybar);
          return [
            `The best line always passes through the average point (${motorDec(L.xbar, 1)}, ${motorDec(L.ybar, 0)}), so c = ${motorDec(L.ybar, 0)} − ${motorDec(L.xbar, 1)}m and only the slope is left to choose.`,
            `Measure each car from the average: x − ${motorDec(L.xbar, 1)} gives ${dx.map((v) => motorNum(v, 1)).join(", ")}; y − ${motorDec(L.ybar, 0)} gives ${dy.map((v) => motorNum(v, 0)).join(", ")}. Each error is (y − ${motorDec(L.ybar, 0)}) − m(x − ${motorDec(L.xbar, 1)}).`,
            `Squaring and adding gives the total area = ${motorNum(L.syy, 0)} − ${motorNum(2 * L.sxy, 0)}m + ${motorNum(L.sxx, 0)}m². That is a U-shaped curve (a parabola). Its lowest point is at m = ${motorNum(2 * L.sxy, 0)} ÷ (2 × ${motorNum(L.sxx, 0)}) = ${motorDec(L.m, 1)}.`,
            `Then c = ${motorDec(L.ybar, 0)} − ${motorDec(L.xbar, 1)} × ${motorDec(L.m, 1)} = ${motorDec(L.c, 1)}, and the total area is ${motorNum(L.syy, 0)} − ${motorNum(2 * L.sxy, 0)} × ${motorDec(L.m, 1)} + ${motorNum(L.sxx, 0)} × ${motorDec(L.m, 1)}² = ${motorDec(L.sse, 2)}.`,
          ];
        })(),
      },
      run: (ctx) => ctx.animate(ep04d1State.block, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 900 }),
    },
  ],
};
