/**
 * scenes_f.js — episode 8, scene 9 and decision 4: checking a probability
 * model on the Small Motor Book. The ROC curve builds as the claims are walked
 * from highest to lowest predicted P; its area is the AUC; calibration in ten
 * equal groups compares predicted and actual write-off rates. Then the
 * learner sees a model with the same AUC but the wrong level.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorPct, motorDec } from "../shared/motor_format.js";

const ep08Chk = bibleFigures.ep08.checks;

/** Ten pairs of bars: predicted (model) and actual (rose) write-off rates. */
function ep08Calib(ctx, parent, rows, at) {
  const g = ctx.el("g", {}, parent);
  const max = 0.16;
  const axes = motorAxes(ctx, g, {
    x: at.x, y: at.y, width: at.width, height: at.height, xmin: 0, xmax: 10, ymin: 0, ymax: max,
    yticks: [0, 0.05, 0.1, 0.15].map((v) => ({ v, t: motorPct(v, 0) })), xlabel: "groups, lowest predicted P first",
  });
  const slot = at.width / 10;
  rows.forEach((r, i) => {
    const x = at.x + i * slot + slot * 0.12;
    const w = slot * 0.36;
    ctx.el("rect", { x, y: axes.sy(r.predicted), width: w, height: at.y - axes.sy(r.predicted), style: "fill: var(--tone-model)" }, g);
    ctx.el("rect", { x: x + w, y: axes.sy(r.actual), width: w, height: at.y - axes.sy(r.actual), style: "fill: var(--tone-rose)" }, g);
    sceneText(ctx, g, String(r.group), x + w, at.y + 30, { anchor: "middle", cls: "scene-small" });
  });
  ctx.el("rect", { x: at.x + 10, y: at.y - at.height - 6, width: 22, height: 22, style: "fill: var(--tone-model)" }, g);
  sceneText(ctx, g, "predicted", at.x + 42, at.y - at.height + 12, { cls: "scene-small", tone: "model" });
  ctx.el("rect", { x: at.x + 180, y: at.y - at.height - 6, width: 22, height: 22, style: "fill: var(--tone-rose)" }, g);
  sceneText(ctx, g, "actual", at.x + 212, at.y - at.height + 12, { cls: "scene-small", tone: "rose" });
  return { g, axes, slot };
}

/* ------------------------------------------------------------ scene 9 */

const ep08s9State = { roc: null, curve: null, area: null, auc: null, calib: null, ring: null };

function ep08s9Setup(ctx) {
  const roc = ctx.el("g", {});
  const axes = motorAxes(ctx, roc, {
    x: 180, y: 600, width: 460, height: 440, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
    xticks: [{ v: 0, t: "0" }, { v: 0.5, t: "0.5" }, { v: 1, t: "1" }], yticks: [{ v: 0.5, t: "0.5" }, { v: 1, t: "1" }],
    xlabel: "share of repairs flagged", ylabel: "share of write-offs caught",
  });
  ctx.el("line", { x1: axes.sx(0), y1: axes.sy(0), x2: axes.sx(1), y2: axes.sy(1), style: "stroke: rgba(251,241,220,0.45); stroke-width: 3; stroke-dasharray: 10 8" }, roc);
  sceneText(ctx, roc, "guessing", axes.sx(0.62), axes.sy(0.52), { cls: "scene-small", tone: "muted" });
  const pts = ep08Chk.points.map((p) => [axes.sx(p.fpr), axes.sy(p.tpr)]);
  ep08s9State.area = ctx.el("polygon", { points: [...pts, [axes.sx(1), axes.sy(0)]].map((p) => p.join(",")).join(" "), style: "fill: var(--tone-model); opacity: 0" }, roc);
  ep08s9State.curve = motorPolyline(ctx, roc, pts, "model", 6);
  ep08s9State.auc = sceneText(ctx, roc, `AUC = ${motorDec(ep08Chk.auc, 3)}`, axes.sx(0.55), axes.sy(0.2), { anchor: "middle", size: 44 });
  ep08s9State.auc.style.opacity = "0";
  roc.style.opacity = "0";
  ep08s9State.roc = roc;
  ep08s9State.calib = ep08Calib(ctx, ctx.root, ep08Chk.calibration, { x: 860, y: 600, width: 640, height: 440 });
  ep08s9State.calib.g.style.opacity = "0";
  const last = ep08s9State.calib;
  ep08s9State.ring = ctx.el("rect", { x: 860 + 9 * last.slot, y: 120, width: last.slot, height: 490, rx: 10, style: "fill: none; stroke: var(--tone-prompt); stroke-width: 3; opacity: 0" });
}

export const ep08Scene9 = {
  id: "ep08-s9",
  title: "Checking a probability model",
  kind: "film",
  setup: ep08s9Setup,
  beats: [
    {
      caption: "Sort the claims from highest predicted P to lowest and walk down the list. Plot the share of write-offs caught against the share of repairs wrongly flagged: the ROC curve.",
      more: `Imagine flagging claims as "likely write-off" from the top of the list down. After each step, count two things: the share of the ${ep08Chk.positives} real write-offs flagged so far (up the side), and the share of the ${motorNum(ep08Chk.negatives)} repairs flagged by mistake (along the bottom). A good model catches write-offs early, so its curve climbs steeply at first. A model that guesses catches both at the same rate and follows the diagonal. ROC stands for "receiver operating characteristic", a name from radar in the 1940s.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep08s9State.roc, 400);
        const len = 1600;
        ep08s9State.curve.style.strokeDasharray = `${len}`;
        await ctx.animate(ep08s9State.curve, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1600, easing: "ease-in-out" });
        ep08s9State.curve.style.strokeDashoffset = "0";
      },
    },
    {
      caption: `The area under the curve is the AUC. Guessing gives 0.5, a perfect model 1. The write-off model scores ${motorDec(ep08Chk.auc, 3)}: better than guessing, far from perfect.`,
      more: {
        title: "Measuring the area",
        text: [
          `The curve is made of straight pieces, so the area is a sum of trapeziums: each strip's width times the average of its two heights. The first strip: width ${motorDec(ep08Chk.first_strip.width, 4)}, heights ${motorDec(ep08Chk.first_strip.heights[0], 4)} and ${motorDec(ep08Chk.first_strip.heights[1], 4)}, average ${motorDec(ep08Chk.first_strip.mean_height, 4)}, area ${motorDec(ep08Chk.first_strip.width, 4)} × ${motorDec(ep08Chk.first_strip.mean_height, 4)} = ${motorDec(ep08Chk.first_strip.area, 5)}. Adding all ${ep08Chk.points.length - 1} strips gives ${motorDec(ep08Chk.auc, 3)}.`,
          `The AUC has a plain meaning: pick one write-off and one repair at random; the AUC is the chance the model gave the write-off the higher P. Here ${motorPct(ep08Chk.auc, 1)}. It only uses the order of the predictions, never their size.`,
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep08s9State.area, [{ opacity: 0 }, { opacity: 0.3 }], { duration: 700 });
        ep08s9State.area.style.opacity = "0.3";
        await sceneFadeIn(ctx, ep08s9State.auc, 400);
      },
    },
    {
      caption: "The AUC checks the order only. Calibration checks the level: sort the claims into ten equal groups by predicted P, then compare predicted with actual write-off rates.",
      more: `Each group holds about ${ep08Chk.calibration[0].claims} claims. For each group, the predicted rate is the average P the model gave its claims; the actual rate is the share that really were write-offs. A well-calibrated model has the two bars close in every group. With only ${ep08Chk.calibration[0].total_losses} to ${ep08Chk.calibration[9].total_losses} write-offs per group, chance alone moves the actual rate by a few points, so look for a steady gap, not a single odd group.`,
      run: (ctx) => sceneFadeIn(ctx, ep08s9State.calib.g, 700),
    },
    {
      caption: (() => {
        const g = ep08Chk.calibration[9];
        return `Riskiest group: predicted ${motorPct(g.predicted, 1)}, actual ${motorPct(g.actual, 1)}. Over every claim, predicted ${motorPct(ep08Chk.mean_predicted, 1)} and actual ${motorPct(ep08Chk.mean_actual, 1)}. The level is right.`;
      })(),
      more: (() => {
        const g = ep08Chk.calibration[9];
        return `Group 10 holds the ${g.claims} claims with the highest P. The model expected ${motorPct(g.predicted, 1)} of them, about ${motorDec(g.expected, 1)} write-offs, to be written off; ${g.total_losses} were (${g.total_losses} ÷ ${g.claims} = ${motorPct(g.actual, 1)}). Over the whole book, logistic regression has a built-in balance, like the Poisson model at the Balance Scales: the predicted probabilities add up to the actual number of write-offs, so the average predicted P equals the actual rate, ${motorPct(ep08Chk.mean_actual, 1)}.`;
      })(),
      run: async (ctx) => {
        await ctx.animate(ep08s9State.ring, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
        ep08s9State.ring.style.opacity = "1";
      },
    },
  ],
};

/* --------------------------------------------------------- decision 4 */

const ep08d4State = { group: null, calib: null, verdict: null, summary: null, title: null };

/** The station in three steps: split, model, recombine (hidden until the last page). */
function ep08d4Summary(ctx) {
  const g = ctx.el("g", {});
  const steps = [["Split", "into perils", "blade"], ["Model", "P(write-off), logistic", "rose"], ["Check", "ROC, AUC, calibration", "model"], ["Recombine", "own-damage severity", "cost"]];
  steps.forEach(([big, small, tone], i) => {
    const x = 260 + i * 360;
    ctx.el("circle", { cx: x, cy: 330, r: 90, style: `fill: rgba(255,244,214,0.06); stroke: var(--tone-${tone}); stroke-width: 5` }, g);
    sceneText(ctx, g, big, x, 342, { anchor: "middle", tone, size: 30 });
    sceneText(ctx, g, small, x, 470, { anchor: "middle", cls: "scene-small" });
    if (i < 3) ctx.el("line", { x1: x + 100, y1: 330, x2: x + 260, y2: 330, style: "stroke: rgba(251,241,220,0.5); stroke-width: 5" }, g);
  });
  g.style.opacity = "0";
  return g;
}
const ep08d4Options = [
  { id: "fitted", label: "The write-off model", x: 220, y: 590, width: 360, height: 80 },
  { id: "halved", label: "Model B", x: 620, y: 590, width: 360, height: 80 },
  { id: "either", label: "Either: same AUC", x: 1020, y: 590, width: 360, height: 80 },
];
const ep08d4Hints = {
  halved: `Model B's purple bars sit far below the pink ones: it predicts ${motorPct(ep08Chk.mean_halved, 2)} write-offs on average against ${motorPct(ep08Chk.mean_actual, 1)} actual.`,
  either: "The AUC only checks the order. To price, the probabilities themselves must be right, and Model B's are half the truth.",
};

function ep08d4Setup(ctx) {
  ep08d4State.title = sceneText(ctx, ctx.root, `Model B: every P halved. Same order, so AUC = ${motorDec(ep08Chk.auc, 3)}`, 800, 110, { anchor: "middle", tone: "model", size: 32 });
  ep08d4State.calib = ep08Calib(ctx, ctx.root, ep08Chk.halved, { x: 480, y: 450, width: 640, height: 280 });
  ep08d4State.summary = ep08d4Summary(ctx);
  ep08d4State.verdict = sceneText(ctx, ctx.root, "", 800, 560, { anchor: "middle", tone: "right", size: 34 });
  ep08d4State.group = ctx.el("g", {});
}

export const ep08Decision4 = {
  id: "ep08-d4",
  title: "Same order, wrong level",
  kind: "decision",
  setup: ep08d4Setup,
  beats: [
    { caption: `Your call. Model B halves every probability of the write-off model. The order is unchanged, so its AUC is still ${motorDec(ep08Chk.auc, 3)}. Look at its calibration.`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Which model should feed the own-damage severity formula?",
      run: async (ctx) => {
        for (;;) {
          ep08d4State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep08d4State.group, prompt: "Which model prices?", options: ep08d4Options, answer: "fitted" });
          if (chosen === "fitted") return;
          ctx.hint(ep08d4Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `The write-off model. Model B ranks as well but predicts ${motorPct(ep08Chk.mean_halved, 2)} against an actual ${motorPct(ep08Chk.mean_actual, 1)}: it would under-price every write-off. Pricing needs order and level.`,
      more: "Two checks, two questions. The ROC curve and AUC ask: does the model put the risky claims above the safe ones? Calibration asks: are its probabilities the right size? A model used only to sort claims (say, to send likely write-offs straight to a salvage agent) needs a good order. A model whose P goes into a price, as in the severity formula, also needs the right level, because every euro of the write-off part is P times a cost.",
      run: async (ctx) => {
        ep08d4State.group.replaceChildren();
        ep08d4State.verdict.textContent = "Right order (AUC) and right level (calibration)";
        await sceneFadeIn(ctx, ep08d4State.verdict, 500);
      },
    },
    {
      caption: "That is the Salvage Yard: split the claim into perils, model the write-off chance with logistic regression, check it, and put the pieces back together.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep08d4State.calib.g, 300);
        await sceneFadeOut(ctx, ep08d4State.verdict, 300);
        await sceneFadeOut(ctx, ep08d4State.title, 300);
        await sceneFadeIn(ctx, ep08d4State.summary, 700);
      },
    },
  ],
};
