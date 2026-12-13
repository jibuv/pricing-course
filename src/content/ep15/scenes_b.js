/**
 * scenes_b.js — episode 15, scene 3 and decision 2: the dislocation chart of
 * the Tiny Motor Book, price capping as a clamp built term by term, then the
 * learner slides the cap over eight customers to meet a revenue budget.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep15Dis, ep15Cap, ep15Cell, ep15Chg, ep15Signed, ep15PriceAxis } from "./ep15_world.js";

/* ------------------------------------------------------------ scene 3 */

const ep15s3State = { chart: null, totals: null, formula: null, nums: null, band: null, dot: null, axis: null, target: 0, start: 0 };
const ep15s3W = ["w-ch", "w-eq", "w-max", "w-lo", "w-c1", "w-min", "w-hi", "w-c2", "w-new", "w-close"];
const ep15s3N = ["n-max", "n-lo", "n-c1", "n-min", "n-hi", "n-c2", "n-new", "n-close", "n-eq", "n-ans"];
const ep15W = ep15Cap.worked;

function ep15s3Chart(ctx) {
  const g = ctx.el("g", {});
  const ax = motorAxes(ctx, g, {
    x: 300, y: 470, width: 1000, height: 340, xmin: -15, xmax: 25, ymin: 0, ymax: 2200,
    xticks: [-15, -10, -5, 0, 5, 10, 15, 20, 25].map((v) => ({ v, t: ep15Signed(v, 0) })),
    yticks: [0, 500, 1000, 1500, 2000].map((v) => ({ v, t: motorNum(v) })),
    xlabel: "price change, old → new", ylabel: "car-years",
  });
  const bars = [];
  for (const bin of ep15Dis.bins) {
    if (!bin.exposure) continue;
    const x = ax.sx(bin.lo) + 4;
    const w = ax.sx(bin.hi) - ax.sx(bin.lo) - 8;
    const up = bin.lo >= 0;
    const r = ctx.el("rect", { x, y: ax.sy(bin.exposure), width: w, height: 470 - ax.sy(bin.exposure), rx: 6, style: `fill: var(--tone-${up ? "claims" : "premium"})` }, g);
    const t = sceneText(ctx, g, motorNum(bin.exposure), x + w / 2, ax.sy(bin.exposure) - 12, { anchor: "middle", cls: "scene-small" });
    for (const n of [r, t]) n.style.opacity = "0";
    bars.push(r, t);
  }
  return { group: g, bars };
}

function ep15s3Setup(ctx) {
  ep15s3State.chart = ep15s3Chart(ctx);
  ep15s3State.totals = sceneText(ctx, ctx.root, `Whole book: ${motorEur(ep15Dis.old_total)} before, ${motorEur(ep15Dis.new_total)} after`, 800, 610, { anchor: "middle", size: 32, tone: "premium" });
  ep15s3State.totals.style.opacity = "0";
  ep15s3State.formula = formulaDraw(ctx, fRow([
    fText("charged", { id: "w-ch", tone: "premium" }), fOp("=", { id: "w-eq" }), fText("max(", { id: "w-max" }),
    fText("old × (1 − c)", { id: "w-lo", tone: "sun" }), fText(", ", { id: "w-c1" }), fText("min(", { id: "w-min" }),
    fText("old × (1 + c)", { id: "w-hi", tone: "sun" }), fText(", ", { id: "w-c2" }), fText("new", { id: "w-new", tone: "model" }), fText("))", { id: "w-close" }),
  ]), { x: 800, y: 130, size: 40, align: "centre" });
  ep15s3State.nums = formulaDraw(ctx, fRow([
    fText("max(", { id: "n-max" }), fNum(motorNum(ep15W.low), { id: "n-lo", tone: "sun" }), fText(", ", { id: "n-c1" }), fText("min(", { id: "n-min" }),
    fNum(motorNum(ep15W.high), { id: "n-hi", tone: "sun" }), fText(", ", { id: "n-c2" }), fNum(motorNum(ep15W.new), { id: "n-new", tone: "model" }), fText("))", { id: "n-close" }),
    fOp("=", { id: "n-eq" }), fNum(motorEur(ep15W.charged), { id: "n-ans", tone: "premium" }),
  ]), { x: 800, y: 250, size: 40, align: "centre" });
  formulaHide(ep15s3State.formula, ep15s3W);
  formulaHide(ep15s3State.nums, ep15s3N);
  const axis = ep15PriceAxis(ctx, ctx.root, { x: 300, y: 560, width: 1000, max: 800, step: 100 });
  ep15s3State.axis = axis.group;
  ep15s3State.band = ctx.el("g", {});
  ctx.el("rect", { x: axis.sx(ep15W.low), y: 470, width: axis.sx(ep15W.high) - axis.sx(ep15W.low), height: 70, rx: 10, style: "fill: var(--tone-sun); fill-opacity: 0.3; stroke: var(--tone-sun); stroke-width: 3" }, ep15s3State.band);
  sceneText(ctx, ep15s3State.band, `allowed: ${motorEur(ep15W.low)} to ${motorEur(ep15W.high)}`, axis.sx((ep15W.low + ep15W.high) / 2), 450, { anchor: "middle", cls: "scene-small", tone: "sun" });
  ctx.el("line", { x1: axis.sx(ep15W.old), y1: 470, x2: axis.sx(ep15W.old), y2: 540, style: "stroke: var(--tone-paper); stroke-width: 4" }, ep15s3State.band);
  sceneText(ctx, ep15s3State.band, `old ${motorEur(ep15W.old)}`, axis.sx(ep15W.old), 660, { anchor: "middle", cls: "scene-small" });
  ep15s3State.dot = ctx.el("circle", { cx: axis.sx(ep15W.new), cy: 505, r: 16, style: "fill: var(--tone-model)" }, ep15s3State.band);
  ep15s3State.target = axis.sx(ep15W.charged);
  ep15s3State.start = axis.sx(ep15W.new);
  for (const n of [ep15s3State.axis, ep15s3State.band]) n.style.opacity = "0";
}

const ep15ys3 = ep15Cell(1, 1);
const ep15os3 = ep15Cell(0, 0);
const ep15Up = ep15Dis.exposure_up;

export const ep15Scene3 = {
  id: "ep15-s3",
  title: "The dislocation chart",
  kind: "film",
  setup: ep15s3Setup,
  beats: [
    {
      caption: `The dislocation chart counts car-years by price change. ${motorNum(ep15os3.exposure)} car-years fall ${ep15Chg(ep15os3.change)}; ${motorNum(ep15ys3.exposure)} young sports car-years rise ${ep15Chg(ep15ys3.change)}.`,
      more: {
        title: "Reading a dislocation chart",
        text: [
          "It is a histogram. The horizontal axis is cut into bands of price change, 5 percentage points wide. Each bar's height is how many car-years of customers have a change inside that band.",
          `Here each of the four cells falls in one band: ${ep15Dis.cells.map((c) => `${c.name.toLowerCase()} ${ep15Chg(c.change)} (${motorNum(c.exposure)} car-years)`).join("; ")}.`,
          `A real book has thousands of different customers, so the bars form a smooth hill. The shape matters: a tall bar far to the right means many customers facing a big rise.`,
        ],
      },
      run: async (ctx) => {
        for (const n of ep15s3State.chart.bars) await sceneFadeIn(ctx, n, 250);
      },
    },
    {
      caption: `The total hardly moves, yet ${motorNum(ep15Up)} of the ${motorNum(ep15Dis.exposure)} car-years pay more, and the young sports drivers face a rise near a quarter. Some will leave; some will complain.`,
      more: {
        title: "The book balances; customers do not",
        text: [
          `Old total: add exposure × old price over the cells = ${motorEur(ep15Dis.old_total)}. New total, the same way with the new prices = ${motorEur(ep15Dis.new_total)}. The small gap comes only from rounding each new price to the cent.`,
          `Average change: about 0%. But the average hides the spread: ${motorPct(ep15Dis.share_up, 1)} of the car-years pay more, and the biggest rise is ${ep15Chg(ep15ys3.change)}. That is why the whole chart is checked, not just the total.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15s3State.totals, 500),
    },
    {
      caption: "So insurers often use price capping: in one year no price may move by more than a share c of the old price. Any change is clamped between two limits.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep15s3State.chart.group, 300);
        await sceneFadeOut(ctx, ep15s3State.totals, 300);
        await formulaBuild(ctx, ep15s3State.formula, ep15s3W, { each: 220 });
      },
    },
    {
      caption: `A customer paid ${motorEur(ep15W.old)}; the new tariff asks ${motorEur(ep15W.new)}. With c = ${motorPct(ep15W.c, 0)}, the price may lie from ${motorEur(ep15W.low)} to ${motorEur(ep15W.high)}. Charged: ${motorEur(ep15W.charged)}.`,
      more: {
        title: "The clamp, inside out",
        text: [
          `Limits first. Lowest allowed: old × (1 − c) = ${motorNum(ep15W.old)} × 0.90 = ${motorEur(ep15W.low)}. Highest allowed: old × (1 + c) = ${motorNum(ep15W.old)} × 1.10 = ${motorEur(ep15W.high)}.`,
          `Inner step, min: the smaller of the upper limit and the new price. min(${motorNum(ep15W.high)}, ${motorNum(ep15W.new)}) = ${motorNum(ep15W.inner)}. This stops a price going above the upper limit.`,
          `Outer step, max: the larger of the lower limit and that result. max(${motorNum(ep15W.low)}, ${motorNum(ep15W.inner)}) = ${motorNum(ep15W.charged)}. This stops a price going below the lower limit.`,
          "A new price already between the limits passes through unchanged. Only prices outside are pulled back to the nearer limit.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep15s3State.nums, ep15s3N, { each: 180 });
        await sceneFadeIn(ctx, ep15s3State.axis, 300);
        await sceneFadeIn(ctx, ep15s3State.band, 300);
        await ctx.animate(ep15s3State.dot, [{ transform: "translateX(0px)" }, { transform: `translateX(${ep15s3State.target - ep15s3State.start}px)` }], { duration: 900, easing: "ease-in-out" });
        ep15s3State.dot.setAttribute("cx", String(ep15s3State.target));
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep15d2State = { group: null, cols: [], readout: null, sub: null };
const ep15d2Y = (v) => 490 - ((v - 300) / 550) * 315;
const ep15d2X = (i) => 270 + i * 150;
const ep15d2Stops = ep15Cap.caps.map((b) => ({ value: b.c, label: motorPct(b.c, 0) }));
const ep15d2Row = (c) => ep15Cap.caps.find((b) => Math.abs(b.c - c) < 1e-9);
const ep15d2Answer = ep15d2Row(ep15Cap.answer);

function ep15d2Draw(c) {
  const row = ep15d2Row(c);
  ep15Cap.customers.forEach((p, i) => {
    const col = ep15d2State.cols[i];
    const lo = ep15d2Y(p.old * (1 + c));
    const hi = ep15d2Y(Math.max(300, p.old * (1 - c)));
    col.band.setAttribute("y", String(Math.max(165, lo)));
    col.band.setAttribute("height", String(Math.max(4, hi - Math.max(165, lo))));
    col.dot.setAttribute("cy", String(ep15d2Y(row.charged[i])));
    const capped = Math.abs(row.charged[i] - p.new) > 0.005;
    col.dot.style.fill = capped ? "var(--tone-sun)" : "var(--tone-premium)";
  });
  ep15d2State.readout.textContent = `Cap ${motorPct(c, 0)}: revenue given up ${motorEur(row.net, 2)}`;
  ep15d2State.sub.textContent = `rises held back ${motorEur(row.given_up, 2)} − falls held back ${motorEur(row.kept, 2)} · ${row.capped} of 8 capped`;
}

function ep15d2Setup(ctx) {
  ep15d2State.cols = ep15Cap.customers.map((p, i) => {
    const x = ep15d2X(i);
    const g = ctx.el("g", {});
    ctx.el("line", { x1: x, y1: 165, x2: x, y2: 500, style: "stroke: rgba(251,241,220,0.12); stroke-width: 2" }, g);
    const band = ctx.el("rect", { x: x - 30, y: 200, width: 60, height: 40, rx: 8, style: "fill: var(--tone-sun); fill-opacity: 0.25" }, g);
    ctx.el("line", { x1: x - 36, y1: ep15d2Y(p.old), x2: x + 36, y2: ep15d2Y(p.old), style: "stroke: var(--tone-paper); stroke-width: 4" }, g);
    ctx.el("circle", { cx: x, cy: ep15d2Y(p.new), r: 13, style: "fill: none; stroke: var(--tone-model); stroke-width: 4" }, g);
    const dot = ctx.el("circle", { cx: x, cy: ep15d2Y(p.new), r: 9, style: "fill: var(--tone-premium)" }, g);
    sceneText(ctx, g, p.label, x, 534, { anchor: "middle", size: 28 });
    sceneText(ctx, g, ep15Signed(p.change_pct, 0), x, 566, { anchor: "middle", cls: "scene-small", tone: p.change_pct > 0 ? "claims" : "premium" });
    return { band, dot };
  });
  sceneText(ctx, ctx.root, `line: old price · ring: new tariff · dot: charged · budget: at most ${motorEur(ep15Cap.budget)}`, 800, 128, { anchor: "middle", cls: "scene-small", tone: "sun" });
  ep15d2State.readout = sceneText(ctx, ctx.root, "", 800, 48, { anchor: "middle", size: 34, tone: "premium" });
  ep15d2State.sub = sceneText(ctx, ctx.root, "", 800, 88, { anchor: "middle", cls: "scene-small" });
  ep15d2State.group = ctx.el("g", {});
  ep15d2Draw(ep15Cap.caps[0].c);
}

export const ep15Decision2 = {
  id: "ep15-d2",
  title: "Set the cap",
  kind: "decision",
  setup: ep15d2Setup,
  beats: [
    {
      caption: `Your call. Eight customers, old price and new tariff each. Capping gives up revenue: rises held back, minus falls held back. Finance allows at most ${motorEur(ep15Cap.budget)}.`,
      more: {
        title: "Revenue given up by capping",
        text: [
          "When a rise is capped, the insurer collects less than the new tariff asks: new − charged is given up. When a fall is capped, it collects more than the tariff asks: charged − new is kept.",
          `Revenue given up = (rises held back) − (falls held back). The eight new prices add up to ${motorEur(ep15Cap.total_new, 2)}; with no cap at all, nothing is given up.`,
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: `Slide the cap c. Find the smallest cap that keeps the revenue given up within ${motorEur(ep15Cap.budget)}: the tightest protection finance can afford.`,
      run: async (ctx) => {
        ep15d2State.group.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep15d2State.group, prompt: "Cap on the price change, c", x1: 300, x2: 1300, y: 630,
          min: ep15Cap.caps[0].c, max: ep15Cap.caps[ep15Cap.caps.length - 1].c, step: 0.05, value: ep15Cap.caps[0].c, stops: ep15d2Stops,
          format: (v) => `c = ${motorPct(v, 0)}`,
          onChange: (v) => {
            ep15d2Draw(v);
            const row = ep15d2Row(v);
            if (!row || ctx.reducedMotion) return;
            if (row.net > ep15Cap.budget) ctx.hint(`${motorEur(row.net, 2)} given up: over the budget. A wider cap holds back less.`, 1800);
            else if (row.c > ep15Cap.answer + 1e-9) ctx.hint("Within budget, but a smaller cap would still fit and protect customers more.", 1800);
          },
          until: (v) => Math.abs(v - ep15Cap.answer) < 1e-9, answer: ep15Cap.answer,
        });
        ep15d2State.group.replaceChildren();
        ep15d2Draw(ep15Cap.answer);
      },
    },
    {
      caption: `At c = ${motorPct(ep15Cap.answer, 0)}: ${motorEur(ep15d2Answer.given_up, 2)} held back on rises, ${motorEur(ep15d2Answer.kept, 2)} on falls, ${motorEur(ep15d2Answer.net, 2)} given up. ${ep15d2Answer.capped} customers are still capped.`,
      more: {
        title: `The eight customers at c = ${motorPct(ep15Cap.answer, 0)}`,
        text: [
          ep15Cap.customers.map((p, i) => `${p.label}: old ${motorNum(p.old)}, new ${motorNum(p.new, 2)}, charged ${motorNum(ep15d2Answer.charged[i], 2)}`).join("; ") + ".",
          `Rises held back: add new − charged where the rise was cut = ${motorEur(ep15d2Answer.given_up, 2)}. Falls held back: add charged − new where the fall was cut = ${motorEur(ep15d2Answer.kept, 2)}. Given up: ${motorNum(ep15d2Answer.given_up, 2)} − ${motorNum(ep15d2Answer.kept, 2)} = ${motorEur(ep15d2Answer.net, 2)}, within ${motorEur(ep15Cap.budget)}.`,
          `One step tighter, c = ${motorPct(ep15Cap.answer - 0.05, 0)}, gives up ${motorEur(ep15d2Row(ep15Cap.answer - 0.05).net, 2)}: over budget.`,
        ],
      },
      run: (ctx) => ctx.wait(600),
    },
  ],
};
