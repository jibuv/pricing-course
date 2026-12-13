/**
 * scenes_d.js — episode 2, scene 5 and decision 4: claims that are
 * still to come (incurred, IBNR, ultimate), a small development triangle
 * worked by hand, the learner combines the age-to-age ratios (the Quote Desk
 * rule: add tops and bottoms).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable, motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";

const ep02Tri = bibleFigures.ep02.triangle;
const ep02Ages = ["12 months", "24 months", "36 months", "48 months"];
const ep02D3 = (v) => motorDec(v, 3);
const ep02D4 = (v) => motorDec(v, 4);
const ep02W = ep02Tri.weighted;

/** The triangle as a table (values in € thousands), top-left at (x, y). */
function ep02Triangle(ctx, parent, x, y, cols = 4) {
  return motorTable(ctx, parent, {
    x, y, widths: [200, ...Array(cols).fill(170)], rowHeight: 60, size: 28,
    header: ["Accident year", ...ep02Ages.slice(0, cols)],
    rows: ep02Tri.years.map((yr, i) => [String(yr), ...ep02Ages.slice(0, cols).map((_, j) => (j < ep02Tri.triangle[i].length ? motorNum(ep02Tri.triangle[i][j]) : ""))]),
    tones: [null, ...Array(cols).fill("claims")],
  });
}

/* ------------------------------------------------------------ scene 5 */

const ep02s5State = { chart: null, gap: null, table: null, rows: [], ratios: null };

function ep02s5Setup(ctx) {
  const row = ep02Tri.triangle[0];
  const chart = ctx.el("g", {});
  const ax = motorAxes(ctx, chart, {
    x: 300, y: 560, width: 900, height: 400, xmin: 0, xmax: 4.6, ymin: 0, ymax: 1500,
    xticks: ep02Ages.map((t, i) => ({ v: i + 1, t })), yticks: [0, 500, 1000, 1500].map((v) => ({ v, t: motorNum(v) })),
    ylabel: `Incurred for accidents in ${ep02Tri.years[0]}, € thousands`,
  });
  const pts = row.map((v, i) => [ax.sx(i + 1), ax.sy(v)]);
  motorPolyline(ctx, chart, pts, "claims", 6);
  pts.forEach(([x, y], i) => {
    ctx.el("circle", { cx: x, cy: y, r: 9, style: "fill: var(--tone-claims)" }, chart);
    sceneText(ctx, chart, motorNum(row[i]), x, y + 40, { anchor: "middle", cls: "scene-small", tone: "claims" });
  });
  ctx.el("line", { x1: ax.sx(0.6), y1: ax.sy(row[3]), x2: ax.sx(4.5), y2: ax.sy(row[3]), style: "stroke: var(--tone-model); stroke-width: 3; stroke-dasharray: 10 8" }, chart);
  sceneText(ctx, chart, "ultimate", ax.sx(4.5), ax.sy(row[3]) - 14, { anchor: "end", cls: "scene-small", tone: "model" });
  ep02s5State.chart = chart;
  chart.style.opacity = "0";
  const gap = ctx.el("g", {});
  const gx = ax.sx(1) - 30;
  ctx.el("line", { x1: gx, y1: ax.sy(row[0]), x2: gx, y2: ax.sy(row[3]), style: "stroke: var(--tone-prompt); stroke-width: 6" }, gap);
  sceneText(ctx, gap, `IBNR at 12 months: ${motorNum(row[3] - row[0])}`, ax.sx(1) - 40, ax.sy(row[0]) + 90, { tone: "prompt", size: 28 });
  ep02s5State.gap = gap;
  gap.style.opacity = "0";
  const t = ep02Triangle(ctx, ctx.root, 90, 180);
  ep02s5State.table = t.group;
  ep02s5State.rows = t.rows;
  t.group.style.opacity = "0";
  sceneText(ctx, t.group, "Incurred, € thousands", 90, 100, { tone: "claims", size: 28 });
  ep02s5State.ratios = motorTable(ctx, ctx.root, {
    x: 1150, y: 180, widths: [120, 120, 120], rowHeight: 60, size: 26,
    header: ["12→24", "24→36", "36→48"],
    rows: ep02Tri.years.map((_, i) => [0, 1, 2].map((j) => (ep02Tri.ratios[j][i] !== undefined ? ep02D4(ep02Tri.ratios[j][i]) : ""))),
    tones: ["sun", "sun", "sun"],
  }).group;
  sceneText(ctx, ep02s5State.ratios, "Age-to-age", 1150, 100, { tone: "sun", size: 28 });
  ep02s5State.ratios.style.opacity = "0";
}

export const ep02Scene5 = {
  id: "ep02-s5",
  title: "Claims still to come",
  kind: "film",
  setup: ep02s5Setup,
  beats: [
    {
      caption: "Claims also arrive late. A crash on 20 December may be reported in January, and its cost keeps changing as repair and medical bills come in.",
      run: (ctx) => ctx.wait(700),
    },
    {
      caption: `Incurred = paid so far + estimates for open claims. For accidents in ${ep02Tri.years[0]} it grew year by year to ${motorNum(ep02Tri.triangle[0][3])} thousand euros, its final cost: the ultimate.`,
      more: {
        title: "Incurred and ultimate",
        text: [
          "When a claim is reported, the insurer sets an estimate of what it will cost (a case estimate). As bills are paid and facts emerge, the estimate is revised.",
          "Incurred claims = claims paid so far + case estimates on claims still open. Incurred is the insurer's best figure today for the claims it knows about.",
          `For one accident year, incurred keeps changing: here ${ep02Tri.triangle[0].map((v) => motorNum(v)).join(", then ")} (€ thousands) at 12, 24, 36 and 48 months. When it stops changing, every claim is known and settled: that final figure is the ultimate.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s5State.chart, 700),
    },
    {
      caption: `At 12 months the gap to the ultimate was ${motorNum(ep02Tri.triangle[0][3] - ep02Tri.triangle[0][0])}. That gap is IBNR: claims incurred but not reported, plus growth still to come on known claims.`,
      more: {
        title: "IBNR",
        text: [
          "IBNR stands for incurred but not reported: accidents that have happened but that the insurer has not yet heard about.",
          "Known claims also tend to grow as their estimates are revised. Strictly that is a separate piece, but in pricing the whole gap between incurred today and the ultimate is often loosely called IBNR, and we do the same here.",
          `At 12 months, accidents in ${ep02Tri.years[0]} showed ${motorNum(ep02Tri.triangle[0][0])}; they ended at ${motorNum(ep02Tri.triangle[0][3])}. IBNR at 12 months = ${motorNum(ep02Tri.triangle[0][3])} − ${motorNum(ep02Tri.triangle[0][0])} = ${motorNum(ep02Tri.triangle[0][3] - ep02Tri.triangle[0][0])}. Pricing on the 12-month figure would understate the cost by about a quarter.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s5State.gap, 500),
    },
    {
      caption: "Line up every accident year by age and you get a development triangle. Each row is an accident year; each column, how old it is.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep02s5State.chart, 300);
        await sceneFadeOut(ctx, ep02s5State.gap, 200);
        for (const r of ep02s5State.rows) r.style.opacity = "0";
        ep02s5State.table.style.opacity = "1";
        for (const r of ep02s5State.rows) await sceneFadeIn(ctx, r, 300);
      },
    },
    {
      caption: `Divide each value by the one to its left: ${motorNum(ep02Tri.triangle[0][1])} ÷ ${motorNum(ep02Tri.triangle[0][0])} = ${ep02D4(ep02Tri.ratios[0][0])}. These age-to-age development factors show how much each year grew.`,
      more: {
        title: "Age-to-age development factors",
        text: [
          `A development factor compares incurred at one age with incurred a year earlier, for the same accident year. ${ep02Tri.years[0]}: ${motorNum(ep02Tri.triangle[0][1])} ÷ ${motorNum(ep02Tri.triangle[0][0])} = ${ep02D4(ep02Tri.ratios[0][0])}, so it grew ${motorDec((ep02Tri.ratios[0][0] - 1) * 100, 2)}% from 12 to 24 months.`,
          `${ep02Tri.years[1]}: ${motorNum(ep02Tri.triangle[1][1])} ÷ ${motorNum(ep02Tri.triangle[1][0])} = ${ep02D4(ep02Tri.ratios[0][1])}. ${ep02Tri.years[2]}: ${motorNum(ep02Tri.triangle[2][1])} ÷ ${motorNum(ep02Tri.triangle[2][0])} = ${ep02D4(ep02Tri.ratios[0][2])}. ${ep02Tri.years[3]} is only 12 months old, so it has no ratio yet: that is the year we need to predict.`,
          "Later columns grow less (around 1.06, then 1.01) because most claims are known by then.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s5State.ratios, 600),
    },
  ],
};

/* --------------------------------------------------------- decision 4 */

const ep02d4State = { group: null, result: null };
const ep02d4Options = [
  { id: "simple", label: `${ep02D3(ep02Tri.simple[0])}: average of the ratios`, x: 120, y: 560, width: 440, height: 90 },
  { id: "weighted", label: `${ep02D3(ep02W[0].factor)}: total ÷ total`, x: 580, y: 560, width: 440, height: 90 },
  { id: "latest", label: `${ep02D3(ep02Tri.ratios[0][2])}: the latest year`, x: 1040, y: 560, width: 440, height: 90 },
];
const ep02d4Hints = {
  simple: `That average gives ${ep02Tri.years[2]} a third of the say, though it holds only ${motorNum(ep02Tri.triangle[2][0])} of the ${motorNum(ep02W[0].bottom)}. Add the tops and the bottoms first, then divide.`,
  latest: `One year is a thin base, and ${ep02Tri.years[2]} is the smallest year of all. Use every row that has both ages.`,
};

function ep02d4Setup(ctx) {
  ep02Triangle(ctx, ctx.root, 160, 140, 2);
  motorTable(ctx, ctx.root, {
    x: 780, y: 140, widths: [160], rowHeight: 60, size: 28, header: ["12→24"],
    rows: ep02Tri.years.map((_, i) => [ep02Tri.ratios[0][i] !== undefined ? ep02D4(ep02Tri.ratios[0][i]) : ""]), tones: ["sun"],
  });
  sceneText(ctx, ctx.root, `Simple average: ${ep02D3(ep02Tri.simple[0])}`, 1040, 200, { tone: "sun", size: 30 });
  sceneText(ctx, ctx.root, `Totals: ${motorNum(ep02W[0].top)} ÷ ${motorNum(ep02W[0].bottom)}`, 1040, 270, { tone: "sun", size: 30 });
  ep02d4State.group = ctx.el("g", {});
  ep02d4State.result = sceneText(ctx, ctx.root, "", 800, 520, { anchor: "middle", tone: "right", size: 36 });
}

export const ep02Decision4 = {
  id: "ep02-d4",
  title: "Combine the ratios",
  kind: "decision",
  setup: ep02d4Setup,
  beats: [
    { caption: `Your call. Three years give three 12-to-24 ratios. ${ep02Tri.years[2]} was a small year with a big jump. Which single factor should we use for 12 to 24 months?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the 12-to-24-month factor.",
      run: async (ctx) => {
        for (;;) {
          ep02d4State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep02d4State.group, prompt: "Which factor?", options: ep02d4Options, answer: "weighted" });
          if (chosen === "weighted") return;
          ctx.hint(ep02d4Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `${motorNum(ep02W[0].top)} ÷ ${motorNum(ep02W[0].bottom)} = ${ep02D3(ep02W[0].factor)}: each year counts by its size. It is the Quote Desk rule again: never average ratios. Add tops and bottoms, then divide.`,
      more: {
        title: "Two ways to combine ratios",
        text: [
          `Simple average: (${ep02Tri.ratios[0].map(ep02D4).join(" + ")}) ÷ 3 = ${ep02D3(ep02Tri.simple[0])}. Quick, and some actuaries use it, but each year counts equally, so the small ${ep02Tri.years[2]} year (${motorNum(ep02Tri.triangle[2][0])}) pulls as hard as ${ep02Tri.years[1]} (${motorNum(ep02Tri.triangle[1][0])}).`,
          `Totals first: (${ep02Tri.years.slice(0, 3).map((_, i) => motorNum(ep02Tri.triangle[i][1])).join(" + ")}) ÷ (${ep02Tri.years.slice(0, 3).map((_, i) => motorNum(ep02Tri.triangle[i][0])).join(" + ")}) = ${motorNum(ep02W[0].top)} ÷ ${motorNum(ep02W[0].bottom)} = ${ep02D3(ep02W[0].factor)}. This is the same as weighting each ratio by its year's incurred at 12 months, exactly like weighting frequencies by exposure at the Quote Desk.`,
          `The other columns work the same way: ${motorNum(ep02W[1].top)} ÷ ${motorNum(ep02W[1].bottom)} = ${ep02D3(ep02W[1].factor)} and ${motorNum(ep02W[2].top)} ÷ ${motorNum(ep02W[2].bottom)} = ${ep02D3(ep02W[2].factor)}. Using ${ep02D3(ep02Tri.simple[0])} instead would raise ${ep02Tri.years[3]}'s ultimate by ${motorNum(ep02Tri.simple_overstates, 1)} thousand euros.`,
        ],
      },
      run: async (ctx) => {
        ep02d4State.group.replaceChildren();
        ep02d4State.result.textContent = `12→24: ${ep02D3(ep02W[0].factor)} · 24→36: ${ep02D3(ep02W[1].factor)} · 36→48: ${ep02D3(ep02W[2].factor)}`;
        await sceneFadeIn(ctx, ep02d4State.result, 500);
      },
    },
  ],
};
