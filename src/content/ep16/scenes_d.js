/**
 * scenes_d.js — episode 16, decision 3 and scene 5: the learner picks a
 * learning rate from three walks (too small, right, too big); then gradient
 * boosting on the Small Motor Book: small trees fitted to what is still wrong,
 * a learning rate, and deviance on held-back data that stops falling.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorDec } from "../shared/motor_format.js";
import { ep16F, ep16Choose } from "./ep16_world.js";

const ep16Gd3 = ep16F.descent;
const ep16Run = (v) => ep16Gd3.runs.find((r) => r.verdict === v);
const ep16Bs = ep16F.boost;
const ep16BestRound = ep16Bs.path[ep16Bs.best_test];
const ep16LastRound = ep16Bs.path[ep16Bs.path.length - 1];

/* --------------------------------------------------------- decision 3 */

const ep16d3State = { group: null };
const ep16d3Order = ["small", "right", "big"];
const ep16d3Options = ep16d3Order.map((v, i) => ({
  id: v, label: `Rate ${motorDec(ep16Run(v).rate, 2)}`, x: 190 + i * 420, y: 560, width: 380, height: 90,
}));
const ep16d3Hints = {
  small: `Rate ${motorDec(ep16Run("small").rate, 2)} heads the right way but crawls: after eight steps λ is still ${motorDec(ep16Run("small").path[8], 4)}, far from ${motorDec(ep16Gd3.f, 4)}.`,
  big: `Rate ${motorDec(ep16Run("big").rate, 2)} jumps over the bottom each time: ${ep16Run("big").path.slice(1, 5).map((v) => motorDec(v, 4)).join(", ")}… It never settles.`,
};

/** One walk drawn on a strip from λ = 0.05 to 0.32, its steps numbered. */
function ep16d3Strip(ctx, run, y) {
  const sx = (v) => 420 + ((v - 0.05) / 0.27) * 900;
  const g = ctx.el("g", {});
  sceneText(ctx, g, `Rate ${motorDec(run.rate, 2)}`, 380, y + 9, { anchor: "end", size: 30, tone: "sun" });
  ctx.el("line", { x1: sx(0.05), y1: y, x2: sx(0.32), y2: y, style: "stroke: rgba(251,241,220,0.45); stroke-width: 4" }, g);
  ctx.el("line", { x1: sx(ep16Gd3.f), y1: y - 34, x2: sx(ep16Gd3.f), y2: y + 34, style: "stroke: var(--tone-right); stroke-width: 5" }, g);
  run.path.forEach((v, k) => {
    ctx.el("circle", { cx: sx(v), cy: y, r: 10, style: `fill: var(--tone-sun); opacity: ${0.35 + (0.65 * k) / 8}` }, g);
    if (k > 0 && k < 6) sceneText(ctx, g, String(k), sx(v), y - (k % 2 ? 22 : -40), { anchor: "middle", cls: "scene-small" });
  });
  sceneText(ctx, g, `step 8: ${motorDec(run.path[8], 4)}`, 1350, y + 9, { size: 26, tone: run.verdict === "right" ? "right" : "paper" });
  return g;
}

function ep16d3Setup(ctx) {
  sceneText(ctx, ctx.root, `bottom ${motorDec(ep16Gd3.f, 4)}`, 420 + ((ep16Gd3.f - 0.05) / 0.27) * 900, 90, { anchor: "middle", cls: "scene-small", tone: "right" });
  sceneText(ctx, ctx.root, `start ${motorDec(ep16Gd3.start, 2)}`, 420 + ((ep16Gd3.start - 0.05) / 0.27) * 900, 90, { anchor: "middle", cls: "scene-small", tone: "sun" });
  ep16d3Order.forEach((v, i) => ep16d3Strip(ctx, ep16Run(v), 170 + i * 135));
  ep16d3State.group = ctx.el("g", {});
}

export const ep16Decision3 = {
  id: "ep16-d3",
  title: "Pick the learning rate",
  kind: "decision",
  setup: ep16d3Setup,
  beats: [
    {
      caption: `Your call. The same walk from λ = ${motorDec(ep16Gd3.start, 2)} with three learning rates. Each strip shows where eight steps land; the green line marks the bottom, ${motorDec(ep16Gd3.f, 4)}.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Which learning rate would you use for this walk?",
      run: (ctx) => ep16Choose(ctx, ep16d3State.group, { prompt: "Learning rate?", options: ep16d3Options, answer: "right", hints: ep16d3Hints, ms: 7000 }),
    },
    {
      caption: `Rate ${motorDec(ep16Run("right").rate, 2)} lands on ${motorDec(ep16Gd3.f, 4)} and stays. Too small crawls; too big overshoots and swings. Boosting has a learning rate too, with the same trade-off.`,
      more: (() => {
        const k = 9.7;
        const m = (r) => motorDec(1 - r * k, 3);
        return {
          title: "Why too big swings",
          text: [
            `Near the bottom the slope grows by about 1 ÷ ${motorDec(ep16Gd3.f, 4)} ≈ ${motorDec(k, 1)} for each 1 that λ moves. So each step multiplies the distance from the bottom by about 1 − rate × ${motorDec(k, 1)}.`,
            `Rate ${motorDec(ep16Run("small").rate, 2)}: 1 − ${motorDec(ep16Run("small").rate * k, 3)} = ${m(ep16Run("small").rate)}, so each step removes under a fifth of the gap. Rate ${motorDec(ep16Run("right").rate, 2)}: 1 − ${motorDec(ep16Run("right").rate * k, 2)} = ${m(ep16Run("right").rate)}, almost the whole gap in one go.`,
            `Rate ${motorDec(ep16Run("big").rate, 2)}: 1 − ${motorDec(ep16Run("big").rate * k, 3)} = ${m(ep16Run("big").rate)}. The minus sign flips λ to the other side of the bottom, and the size above 1 makes the gap grow, until the curve's bend holds it in a swing.`,
          ],
        };
      })(),
      run: (ctx) => { ep16d3State.group.replaceChildren(); return ctx.wait(600); },
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep16s5State = { trees: null, note: null, ys: null, dev: null };

/** A small tree icon: a root, two branches, four leaves. */
function ep16MiniTree(ctx, parent, x, y, tone) {
  const g = ctx.el("g", { transform: `translate(${x} ${y})` }, parent);
  const line = "stroke: rgba(251,241,220,0.6); stroke-width: 3";
  for (const [x1, y1, x2, y2] of [[0, 0, -40, 40], [0, 0, 40, 40], [-40, 40, -60, 80], [-40, 40, -20, 80], [40, 40, 20, 80], [40, 40, 60, 80]]) {
    ctx.el("line", { x1, y1, x2, y2, style: line }, g);
  }
  ctx.el("circle", { cx: 0, cy: 0, r: 12, style: `fill: var(--tone-${tone})` }, g);
  for (const [cx, cy] of [[-40, 40], [40, 40]]) ctx.el("circle", { cx, cy, r: 9, style: `fill: var(--tone-${tone})` }, g);
  for (const cx of [-60, -20, 20, 60]) ctx.el("rect", { x: cx - 9, y: 74, width: 18, height: 14, rx: 4, style: `fill: var(--tone-${tone}); opacity: 0.7` }, g);
  return g;
}

function ep16s5Setup(ctx) {
  ep16s5State.trees = ctx.el("g", {});
  ["Tree 1", "Tree 2", "Tree 3", "Tree 4", `… tree ${ep16Bs.rounds}`].forEach((label, i) => {
    const x = 250 + i * 275;
    const g = ep16MiniTree(ctx, ep16s5State.trees, x, 70, i === 0 ? "claims" : "model");
    sceneText(ctx, g, label, 0, 122, { anchor: "middle", cls: "scene-small" });
    if (i > 0) sceneText(ctx, ep16s5State.trees, "+", x - 137, 120, { anchor: "middle", size: 48, tone: "prompt" });
    g.style.opacity = "0";
  });
  ep16s5State.note = sceneText(ctx, ctx.root, "Tree 1: claims ÷ car-years · later trees: claims ÷ expected claims so far", 800, 270, { anchor: "middle", size: 28, tone: "prompt" });
  ep16s5State.note.style.opacity = "0";
  const xt = [0, 10, 20, 30, 40, 50, 60].map((v) => ({ v, t: String(v) }));
  const ys = motorAxes(ctx, ctx.root, { x: 260, y: 620, width: 1000, height: 280, xmin: 0, xmax: ep16Bs.rounds, ymin: 0.05, ymax: 0.23, xticks: xt,
    yticks: [0.05, 0.1, 0.15, 0.2].map((v) => ({ v, t: motorDec(v, 2) })), xlabel: "trees", ylabel: "young drivers in sports cars, claims per car-year" });
  motorPolyline(ctx, ys.group, ep16Bs.path.map((p) => [ys.sx(p.trees), ys.sy(p.young_sports)]), "model", 6);
  const ay = ys.sy(ep16Bs.actual_young_sports);
  ctx.el("line", { x1: ys.sx(0), y1: ay, x2: ys.sx(ep16Bs.rounds), y2: ay, style: "stroke: var(--tone-claims); stroke-width: 4; stroke-dasharray: 12 8" }, ys.group);
  sceneText(ctx, ys.group, `actual ${motorDec(ep16Bs.actual_young_sports, 4)}`, ys.sx(ep16Bs.rounds) + 12, ay + 8, { cls: "scene-small", tone: "claims" });
  ys.group.style.opacity = "0";
  ep16s5State.ys = ys.group;
  const dev = motorAxes(ctx, ctx.root, { x: 260, y: 620, width: 1000, height: 280, xmin: 0, xmax: ep16Bs.rounds, ymin: 360, ymax: 640, xticks: xt,
    yticks: [400, 500, 600].map((v) => ({ v, t: String(v) })), xlabel: "trees", ylabel: "deviance" });
  motorPolyline(ctx, dev.group, ep16Bs.path.map((p) => [dev.sx(p.trees), dev.sy(p.train)]), "model", 5);
  motorPolyline(ctx, dev.group, ep16Bs.path.map((p) => [dev.sx(p.trees), dev.sy(p.test)]), "right", 5);
  sceneText(ctx, dev.group, "fitting half", dev.sx(ep16Bs.rounds) + 12, dev.sy(ep16LastRound.train) + 8, { cls: "scene-small", tone: "model" });
  sceneText(ctx, dev.group, "held-back half", dev.sx(ep16Bs.rounds) + 12, dev.sy(ep16LastRound.test) + 8, { cls: "scene-small", tone: "right" });
  ctx.el("circle", { cx: dev.sx(ep16BestRound.trees), cy: dev.sy(ep16BestRound.test), r: 11, style: "fill: var(--tone-sun)" }, dev.group);
  dev.group.style.opacity = "0";
  ep16s5State.dev = dev.group;
}

export const ep16Scene5 = {
  id: "ep16-s5",
  title: "Gradient boosting",
  kind: "film",
  setup: ep16s5Setup,
  beats: [
    {
      caption: "Gradient boosting builds a team of small trees. The first is fitted to the claims; every later tree to what the trees so far still get wrong.",
      more: {
        title: "The set-up here",
        text: [
          "We boost on the Small Motor Book's own-damage claims with the five factors, using trees two questions deep, like the one just grown.",
          "Half the policies (the odd-numbered ones) are used for fitting. The other half are held back, never seen by the trees, to check them afterwards.",
          "A prediction is the starting frequency adjusted by every tree in turn: on the log scale the trees' answers add up, so their factors multiply.",
        ],
      },
      run: async (ctx) => {
        for (const g of ep16s5State.trees.querySelectorAll(":scope > g")) await sceneFadeIn(ctx, g, 250);
      },
    },
    {
      caption: "What is still wrong, group by group, is actual claims ÷ expected claims so far. Each new tree is grown as before, with expected claims in place of car-years.",
      more: {
        title: "Why this is gradient descent",
        text: [
          "For one group, the error from its claims is expected − actual × ln(expected), the same shape as λ − f ln λ. Its slope, taken on the log scale of the prediction, is expected − actual claims.",
          "So the slope is large wherever the trees so far miss most. The new tree hunts for the groups with the steepest slope, and each leaf steps its group downhill: its log-frequency moves by the learning rate × ln(actual ÷ expected).",
          "Many slopes at once (one per group) is called a gradient, hence gradient boosting.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep16s5State.note, 500),
    },
    {
      caption: `Each tree's step is cut by a learning rate, here ${motorDec(ep16Bs.rate, 1)}. Young drivers in sports cars climb from ${motorDec(ep16Bs.start, 4)} towards their actual ${motorDec(ep16Bs.actual_young_sports, 4)}, tree by tree.`,
      more: `${motorDec(ep16Bs.start, 4)} is the fitting half's overall frequency: every driver starts there. The first tree splits on driver age, as ours did. Each tree moves a leaf only ${motorDec(ep16Bs.rate * 100, 0)}% of the way the leaf's own actual ÷ expected suggests, so no single tree can lurch. After ${ep16BestRound.trees} trees young drivers in sports cars are predicted at ${motorDec(ep16BestRound.young_sports, 4)}; after ${ep16LastRound.trees}, ${motorDec(ep16LastRound.young_sports, 4)}. The actual ${motorDec(ep16Bs.actual_young_sports, 4)} is the fitting half's own claims ÷ car-years for these drivers.`,
      run: (ctx) => sceneFadeIn(ctx, ep16s5State.ys, 700),
    },
    {
      caption: `Deviance on the fitting half keeps falling. On the held-back half it is lowest at ${ep16BestRound.trees} trees, ${motorDec(ep16BestRound.test, 1)}, then rises to ${motorDec(ep16LastRound.test, 1)}: later trees learn noise.`,
      more: `Fitting half: ${motorDec(ep16Bs.path[0].train, 1)} with no trees, ${motorDec(ep16BestRound.train, 1)} after ${ep16BestRound.trees}, ${motorDec(ep16LastRound.train, 1)} after ${ep16LastRound.trees}: it can only fall, because each tree is chosen to lower it. Held-back half: ${motorDec(ep16Bs.path[0].test, 1)}, then ${motorDec(ep16BestRound.test, 1)} at ${ep16BestRound.trees} trees, then up to ${motorDec(ep16LastRound.test, 1)}. That is the Inspection Bay's overfitting again. So the number of trees, the learning rate and the tree depth are all chosen by checking unseen data, often by cross-validation.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep16s5State.ys, 300);
        await sceneFadeIn(ctx, ep16s5State.dev, 700);
      },
    },
  ],
};
