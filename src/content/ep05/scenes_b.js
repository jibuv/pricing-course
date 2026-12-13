/**
 * scenes_b.js — episode 5, scenes 3–4: the whole book's likelihood is far too
 * small, so logs turn the product into a sum; then a short calculus intro: the
 * derivative as the slope of a tangent line, flat at the top of the hill, and
 * the two rules that give the slope of ℓ(λ) = N ln λ − λE.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fNum, fFrac, fParen, fSup } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep05Hill, ep05Tween, ep05LogLik } from "./ep05_world.js";

const ep05Bk = bibleFigures.ep05.book;
const ep05Th = bibleFigures.ep05.three;
const ep05Ln = bibleFigures.ep05.ln_slope;
const ep05N = motorNum(ep05Bk.claims);
const ep05E = motorNum(ep05Bk.exposure);
const ep05Tan = (lam) => ep05Bk.tangents.find((t) => t.lam === lam);

/* ------------------------------------------------------------ scene 3 */

const ep05s3State = { tiles: null, product: null, tiny: null, lik: null, arrow: null, logs: null, twins: null, book: null };
const ep05s3LogIds = ["l-ln", "l-eq", "l-a", "l-p1", "l-b", "l-p2", "l-c", "l-eq2", "l-s"];
const ep05s3BookIds = ["b-l", "b-eq", "b-n", "b-t1", "b-p", "b-q", "b-eq2", "b-r"];

function ep05s3Tiles(ctx) {
  const g = ctx.el("g", {});
  const step = ep05Bk.exposure / ep05Bk.claims;
  const claimAt = new Set(Array.from({ length: ep05Bk.claims }, (_, k) => Math.floor(k * step + ((k * 5) % 7))));
  for (let i = 0; i < ep05Bk.exposure; i += 1) {
    ctx.el("rect", { x: 250 + (i % 100) * 11, y: 90 + Math.floor(i / 100) * 11, width: 9, height: 9, rx: 2,
      style: `fill: var(--tone-${claimAt.has(i) ? "claims" : "exposure"}); fill-opacity: ${claimAt.has(i) ? 1 : 0.45}` }, g);
  }
  return g;
}

function ep05s3Twins(ctx) {
  const g = ctx.el("g", {});
  const make = (x, key, ymin, ymax, label, tone) => {
    const axes = motorAxes(ctx, g, { x, y: 540, width: 520, height: 300, xmin: 0, xmax: 1, ymin, ymax,
      xticks: [{ v: 0, t: "0" }, { v: 1 / 3, t: "1/3" }, { v: 1, t: "1" }], xlabel: "λ", ylabel: label });
    motorPolyline(ctx, g, ep05Th.curve.map((p) => [axes.sx(p.lam), axes.sy(p[key])]), tone, 5);
    ctx.el("line", { x1: axes.sx(1 / 3), y1: 540, x2: axes.sx(1 / 3), y2: 240, style: "stroke: var(--tone-right); stroke-width: 3; stroke-dasharray: 10 8" }, g);
  };
  make(200, "lik", 0, 0.14, "likelihood L(λ)", "model");
  make(900, "ln", -4.2, -1.8, "log-likelihood ln L(λ)", "cost");
  return g;
}

function ep05s3Setup(ctx) {
  ep05s3State.tiles = ep05s3Tiles(ctx);
  const eNeg = () => fSup(fText("e"), fText("−λ"));
  ep05s3State.product = formulaDraw(ctx, fRow([
    eNeg(), fOp("×"), eNeg(), fOp("×"), fVar("λ"), eNeg(), fOp("×"), eNeg(), fOp("×"), fText("…"),
    fText(`\u00A0\u00A0(${ep05E} factors)`),
  ], { tone: "model" }), { x: 800, y: 545, size: 36, align: "centre" }).group;
  ep05s3State.tiny = formulaDraw(ctx, fRow([fOp("≈"), fText("1 in\u00A0"), fSup(fNum("10"), fNum(String(-ep05Bk.log10_lik)))], { tone: "cost" }),
    { x: 800, y: 630, size: 52, align: "centre" }).group;
  ep05s3State.lik = formulaDraw(ctx, fRow([fVar("L"), fOp("="), fNum(motorDec(ep05Th.p0, 4)), fOp("×"), fNum(motorDec(ep05Th.p1, 4)), fOp("×"), fNum(motorDec(ep05Th.p0, 4)), fOp("="), fNum(motorDec(ep05Th.product, 4))], { tone: "model" }),
    { x: 800, y: 190, size: 40, align: "centre" }).group;
  ep05s3State.arrow = sceneText(ctx, ctx.root, "↓  take logs", 800, 265, { anchor: "middle", tone: "prompt", size: 30 });
  const d = (v) => motorDec(v, 4);
  ep05s3State.logs = formulaDraw(ctx, fRow([
    fRow([fText("ln"), fParen(fRow([fNum(d(ep05Th.p0)), fOp("×"), fNum(d(ep05Th.p1)), fOp("×"), fNum(d(ep05Th.p0))]))], { id: "l-ln", tone: "model" }),
    fOp("=", { id: "l-eq" }), fNum(motorDec(ep05Th.ln_p0, 3), { id: "l-a", tone: "cost" }), fOp("+", { id: "l-p1" }),
    fParen(fNum(motorDec(ep05Th.ln_p1, 3)), "(", { id: "l-b", tone: "cost" }), fOp("+", { id: "l-p2" }),
    fParen(fNum(motorDec(ep05Th.ln_p0, 3)), "(", { id: "l-c", tone: "cost" }), fOp("=", { id: "l-eq2" }),
    fNum(motorDec(ep05Th.ln_sum, 3), { id: "l-s", tone: "cost" }),
  ]), { x: 800, y: 360, size: 40, align: "centre" });
  formulaHide(ep05s3State.logs, ep05s3LogIds);
  ep05s3State.twins = ep05s3Twins(ctx);
  ep05s3State.book = formulaDraw(ctx, fRow([
    fRow([fVar("ℓ"), fParen(fVar("λ"))], { id: "b-l", tone: "cost" }), fOp("=", { id: "b-eq" }),
    fRow([fNum(ep05N, { tone: "claims" }), fParen(fRow([fText("ln\u00A0"), fVar("λ"), fOp("−"), fVar("λ")]))], { id: "b-n" }),
    fOp("+", { id: "b-t1" }), fNum(motorNum(ep05Bk.no_claim), { id: "b-p", tone: "exposure" }),
    fParen(fRow([fText("−"), fVar("λ")]), "(", { id: "b-q" }),
    fOp("=", { id: "b-eq2" }),
    fRow([fNum(ep05N, { tone: "claims" }), fText("\u00A0ln\u00A0"), fVar("λ"), fOp("−"), fNum(ep05E, { tone: "exposure" }), fVar("λ")], { id: "b-r" }),
  ]), { x: 800, y: 360, size: 44, align: "centre" });
  formulaHide(ep05s3State.book, ep05s3BookIds);
  for (const n of [ep05s3State.tiles, ep05s3State.product, ep05s3State.tiny, ep05s3State.twins, ep05s3State.lik, ep05s3State.arrow]) n.style.opacity = "0";
}

export const ep05Scene3 = {
  id: "ep05-s3",
  title: "Logs turn a product into a sum",
  kind: "film",
  setup: ep05s3Setup,
  beats: [
    {
      caption: `The whole Tiny Motor Book is ${ep05E} car-years, ${ep05N} with a claim. Its likelihood multiplies ${ep05E} chances: a decimal with over ${Math.floor(-ep05Bk.log10_lik / 100) * 100} zeros before its first digit. Far too small to handle.`,
      more: {
        title: "Why the product gets so small",
        text: [
          `Treat every car-year like one of the three drivers. Suppose no car had two claims in the year: then ${ep05N} car-years contribute λe^−λ each and the other ${motorNum(ep05Bk.no_claim)} contribute e^−λ each.`,
          `Every factor is below 1, and there are ${ep05E} of them. Even at the best λ (${motorDec(ep05Bk.hat_shown, 4)}) the product is about 10^−${-ep05Bk.log10_lik}: a decimal point followed by more than five hundred zeros.`,
          "No calculator can hold that number. The product is the right idea, but we need a better way to write it.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep05s3State.tiles, 900);
        await sceneFadeIn(ctx, ep05s3State.product, 500);
        await sceneFadeIn(ctx, ep05s3State.tiny, 500);
      },
    },
    {
      caption: `Take logs. Episode 3's rule ln(a × b) = ln a + ln b turns the product into a sum. For the three drivers: ${motorDec(ep05Th.ln_p0, 3)} − ${motorDec(-ep05Th.ln_p1, 3)} − ${motorDec(-ep05Th.ln_p0, 3)} = ${motorDec(ep05Th.ln_sum, 3)}.`,
      more: {
        title: "The log-likelihood",
        text: [
          `ln ${motorDec(ep05Th.p0, 4)} = ${motorDec(ep05Th.ln_p0, 3)} and ln ${motorDec(ep05Th.p1, 4)} = ${motorDec(ep05Th.ln_p1, 3)}. Adding: ${motorDec(ep05Th.ln_p0, 3)} + (${motorDec(ep05Th.ln_p1, 3)}) + (${motorDec(ep05Th.ln_p0, 3)}) = ${motorDec(ep05Th.ln_sum, 3)}.`,
          `Check: ln ${motorDec(ep05Th.product, 4)} = ${motorDec(ep05Th.ln_product, 3)}, the same number. The log of a product is the sum of the logs.`,
          "The log of the likelihood is called the log-likelihood. Sums are easy: thousands of small negative numbers add up to an ordinary number, where the product shrank to almost nothing.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep05s3State.tiles, 300);
        await sceneFadeOut(ctx, ep05s3State.product, 200);
        await sceneFadeOut(ctx, ep05s3State.tiny, 200);
        await sceneFadeIn(ctx, ep05s3State.lik, 400);
        await sceneFadeIn(ctx, ep05s3State.arrow, 300);
        await formulaBuild(ctx, ep05s3State.logs, ep05s3LogIds, { each: 260 });
      },
    },
    {
      caption: "The log never changes which λ wins: a bigger likelihood always has a bigger log. So we can hunt for the top of the log-likelihood instead.",
      more: "The natural log is an increasing curve: if a is bigger than b, then ln a is bigger than ln b. So whatever λ gives the largest likelihood also gives the largest log-likelihood. The two pictures have different heights and shapes, but their tops sit at the same λ, here 1/3 for the three drivers.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep05s3State.logs.group, 300);
        await sceneFadeOut(ctx, ep05s3State.lik, 200);
        await sceneFadeOut(ctx, ep05s3State.arrow, 200);
        await sceneFadeIn(ctx, ep05s3State.twins, 800);
      },
    },
    {
      caption: `For the whole book, each claim adds ln λ − λ and each quiet car-year adds −λ. Altogether: ℓ(λ) = ${ep05N} ln λ − ${ep05E} λ.`,
      more: {
        title: "The book's log-likelihood, step by step",
        text: [
          "A car-year with one claim has chance λe^−λ. Its log is ln λ + ln e^−λ = ln λ − λ, because ln e^x = x.",
          "A car-year with no claim has chance e^−λ. Its log is −λ.",
          `Add them all: ${ep05N} × (ln λ − λ) + ${motorNum(ep05Bk.no_claim)} × (−λ) = ${ep05N} ln λ − ${ep05N}λ − ${motorNum(ep05Bk.no_claim)}λ = ${ep05N} ln λ − ${ep05E}λ.`,
          "In letters, with N claims and E car-years: ℓ(λ) = N ln λ − λE. If some car did have two claims, an extra fixed number (ln 2!) appears; it does not depend on λ, so it never moves the top.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep05s3State.twins, 300);
        await formulaBuild(ctx, ep05s3State.book, ep05s3BookIds, { each: 260 });
      },
    },
  ],
};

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
  ep05Ln.slice(0, 2).forEach((row) => {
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
  const top = [ep05s4State.hill.axes.sx(ep05Bk.hat), ep05s4State.hill.axes.sy(ep05LogLik(ep05Bk.hat))];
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
    fNum(ep05N, { id: "a-n", tone: "claims" }), fOp("×", { id: "a-x" }), fFrac(fNum("1"), fVar("λ"), { id: "a-f", tone: "cost" }),
    fOp("−", { id: "a-m" }), fNum(ep05E, { id: "a-e", tone: "exposure" }), fOp("=", { id: "a-eq2" }),
    fRow([fFrac(fNum(ep05N), fVar("λ")), fOp("−"), fNum(ep05E)], { id: "a-r", tone: "premium" }),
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
      caption: `A derivative is the slope of a curve at one point: how fast it rises as λ moves right. On the way up, at λ = ${motorDec(0.07, 2)}, the slope is +${motorNum(Math.round(ep05Tan(0.07).slope))}.`,
      more: {
        title: "Slope and derivative",
        text: [
          "The slope of a straight line is its rise divided by its run: how much it goes up for each step to the right. A curve bends, so its slope changes from point to point.",
          "At any one point, the tangent is the straight line that just touches the curve there, running in the same direction. The slope of the curve at that point is the slope of its tangent.",
          `That slope, as a formula in λ, is called the derivative, written dℓ/dλ. At λ = 0.07 the curve rises about ${motorNum(Math.round(ep05Tan(0.07).slope))} units of ℓ per unit of λ, so a small step of 0.001 to the right raises ℓ by about ${motorDec(ep05Tan(0.07).slope / 1000, 1)}.`,
        ],
      },
      run: async (ctx) => {
        ep05s4State.hill.showCurve();
        ep05s4State.hill.at(0.07);
        await sceneFadeIn(ctx, ep05s4State.hill.tangent, 400);
      },
    },
    {
      caption: `Past the top the curve falls, so the slope turns negative: ${motorNum(Math.round(ep05Tan(0.14).slope))} at λ = ${motorDec(0.14, 2)}. Exactly at the top the tangent lies flat. Its slope is 0.`,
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
          `ln x: take a small step and divide the rise by the step. At x = 1: ln ${motorDec(1 + ep05Ln[0].step, 2)} − ln 1 = ${motorDec(ep05Ln[0].rise, 5)}, ÷ ${motorDec(ep05Ln[0].step, 2)} = ${motorDec(ep05Ln[0].slope, 3)}, close to 1/1 = 1.`,
          `At x = 2: ln ${motorDec(2 + ep05Ln[1].step, 2)} − ln 2 = ${motorDec(ep05Ln[1].rise, 5)}, ÷ ${motorDec(ep05Ln[1].step, 2)} = ${motorDec(ep05Ln[1].slope, 3)}, close to 1/2. At x = 4: ${motorDec(ep05Ln[2].rise, 5)} ÷ ${motorDec(ep05Ln[2].step, 2)} = ${motorDec(ep05Ln[2].slope, 3)}, close to 1/4. Smaller steps get closer still.`,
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
      caption: `Apply them to ℓ(λ) = ${ep05N} ln λ − ${ep05E}λ, term by term. The slope is ${ep05N} × 1/λ − ${ep05E}, which is ${ep05N}/λ − ${ep05E}.`,
      run: async (ctx) => {
        ep05s4State.hill.group.style.opacity = "0";
        await sceneFadeOut(ctx, ep05s4State.sketch, 300);
        await formulaBuild(ctx, ep05s4State.apply, ep05s4ApplyIds, { each: 300 });
      },
    },
  ],
};
