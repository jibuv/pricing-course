/**
 * scenes_d.js — episode 5, decision 2 and scene 5: the learner moves λ to
 * find where the tangent lies flat, then the algebra proves the best λ is N/E.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fOp, fVar, fNum, fFrac, fText } from "../../domain/formula/formula_nodes.js";
import { formulaDraw } from "../../interfaces/formula/formula_draw.js";
import { ep05Hill, ep05Slope, ep05HatOver } from "./ep05_world.js";

const ep05Bk2 = bibleFigures.ep05.book;
const ep05N2 = motorNum(ep05Bk2.claims);
const ep05E2 = motorNum(ep05Bk2.exposure);
const ep05Hat = motorDec(ep05Bk2.hat_shown, 4);

/* --------------------------------------------------------- decision 2 */

const ep05d2State = { hill: null, group: null, guide: null };

function ep05d2Guide(lam) {
  const m = Math.round(ep05Slope(lam));
  if (m > 0) return "still climbing: move right";
  if (m < 0) return "going downhill: move left";
  return "flat: the top of the hill";
}

function ep05d2Setup(ctx) {
  ep05d2State.hill = ep05Hill(ctx, ctx.root, { x: 300, y: 500, width: 1000, height: 360 });
  ep05d2State.hill.showCurve();
  ep05d2State.hill.at(ep05Bk2.stops[0].lam);
  ep05d2State.guide = sceneText(ctx, ctx.root, ep05d2Guide(ep05Bk2.stops[0].lam), ep05d2State.hill.axes.sx(0.105), 470, { anchor: "middle", tone: "prompt", size: 28 });
  ep05d2State.group = ctx.el("g", {});
}

export const ep05Decision2 = {
  id: "ep05-d2",
  title: "Find the top",
  kind: "decision",
  setup: ep05d2Setup,
  beats: [
    { caption: "Your call. Move λ along the curve and watch the tangent line. Find the point where its slope is exactly zero.", run: (ctx) => ctx.wait(400) },
    {
      caption: "Drag the handle, or use the arrow keys, until the tangent lies flat at the top of the hill.",
      run: async (ctx) => {
        ep05d2State.group.replaceChildren();
        const stops = ep05Bk2.stops.map((s) => s.lam);
        await ctx.ask({
          type: "slider", root: ep05d2State.group, prompt: "Move λ to the top",
          x1: ep05d2State.hill.axes.sx(stops[0]), x2: ep05d2State.hill.axes.sx(stops[stops.length - 1]), y: 665,
          min: stops[0], max: stops[stops.length - 1], step: 0, value: stops[0], stops,
          format: (v) => `λ = ${motorDec(v, 4)}`,
          onChange: (v) => {
            ep05d2State.hill.at(v);
            ep05d2State.guide.textContent = ep05d2Guide(v);
          },
          until: (v) => Math.abs(v - ep05Bk2.hat) < 1e-9,
        });
      },
    },
    {
      caption: `At λ = ${ep05Hat} the tangent is flat: slope 0, height ℓ = ${motorDec(ep05Bk2.ll_hat, 1)}. Any other λ makes the Tiny Motor Book's record less likely.`,
      more: {
        title: "What the slider showed",
        text: [
          `Slope = ${ep05N2}/λ − ${ep05E2}. At λ = 0.10: ${ep05N2} ÷ 0.10 = ${motorNum(ep05Bk2.claims / 0.1)}, minus ${ep05E2} gives +${motorNum(ep05Bk2.claims / 0.1 - ep05Bk2.exposure)}: still climbing. At λ = 0.11: ${ep05N2} ÷ 0.11 = ${motorNum(ep05Bk2.claims / 0.11, 1)}, minus ${ep05E2} gives ${motorNum(ep05Bk2.claims / 0.11 - ep05Bk2.exposure, 1)}: already falling.`,
          `So the top lies between 0.10 and 0.11. The stop marked ${ep05Hat} is exactly ${ep05N2} ÷ ${ep05E2} (shown rounded); there ${ep05N2} ÷ λ is exactly ${ep05E2} and the slope is 0.`,
        ],
      },
      run: async (ctx) => {
        ep05d2State.hill.at(ep05Bk2.hat);
        ep05d2State.guide.textContent = ep05d2Guide(ep05Bk2.hat);
        await ctx.animate(ep05d2State.hill.dot, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 900 });
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep05s5State = { lines: [], general: null };

function ep05s5Setup(ctx) {
  const rows = [
    fRow([fFrac(fNum(ep05N2, { tone: "claims" }), fVar("λ")), fOp("−"), fNum(ep05E2, { tone: "exposure" }), fOp("="), fNum("0")]),
    fRow([fFrac(fNum(ep05N2, { tone: "claims" }), fVar("λ")), fOp("="), fNum(ep05E2, { tone: "exposure" })]),
    fRow([fNum(ep05N2, { tone: "claims" }), fOp("="), fNum(ep05E2, { tone: "exposure" }), fVar("λ")]),
    fRow([fVar("λ", { id: "hat-a", tone: "model" }), fOp("="), fFrac(fNum(ep05N2, { tone: "claims" }), fNum(ep05E2, { tone: "exposure" })), fOp("="), fNum(ep05Hat, { tone: "model" })]),
  ];
  ep05s5State.lines = rows.map((row, i) => {
    const d = formulaDraw(ctx, row, { x: 800, y: 150 + i * 135, size: 48, align: "centre" });
    ep05HatOver(ctx, d, "hat-a");
    d.group.style.opacity = "0";
    return d;
  });
  ep05s5State.general = formulaDraw(ctx, fRow([fText("In general:\u00A0\u00A0"), fVar("λ", { id: "hat-b", tone: "model" }), fOp("="), fFrac(fVar("N", { tone: "claims" }), fVar("E", { tone: "exposure" }))]),
    { x: 800, y: 660, size: 40, align: "centre" });
  ep05HatOver(ctx, ep05s5State.general, "hat-b");
  ep05s5State.general.group.style.opacity = "0";
}

export const ep05Scene5 = {
  id: "ep05-s5",
  title: "The obvious answer, proved",
  kind: "film",
  setup: ep05s5Setup,
  beats: [
    {
      caption: `Now solve it by algebra. Set the slope to zero, add ${ep05E2} to both sides, then multiply both sides by λ: ${ep05N2} = ${ep05E2}λ.`,
      run: async (ctx) => {
        for (const d of ep05s5State.lines.slice(0, 3)) await sceneFadeIn(ctx, d.group, 500);
      },
    },
    {
      caption: `Divide by ${ep05E2}: λ = ${ep05N2} ÷ ${ep05E2} = ${ep05Hat}, written with a hat to mark the best estimate. Claims ÷ exposure, the frequency from episode 1, is the maximum likelihood answer.`,
      more: {
        title: "The general proof, in letters",
        text: [
          "With N claims in E car-years, the log-likelihood is ℓ(λ) = N ln λ − λE.",
          "Its slope, by the two rules: N × 1/λ − E = N/λ − E.",
          "Set the slope to 0: N/λ = E. Multiply both sides by λ: N = Eλ. Divide both sides by E: the best λ is N/E.",
          "To check it is a top and not a bottom: for λ below N/E the slope is positive (climbing), and above it negative (falling). So N/E is the highest point.",
          "This is reassuring. The frequency everyone already used, claims divided by exposure, is not just a sensible guess: it is the number that makes the observed claims most probable under the Poisson model.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep05s5State.lines[3].group, 600);
        await sceneFadeIn(ctx, ep05s5State.general.group, 500);
      },
    },
  ],
};
