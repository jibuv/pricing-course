/**
 * scenes_c.js — episode 5, scene 4: a short calculus intro. The derivative as
 * the slope of a tangent line, flat at the top of the hill; the two rules; and
 * the slope of ℓ(λ) = N ln λ − λE, term by term.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fNum, fFrac, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep05Hill, ep05Tween, ep05LogLik } from "./ep05_world.js";

const ep05Bk4 = bibleFigures.ep05.book;
const ep05Ln4 = bibleFigures.ep05.ln_slope;
const ep05N4 = motorNum(ep05Bk4.claims);
const ep05E4 = motorNum(ep05Bk4.exposure);
const ep05Tan4 = (lam) => ep05Bk4.tangents.find((t) => t.lam === lam);

/* ------------------------------------------------------------ scene 4 */

const ep05s4State = { hill: null, flat: null, rules: null, sketch: null, apply: null };
const ep05s4RuleIds = ["r1", "r2"];
const ep05s4ApplyIds = ["a-d", "a-eq", "a-n", "a-x", "a-f", "a-m", "a-e", "a-eq2", "a-r"];
const ep05Dfrac = (top) => fFrac(fRow([fText("d"), fParen(top)]), fRow([fText("d"), fVar("x")]));

/** Two small pictures under the rules: ln x with tangents of slope 1 and ½, and a line c × x. */
function ep05s4Sketch(ctx) {
  const g = ctx.el("g", {});
  const lnAxes = motorAxes(ctx, g, { x: 300, y: 610, width: 420, height: 230, xmin: 0, xmax: 4.4, ymin: -1.6, ymax: 1.6,
    xticks: [1, 2, 4].map((v) => ({ v, t: String(v) })), xlabel: "x" });
  const pts = Array.from({ length: 60 }, (_, i) => 0.22 + i * 0.07).map((x) => [lnAxes.sx(x), lnAxes.sy(Math.log(x))]);
  motorPolyline(ctx, g, pts, "cost", 4);
  ep05Ln4.slice(0, 2).forEach((row) => {
    const y0 = Math.log(row.x);
    const k = row.one_over;
    ctx.el("line", { x1: lnAxes.sx(row.x - 0.8), y1: lnAxes.sy(y0 - 0.8 * k), x2: lnAxes.sx(row.x + 0.8), y2: lnAxes.sy(y0 + 0.8 * k), style: "stroke: var(--tone-premium); stroke-width: 3" }, g);
    sceneText(ctx, g, `slope ${row.x === 1 ? "1" : "½"}`, lnAxes.sx(row.x) + 10, lnAxes.sy(y0) + 34, { tone: "premium", size: 22 });
  });
  const cAxes = motorAxes(ctx, g, { x: 900, y: 610, width: 420, height: 230, xmin: 0, xmax: 4, ymin: 0, ymax: 4, xlabel: "x" });
  ctx.el("line", { x1: cAxes.sx(0), y1: cAxes.sy(0), x2: cAxes.sx(4), y2: cAxes.sy(3.6), style: "stroke: var(--tone-exposure); stroke-width: 4" }, g);
  ctx.el("path", { d: `M ${cAxes.sx(2)} ${cAxes.sy(1.8)} H ${cAxes.sx(3)} V ${cAxes.sy(2.7)}`, style: "fill: none; stroke: var(--tone-prompt); stroke-width: 3; stroke-dasharray: 8 6" }, g);
  sceneText(ctx, g, "1", cAxes.sx(2.5), cAxes.sy(1.8) + 28, { anchor: "middle", size: 24 });
  sceneText(ctx, g, "c", cAxes.sx(3) + 14, cAxes.sy(2.25) + 8, { size: 26, tone: "exposure" });
  g.style.opacity = "0";
  return g;
}

function ep05s4Setup(ctx) {
  ep05s4State.hill = ep05Hill(ctx, ctx.root, { x: 300, y: 560, width: 1000, height: 420 });
  const top = [ep05s4State.hill.axes.sx(ep05Bk4.hat), ep05s4State.hill.axes.sy(ep05LogLik(ep05Bk4.hat))];
  ep05s4State.flat = ctx.el("g", {});
  ctx.el("line", { x1: top[0] - 150, y1: top[1], x2: top[0] + 150, y2: top[1], style: "stroke: var(--tone-right); stroke-width: 4; stroke-dasharray: 12 8" }, ep05s4State.flat);
  sceneText(ctx, ep05s4State.flat, "slope 0", top[0], top[1] - 22, { anchor: "middle", tone: "right", size: 30 });
  ep05s4State.flat.style.opacity = "0";
  const r1 = formulaDraw(ctx, fRow([ep05Dfrac(fRow([fText("ln\u00A0"), fVar("x")])), fOp("="), fFrac(fNum("1"), fVar("x"))], { id: "r1", tone: "cost" }),
    { x: 510, y: 240, size: 52, align: "centre" });
  const r2 = formulaDraw(ctx, fRow([ep05Dfrac(fRow([fVar("c"), fVar("x")])), fOp("="), fVar("c")], { id: "r2", tone: "exposure" }),
    { x: 1110, y: 240, size: 52, align: "centre" });
  ep05s4State.rules = { parts: new Map([["r1", r1.parts.get("r1")], ["r2", r2.parts.get("r2")]]) };
  formulaHide(ep05s4State.rules, ep05s4RuleIds);
  ep05s4State.sketch = ep05s4Sketch(ctx);
  ep05s4State.apply = formulaDraw(ctx, fRow([
    fFrac(fRow([fText("d"), fVar("ℓ")]), fRow([fText("d"), fVar("λ")]), { id: "a-d", tone: "premium" }), fOp("=", { id: "a-eq" }),
    fNum(ep05N4, { id: "a-n", tone: "claims" }), fOp("×", { id: "a-x" }), fFrac(fNum("1"), fVar("λ"), { id: "a-f", tone: "cost" }),
    fOp("−", { id: "a-m" }), fNum(ep05E4, { id: "a-e", tone: "exposure" }), fOp("=", { id: "a-eq2" }),
    fRow([fFrac(fNum(ep05N4), fVar("λ")), fOp("−"), fNum(ep05E4)], { id: "a-r", tone: "premium" }),
  ]), { x: 800, y: 500, size: 50, align: "centre" });
  formulaHide(ep05s4State.apply, ep05s4ApplyIds);
}

export const ep05Scene4 = {
  id: "ep05-s4",
  title: "Slopes and hilltops",
  kind: "film",
  setup: ep05s4Setup,
  beats: [
    {
      caption: "Draw ℓ(λ) for every λ. It climbs, turns over and falls. The best λ sits exactly at the top of this hill.",
      run: (ctx) => ep05s4State.hill.drawCurve(1800),
    },
    {
      caption: `A derivative is the slope of a curve at one point: how fast it rises as λ moves right. On the way up, at λ = ${motorDec(0.07, 2)}, the slope is +${motorNum(Math.round(ep05Tan4(0.07).slope))}.`,
      more: {
        title: "Slope and derivative",
        text: [
          "The slope of a straight line is its rise divided by its run: how much it goes up for each step to the right. A curve bends, so its slope changes from point to point.",
          "At any one point, the tangent is the straight line that just touches the curve there, running in the same direction. The slope of the curve at that point is the slope of its tangent.",
          `That slope, as a formula in λ, is called the derivative, written dℓ/dλ. At λ = 0.07 the curve rises about ${motorNum(Math.round(ep05Tan4(0.07).slope))} units of ℓ per unit of λ, so a small step of 0.001 to the right raises ℓ by about ${motorDec(ep05Tan4(0.07).slope / 1000, 1)}.`,
        ],
      },
      run: async (ctx) => {
        ep05s4State.hill.showCurve();
        ep05s4State.hill.at(0.07);
        await sceneFadeIn(ctx, ep05s4State.hill.tangent, 400);
      },
    },
    {
      caption: `Past the top the curve falls, so the slope turns negative: ${motorNum(Math.round(ep05Tan4(0.14).slope))} at λ = ${motorDec(0.14, 2)}. Exactly at the top the tangent lies flat. Its slope is 0.`,
      more: "This is the whole trick of finding a maximum with calculus. Left of the top the slope is positive; right of it, negative. In between, at the very top, it passes through zero. So to find the top we do not search: we write down the slope and solve slope = 0.",
      run: async (ctx) => {
        ep05s4State.hill.showCurve();
        await ep05Tween(ctx, 0.07, 0.14, 2200, (v) => ep05s4State.hill.at(v));
        await sceneFadeIn(ctx, ep05s4State.flat, 500);
      },
    },
    {
      caption: "You need just two rules. The slope of ln x is 1/x. The slope of c × x is c: a straight line rises by c for every step of 1.",
      more: {
        title: "Checking the two rules with numbers",
        text: [
          `ln x: take a small step and divide the rise by the step. At x = 1: ln ${motorDec(1 + ep05Ln4[0].step, 2)} − ln 1 = ${motorDec(ep05Ln4[0].rise, 5)}, ÷ ${motorDec(ep05Ln4[0].step, 2)} = ${motorDec(ep05Ln4[0].slope, 3)}, close to 1/1 = 1.`,
          `At x = 2: ln ${motorDec(2 + ep05Ln4[1].step, 2)} − ln 2 = ${motorDec(ep05Ln4[1].rise, 5)}, ÷ ${motorDec(ep05Ln4[1].step, 2)} = ${motorDec(ep05Ln4[1].slope, 3)}, close to 1/2. At x = 4: ${motorDec(ep05Ln4[2].rise, 5)} ÷ ${motorDec(ep05Ln4[2].step, 2)} = ${motorDec(ep05Ln4[2].slope, 3)}, close to 1/4. Smaller steps get closer still.`,
          "c × x is a straight line through zero; it rises by c for every 1 to the right, so its slope is c everywhere.",
          "Two facts come free: the slope of a sum is the sum of the slopes, and a fixed number on its own has slope 0.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep05s4State.hill.group, 300);
        await sceneFadeOut(ctx, ep05s4State.flat, 200);
        await formulaBuild(ctx, ep05s4State.rules, ep05s4RuleIds, { each: 600, gap: 300 });
        await sceneFadeIn(ctx, ep05s4State.sketch, 600);
      },
    },
    {
      caption: `Apply them to ℓ(λ) = ${ep05N4} ln λ − ${ep05E4}λ, term by term. The slope is ${ep05N4} × 1/λ − ${ep05E4}, which is ${ep05N4}/λ − ${ep05E4}.`,
      run: async (ctx) => {
        ep05s4State.hill.group.style.opacity = "0";
        await sceneFadeOut(ctx, ep05s4State.sketch, 300);
        await formulaBuild(ctx, ep05s4State.apply, ep05s4ApplyIds, { each: 300 });
      },
    },
  ],
};
