/**
 * scenes_a.js — episode 3, scene 1 and decision 1: claims next year as a
 * random variable, its expected value built column by column, the variance
 * formula, and the learner works out the variance and standard deviation.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fVar, fSup, fParen, fBigOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep03Die } from "./ep03_world.js";

const ep03T = bibleFigures.ep03.table;
const ep03d2 = (v) => motorDec(v, 2);

/* ------------------------------------------------------------ scene 1 */

const ep03s1State = { dice: [], car: null, table: null, mean: null, spread: null, ex2: null };

function ep03s1Setup(ctx) {
  ep03s1State.dice = [ep03Die(ctx, ctx.root, 170, 200, 150, 5, "paper"), ep03Die(ctx, ctx.root, 360, 260, 120, 2, "sun")];
  for (const d of ep03s1State.dice) d.face.style.opacity = "0";
  ep03s1State.car = motorCar(ctx, ctx.root, 260, 540, { body: "sedan", tone: "claims", scale: 1.15, label: "N = its claims next year" });
  ep03s1State.car.style.opacity = "0";
  const rows = ep03T.x.map((x, i) => [String(x), ep03d2(ep03T.p[i]), ep03d2(ep03T.xp[i]), ep03d2(ep03T.x2p[i])]);
  rows.push(["Total", ep03d2(1), ep03d2(ep03T.mean), ep03d2(ep03T.ex2)]);
  ep03s1State.table = motorTable(ctx, ctx.root, {
    x: 540, y: 150, widths: [230, 250, 220, 240], rowHeight: 64, size: 30,
    header: ["Claims x", "Chance p(x)", "x × p(x)", "x² × p(x)"], rows, tones: [null, "claims", "model", "model"],
  });
  ep03s1State.table.group.style.opacity = "0";
  for (const row of ep03s1State.table.cells) { row[2].style.opacity = "0"; row[3].style.opacity = "0"; }
  ep03s1State.mean = formulaDraw(ctx, fRow([
    fText("E[N]", { id: "m-name", tone: "model" }), fOp("=", { id: "m-eq" }),
    fBigOp("Σ", null, null, fRow([fVar("x"), fOp("×"), fVar("p"), fParen(fVar("x"))]), { id: "m-sum" }), fOp("=", { id: "m-eq2" }),
    fRow([fNum(ep03d2(ep03T.xp[0])), fOp("+"), fNum(ep03d2(ep03T.xp[1])), fOp("+"), fNum(ep03d2(ep03T.xp[2]))], { id: "m-terms" }),
    fOp("=", { id: "m-eq3" }), fNum(ep03d2(ep03T.mean), { id: "m-val", tone: "model" }),
  ]), { x: 1010, y: 530, size: 40, align: "centre" });
  formulaHide(ep03s1State.mean, ["m-name", "m-eq", "m-sum", "m-eq2", "m-terms", "m-eq3", "m-val"]);
  ep03s1State.spread = formulaDraw(ctx, fRow([
    fText("Var(N)", { id: "v-name", tone: "claims" }), fOp("=", { id: "v-eq" }),
    fText("E[N²]", { id: "v-ex2" }), fOp("−", { id: "v-minus" }), fSup(fParen(fText("E[N]")), fNum("2"), { id: "v-sq" }),
  ]), { x: 1010, y: 640, size: 40, align: "centre" });
  formulaHide(ep03s1State.spread, ["v-name", "v-eq", "v-ex2", "v-minus", "v-sq"]);
}

export const ep03Scene1 = {
  id: "ep03-s1",
  title: "A number decided by chance",
  kind: "film",
  setup: ep03s1Setup,
  beats: [
    {
      caption: "Welcome to the Dice Hall. Nobody knows how many claims a car will make next year, but we can say how likely each count is.",
      run: async (ctx) => {
        for (const d of ep03s1State.dice) {
          await ctx.animate(d.face, [{ opacity: 0, transform: "translateY(-60px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 500, easing: "ease-in" });
          d.face.style.opacity = "1";
        }
        await sceneFadeIn(ctx, ep03s1State.car, 500);
      },
    },
    {
      caption: `A number whose value is decided by chance is a random variable. Call it N, one car's claims next year: 0 with chance ${ep03d2(ep03T.p[0])}, 1 with ${ep03d2(ep03T.p[1])}, 2 with ${ep03d2(ep03T.p[2])}.`,
      more: {
        title: "Random variables",
        text: [
          "A random variable is a number that will be settled by chance: the claims a car makes next year, the cost of the next repair, the score on a die. Before the event we cannot know its value, but we can list the values it can take and the chance of each.",
          `Here N can be 0, 1 or 2, with chances ${ep03d2(ep03T.p[0])}, ${ep03d2(ep03T.p[1])} and ${ep03d2(ep03T.p[2])}. The chances must add up to 1, because one of the values is certain to happen: ${ep03T.p.map(ep03d2).join(" + ")} = 1.00.`,
          "This little table is invented to keep the arithmetic easy. Real claim counts follow a pattern we meet soon: the Poisson.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s1State.table.group, 700),
    },
    {
      caption: `Its expected value is the long-run average: multiply each value by its chance and add. ${ep03T.xp.map(ep03d2).join(" + ")} = ${ep03d2(ep03T.mean)} claims.`,
      more: {
        title: "The expected value, step by step",
        text: [
          "The expected value E[N] is written Σ x × p(x). The Σ (sigma) means: do this for every possible value and add up the results.",
          `Row by row: 0 × ${ep03d2(ep03T.p[0])} = ${ep03d2(ep03T.xp[0])}; 1 × ${ep03d2(ep03T.p[1])} = ${ep03d2(ep03T.xp[1])}; 2 × ${ep03d2(ep03T.p[2])} = ${ep03d2(ep03T.xp[2])}. Added: ${ep03d2(ep03T.mean)}.`,
          `Why a long-run average? Picture 100 cars like this one. About ${Math.round(100 * ep03T.p[1])} make one claim and ${Math.round(100 * ep03T.p[2])} make two: ${Math.round(100 * ep03T.p[1])} + ${2 * Math.round(100 * ep03T.p[2])} = ${Math.round(100 * ep03T.mean)} claims, or ${ep03d2(ep03T.mean)} per car. No single car makes 0.12 claims; the average over many cars does.`,
        ],
      },
      run: async (ctx) => {
        for (const row of ep03s1State.table.cells) await sceneFadeIn(ctx, row[2], 200);
        await formulaBuild(ctx, ep03s1State.mean, ["m-name", "m-eq", "m-sum", "m-eq2", "m-terms", "m-eq3", "m-val"], { each: 300 });
      },
    },
    {
      caption: `How spread out is N? The variance answers: E[N²] − (E[N])². First weight each squared value by its chance: E[N²] = ${ep03d2(ep03T.ex2)}.`,
      more: {
        title: "What the variance measures",
        text: [
          `The variance is the average squared distance from the mean. Each value's distance from ${ep03d2(ep03T.mean)} is squared and weighted by its chance: ${ep03T.dev.map((d) => motorDec(d, 6)).join(" + ")} = ${motorDec(ep03T.dev_sum, 4)}.`,
          "Squaring makes every distance positive, so values above and below the mean cannot cancel out.",
          `The short cut gives the same answer with less work: Var(N) = E[N²] − (E[N])². E[N²] is found like E[N] but with x² in place of x: 0 × ${ep03d2(ep03T.p[0])} + 1 × ${ep03d2(ep03T.p[1])} + 4 × ${ep03d2(ep03T.p[2])} = ${ep03d2(ep03T.ex2)}. The decision that follows asks you to finish it.`,
        ],
      },
      run: async (ctx) => {
        for (const row of ep03s1State.table.cells) await sceneFadeIn(ctx, row[3], 200);
        await formulaBuild(ctx, ep03s1State.spread, ["v-name", "v-eq", "v-ex2", "v-minus", "v-sq"], { each: 300 });
      },
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep03d1State = { group: null, answer: null };
const ep03d1Options = [
  { id: "no-square", label: ep03d2(ep03T.ex2 - ep03T.mean), x: 200, y: 470, width: 280, height: 90 },
  { id: "right", label: motorDec(ep03T.var, 4), x: 510, y: 470, width: 280, height: 90 },
  { id: "mean-sq", label: motorDec(ep03T.mean_sq, 4), x: 820, y: 470, width: 280, height: 90 },
  { id: "no-minus", label: ep03d2(ep03T.ex2), x: 1130, y: 470, width: 280, height: 90 },
];
const ep03d1Hints = {
  "no-square": `That subtracts ${ep03d2(ep03T.mean)} itself. The formula subtracts the mean squared: ${ep03d2(ep03T.mean)} × ${ep03d2(ep03T.mean)} first.`,
  "mean-sq": `${motorDec(ep03T.mean_sq, 4)} is only (E[N])², the part you subtract. Take it away from E[N²] = ${ep03d2(ep03T.ex2)}.`,
  "no-minus": `${ep03d2(ep03T.ex2)} is E[N²] on its own. The variance subtracts (E[N])² from it.`,
};

function ep03d1Setup(ctx) {
  sceneText(ctx, ctx.root, `E[N] = ${ep03d2(ep03T.mean)}   ·   E[N²] = ${ep03d2(ep03T.ex2)}`, 800, 170, { anchor: "middle", size: 48, tone: "model" });
  sceneText(ctx, ctx.root, "Var(N) = E[N²] − (E[N])²", 800, 270, { anchor: "middle", size: 48, tone: "claims" });
  ep03d1State.answer = sceneText(ctx, ctx.root, "", 800, 380, { anchor: "middle", size: 44, tone: "right" });
  ep03d1State.group = ctx.el("g", {});
}

export const ep03Decision1 = {
  id: "ep03-d1",
  title: "Finish the variance",
  kind: "decision",
  setup: ep03d1Setup,
  beats: [
    { caption: "Your call. Both pieces of the variance are on the board. Put them into the formula.", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the variance of N.",
      run: async (ctx) => {
        for (;;) {
          ep03d1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep03d1State.group, prompt: "Var(N)?", options: ep03d1Options, answer: "right" });
          if (chosen === "right") return;
          ctx.hint(ep03d1Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `${ep03d2(ep03T.ex2)} − ${motorDec(ep03T.mean_sq, 4)} = ${motorDec(ep03T.var, 4)}. Its square root, the standard deviation, is √${motorDec(ep03T.var, 4)} = ${motorDec(ep03T.sd, 3)} claims, back in the units of N.`,
      more: {
        title: "Standard deviation",
        text: [
          `The variance is in squared units (claims²), which are hard to picture. Taking the square root brings it back to claims: √${motorDec(ep03T.var, 4)} = ${motorDec(ep03T.sd, 3)}. That is the standard deviation.`,
          `Read it as a typical distance from the mean. A mean of ${ep03d2(ep03T.mean)} with a standard deviation of ${motorDec(ep03T.sd, 3)} says one car's claim count is very uncertain: most cars make none, a few make one or two.`,
          "Insurers live with that uncertainty by insuring many cars: the average over thousands of cars is far steadier than any single car.",
        ],
      },
      run: async (ctx) => {
        ep03d1State.group.replaceChildren();
        ep03d1State.answer.textContent = `Var(N) = ${motorDec(ep03T.var, 4)}   ·   SD = ${motorDec(ep03T.sd, 3)}`;
        await sceneFadeIn(ctx, ep03d1State.answer, 500);
      },
    },
  ],
};
