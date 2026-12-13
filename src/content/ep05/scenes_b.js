/**
 * scenes_b.js — episode 5, scene 3: the whole book's likelihood is far too
 * small to write, so logs turn the product into a sum, the log keeps the same
 * top, and the book's log-likelihood becomes ℓ(λ) = N ln λ − λE.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fNum, fParen, fSup } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep05Bk = bibleFigures.ep05.book;
const ep05Th = bibleFigures.ep05.three;
const ep05N = motorNum(ep05Bk.claims);
const ep05E = motorNum(ep05Bk.exposure);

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
