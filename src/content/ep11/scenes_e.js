/**
 * scenes_e.js — episode 11, scene 6 and decision 3: credibility. The
 * 1,082-claim standard derived step by step, partial credibility with a slider
 * for n, Bühlmann's n ÷ (n + k), and the learner works out Z for 271 claims.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fFrac, fSqrt, fSup, fVar } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep11Fig, ep11F4 } from "./ep11_world.js";

const ep11Cr = ep11Fig.credibility;

/* ------------------------------------------------------------ scene 6 */

const ep11s6State = { f1: null, f2: null, f3: null, f4: null, f5: null, show: null, z: null, blend: null, zText: null, blendText: null, buhl: null, slider: null };
const ep11Ids1 = ["a-sd", "a-eq", "a-r", "a-ex"];
const ep11Ids2 = ["b-l", "b-le", "b-r"];
const ep11Ids3 = ["c-l", "c-ge", "c-r", "c-so", "c-n"];
const ep11Ids4 = ["d-z", "d-eq", "d-r"];
const ep11Ids5 = ["g-l", "g-eq", "g-own", "g-plus", "g-book"];
const ep11Sx = (v) => 300 + ((v - 0.06) / 0.04) * 1000;

function ep11s6Setup(ctx) {
  const sd = ep11Cr.sd_example;
  ep11s6State.f1 = formulaDraw(ctx, fRow([
    fText("SD of a count", { id: "a-sd" }), fOp("=", { id: "a-eq" }), fSqrt(fVar("N"), { id: "a-r" }),
    fText(`   e.g. √${sd.n} = ${sd.sd}; ${ep11Cr.z_value} × ${sd.sd} = ${motorDec(sd.band, 1)}, ${motorPct(sd.share, 1)} of ${sd.n}`, { id: "a-ex", tone: "muted" }),
  ]), { x: 800, y: 150, size: 36, align: "centre" });
  ep11s6State.f2 = formulaDraw(ctx, fRow([
    fRow([fNum(String(ep11Cr.z_value)), fSqrt(fVar("N"))], { id: "b-l" }), fOp("≤", { id: "b-le" }),
    fRow([fNum(motorDec(ep11Cr.tolerance, 2)), fVar("N")], { id: "b-r" }),
  ]), { x: 800, y: 290, size: 46, align: "centre" });
  ep11s6State.f3 = formulaDraw(ctx, fRow([
    fSqrt(fVar("N"), { id: "c-l" }), fOp("≥", { id: "c-ge" }),
    fRow([fFrac(fNum(String(ep11Cr.z_value)), fNum(motorDec(ep11Cr.tolerance, 2))), fOp("="), fNum(motorDec(ep11Cr.ratio, 1))], { id: "c-r" }),
    fText("   so", { id: "c-so", tone: "muted" }),
    fRow([fVar("N"), fOp("≥"), fSup(fNum(motorDec(ep11Cr.ratio, 1)), fNum("2")), fOp("≈"), fNum(motorNum(ep11Cr.full), { tone: "claims" })], { id: "c-n" }),
  ]), { x: 800, y: 450, size: 46, align: "centre" });
  ep11s6State.f4 = formulaDraw(ctx, fRow([
    fVar("Z", { id: "d-z", tone: "model" }), fOp("=", { id: "d-eq" }),
    fSqrt(fFrac(fVar("n"), fNum(motorNum(ep11Cr.full))), { id: "d-r" }),
  ]), { x: 420, y: 160, size: 42, align: "centre" });
  ep11s6State.f5 = formulaDraw(ctx, fRow([
    fText("blend", { id: "g-l", tone: "model" }), fOp("=", { id: "g-eq" }),
    fRow([fVar("Z"), fOp("×"), fText("own", { tone: "claims" })], { id: "g-own" }), fOp("+", { id: "g-plus" }),
    fRow([fText("(1 − Z)"), fOp("×"), fText("book", { tone: "sky" })], { id: "g-book" }),
  ]), { x: 1080, y: 160, size: 38, align: "centre" });
  for (const [f, ids] of [[ep11s6State.f1, ep11Ids1], [ep11s6State.f2, ep11Ids2], [ep11s6State.f3, ep11Ids3], [ep11s6State.f4, ep11Ids4], [ep11s6State.f5, ep11Ids5]]) formulaHide(f, ids);
  const show = ctx.el("g", {});
  ctx.el("line", { x1: ep11Sx(0.06), y1: 360, x2: ep11Sx(0.1), y2: 360, style: "stroke: rgba(251,241,220,0.5); stroke-width: 4" }, show);
  for (const v of [0.06, 0.07, 0.08, 0.09, 0.1]) sceneText(ctx, show, motorDec(v, 2), ep11Sx(v), 412, { anchor: "middle", cls: "scene-small", tone: "muted" });
  for (const [v, label, tone] of [[ep11Cr.book, `book ${ep11F4(ep11Cr.book)}`, "sky"], [ep11Cr.own, `area ${ep11F4(ep11Cr.own)}`, "claims"]]) {
    ctx.el("rect", { x: ep11Sx(v) - 4, y: 320, width: 8, height: 80, rx: 3, style: `fill: var(--tone-${tone})` }, show);
    sceneText(ctx, show, label, ep11Sx(v), 302, { anchor: "middle", tone });
  }
  ep11s6State.blend = ctx.el("circle", { cx: ep11Sx(ep11Cr.book), cy: 360, r: 18, style: "fill: var(--tone-model)" }, show);
  ep11s6State.blendText = sceneText(ctx, show, "", 800, 262, { anchor: "middle", tone: "model", size: 34 });
  ctx.el("rect", { x: 300, y: 470, width: 1000, height: 30, rx: 8, style: "fill: rgba(255,255,255,0.08)" }, show);
  ep11s6State.z = ctx.el("rect", { x: 300, y: 470, width: 0, height: 30, rx: 8, style: "fill: var(--tone-model)" }, show);
  ep11s6State.zText = sceneText(ctx, show, "", 280, 495, { anchor: "end", tone: "model" });
  ep11s6State.show = show;
  ep11s6State.buhl = sceneText(ctx, ctx.root, `Bühlmann: Z = n ÷ (n + k) = ${ep11Cr.buhlmann.n} ÷ (${ep11Cr.buhlmann.n} + ${ep11Cr.buhlmann.k}) = ${motorDec(ep11Cr.buhlmann.z, 3)}`, 800, 380, { anchor: "middle", size: 40, tone: "model" });
  for (const n of [show, ep11s6State.buhl]) n.style.opacity = "0";
  ep11s6State.slider = null;
  ep11s6Update(50);
}

/** Move the blend marker and the Z bar for n claims (Z rounded to 2 places, the blend from that). */
function ep11s6Update(n) {
  const z = Math.round(Math.min(1, Math.sqrt(n / ep11Cr.full)) * 100) / 100;
  const blend = z * ep11Cr.own + (1 - z) * ep11Cr.book;
  ep11s6State.z.setAttribute("width", Math.max(2, z * 1000));
  ep11s6State.zText.textContent = `Z = ${motorDec(z, 2)}`;
  ep11s6State.blend.setAttribute("cx", ep11Sx(blend));
  ep11s6State.blendText.textContent = `${motorDec(z, 2)} × ${ep11F4(ep11Cr.own)} + ${motorDec(1 - z, 2)} × ${ep11F4(ep11Cr.book)} = ${ep11F4(blend)}`;
}

export const ep11Scene6 = {
  id: "ep11-s6",
  title: "Credibility",
  kind: "film",
  setup: ep11s6Setup,
  beats: [
    {
      caption: `How many claims before a group's own experience can be trusted? Claim counts are random: a count N has a standard deviation of √N.`,
      more: {
        title: "Why √N",
        text: [
          "Claim counts follow a Poisson distribution, whose variance equals its mean. If a group expects N claims, the variance is N and the standard deviation is the square root, √N.",
          `Example: a group expecting ${ep11Cr.sd_example.n} claims has a standard deviation of √${ep11Cr.sd_example.n} = ${ep11Cr.sd_example.sd}. About 90% of years land within ${ep11Cr.z_value} standard deviations of the mean: ${ep11Cr.z_value} × ${ep11Cr.sd_example.sd} = ${motorDec(ep11Cr.sd_example.band, 1)} claims, which is ${motorDec(ep11Cr.sd_example.band, 1)} ÷ ${ep11Cr.sd_example.n} = ${motorPct(ep11Cr.sd_example.share, 1)} of ${ep11Cr.sd_example.n}.`,
          "So even 400 claims can be 8% off in an ordinary year. The relative wobble, √N ÷ N = 1 ÷ √N, shrinks only slowly as N grows.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep11s6State.f1, ep11Ids1, { each: 350 }),
    },
    {
      caption: `Ask for the count to land within 5% of its expected value 90% of the time: ${ep11Cr.z_value}√N ≤ ${motorDec(ep11Cr.tolerance, 2)}N.`,
      more: `${ep11Cr.z_value} is the number of standard deviations either side of the mean that holds the middle 90% of a normal curve, which a Poisson count with many claims closely follows. The left side, ${ep11Cr.z_value}√N, is how far a count can wander in a normal year. The right side, ${motorDec(ep11Cr.tolerance, 2)}N, is 5% of the expected count. We want the wander to be no bigger than 5%.`,
      run: (ctx) => formulaBuild(ctx, ep11s6State.f2, ep11Ids2, { each: 400 }),
    },
    {
      caption: `Divide both sides by ${motorDec(ep11Cr.tolerance, 2)}√N: √N ≥ ${motorDec(ep11Cr.ratio, 1)}, so N ≥ ${motorDec(ep11Cr.ratio, 1)}² ≈ ${motorNum(ep11Cr.full)} claims. That is the standard for full credibility.`,
      more: {
        title: "The algebra, one step at a time",
        text: [
          `Start: ${ep11Cr.z_value}√N ≤ ${motorDec(ep11Cr.tolerance, 2)}N. Write N as √N × √N: ${ep11Cr.z_value}√N ≤ ${motorDec(ep11Cr.tolerance, 2)} × √N × √N.`,
          `Divide both sides by √N (positive, so ≤ stays ≤): ${ep11Cr.z_value} ≤ ${motorDec(ep11Cr.tolerance, 2)}√N. Divide by ${motorDec(ep11Cr.tolerance, 2)}: √N ≥ ${ep11Cr.z_value} ÷ ${motorDec(ep11Cr.tolerance, 2)} = ${motorDec(ep11Cr.ratio, 1)}.`,
          `Square both sides: N ≥ ${motorDec(ep11Cr.ratio, 1)}² = ${motorDec(ep11Cr.full_exact, 2)}, about ${motorNum(ep11Cr.full)} claims. A group with that many claims can be priced on its own experience alone.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep11s6State.f3, ep11Ids3, { each: 350 }),
    },
    {
      caption: `Fewer claims earn partial credibility, Z = √(n ÷ ${motorNum(ep11Cr.full)}). The estimate blends the two: Z × own experience + (1 − Z) × the whole book.`,
      more: {
        title: "Why a square root",
        text: [
          `The wobble of a count is proportional to √n. A group with n claims is √(n ÷ ${motorNum(ep11Cr.full)}) times as steady, relative to its size, as one with the full ${motorNum(ep11Cr.full)}. That ratio is used as the weight Z, capped at 1.`,
          `So a quarter of the standard, about ${Math.round(ep11Cr.full / 4)} claims, earns Z = √0.25 = 0.5, not 0.25. The rest of the weight, 1 − Z, goes to the whole book's figure, which is steady because it rests on many claims.`,
        ],
      },
      run: async (ctx) => {
        for (const f of [ep11s6State.f1, ep11s6State.f2, ep11s6State.f3]) await sceneFadeOut(ctx, f.group, 250);
        await formulaBuild(ctx, ep11s6State.f4, ep11Ids4, { each: 300 });
        await formulaBuild(ctx, ep11s6State.f5, ep11Ids5, { each: 300 });
      },
    },
    {
      caption: `Drag n up. An area's own frequency is ${ep11F4(ep11Cr.own)}; the book's is ${ep11F4(ep11Cr.book)}. Watch the blend leave the book and reach the area at ${motorNum(ep11Cr.full)} claims.`,
      more: {
        title: "Reading the blend",
        text: ep11Cr.table.map((t) => `n = ${motorNum(t.n)}: Z = ${motorDec(t.z, 2)}, blend = ${motorDec(t.z, 2)} × ${ep11F4(ep11Cr.own)} + ${motorDec(1 - t.z, 2)} × ${ep11F4(ep11Cr.book)} = ${ep11F4(t.blend)}.`).join(" ") + " Beyond the standard Z stays at 1.",
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s6State.show, 500);
        ep11s6State.slider = ctx.el("g", {});
        await ctx.ask({ type: "slider", root: ep11s6State.slider, x1: 300, x2: 1300, y: 620, min: 0, max: 1500, step: 10, value: 50,
          format: (v) => `n = ${motorNum(v)}`, onChange: ep11s6Update, until: (v) => v >= ep11Cr.full, prompt: "Number of claims" });
      },
    },
    {
      caption: `Bühlmann's version: Z = n ÷ (n + k), where k compares the noise inside a group with the real differences between groups. With k = ${ep11Cr.buhlmann.k}, ${ep11Cr.buhlmann.n} claims give ${motorDec(ep11Cr.buhlmann.z, 3)}.`,
      more: {
        title: "Bühlmann credibility",
        text: [
          "Bühlmann's weight comes from asking which blend makes the smallest expected squared error. The answer is Z = n ÷ (n + k), with k = (average variance of claims within a group) ÷ (variance of the true frequencies between groups).",
          `If groups truly differ a lot, k is small and own experience counts quickly. If they are all much alike, k is large and the book dominates. Here k = ${ep11Cr.buhlmann.k} is an illustration: ${ep11Cr.buhlmann.n} ÷ (${ep11Cr.buhlmann.n} + ${ep11Cr.buhlmann.k}) = ${ep11Cr.buhlmann.n} ÷ ${ep11Cr.buhlmann.n + ep11Cr.buhlmann.k} = ${motorDec(ep11Cr.buhlmann.z, 3)}.`,
          "Unlike the square-root rule, Z never quite reaches 1; it gets closer as n grows.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s6State.show, 300);
        if (ep11s6State.slider) await sceneFadeOut(ctx, ep11s6State.slider, 300);
        await sceneFadeIn(ctx, ep11s6State.buhl, 500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep11d3State = { group: null, answer: null };
const ep11d3Ex = ep11Cr.example;
const ep11d3Options = [
  { id: "quarter", label: "Z = 0.25", x: 260, y: 560, width: 340, height: 90 },
  { id: "half", label: `Z = ${motorDec(ep11d3Ex.z, 2)}`, x: 630, y: 560, width: 340, height: 90 },
  { id: "full", label: "Z = 1.00", x: 1000, y: 560, width: 340, height: 90 },
];
const ep11d3Hints = {
  quarter: `${ep11d3Ex.n} ÷ ${motorNum(ep11Cr.full)} = 0.25 is the share of the standard. Z is its square root.`,
  full: `Full credibility needs ${motorNum(ep11Cr.full)} claims. ${ep11d3Ex.n} is only a quarter of that.`,
};

function ep11d3Setup(ctx) {
  formulaDraw(ctx, fRow([fVar("Z", { tone: "model" }), fOp("="), fSqrt(fFrac(fVar("n"), fNum(motorNum(ep11Cr.full))))]), { x: 800, y: 170, size: 48, align: "centre" });
  sceneText(ctx, ctx.root, `This area: n = ${ep11d3Ex.n} claims, own frequency ${ep11F4(ep11Cr.own)}`, 800, 320, { anchor: "middle", tone: "claims", size: 38 });
  sceneText(ctx, ctx.root, `Whole book: ${ep11F4(ep11Cr.book)}`, 800, 390, { anchor: "middle", tone: "sky", size: 38 });
  ep11d3State.answer = sceneText(ctx, ctx.root, "", 800, 480, { anchor: "middle", tone: "model", size: 40 });
  ep11d3State.group = ctx.el("g", {});
}

export const ep11Decision3 = {
  id: "ep11-d3",
  title: "How far to trust 271 claims",
  kind: "decision",
  setup: ep11d3Setup,
  beats: [
    { caption: `Your call. An area has ${ep11d3Ex.n} claims. Its own frequency is ${ep11F4(ep11Cr.own)}; the book's is ${ep11F4(ep11Cr.book)}. What credibility does it earn?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Work out Z with the formula on screen, then choose.",
      run: async (ctx) => {
        for (;;) {
          ep11d3State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep11d3State.group, prompt: "What is Z?", options: ep11d3Options, answer: "half" });
          if (chosen === "half") return;
          ctx.hint(ep11d3Hints[chosen], 5000);
          await ctx.wait(5000);
        }
      },
    },
    {
      caption: `√(${ep11d3Ex.n} ÷ ${motorNum(ep11Cr.full)}) = √0.25 = ${motorDec(ep11d3Ex.z, 2)}. Blend: ${motorDec(ep11d3Ex.z, 2)} × ${ep11F4(ep11Cr.own)} + ${motorDec(1 - ep11d3Ex.z, 2)} × ${ep11F4(ep11Cr.book)} = ${ep11F4(ep11d3Ex.blend)}.`,
      more: {
        title: "Credibility, worked",
        text: [
          `${ep11d3Ex.n} ÷ ${motorNum(ep11Cr.full)} = ${motorDec(ep11d3Ex.n / ep11Cr.full, 4)}, which is 0.25 to two places. Its square root is ${motorDec(ep11d3Ex.z, 2)}.`,
          `Blend: ${motorDec(ep11d3Ex.z, 2)} × ${ep11F4(ep11Cr.own)} = ${motorDec(ep11d3Ex.z * ep11Cr.own, 5)}; ${motorDec(1 - ep11d3Ex.z, 2)} × ${ep11F4(ep11Cr.book)} = ${motorDec((1 - ep11d3Ex.z) * ep11Cr.book, 5)}; together ${ep11F4(ep11d3Ex.blend)}.`,
          `The area's own figure is ${motorDec((ep11Cr.own / ep11Cr.book - 1) * 100, 0)}% above the book; the blend charges it ${motorDec((ep11d3Ex.blend / ep11Cr.book - 1) * 100, 0)}% more. If later claims confirm the gap, n grows and Z with it.`,
        ],
      },
      run: (ctx) => ctx.countTo(ep11d3State.answer, 0, ep11d3Ex.blend, 900, (v) => `blend ${ep11F4(v)}`),
    },
  ],
};
