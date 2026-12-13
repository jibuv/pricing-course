/**
 * scenes_e.js — episode 2, scene 7: large-loss capping (min(claim, cap)),
 * the learner drags the cap and watches the loading move, and trend comes
 * before capping.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep02Cap = bibleFigures.ep02.capping;
const ep02Max = Math.max(...ep02Cap.claims);
const ep02BarY = (v) => 500 - (v / ep02Max) * 340;

/* ------------------------------------------------------------ scene 7 */

const ep02s7State = { bars: null, low: [], high: [], line: null, capText: null, readout: [], min: null, slider: null, order: null };
const ep02s7MinIds = ["m-name", "m-eq", "m-min"];

function ep02s7Draw(cap) {
  const y = ep02BarY(cap);
  ep02s7State.line.setAttribute("y1", String(y));
  ep02s7State.line.setAttribute("y2", String(y));
  ep02s7State.capText.setAttribute("y", String(y - 12));
  ep02s7State.capText.textContent = `cap ${motorEur(cap)}`;
  ep02Cap.claims.forEach((v, i) => {
    const top = ep02BarY(Math.min(v, cap));
    ep02s7State.low[i].setAttribute("y", String(top));
    ep02s7State.low[i].setAttribute("height", String(500 - top));
    ep02s7State.high[i].setAttribute("height", String(Math.max(0, top - ep02BarY(v))));
  });
  const stop = ep02Cap.stops.find((s) => s.cap === cap);
  ep02s7State.readout[0].textContent = `Total ${motorEur(ep02Cap.total)}`;
  ep02s7State.readout[1].textContent = `Capped ${motorEur(stop.capped_total)}`;
  ep02s7State.readout[2].textContent = `Loading ${motorDec(stop.loading, 3)}`;
}

function ep02s7Setup(ctx) {
  const g = ctx.el("g", {});
  ep02s7State.bars = g;
  ep02s7State.low = [];
  ep02s7State.high = [];
  ep02Cap.claims.forEach((v, i) => {
    const x = 160 + i * 96;
    ep02s7State.high.push(ctx.el("rect", { x, y: ep02BarY(v), width: 62, height: 0, rx: 6, style: "fill: var(--tone-wrong); fill-opacity: 0.45" }, g));
    ep02s7State.low.push(ctx.el("rect", { x, y: ep02BarY(v), width: 62, height: 500 - ep02BarY(v), rx: 6, style: "fill: var(--tone-cost)" }, g));
  });
  ctx.el("line", { x1: 140, y1: 500, x2: 1120, y2: 500, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, g);
  sceneText(ctx, g, `${ep02Cap.claims.length} claims, already trended to today's money`, 140, 545, { cls: "scene-small" });
  ep02s7State.line = ctx.el("line", { x1: 140, y1: 0, x2: 1120, y2: 0, style: "stroke: var(--tone-prompt); stroke-width: 4; stroke-dasharray: 14 8" }, g);
  ep02s7State.capText = sceneText(ctx, g, "", 1120, 0, { anchor: "end", cls: "scene-small", tone: "prompt" });
  ep02s7State.readout = [0, 1, 2].map((i) => sceneText(ctx, g, "", 1180, 240 + i * 70, { tone: ["cost", "cost", "prompt"][i], size: 32 }));
  ep02s7Draw(ep02Cap.cap);
  g.style.opacity = "0";
  ep02s7State.min = formulaDraw(ctx, fRow([
    fText("Capped claim", { id: "m-name", tone: "cost" }), fOp("=", { id: "m-eq" }),
    fRow([fText("min"), fParen(fRow([fText("claim"), fText(","), fText("\u00A0cap", { tone: "prompt" })]))], { id: "m-min" }),
  ]), { x: 800, y: 100, size: 42, align: "centre" });
  formulaHide(ep02s7State.min, ep02s7MinIds);
  ep02s7State.slider = ctx.el("g", {});
  const o = ep02Cap.order;
  ep02s7State.order = ctx.el("g", {});
  sceneText(ctx, ep02s7State.order, `A claim of ${motorEur(o.claim)} from ${bibleFigures.ep02.trend.decision.data}; trend factor ${motorDec(o.factor, 4)}; cap ${motorEur(ep02Cap.cap)}`, 800, 220, { anchor: "middle", size: 32 });
  sceneText(ctx, ep02s7State.order, `Cap, then trend: ${motorEur(ep02Cap.cap)} × ${motorDec(o.factor, 4)} = ${motorEur(o.cap_then_trend)}`, 800, 340, { anchor: "middle", tone: "wrong", size: 38 });
  sceneText(ctx, ep02s7State.order, "above the cap: wrong", 800, 390, { anchor: "middle", tone: "wrong", cls: "scene-small" });
  sceneText(ctx, ep02s7State.order, `Trend, then cap: ${motorEur(o.claim)} × ${motorDec(o.factor, 4)} = ${motorEur(o.trended)} → ${motorEur(o.trend_then_cap)}`, 800, 500, { anchor: "middle", tone: "right", size: 38 });
  ep02s7State.order.style.opacity = "0";
}

export const ep02Scene7 = {
  id: "ep02-s7",
  title: "Very large claims",
  kind: "film",
  setup: ep02s7Setup,
  beats: [
    {
      caption: `Now very large claims. One ${motorEur(ep02Max)} claim among small ones swings any average. Large-loss capping limits each claim to a cap: the smaller of the claim and the cap.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02s7State.bars, 600);
        await formulaBuild(ctx, ep02s7State.min, ep02s7MinIds, { each: 300 });
      },
    },
    {
      caption: "Drag the cap and watch. A lower cap trims more claims, so more cost must come back as a loading. Try at least three caps.",
      run: async (ctx) => {
        ep02s7State.slider.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep02s7State.slider, x1: 300, x2: 1000, y: 610, min: 25000, max: 150000, step: 25000, value: ep02Cap.cap,
          stops: ep02Cap.stops.map((s) => ({ value: s.cap, label: `${motorNum(s.cap / 1000)}k` })),
          format: (v) => motorEur(v), onChange: (v) => ep02s7Draw(v), until: (v, visited) => visited.size >= 3,
          prompt: "Cap in euros",
        });
      },
    },
    {
      caption: `At a ${motorEur(ep02Cap.cap)} cap the total ${motorEur(ep02Cap.total)} becomes ${motorEur(ep02Cap.capped_total)}. The ${motorEur(ep02Cap.excess)} above it is spread over everyone as a loading: ${motorNum(ep02Cap.total)} ÷ ${motorNum(ep02Cap.capped_total)} = ${motorDec(ep02Cap.loading, 3)}.`,
      more: {
        title: "Capping and its loading",
        text: [
          `Each claim is replaced by the smaller of itself and the cap. Here only the ${motorEur(ep02Max)} claim is above ${motorEur(ep02Cap.cap)}, so it counts as ${motorEur(ep02Cap.cap)}. Capped total: ${motorEur(ep02Cap.total)} − ${motorEur(ep02Cap.excess)} = ${motorEur(ep02Cap.capped_total)}.`,
          "Why cap? A huge claim is mostly bad luck: it could have hit any driver. Left in, it would make one small group look dangerous. Capped, each group's figures show its everyday claims.",
          `The cost above the cap still has to be paid, so it is spread over everyone: multiply capped costs by total ÷ capped total = ${motorNum(ep02Cap.total)} ÷ ${motorNum(ep02Cap.capped_total)} = ${motorDec(ep02Cap.loading, 3)}.`,
          `Ten claims make a large loading. Across the Small Motor Book's ${motorNum(ep02Cap.small_book.claims)} claims only ${ep02Cap.small_book.above} exceed ${motorEur(ep02Cap.cap)}, and the loading is ${motorDec(ep02Cap.small_book.loading, 3)}. The Severity Garage looks at choosing the cap more closely.`,
        ],
      },
      run: async (ctx) => {
        ep02s7State.slider.replaceChildren();
        ep02s7Draw(ep02Cap.cap);
        await ctx.animate(ep02s7State.readout[2], [{ opacity: 0.2 }, { opacity: 1 }], { duration: 600 });
      },
    },
    {
      caption: `Trend first, then cap. Capped first, a ${motorEur(ep02Cap.order.claim)} claim from ${bibleFigures.ep02.trend.decision.data} becomes ${motorEur(ep02Cap.order.cap_then_trend)}, above the cap. Trended first, ${motorEur(ep02Cap.order.trended)}, then capped: ${motorEur(ep02Cap.order.trend_then_cap)}.`,
      more: {
        title: "Why the order matters",
        text: [
          `The cap is set in today's money. A past claim must first be restated in today's money, then compared with the cap.`,
          `Trend first: ${motorEur(ep02Cap.order.claim)} × ${motorDec(ep02Cap.order.factor, 4)} = ${motorEur(ep02Cap.order.trended)}; the smaller of that and ${motorEur(ep02Cap.cap)} is ${motorEur(ep02Cap.cap)}.`,
          `Cap first: the smaller of ${motorEur(ep02Cap.order.claim)} and ${motorEur(ep02Cap.cap)} is ${motorEur(ep02Cap.cap)}; trended, ${motorEur(ep02Cap.cap)} × ${motorDec(ep02Cap.order.factor, 4)} = ${motorEur(ep02Cap.order.cap_then_trend)}. Old claims would be capped at a lower real level than new ones, and capped claims would end up above the cap.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep02s7State.bars, 300);
        await sceneFadeOut(ctx, ep02s7State.min.group, 200);
        await sceneFadeIn(ctx, ep02s7State.order, 600);
      },
    },
  ],
};
