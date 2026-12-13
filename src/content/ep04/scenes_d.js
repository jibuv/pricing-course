/**
 * scenes_d.js — episode 4, scene 7 and decision 3: the showpiece. Under the
 * log link a sum of coefficients becomes a product of relativities (two
 * rulers: equal steps added above, equal ratios multiplied below); the small-β
 * rule; then the learner prices a young driver of a sports car.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorAxes, motorPolyline, motorTable } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fVar, fOp, fSub, fSup, fText, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep04Log = bibleFigures.ep04.log_link;

/* ------------------------------------------------------------ scene 7 */

const ep04s7State = { top: null, words: null, rulers: null, steps: [], worked: null, chart: null };
const ep04TopIds = ["lhs", "eq", "e0", "x1", "e1", "x2", "e2"];
const ep04WordIds = ["w0", "wx1", "w1", "wx2", "w2"];
const ep04B = (n) => fSub(fVar("β"), fNum(String(n)));

function ep04s7Rulers(ctx) {
  const g = ctx.el("g", {});
  const xs = ep04Log.steps.map((_, k) => 330 + k * 300);
  for (const [y, label, tone] of [[390, "η: add", "model"], [520, "μ = e^η: multiply", "claims"]]) {
    ctx.el("line", { x1: 290, y1: y, x2: 1290, y2: y, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, g);
    sceneText(ctx, g, label, 1320, y + 9, { tone });
  }
  const steps = ep04Log.steps.map((s, k) => {
    const sg = ctx.el("g", {}, g);
    ctx.el("line", { x1: xs[k], y1: 390, x2: xs[k], y2: 520, style: "stroke: rgba(251,241,220,0.3); stroke-width: 2; stroke-dasharray: 6 6" }, sg);
    ctx.el("circle", { cx: xs[k], cy: 390, r: 10, style: "fill: var(--tone-model)" }, sg);
    ctx.el("circle", { cx: xs[k], cy: 520, r: 10, style: "fill: var(--tone-claims)" }, sg);
    sceneText(ctx, sg, motorNum(s.eta, 3), xs[k], 365, { anchor: "middle", tone: "model" });
    sceneText(ctx, sg, motorDec(s.mu, 2), xs[k], 562, { anchor: "middle", tone: "claims" });
    if (k > 0) {
      sceneText(ctx, sg, `+${motorDec(ep04Log.beta, 3)}`, xs[k] - 150, 425, { anchor: "middle", cls: "scene-small", tone: "model" });
      sceneText(ctx, sg, `× ${motorDec(ep04Log.rel, 1)}`, xs[k] - 150, 500, { anchor: "middle", cls: "scene-small", tone: "claims" });
    }
    if (k > 0) sg.style.opacity = "0";
    return sg;
  });
  return { g, steps };
}

function ep04s7Setup(ctx) {
  ep04s7State.top = formulaDraw(ctx, fRow([
    fSup(fText("e"), fRow([ep04B(0), fOp("+"), ep04B(1), fOp("+"), ep04B(2)], { tone: "model" }), { id: "lhs" }),
    fOp("=", { id: "eq" }), fSup(fText("e"), ep04B(0), { id: "e0", tone: "premium" }), fOp("×", { id: "x1" }),
    fSup(fText("e"), ep04B(1), { id: "e1", tone: "premium" }), fOp("×", { id: "x2" }), fSup(fText("e"), ep04B(2), { id: "e2", tone: "premium" }),
  ]), { x: 800, y: 170, size: 60, align: "centre" });
  formulaHide(ep04s7State.top, ep04TopIds);
  ep04s7State.words = formulaDraw(ctx, fRow([
    fText("base", { id: "w0", tone: "premium" }), fOp("×", { id: "wx1" }), fText("relativity", { id: "w1", tone: "premium" }),
    fOp("×", { id: "wx2" }), fText("relativity", { id: "w2", tone: "premium" }),
  ]), { x: 940, y: 250, size: 34, align: "centre" });
  formulaHide(ep04s7State.words, ep04WordIds);
  const r = ep04s7Rulers(ctx);
  ep04s7State.rulers = r.g;
  ep04s7State.steps = r.steps;
  ep04s7State.rulers.style.opacity = "0";
  ep04s7State.worked = sceneText(ctx, ctx.root, `e^${motorDec(ep04Log.beta, 3)} = ${motorDec(ep04Log.exact, 4)} ≈ ${motorDec(ep04Log.rel, 1)}   ·   ${motorDec(ep04Log.base_freq, 2)} × ${motorDec(ep04Log.rel, 1)} = ${motorDec(ep04Log.new_freq, 2)} claims per car-year`, 800, 640, { anchor: "middle", tone: "prompt", size: 34 });
  ep04s7State.worked.style.opacity = "0";
  const c = ctx.el("g", {});
  const ax = motorAxes(ctx, c, {
    x: 200, y: 620, width: 640, height: 320, xmin: 0, xmax: 0.45, ymin: 0, ymax: 55,
    xticks: [0, 0.1, 0.2, 0.3, 0.4].map((v) => ({ v, t: motorDec(v, 1) })), yticks: [0, 25, 50].map((v) => ({ v, t: `${v}%` })),
    xlabel: "β", ylabel: "Change in price",
  });
  const curve = [];
  const line = [];
  for (let i = 0; i <= 45; i += 1) {
    const b = i / 100;
    curve.push([ax.sx(b), ax.sy((Math.exp(b) - 1) * 100)]);
    line.push([ax.sx(b), ax.sy(b * 100)]);
  }
  motorPolyline(ctx, c, line, "muted", 4);
  motorPolyline(ctx, c, curve, "premium", 5);
  sceneText(ctx, c, "β × 100%", ax.sx(0.45) + 10, ax.sy(45) + 8, { cls: "scene-small", tone: "muted" });
  sceneText(ctx, c, "e^β − 1", ax.sx(0.45) + 10, ax.sy(56.8) + 8, { cls: "scene-small", tone: "premium" });
  motorTable(ctx, c, {
    x: 1080, y: 330, widths: [180, 260], rowHeight: 50, size: 28, header: ["β", "e^β − 1"],
    rows: ep04Log.small.map((s) => [motorDec(s.beta, s.beta === ep04Log.beta ? 3 : 2), `${motorDec(s.pct, 1)}%`]), tones: [null, "premium"],
  });
  c.style.opacity = "0";
  ep04s7State.chart = c;
}

export const ep04Scene7 = {
  id: "ep04-s7",
  title: "The log link multiplies",
  kind: "film",
  setup: ep04s7Setup,
  beats: [
    {
      caption: "Now the key idea. Under the log link, μ = e^η and η is a sum of coefficients. But e raised to a sum is a product of powers of e.",
      more: {
        title: "Why a power of a sum is a product",
        text: [
          "A power counts how many times you multiply: 2³ = 2 × 2 × 2. So 2² × 2³ = (2 × 2) × (2 × 2 × 2) = 2⁵, because the counts add: 2 + 3 = 5. Check: 4 × 8 = 32 = 2⁵.",
          "The same rule holds for e and any exponents: e^(a + b) = e^a × e^b.",
          "So e^(β0 + β1 + β2) = e^β0 × e^β1 × e^β2. Adding inside the exponent is multiplying outside.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep04s7State.top, ep04TopIds, { each: 350 }),
    },
    {
      caption: "So e^β0 is the base, and each e^β is a relativity: the factor that multiplies the base. Equal steps added to η become equal ratios multiplied in μ.",
      more: {
        title: "Two rulers",
        text: [
          `The top ruler is η. Each step adds the same amount, ${motorDec(ep04Log.beta, 3)}: ${ep04Log.steps.map((s) => motorNum(s.eta, 3)).join(", ")}.`,
          `The bottom ruler is μ = e^η at the same places: ${ep04Log.steps.map((s) => motorDec(s.mu, 2)).join(", ")}. Each step multiplies by the same ${motorDec(ep04Log.rel, 1)}.`,
          "That is the log link in one picture: a coefficient is a fixed step on the η scale, and a fixed percentage change on the price scale, whatever the starting point.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep04s7State.words, ep04WordIds, { each: 250 });
        await sceneFadeIn(ctx, ep04s7State.rulers, 500);
        for (const s of ep04s7State.steps.slice(1)) await sceneFadeIn(ctx, s, 450);
      },
    },
    {
      caption: `Worked: a young-driver coefficient β = ${motorDec(ep04Log.beta, 3)}. e^${motorDec(ep04Log.beta, 3)} = ${motorDec(ep04Log.exact, 4)}, about ${motorDec(ep04Log.rel, 1)}. A base frequency of ${motorDec(ep04Log.base_freq, 2)} becomes ${motorDec(ep04Log.base_freq, 2)} × ${motorDec(ep04Log.rel, 1)} = ${motorDec(ep04Log.new_freq, 2)}.`,
      more: {
        title: "From β to a relativity",
        text: [
          `A calculator's e^x key gives e^${motorDec(ep04Log.beta, 3)} = ${motorDec(ep04Log.exact, 4)}. Going the other way, ln ${motorDec(ep04Log.rel, 1)} = ${motorDec(ep04Log.beta, 3)}: the coefficient is the natural logarithm of the relativity.`,
          `So young drivers have ${motorDec(ep04Log.rel, 1)} times the base frequency: ${motorDec(ep04Log.base_freq, 2)} × ${motorDec(ep04Log.rel, 1)} = ${motorDec(ep04Log.new_freq, 2)} claims per car-year, ${motorPct(ep04Log.rel - 1, 0)} more.`,
          "A coefficient of 0 gives e^0 = 1: no change. A negative coefficient gives a relativity below 1: a discount.",
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep04s7State.steps[1], [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 800 });
        await sceneFadeIn(ctx, ep04s7State.worked, 500);
      },
    },
    {
      caption: `For small β, e^β − 1 ≈ β: a coefficient of ${motorDec(ep04Log.small[1].beta, 2)} means ${motorDec(ep04Log.small[1].pct, 1)}% more, close to ${motorNum(ep04Log.small[1].beta * 100, 0)}%. But ${motorDec(ep04Log.beta, 3)} means ${motorDec(ep04Log.small[4].pct, 1)}% more, not ${motorDec(ep04Log.beta * 100, 1)}%.`,
      more: {
        title: "Reading a small coefficient as a percentage",
        text: [
          "Near zero the curve e^β − 1 hugs the straight line β: the two are almost equal. So a small coefficient can be read directly as a percentage change.",
          `From the table: β = ${ep04Log.small.slice(0, 4).map((s) => `${motorDec(s.beta, 2)} gives ${motorDec(s.pct, 1)}%`).join("; ")}.`,
          `The gap grows with β, because e^β = 1 + β + β²/2 + … and the β² term stops being tiny. At β = ${motorDec(ep04Log.beta, 3)} the true change is ${motorDec(ep04Log.small[4].pct, 1)}%, far from ${motorDec(ep04Log.beta * 100, 1)}%. Always take e^β before quoting a large effect.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep04s7State.rulers, 300);
        await sceneFadeOut(ctx, ep04s7State.worked, 300);
        await sceneFadeIn(ctx, ep04s7State.chart, 700);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep04d3State = { group: null, bars: [] };
const ep04Mid = Math.round(ep04Log.base_price * ep04Log.rel * 100) / 100;
const ep04d3Options = [
  { id: "add-beta", label: motorEur(ep04Log.added_beta, 2), x: 160, y: 520, width: 400, height: 90 },
  { id: "add-pct", label: motorEur(ep04Log.added_pct), x: 600, y: 520, width: 400, height: 90 },
  { id: "multiply", label: motorEur(ep04Log.price), x: 1040, y: 520, width: 400, height: 90 },
];
const ep04d3Hints = {
  "add-beta": `That treats the coefficients as percentages: ${motorEur(ep04Log.base_price)} × (1 + ${motorDec(ep04Log.beta, 3)} + ${motorDec(ep04Log.sports_beta, 3)}). Turn each β into its relativity first.`,
  "add-pct": `That adds the loadings: ${motorEur(ep04Log.base_price)} × (1 + ${motorDec(ep04Log.rel - 1, 1)} + ${motorDec(ep04Log.sports_rel - 1, 1)}). Under the log link relativities multiply, so the sports loading applies to the young driver's raised price.`,
};

function ep04d3Setup(ctx) {
  motorCard(ctx, ctx.root, 90, 120, {
    width: 780, title: "A tariff with a log link", tone: "premium", size: 36,
    lines: [`Base price: ${motorEur(ep04Log.base_price)}`, `Young driver: β = ${motorDec(ep04Log.beta, 3)}, relativity ${motorDec(ep04Log.rel, 1)}`, `Sports car: β = ${motorDec(ep04Log.sports_beta, 3)}, relativity ${motorDec(ep04Log.sports_rel, 1)}`],
  });
  ep04d3State.group = ctx.el("g", {});
  const rows = [[ep04Log.base_price, "Base"], [ep04Mid, `× ${motorDec(ep04Log.rel, 1)}`], [ep04Log.price, `× ${motorDec(ep04Log.sports_rel, 1)}`]];
  ep04d3State.bars = rows.map(([v, label], i) => {
    const g = ctx.el("g", {});
    const y = 160 + i * 90;
    sceneText(ctx, g, label, 990, y + 10, { anchor: "end", tone: "premium" });
    ctx.el("rect", { x: 1010, y: y - 24, width: (v / ep04Log.price) * 380, height: 48, rx: 8, style: "fill: var(--tone-premium)" }, g);
    sceneText(ctx, g, motorEur(v), 1010 + (v / ep04Log.price) * 380 + 14, y + 10, {});
    g.style.opacity = "0";
    return g;
  });
}

export const ep04Decision3 = {
  id: "ep04-d3",
  title: "Price a young driver in a sports car",
  kind: "decision",
  setup: ep04d3Setup,
  beats: [
    { caption: "Your call. The card shows a tariff's base price and two coefficients with their relativities. What does a young driver in a sports car pay?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the price under the log link.",
      run: async (ctx) => {
        for (;;) {
          ep04d3State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep04d3State.group, prompt: "The young driver's price?", options: ep04d3Options, answer: "multiply" });
          if (chosen === "multiply") return;
          ctx.hint(ep04d3Hints[chosen], 6500);
          await ctx.wait(6500);
        }
      },
    },
    {
      caption: `${motorEur(ep04Log.base_price)} × ${motorDec(ep04Log.rel, 1)} = ${motorEur(ep04Mid)}, then ${motorEur(ep04Mid)} × ${motorDec(ep04Log.sports_rel, 1)} = ${motorEur(ep04Log.price)}. The sports loading applies to the price already raised for youth.`,
      more: {
        title: "Why the tariff multiplies",
        text: [
          `Under the log link, price = e^(β0 + β1 + β2) = e^β0 × e^β1 × e^β2 = ${motorEur(ep04Log.base_price)} × ${motorDec(ep04Log.rel, 1)} × ${motorDec(ep04Log.sports_rel, 1)} = ${motorEur(ep04Log.price)}.`,
          `Adding the loadings instead (${motorPct(ep04Log.rel - 1, 0)} + ${motorPct(ep04Log.sports_rel - 1, 0)} = ${motorPct(ep04Log.rel + ep04Log.sports_rel - 2, 0)}) gives ${motorEur(ep04Log.added_pct)}, ${motorEur(ep04Log.price - ep04Log.added_pct)} too little: it forgets that the ${motorPct(ep04Log.sports_rel - 1, 0)} applies to ${motorEur(ep04Mid)}, not to ${motorEur(ep04Log.base_price)}.`,
          `Reading β as a percentage is worse still: ${motorEur(ep04Log.base_price)} × (1 + ${motorDec(ep04Log.beta, 3)} + ${motorDec(ep04Log.sports_beta, 3)}) = ${motorEur(ep04Log.added_beta, 2)}. That shortcut only works for small β.`,
        ],
      },
      run: async (ctx) => {
        ep04d3State.group.replaceChildren();
        for (const b of ep04d3State.bars) await sceneFadeIn(ctx, b, 400);
      },
    },
  ],
};
