/**
 * scenes_c.js — episode 11, scene 3, decision 2 and scene 4: banding (merge
 * thin bands by adding claims and exposure), the learner drags two thin age
 * bands into sensible neighbours, and a hinge spline lets the age curve bend.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fFrac } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep11Fig, ep11F4 } from "./ep11_world.js";

const ep11Band = ep11Fig.banding;
const ep11Spl = ep11Fig.spline;
const ep11Thin = ["18-20", "75+"];

/**
 * Columns of frequency, one per band, with exposure and claims under each.
 *
 * @param {{base: number, scale: number, rows?: Object[]}} at Baseline y, pixels per unit of frequency, rows.
 * @returns {{group: Element, cols: Object}} Columns by band name.
 */
function ep11Columns(ctx, parent, at) {
  const rows = at.rows || ep11Band.bands;
  const group = ctx.el("g", {}, parent);
  const cols = {};
  const gap = 1200 / rows.length;
  rows.forEach((r, i) => {
    const x = 200 + gap * (i + 0.5);
    const g = ctx.el("g", {}, group);
    const h = r.frequency * at.scale;
    const thin = ep11Thin.includes(r.band);
    const bar = ctx.el("rect", { x: x - 55, y: at.base - h, width: 110, height: h, rx: 8, style: "fill: var(--tone-claims)" }, g);
    sceneText(ctx, g, ep11F4(r.frequency), x, at.base - h - 14, { anchor: "middle", cls: "scene-small" });
    sceneText(ctx, g, r.band, x, at.base + 38, { anchor: "middle" });
    sceneText(ctx, g, `${motorNum(r.exposure)} car-years`, x, at.base + 68, { anchor: "middle", cls: "scene-small", tone: "exposure" });
    sceneText(ctx, g, `${r.claims} claims`, x, at.base + 96, { anchor: "middle", cls: "scene-small", tone: "claims" });
    cols[r.band] = { g, bar, thin, x };
  });
  ctx.el("line", { x1: 200, y1: at.base, x2: 1400, y2: at.base, style: "stroke: rgba(251,241,220,0.5); stroke-width: 3" }, group);
  return { group, cols };
}

/* ------------------------------------------------------------ scene 3 */

const ep11s3State = { chart: null, formula: null };
const ep11s3Ids = ["m-l", "m-eq", "m-f", "m-eq2", "m-n", "m-eq3", "m-r", "m-not"];

function ep11s3Setup(ctx) {
  ep11s3State.chart = ep11Columns(ctx, ctx.root, { base: 450, scale: 1900 });
  ep11s3State.chart.group.style.opacity = "0";
  const y = ep11Band.young;
  const [a, b] = ep11Band.bands;
  ep11s3State.formula = formulaDraw(ctx, fRow([
    fText("merged", { id: "m-l", tone: "claims" }), fOp("=", { id: "m-eq" }),
    fFrac(fText(`${a.claims} + ${b.claims}`, { tone: "claims" }), fText(`${motorNum(a.exposure)} + ${motorNum(b.exposure)}`, { tone: "exposure" }), { id: "m-f" }),
    fOp("=", { id: "m-eq2" }),
    fFrac(fNum(String(y.claims), { tone: "claims" }), fNum(motorNum(y.exposure), { tone: "exposure" }), { id: "m-n" }),
    fOp("=", { id: "m-eq3" }), fNum(ep11F4(y.frequency), { id: "m-r" }),
    fText(`\u00A0\u00A0not ${ep11F4(y.simple_average)}`, { id: "m-not", tone: "wrong" }),
  ]), { x: 800, y: 630, size: 36, align: "centre" });
  formulaHide(ep11s3State.formula, ep11s3Ids);
}

export const ep11Scene3 = {
  id: "ep11-s3",
  title: "Banding",
  kind: "film",
  setup: ep11s3Setup,
  beats: [
    {
      caption: "Rating factors often come in bands. An invented book splits drivers into six age bands. Some bands hold very few car-years.",
      more: {
        title: "Banding",
        text: [
          "Banding means grouping the values of a factor, such as age in years, into ranges that share one relativity. Bands keep a tariff short and readable, and give each relativity enough data.",
          "Too many bands and each one rests on a handful of claims; too few and drivers with different risks pay the same. Choosing bands is a trade-off between detail and stability.",
          "This book is made up for this page, so its numbers can be followed by hand.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep11s3State.chart.group, 700),
    },
    {
      caption: (() => {
        const [a] = ep11Band.bands;
        const z = ep11Band.bands[5];
        return `18-20 has ${a.exposure} car-years and ${a.claims} claims; 75+ has just ${z.exposure} and ${z.claims}. Their ${ep11F4(a.frequency)} frequencies rest on a handful of claims.`;
      })(),
      more: (() => {
        const z = ep11Band.bands[5];
        return `A claim count is random. With ${z.claims} claims, a count of ${z.claims - 4} or ${z.claims + 5} next year would be no surprise, which would move the 75+ frequency from ${ep11F4(z.frequency)} to ${ep11F4((z.claims - 4) / z.exposure)} or ${ep11F4((z.claims + 5) / z.exposure)}. A relativity built on so few claims would swing from year to year, and so would those customers' prices.`;
      })(),
      run: async (ctx) => {
        for (const c of Object.values(ep11s3State.chart.cols)) {
          if (!c.thin) await ctx.animate(c.g, [{ opacity: 1 }, { opacity: 0.35 }], { duration: 200 });
          c.g.style.opacity = c.thin ? "1" : "0.35";
        }
      },
    },
    {
      caption: "Merging two bands uses the rule from the Quote Desk: add the claims, add the exposure, then divide. Never average the two frequencies.",
      more: {
        title: "The merged frequency, step by step",
        text: (() => {
          const [a, b] = ep11Band.bands;
          const y = ep11Band.young;
          return [
            `Merge 18-20 (${a.claims} claims, ${a.exposure} car-years) with 21-24 (${b.claims} claims, ${b.exposure} car-years).`,
            `Claims: ${a.claims} + ${b.claims} = ${y.claims}. Exposure: ${a.exposure} + ${b.exposure} = ${motorNum(y.exposure)}. Merged frequency: ${y.claims} ÷ ${motorNum(y.exposure)} = ${ep11F4(y.frequency)}.`,
            `Averaging the two frequencies, (${ep11F4(a.frequency)} + ${ep11F4(b.frequency)}) ÷ 2 = ${ep11F4(y.simple_average)}, would give the tiny 18-20 band as much say as 21-24, which has ${b.exposure / a.exposure} times its exposure.`,
          ];
        })(),
      },
      run: async (ctx) => {
        for (const c of Object.values(ep11s3State.chart.cols)) c.g.style.opacity = "1";
        await formulaBuild(ctx, ep11s3State.formula, ep11s3Ids, { each: 300 });
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep11d2State = { chart: null, group: null, merged: null };
const ep11d2Targets = ["21-24", "25-39", "40-59", "60-74"].map((band, i) => ({
  id: band, label: `join ${band}`, colour: "var(--tone-model)", x: 170 + i * 320, y: 505, width: 300, height: 72,
}));

function ep11d2Setup(ctx) {
  ep11d2State.chart = ep11Columns(ctx, ctx.root, { base: 330, scale: 1300 });
  ep11d2State.group = ctx.el("g", {});
  const y = ep11Band.young;
  const o = ep11Band.old;
  const rows = [{ band: "18-24", exposure: y.exposure, claims: y.claims, frequency: y.frequency },
    ...ep11Band.bands.slice(2, 4), { band: "60+", exposure: o.exposure, claims: o.claims, frequency: o.frequency }];
  ep11d2State.merged = ep11Columns(ctx, ctx.root, { base: 450, scale: 1900, rows }).group;
  ep11d2State.merged.style.opacity = "0";
}

export const ep11Decision2 = {
  id: "ep11-d2",
  title: "Merge the thin bands",
  kind: "decision",
  setup: ep11d2Setup,
  beats: [
    { caption: "Your call. Merge each thin band into one other band. Prices should change smoothly with age, so think about which merge a customer would call sensible.", run: (ctx) => ctx.wait(400) },
    {
      caption: "Drag 18-20 and 75+ onto the band each one should join.",
      run: (ctx) => ctx.ask({
        type: "drag", root: ep11d2State.group,
        items: [{ id: "18-20", label: "18-20", x: 330, y: 632, width: 150, height: 58 }, { id: "75+", label: "75+", x: 1270, y: 632, width: 150, height: 58 }],
        targets: ep11d2Targets, pairs: { "18-20": "21-24", "75+": "60-74" }, answer: { "18-20": "21-24", "75+": "60-74" },
        hintFor: (id) => (id === "18-20"
          ? "Join a neighbour: 18-20 sits next to 21-24. Bands far apart in age should not share a price."
          : `75+ sits next to 60-74. Its ${ep11F4(ep11Band.bands[5].frequency)} matches 18-20 only by chance, on ${ep11Band.bands[5].claims} claims.`),
      }),
    },
    {
      caption: `Merged: 18-24 at ${ep11F4(ep11Band.young.frequency)}, and 60+ at ${ep11Band.old.claims} ÷ ${motorNum(ep11Band.old.exposure)} = ${ep11F4(ep11Band.old.frequency)}. Neighbours stay together and the price follows age smoothly.`,
      more: {
        title: "Why neighbours, and not look-alikes",
        text: [
          `75+ and 18-20 both show ${ep11F4(ep11Band.bands[0].frequency)}, so a merge by frequency alone would put them together: ${ep11Band.wrong.claims} ÷ ${ep11Band.wrong.exposure} = ${ep11F4(ep11Band.wrong.frequency)}. But that band would mean nothing to a customer or a regulator, and the 75+ figure rests on only ${ep11Band.bands[5].claims} claims.`,
          `Merging 75+ into 60-74: (${ep11Band.bands[4].claims} + ${ep11Band.bands[5].claims}) ÷ (${motorNum(ep11Band.bands[4].exposure)} + ${ep11Band.bands[5].exposure}) = ${ep11Band.old.claims} ÷ ${motorNum(ep11Band.old.exposure)} = ${ep11F4(ep11Band.old.frequency)}. The big band barely moves, and the oldest drivers get a stable price.`,
          "Good bands are contiguous, follow a sensible shape (here a U), and each hold enough claims to be trusted.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11d2State.group, 300);
        await sceneFadeOut(ctx, ep11d2State.chart.group, 300);
        await sceneFadeIn(ctx, ep11d2State.merged, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 4 */

const ep11s4State = { axes: null, dots: null, line: null, hinge: null, knot: null, formula: null, fitted: null };
const ep11s4Ids = ["h-max", "h-open", "h-in", "h-close"];

function ep11s4Setup(ctx) {
  const ax = motorAxes(ctx, ctx.root, {
    x: 260, y: 610, width: 1080, height: 380, xmin: 18, xmax: 80, ymin: 0, ymax: 0.15,
    xticks: [20, 30, 40, 50, 60, 70, 80].map((v) => ({ v, t: String(v) })),
    yticks: [0.05, 0.1, 0.15].map((v) => ({ v, t: motorDec(v, 2) })),
    xlabel: "Driver age", ylabel: "Own-damage frequency",
  });
  ep11s4State.axes = ax;
  ep11s4State.knot = ctx.el("g", {});
  ctx.el("line", { x1: ax.sx(ep11Spl.knot), y1: 610, x2: ax.sx(ep11Spl.knot), y2: 240, style: "stroke: var(--tone-model); stroke-width: 2; stroke-dasharray: 8 8" }, ep11s4State.knot);
  sceneText(ctx, ep11s4State.knot, `knot at ${ep11Spl.knot}`, ax.sx(ep11Spl.knot) + 12, 262, { cls: "scene-small", tone: "model" });
  ep11s4State.line = motorPolyline(ctx, ctx.root, ep11Spl.curve.map((p) => [ax.sx(p.age), ax.sy(p.line)]), "muted", 4);
  ep11s4State.hinge = motorPolyline(ctx, ctx.root, ep11Spl.curve.map((p) => [ax.sx(p.age), ax.sy(p.hinge)]), "model", 6);
  ep11s4State.dots = ctx.el("g", {});
  for (const r of ep11Spl.rows) {
    ctx.el("circle", { cx: ax.sx(r.age), cy: ax.sy(r.frequency), r: 12, style: "fill: var(--tone-claims)" }, ep11s4State.dots);
    const at = r === ep11Spl.rows[0] ? [24, -14, "start"] : r === ep11Spl.rows[ep11Spl.rows.length - 1] ? [-24, -18, "end"] : [0, 44, "middle"];
    sceneText(ctx, ep11s4State.dots, r.band, ax.sx(r.age) + at[0], ax.sy(r.frequency) + at[1], { anchor: at[2], cls: "scene-small" });
  }
  ep11s4State.formula = formulaDraw(ctx, fRow([
    fText("max", { id: "h-max", tone: "model" }), fOp("(", { id: "h-open" }),
    fText(`0, age − ${ep11Spl.knot}`, { id: "h-in" }), fOp(")", { id: "h-close" }),
  ]), { x: 800, y: 120, size: 44, align: "centre" });
  formulaHide(ep11s4State.formula, ep11s4Ids);
  const h = ep11Spl.hinge;
  ep11s4State.fitted = sceneText(ctx, ctx.root, `ln f = ${motorDec(h.a, 3)} − ${motorDec(-h.b, 4)} × age + ${motorDec(h.c, 4)} × max(0, age − ${ep11Spl.knot})`, 800, 120, { anchor: "middle", size: 34, tone: "model" });
  for (const n of [ep11s4State.line, ep11s4State.hinge, ep11s4State.knot, ep11s4State.fitted]) n.style.opacity = "0";
}

export const ep11Scene4 = {
  id: "ep11-s4",
  title: "Curves that bend",
  kind: "film",
  setup: ep11s4Setup,
  beats: [
    {
      caption: "Age is really a number. A straight line on the log scale can only fall or only rise, so it misses the U-shape of the four Small Motor Book bands.",
      more: {
        title: "A straight line in age",
        text: [
          `Each dot is a Small Motor Book age band, placed at a typical age for that band (${ep11Spl.rows.map((r) => `${r.band} at ${r.age}`).join(", ")}), with its own-damage frequency.`,
          `A log-link model with age as a number fits ln f = a + b × age. The fit gives a = ${motorDec(ep11Spl.line.a, 3)} and b = ${motorDec(ep11Spl.line.b, 4)}: frequency falls a little every year, for ever. Its deviance is ${motorDec(ep11Spl.line.deviance, 1)} on these four points: a poor fit.`,
          "One fix is a polynomial, adding age² so the line can curve. Another, often steadier at the ends, is the hinge.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s4State.dots, 500);
        await sceneFadeIn(ctx, ep11s4State.line, 700);
      },
    },
    {
      caption: `The hinge max(0, age − ${ep11Spl.knot}) is 0 up to the knot at ${ep11Spl.knot}, then grows by 1 a year. A line built from hinges, a spline, bends at each knot.`,
      more: {
        title: "How a hinge works",
        text: [
          `max(0, x) means "x if it is positive, otherwise 0". So max(0, age − ${ep11Spl.knot}) is 0 for a 25-year-old (25 − ${ep11Spl.knot} is negative), 0 at ${ep11Spl.knot}, 10 at ${ep11Spl.knot + 10} and 20 at ${ep11Spl.knot + 20}.`,
          "Add it as a column with its own coefficient c. Below the knot it does nothing, so the slope is b. Above the knot every extra year adds c as well, so the slope becomes b + c. The line bends at the knot without a jump.",
          "A model with several hinges at chosen knots is called a linear spline. Each hinge costs one degree of freedom.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep11s4State.formula, ep11s4Ids, { each: 300 });
        await sceneFadeIn(ctx, ep11s4State.knot, 500);
      },
    },
    {
      caption: `Fitted: the slope is ${motorDec(ep11Spl.hinge.b, 4)} before ${ep11Spl.knot} and ${motorDec(ep11Spl.hinge.slope_after, 4)} after. The curve bends up again, and the deviance falls from ${motorDec(ep11Spl.line.deviance, 1)} to ${motorDec(ep11Spl.hinge.deviance, 1)}.`,
      more: {
        title: "Reading the fitted spline at age 60",
        text: (() => {
          const h = ep11Spl.hinge;
          const e = ep11Spl.example;
          return [
            `ln f = ${motorDec(h.a, 3)} + (${motorDec(h.b, 4)}) × age + ${motorDec(h.c, 4)} × max(0, age − ${ep11Spl.knot}).`,
            `At age ${e.age}: max(0, ${e.age} − ${ep11Spl.knot}) = ${e.age - ep11Spl.knot}. So ln f = ${motorDec(h.a, 3)} − ${motorDec(-h.b * e.age, 3)} + ${motorDec(h.c * (e.age - ep11Spl.knot), 3)} = ${motorDec(e.eta, 3)}, and f = e^(${motorDec(e.eta, 3)}) = ${ep11F4(e.frequency)}.`,
            `The slope after the knot is b + c = ${motorDec(h.b, 4)} + ${motorDec(h.c, 4)} = ${motorDec(h.slope_after, 4)}: on the log scale frequency now rises about ${motorDec(h.slope_after * 100, 1)}% a year.`,
          ];
        })(),
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s4State.formula.group, 300);
        await sceneFadeIn(ctx, ep11s4State.fitted, 400);
        await sceneFadeIn(ctx, ep11s4State.hinge, 800);
      },
    },
  ],
};
