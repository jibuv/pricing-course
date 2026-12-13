/**
 * scenes_c.js — episode 16, decision 2 and scene 4: the learner diagnoses why
 * the tree's sports effect for young drivers beats the GLM's (an interaction
 * found unaided); then gradient descent walks down the Tiny Motor Book's
 * error curve to λ̂ = N ÷ E, one learning-rate step at a time.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fVar } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep16F, ep16Node, ep16NodeLines, ep16Branch, ep16Choose } from "./ep16_world.js";

const ep16Tg = ep16F.tree_glm;
const ep16Int = bibleFigures.ep11.interaction;
const ep16Gd = ep16F.descent;
const ep16Right = ep16Gd.runs.find((r) => r.verdict === "right");
const ep16Arrive = ep16Right.path.findIndex((v) => v === ep16Gd.f);

/* --------------------------------------------------------- decision 2 */

const ep16d2State = { group: null, reveal: null };
const ep16d2Options = [
  { id: "exposure", label: "The tree forgets exposure", x: 100, y: 520, width: 450, height: 100 },
  { id: "together", label: "Sports matters more when young", x: 575, y: 520, width: 450, height: 100 },
  { id: "luck", label: "107 claims are too few", x: 1050, y: 520, width: 450, height: 100 },
];
const ep16d2Hints = {
  exposure: `Every leaf divides claims by car-years: ${ep16Tg.actual.claims} ÷ ${motorNum(ep16Tg.actual.exposure, 1)} = ${motorDec(ep16Tg.actual.frequency, 4)}. Exposure is fully in.`,
  luck: `The Tuning Shop tested this very gap: adding young × sports lowered the deviance by ${motorDec(ep16Int.deviance_drop, 2)}, p = ${motorDec(ep16Int.p_value, 4)}. Far beyond luck.`,
};

function ep16d2Setup(ctx) {
  ep16Node(ctx, ctx.root, 420, 110, { title: "Driver 18–24", lines: ep16NodeLines(ep16Tg.young), tone: "claims", width: 340 });
  ep16Branch(ctx, ctx.root, 380, 165, 230, 245, "no");
  ep16Branch(ctx, ctx.root, 460, 165, 610, 245, "yes");
  ep16Node(ctx, ctx.root, 220, 300, { title: "Other bodies", lines: ep16NodeLines(ep16Tg.others), tone: "muted", width: 330 });
  ep16Node(ctx, ctx.root, 620, 300, { title: "Sports car", lines: ep16NodeLines(ep16Tg.actual), tone: "right", width: 330 });
  sceneText(ctx, ctx.root, `Tree, young drivers: ${motorDec(ep16Tg.actual.frequency, 4)} ÷ ${motorDec(ep16Tg.others.frequency, 4)} = ${motorDec(ep16Tg.ratio, 3)}`, 420, 430, { anchor: "middle", size: 30, tone: "right" });
  motorCard(ctx, ctx.root, 930, 120, {
    width: 560, title: "GLM, Frequency Street", tone: "model", size: 28,
    lines: [`Sports car × ${motorDec(ep16Tg.glm_sports, 3)}`, "the same at every age"],
  });
  ep16d2State.reveal = sceneText(ctx, ctx.root, `True young × sports factor, planted: × ${motorDec(ep16Int.true_interaction, 2)}`, 1210, 380, { anchor: "middle", size: 30, tone: "sun" });
  ep16d2State.reveal.style.opacity = "0";
  ep16d2State.group = ctx.el("g", {});
}

export const ep16Decision2 = {
  id: "ep16-d2",
  title: "What the tree found",
  kind: "decision",
  setup: ep16d2Setup,
  beats: [
    {
      caption: `Your call. Among young drivers, sports cars claim ${motorDec(ep16Tg.ratio, 3)} times as often as other cars. The GLM gives sports cars ${motorDec(ep16Tg.glm_sports, 3)} at every age. Why the gap?`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose the reason the tree's sports effect for young drivers is so much bigger than the GLM's.",
      run: (ctx) => ep16Choose(ctx, ep16d2State.group, { prompt: "Why the gap?", options: ep16d2Options, answer: "together", hints: ep16d2Hints, ms: 7000 }),
    },
    {
      caption: `The tree found the young × sports interaction on its own: the effect planted at × ${motorDec(ep16Int.true_interaction, 2)} and found by hand at the Tuning Shop. A GLM has it only if someone adds it.`,
      more: {
        title: "Why a tree finds interactions",
        text: [
          `A GLM multiplies: a young driver's factor times a sports car's factor, the same ${motorDec(ep16Tg.glm_sports, 3)} whoever drives. It cannot let the sports effect depend on age unless an interaction term is written in.`,
          `A tree asks its second question inside a branch. Inside young drivers it measured sports against other cars on young drivers only: ${motorDec(ep16Tg.ratio, 3)}. Inside older drivers it chose a different question altogether. Effects that depend on each other come out by themselves.`,
          "The same freedom is a danger: a tree will also split on chance patterns. That is why trees are kept small and checked on unseen data.",
        ],
      },
      run: async (ctx) => {
        ep16d2State.group.replaceChildren();
        await sceneFadeIn(ctx, ep16d2State.reveal, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 4 */

const ep16s4State = { axes: null, curve: null, slope: null, step: null, first: null, dots: null, list: null };
const ep16s4S = ["s-lhs", "s-eq", "s-one", "s-minus", "s-f", "s-div", "s-lam"];
const ep16s4T = ["t-new", "t-eq", "t-lam", "t-minus", "t-rate", "t-x", "t-slope"];

function ep16s4Setup(ctx) {
  ep16s4State.axes = motorAxes(ctx, ctx.root, {
    x: 200, y: 600, width: 900, height: 400, xmin: 0.04, xmax: 0.36, ymin: 0.33, ymax: 0.47,
    xticks: [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35].map((v) => ({ v, t: motorDec(v, 2) })),
    yticks: [0.35, 0.4, 0.45].map((v) => ({ v, t: motorDec(v, 2) })), xlabel: "λ, claims per car-year", ylabel: "error",
  });
  const { sx, sy } = ep16s4State.axes;
  ep16s4State.axes.group.style.opacity = "0";
  ep16s4State.curve = motorPolyline(ctx, ep16s4State.axes.group, ep16Gd.curve.map((p) => [sx(p.lam), sy(p.error)]), "claims", 6);
  ep16s4State.slope = formulaDraw(ctx, fRow([
    fText("slope", { id: "s-lhs", tone: "model" }), fOp("=", { id: "s-eq" }), fNum("1", { id: "s-one" }), fOp("−", { id: "s-minus" }),
    fNum(motorDec(ep16Gd.f, 4), { id: "s-f", tone: "claims" }), fOp("÷", { id: "s-div" }), fVar("λ", { id: "s-lam" }),
  ]), { x: 1360, y: 220, size: 34, align: "centre" });
  ep16s4State.step = formulaDraw(ctx, fRow([
    fText("new λ", { id: "t-new", tone: "sun" }), fOp("=", { id: "t-eq" }), fVar("λ", { id: "t-lam" }), fOp("−", { id: "t-minus" }),
    fText("learning rate", { id: "t-rate", tone: "sun" }), fOp("×", { id: "t-x" }), fText("slope", { id: "t-slope", tone: "model" }),
  ]), { x: 650, y: 90, size: 38, align: "centre" });
  formulaHide(ep16s4State.slope, ep16s4S);
  formulaHide(ep16s4State.step, ep16s4T);
  const s0 = ep16Right.steps[0];
  ep16s4State.first = sceneText(ctx, ctx.root, `${motorDec(s0.lam, 2)} − ${motorDec(ep16Right.rate, 1)} × ${motorDec(s0.slope, 4)} = ${motorDec(s0.next, 4)}`, 1360, 320, { anchor: "middle", size: 26, tone: "sun" });
  ep16s4State.first.style.opacity = "0";
  ep16s4State.dots = ctx.el("g", {});
  ep16s4State.list = ctx.el("g", {});
}

/** Draw the walk's dots on the curve, up to step k, with a list of the values. */
function ep16s4Dot(ctx, k) {
  const { sx, sy } = ep16s4State.axes;
  const lam = ep16Right.path[k];
  ctx.el("circle", { cx: sx(lam), cy: sy(lam - ep16Gd.f * Math.log(lam)), r: 11, style: "fill: var(--tone-sun); stroke: #102A3A; stroke-width: 3" }, ep16s4State.dots);
  sceneText(ctx, ep16s4State.list, `step ${k}: λ = ${motorDec(lam, k === 0 ? 2 : 4)}`, 1220, 390 + k * 34, { cls: "scene-small", tone: k === ep16Arrive ? "right" : "sun" });
}

export const ep16Scene4 = {
  id: "ep16-s4",
  title: "Downhill: gradient descent",
  kind: "film",
  setup: ep16s4Setup,
  beats: [
    {
      caption: "At the Balance Scales the best λ came from setting a slope to zero and solving. Big models cannot be solved like that, so computers walk downhill instead.",
      more: {
        title: "The hill turned into a valley",
        text: [
          `The Tiny Motor Book's log-likelihood was ℓ(λ) = ${ep16Gd.claims} ln λ − ${motorNum(ep16Gd.exposure)}λ, a hill with its top at the best λ.`,
          `Divide by the ${motorNum(ep16Gd.exposure)} car-years (the top does not move) and flip the sign, so that smaller is better: error = λ − (${ep16Gd.claims} ÷ ${motorNum(ep16Gd.exposure)}) ln λ = λ − ${motorDec(ep16Gd.f, 4)} ln λ. The hill becomes a valley, and the best λ sits at its bottom.`,
          "Machine-learning methods describe everything as an error to make small, so this is the form they use.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep16s4State.axes.group, 700),
    },
    {
      caption: `The error is λ − ${motorDec(ep16Gd.f, 4)} ln λ. Its slope is 1 − ${motorDec(ep16Gd.f, 4)} ÷ λ, which is zero at λ = ${ep16Gd.claims} ÷ ${motorNum(ep16Gd.exposure)} = ${motorDec(ep16Gd.f, 4)}.`,
      more: `The two rules from the Balance Scales: the slope of c × x is c, and the slope of ln x is 1/x. So the slope of λ is 1, and the slope of ${motorDec(ep16Gd.f, 4)} ln λ is ${motorDec(ep16Gd.f, 4)} ÷ λ. Together: slope = 1 − ${motorDec(ep16Gd.f, 4)} ÷ λ. It is zero when ${motorDec(ep16Gd.f, 4)} ÷ λ = 1, that is λ = ${motorDec(ep16Gd.f, 4)}. To the left of the bottom the slope is negative (downhill is to the right); to the right it is positive (downhill is to the left).`,
      run: (ctx) => formulaBuild(ctx, ep16s4State.slope, ep16s4S, { each: 220 }),
    },
    {
      caption: `Gradient descent: from a guess, step downhill, a step the size of the slope times a learning rate. From λ = ${motorDec(ep16Gd.start, 2)} with rate ${motorDec(ep16Right.rate, 1)}: λ becomes ${motorDec(ep16Right.steps[0].next, 4)}.`,
      more: (() => {
        const s0 = ep16Right.steps[0];
        return {
          title: "The first step, by hand",
          text: [
            `At λ = ${motorDec(s0.lam, 2)} the slope is 1 − ${motorDec(ep16Gd.f, 4)} ÷ ${motorDec(s0.lam, 2)} = ${motorDec(s0.slope, 4)}. It is positive, so downhill is towards smaller λ: we subtract.`,
            `Move = learning rate × slope = ${motorDec(ep16Right.rate, 1)} × ${motorDec(s0.slope, 4)} = ${motorDec(s0.move, 4)}. New λ = ${motorDec(s0.lam, 2)} − ${motorDec(s0.move, 4)} = ${motorDec(s0.next, 4)}.`,
            "Gradient is another word for slope. The minus sign always points downhill: a positive slope moves λ left, a negative slope moves it right.",
          ],
        };
      })(),
      run: async (ctx) => {
        await formulaBuild(ctx, ep16s4State.step, ep16s4T, { each: 220 });
        ep16s4Dot(ctx, 0);
        ep16s4Dot(ctx, 1);
        await sceneFadeIn(ctx, ep16s4State.first, 400);
      },
    },
    {
      caption: `Repeat. The steps shrink as the valley flattens, and after ${ep16Arrive} steps λ = ${motorDec(ep16Gd.f, 4)}: the answer N ÷ E, reached without any algebra.`,
      more: {
        title: "Every step",
        text: ep16Right.steps.slice(0, ep16Arrive).map((s, i) => `Step ${i + 1}: slope at ${motorDec(s.lam, i === 0 ? 2 : 4)} is ${motorDec(s.slope, 4)}; move ${motorDec(ep16Right.rate, 1)} × ${motorDec(s.slope, 4)} = ${motorDec(s.move, 4)}; new λ ${motorDec(s.next, 4)}.`),
      },
      run: async (ctx) => {
        ep16s4State.first.style.opacity = "0";
        for (let k = 2; k <= ep16Arrive; k += 1) {
          ep16s4Dot(ctx, k);
          await ctx.wait(350);
        }
      },
    },
  ],
};
