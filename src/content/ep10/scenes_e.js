/**
 * scenes_e.js — episode 10, scene 8 (the showpiece): the Lorenz curve draws
 * itself as the learner adds the Tiny Motor Book's cells in order of risk;
 * its area by the trapezium rule; Gini = 1 − 2 × area; then the Small Motor
 * Book's curves on training and test data.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorDec, motorNum, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { bibleFigures } from "../bible/figures.js";
import { ep10F, ep10Sm, ep10CellName } from "./ep10_world.js";

const ep10e8G = bibleFigures.tiny.gini;
const ep10e8L = ep10F.tiny.lorenz;
const ep10e8Pts = ep10e8G.points;
const ep10e8M = ep10Sm.models.new;
const ep10e8Start = [3, 0, 2, 1];  // the cards' shuffled starting rows, by sorted position

const ep10s8State = { ax: null, curve: null, cards: [], dims: [], readout: null, strips: [], sums: [], gap: null, gini: null, small: null, slider: null, dot: null };

function ep10s8Pts(n) {
  return ep10e8Pts.slice(0, n + 1).map((p) => [ep10s8State.ax.sx(p.exposure_share), ep10s8State.ax.sy(p.claims_share)]);
}

function ep10s8Draw(n) {
  ep10s8State.curve.setAttribute("points", ep10s8Pts(n).map((p) => p.join(",")).join(" "));
  ep10s8State.dims.forEach((c, k) => { c.style.opacity = k < n ? "1" : "0.45"; });
  const p = ep10e8Pts[n];
  ep10s8State.dot.setAttribute("cx", ep10s8State.ax.sx(p.exposure_share));
  ep10s8State.dot.setAttribute("cy", ep10s8State.ax.sy(p.claims_share));
  ep10s8State.readout.textContent = n === 0 ? "Start at (0, 0)" : `Now at ${motorPct(p.exposure_share, 1)} of exposure, ${motorPct(p.claims_share, 1)} of claims`;
}

function ep10s8Setup(ctx) {
  const ax = motorAxes(ctx, ctx.root, {
    x: 170, y: 620, width: 460, height: 460, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
    xticks: [0, 0.5, 1].map((v) => ({ v, t: motorDec(v, 1) })), yticks: [0.5, 1].map((v) => ({ v, t: motorDec(v, 1) })),
    xlabel: "share of exposure, safest first", ylabel: "share of claims",
  });
  ep10s8State.ax = ax;
  ctx.el("line", { x1: ax.sx(0), y1: ax.sy(0), x2: ax.sx(1), y2: ax.sy(1), style: "stroke: var(--tone-muted); stroke-width: 3; stroke-dasharray: 10 8" });
  ep10s8State.strips = ep10e8Pts.slice(1).map((q, i) => {
    const p = ep10e8Pts[i];
    const poly = ctx.el("polygon", { points: `${ax.sx(p.exposure_share)},${ax.sy(0)} ${ax.sx(p.exposure_share)},${ax.sy(p.claims_share)} ${ax.sx(q.exposure_share)},${ax.sy(q.claims_share)} ${ax.sx(q.exposure_share)},${ax.sy(0)}`, style: `fill: var(--tone-cost); opacity: 0; stroke: #422020; stroke-width: 2` });
    return poly;
  });
  ep10s8State.gap = ctx.el("polygon", { points: [...ep10e8Pts.map((p) => `${ax.sx(p.exposure_share)},${ax.sy(p.claims_share)}`), `${ax.sx(0)},${ax.sy(0)}`].join(" "), style: "fill: var(--tone-model); opacity: 0" });
  ep10s8State.curve = motorPolyline(ctx, ctx.root, [[ax.sx(0), ax.sy(0)]], "claims", 6);
  ep10s8State.dot = ctx.el("circle", { cx: ax.sx(0), cy: ax.sy(0), r: 10, style: "fill: var(--tone-claims)" });
  ep10s8State.dims = [];
  ep10s8State.cards = ep10e8L.order_cells.map((c, k) => {
    const outer = ctx.el("g", { transform: `translate(720 ${150 + ep10e8Start[k] * 78})` });
    const g = ctx.el("g", {}, outer);
    ctx.el("rect", { x: 0, y: 0, width: 820, height: 64, rx: 12, style: "fill: rgba(255,244,214,0.08); stroke: rgba(251,241,220,0.35); stroke-width: 2" }, g);
    sceneText(ctx, g, ep10CellName[c.cell], 20, 41, { size: 24 });
    sceneText(ctx, g, `predicted ${motorDec(c.predicted_frequency, 4)}`, 230, 41, { size: 22, tone: "model" });
    sceneText(ctx, g, `${motorNum(c.exposure)} car-years, ${c.claims} claims`, 800, 41, { size: 22, anchor: "end" });
    outer.style.opacity = "0";
    ep10s8State.dims.push(g);
    return outer;
  });
  ep10s8State.readout = sceneText(ctx, ctx.root, "", 1140, 500, { anchor: "middle", tone: "claims", size: 28 });
  ep10s8State.slider = ctx.el("g", {});
  ep10s8State.sums = ep10e8L.strips.map((s, i) => {
    const t = sceneText(ctx, ctx.root, `Strip ${i + 1}: ${motorDec(s.width, 4)} × (${motorDec(s.left, 4)} + ${motorDec(s.right, 4)}) ÷ 2 = ${motorDec(s.area, 4)}`, 760, 190 + i * 64, { size: 28 });
    t.style.opacity = "0";
    return t;
  });
  const total = sceneText(ctx, ctx.root, `Area = ${ep10e8L.strips.map((s) => motorDec(s.area, 4)).join(" + ")} = ${motorDec(ep10e8G.area, 4)}`, 760, 190 + 4 * 64 + 10, { size: 28, tone: "cost" });
  total.style.opacity = "0";
  ep10s8State.sums.push(total);
  ep10s8State.gini = formulaDraw(ctx, fRow([
    fText("Gini", { id: "g1", tone: "prompt" }), fOp("=", { id: "g2" }), fNum("1", { id: "g3" }), fOp("−", { id: "g4" }),
    fNum(`2 × ${motorDec(ep10e8G.area, 4)}`, { id: "g5", tone: "cost" }), fOp("=", { id: "g6" }),
    fNum(`1 − ${motorDec(ep10e8L.two_area, 4)}`, { id: "g7" }), fOp("=", { id: "g8" }), fNum(motorDec(ep10e8G.gini, 3), { id: "g9", tone: "model" }),
  ]), { x: 1140, y: 580, size: 40, align: "centre" });
  formulaHide(ep10s8State.gini, ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8", "g9"]);
  const sm = ctx.el("g", {});
  const line = (pts, tone) => motorPolyline(ctx, sm, pts.map((p) => [ax.sx(p.x), ax.sy(p.y)]), tone, 5);
  line(ep10Sm.lorenz.train, "model");
  line(ep10Sm.lorenz.test, "claims");
  sceneText(ctx, sm, `Small Motor Book: training set, Gini ${motorDec(ep10e8M.train_gini, 3)}`, 760, 260, { size: 30, tone: "model" });
  sceneText(ctx, sm, `Small Motor Book: test set, Gini ${motorDec(ep10e8M.test_gini, 3)}`, 760, 320, { size: 30, tone: "claims" });
  sceneText(ctx, sm, "Same model, same sorting rule, unseen policies", 760, 400, { size: 26, tone: "muted" });
  sm.style.opacity = "0";
  ep10s8State.small = sm;
}

export const ep10Scene8 = {
  id: "ep10-s8",
  title: "The Lorenz curve and Gini",
  kind: "film",
  setup: ep10s8Setup,
  beats: [
    {
      caption: `How well does a model sort risks? Line the Tiny Book's cells up by predicted frequency: older, standard ${motorDec(ep10e8L.order_cells[0].predicted_frequency, 4)} first; young, sports ${motorDec(ep10e8L.order_cells[3].predicted_frequency, 4)} last.`,
      run: async (ctx) => {
        for (const c of ep10s8State.cards) await sceneFadeIn(ctx, c, 200);
        await Promise.all(ep10s8State.cards.map(async (c, k) => {
          await ctx.animate(c, [{ transform: `translate(720px, ${150 + ep10e8Start[k] * 78}px)` }, { transform: `translate(720px, ${150 + k * 78}px)` }], { duration: 900, easing: "ease-in-out" });
          c.setAttribute("transform", `translate(720 ${150 + k * 78})`);
        }));
      },
    },
    {
      caption: "Drag the handle to add the cells one at a time. Each step moves right by the cell's share of exposure and up by its share of claims.",
      more: {
        title: "Building the Lorenz curve",
        text: [
          `The book has ${motorNum(bibleFigures.tiny.raw.total.exposure)} car-years and ${bibleFigures.tiny.raw.total.claims} claims. Older drivers in standard cars come first: ${motorNum(ep10e8L.order_cells[0].exposure)} ÷ ${motorNum(bibleFigures.tiny.raw.total.exposure)} = ${motorDec(ep10e8Pts[1].exposure_share, 4)} of the exposure and ${ep10e8L.order_cells[0].claims} ÷ ${bibleFigures.tiny.raw.total.claims} = ${motorDec(ep10e8Pts[1].claims_share, 4)} of the claims. That is the first point.`,
          `Each later cell adds its own shares to the running totals: (${ep10e8Pts.slice(1).map((p) => `${motorDec(p.exposure_share, 4)}, ${motorDec(p.claims_share, 4)}`).join("), (")}). The last point is always (1, 1): all the exposure, all the claims.`,
          "Joining the points gives the Lorenz curve. It is sorted by what the model predicts, but its height counts the claims that actually happened.",
        ],
      },
      run: async (ctx) => {
        ep10s8State.slider.replaceChildren();
        ep10s8Draw(0);
        await ctx.ask({
          type: "slider", root: ep10s8State.slider, prompt: "Cells added", x1: 860, x2: 1420, y: 610, min: 0, max: 4, step: 1, value: 0,
          stops: [0, 1, 2, 3, 4], format: (v) => `${v} of 4 cells`, onChange: (v) => ep10s8Draw(v), until: (v) => v === 4,
        });
        ep10s8Draw(4);
      },
    },
    {
      caption: `The curve sags below the diagonal: the safest-looking ${motorPct(ep10e8Pts[1].exposure_share, 0)} of exposure had only ${motorPct(ep10e8Pts[1].claims_share, 0)} of the claims. A model that sorted no better than chance would follow the diagonal.`,
      run: async (ctx) => {
        ep10s8State.slider.replaceChildren();
        await sceneFadeOut(ctx, ep10s8State.readout, 200);
        await ctx.animate(ep10s8State.gap, [{ opacity: 0 }, { opacity: 0.3 }], { duration: 700 });
        ep10s8State.gap.style.opacity = "0.3";
      },
    },
    {
      caption: `The area under the curve, strip by strip, by the trapezium rule: width × average height. ${ep10e8L.strips.map((s) => motorDec(s.area, 4)).join(" + ")} = ${motorDec(ep10e8G.area, 4)}.`,
      more: {
        title: "The trapezium rule, step by step",
        text: [
          "Under each straight piece of the curve is a trapezium: a strip with two upright sides. Its area is its width times the average of its two heights.",
          ...ep10e8L.strips.map((s, i) => `Strip ${i + 1}: width ${motorDec(s.width, 4)}, heights ${motorDec(s.left, 4)} and ${motorDec(s.right, 4)}, average ${motorDec(s.mean_height, 4)}; area ${motorDec(s.width, 4)} × ${motorDec(s.mean_height, 4)} = ${motorDec(s.area, 4)}.`),
          `Total: ${ep10e8L.strips.map((s) => motorDec(s.area, 4)).join(" + ")} = ${motorDec(ep10e8G.area, 4)}. The diagonal would have area 0.5 (half the square).`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s8State.gap, 200);
        await Promise.all(ep10s8State.cards.map((c) => sceneFadeOut(ctx, c, 300)));
        for (let i = 0; i < 4; i += 1) {
          await ctx.animate(ep10s8State.strips[i], [{ opacity: 0 }, { opacity: 0.55 }], { duration: 350 });
          ep10s8State.strips[i].style.opacity = "0.55";
          await sceneFadeIn(ctx, ep10s8State.sums[i], 300);
        }
        await sceneFadeIn(ctx, ep10s8State.sums[4], 300);
      },
    },
    {
      caption: `Gini = 1 − 2 × area = 1 − 2 × ${motorDec(ep10e8G.area, 4)} = ${motorDec(ep10e8G.gini, 3)}. Zero means no sorting at all; the higher the Gini, the sharper the model sorts risks.`,
      more: {
        title: "Why Gini = 1 − 2 × area",
        text: [
          `The gap between the diagonal and the curve is the shaded lens. Its area is 0.5 − ${motorDec(ep10e8G.area, 4)} = ${motorDec(0.5 - ep10e8G.area, 4)}.`,
          `The Gini coefficient compares that gap with the most it could be, the whole triangle under the diagonal, area 0.5: ${motorDec(0.5 - ep10e8G.area, 4)} ÷ 0.5 = ${motorDec(ep10e8G.gini, 3)}. Dividing (0.5 − area) by 0.5 is the same as 1 − 2 × area.`,
          "A perfect sorter would put every claim in the last sliver of exposure, with a Gini near 1. Real claim counts are mostly chance, so even good frequency models have Ginis far below 1. Gini measures sorting only: it ignores whether the predicted level is right, which the lift chart checks.",
        ],
      },
      run: async (ctx) => {
        await Promise.all(ep10s8State.strips.map((s) => ctx.animate(s, [{ opacity: 0.55 }, { opacity: 0.2 }], { duration: 300 })));
        await ctx.animate(ep10s8State.gap, [{ opacity: 0 }, { opacity: 0.4 }], { duration: 500 });
        ep10s8State.gap.style.opacity = "0.4";
        await formulaBuild(ctx, ep10s8State.gini, ["g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8", "g9"], { each: 220 });
      },
    },
    {
      caption: `The Small Motor Book's model scores a Gini of ${motorDec(ep10e8M.train_gini, 3)} on its training data but ${motorDec(ep10e8M.test_gini, 3)} on the test set. Marked on its own homework, a model flatters itself.`,
      more: {
        title: "Training Gini against test Gini",
        text: [
          `Same model, same rule: sort policies by predicted frequency, build the Lorenz curve, take 1 − 2 × area. On the ${motorNum(ep10Sm.split.train_policies)} training policies the area is ${motorDec(ep10e8M.train_area, 4)}, so Gini = 1 − 2 × ${motorDec(ep10e8M.train_area, 4)} = ${motorDec(ep10e8M.train_gini, 3)}. On the ${motorNum(ep10Sm.split.test_policies)} test policies the area is ${motorDec(ep10e8M.test_area, 4)}, Gini ${motorDec(ep10e8M.test_gini, 3)}.`,
          "The training data's own accidents helped choose the relativities, so the model sorts that data a little too well. Only the test figure says how it will sort next year's drivers. The test set is also smaller, so its Gini wobbles more.",
        ],
      },
      run: async (ctx) => {
        await Promise.all([ep10s8State.gini.group, ...ep10s8State.sums, ep10s8State.curve, ep10s8State.dot, ep10s8State.gap, ...ep10s8State.strips].map((n) => sceneFadeOut(ctx, n, 300)));
        await sceneFadeIn(ctx, ep10s8State.small, 800);
      },
    },
  ],
};
