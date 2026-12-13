/**
 * scenes_d.js — episode 10, scene 6: every fifth policy is held back as a
 * test set; the test policies are sorted by predicted frequency and cut into
 * ten deciles of equal exposure for a lift chart.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorDec, motorNum } from "../shared/motor_format.js";
import { ep10Sm } from "./ep10_world.js";

const ep10d6Split = ep10Sm.split;
const ep10d6Lift = ep10Sm.lift;
const ep10d6Per = Math.round(ep10d6Split.test_claims / 10);

/* ------------------------------------------------------------ scene 6 */

const ep10s6State = { cards: [], piles: null, totals: null, strip: null, chart: null, bars: [], line: null, dots: [], note: null };

function ep10s6Chart(ctx) {
  const g = ctx.el("g", {});
  const ax = motorAxes(ctx, g, {
    x: 300, y: 600, width: 1000, height: 440, xmin: 0.5, xmax: 10.5, ymin: 0, ymax: 0.14,
    xticks: ep10d6Lift.map((_, i) => ({ v: i + 1, t: String(i + 1) })),
    yticks: [0, 0.04, 0.08, 0.12].map((v) => ({ v, t: motorDec(v, 2) })),
    xlabel: "decile of predicted frequency (test set)", ylabel: "claims per car-year",
  });
  ep10s6State.bars = ep10d6Lift.map((d, i) => {
    const bar = ctx.el("rect", { x: ax.sx(i + 1) - 30, y: ax.sy(d.actual_freq), width: 60, height: ax.sy(0) - ax.sy(d.actual_freq), rx: 6, style: "fill: var(--tone-claims)" }, g);
    bar.style.opacity = "0";
    return bar;
  });
  ep10s6State.line = motorPolyline(ctx, g, ep10d6Lift.map((d, i) => [ax.sx(i + 1), ax.sy(d.predicted_freq)]), "model", 5);
  ep10s6State.line.style.opacity = "0";
  ep10s6State.dots = ep10d6Lift.map((d, i) => ctx.el("circle", { cx: ax.sx(i + 1), cy: ax.sy(d.predicted_freq), r: 9, style: "fill: var(--tone-model); opacity: 0" }, g));
  sceneText(ctx, g, "■ actual", 420, 200, { tone: "claims", cls: "scene-small" });
  sceneText(ctx, g, "● predicted", 420, 235, { tone: "model", cls: "scene-small" });
  g.style.opacity = "0";
  return { g, ax };
}

function ep10s6Setup(ctx) {
  ep10s6State.cards = [];
  const g = ctx.el("g", {});
  for (let i = 1; i <= 40; i += 1) {
    const x = 160 + ((i - 1) % 20) * 64;
    const y = 160 + Math.floor((i - 1) / 20) * 90;
    const card = ctx.el("g", { transform: `translate(${x} ${y})` }, g);
    ctx.el("rect", { x: 0, y: 0, width: 54, height: 70, rx: 6, style: `fill: rgba(255,244,214,0.1); stroke: var(--tone-${i % 5 === 0 ? "cost" : "exposure"}); stroke-width: 3` }, card);
    sceneText(ctx, card, String(i), 27, 44, { anchor: "middle", cls: "scene-small" });
    ep10s6State.cards.push({ card, i, x, y });
  }
  ep10s6State.piles = g;
  sceneText(ctx, g, "policy numbers", 160, 130, { cls: "scene-small" });
  ep10s6State.totals = ctx.el("g", {});
  sceneText(ctx, ep10s6State.totals, `Training set: ${motorNum(ep10d6Split.train_policies)} policies · ${motorNum(ep10d6Split.train_exposure, 1)} car-years · ${motorNum(ep10d6Split.train_claims)} claims`, 160, 530, { tone: "exposure", size: 30 });
  sceneText(ctx, ep10s6State.totals, `Test set: ${motorNum(ep10d6Split.test_policies)} policies · ${motorNum(ep10d6Split.test_exposure, 1)} car-years · ${motorNum(ep10d6Split.test_claims)} claims`, 160, 585, { tone: "cost", size: 30 });
  ep10s6State.totals.style.opacity = "0";
  ep10s6State.strip = ctx.el("g", {});
  for (let k = 0; k < 10; k += 1) {
    ctx.el("rect", { x: 200 + k * 120, y: 300, width: 116, height: 80, rx: 6, style: `fill: var(--tone-model); opacity: ${0.2 + k * 0.08}` }, ep10s6State.strip);
    sceneText(ctx, ep10s6State.strip, String(k + 1), 258 + k * 120, 352, { anchor: "middle", cls: "scene-label" });
    sceneText(ctx, ep10s6State.strip, motorNum(ep10d6Lift[k].exposure, 0), 258 + k * 120, 420, { anchor: "middle", cls: "scene-small", tone: "exposure" });
  }
  sceneText(ctx, ep10s6State.strip, "lowest predicted frequency", 200, 270, { cls: "scene-small" });
  sceneText(ctx, ep10s6State.strip, "highest", 1400, 270, { anchor: "end", cls: "scene-small" });
  sceneText(ctx, ep10s6State.strip, "car-years in each decile", 800, 470, { anchor: "middle", cls: "scene-small", tone: "exposure" });
  ep10s6State.strip.style.opacity = "0";
  ep10s6State.chart = ep10s6Chart(ctx);
}

export const ep10Scene6 = {
  id: "ep10-s6",
  title: "Unseen data and the lift chart",
  kind: "film",
  setup: ep10s6Setup,
  beats: [
    {
      caption: "A model always looks good on the data it learned from. The fair test is data it has never seen: out-of-sample validation.",
      run: (ctx) => ctx.wait(600),
    },
    {
      caption: `Every policy whose number divides by 5 goes into a test set: ${motorNum(ep10d6Split.test_policies)} policies, ${motorNum(ep10d6Split.test_claims)} claims. The model is refitted on the other ${motorNum(ep10d6Split.train_policies)}.`,
      more: {
        title: "Training set and test set",
        text: [
          "The training set is the data the model is fitted on. The test set is held back and touched only to judge the model: out-of-sample means outside the data used for fitting.",
          `Choosing by policy number (5, 10, 15 and so on) gives the same split to everyone who repeats the work, and policy numbers have nothing to do with risk, so the test set is a fair sample: ${motorNum(ep10d6Split.test_policies)} of ${motorNum(ep10d6Split.policies)} policies, ${motorNum(ep10d6Split.test_exposure, 1)} car-years, ${motorNum(ep10d6Split.test_claims)} own-damage claims.`,
          "Frequency Street's four-factor model and the older driver-age-only tariff are both refitted on the training set alone, then scored on the test set.",
        ],
      },
      run: async (ctx) => {
        for (const c of ep10s6State.cards.filter((x) => x.i % 5 === 0)) {
          const tx = 160 + (c.i / 5 - 1) * 64;
          await ctx.animate(c.card, [{ transform: `translate(${c.x}px, ${c.y}px)` }, { transform: `translate(${tx + 860}px, 360px)` }], { duration: 260, easing: "ease-in-out" });
          c.card.setAttribute("transform", `translate(${tx + 860} 360)`);
        }
        sceneText(ctx, ep10s6State.piles, "test set", 1020, 470, { cls: "scene-small", tone: "cost" });
        await sceneFadeIn(ctx, ep10s6State.totals, 500);
      },
    },
    {
      caption: `Sort the test policies from lowest to highest predicted frequency, then cut them into ten deciles of equal exposure, about ${motorNum(ep10d6Lift[0].exposure)} car-years each.`,
      more: {
        title: "Deciles of equal exposure",
        text: [
          "A decile is one tenth of a sorted list. Here the list is the test policies, sorted by the claim frequency the model predicts for them, from the safest-looking to the riskiest-looking.",
          `The cut is by exposure, not by number of policies, so that each decile holds the same time at risk: ${motorNum(ep10d6Split.test_exposure, 1)} ÷ 10 ≈ ${motorNum(ep10d6Split.test_exposure / 10, 1)} car-years. A policy insured for half a year counts half.`,
          "Then add up, in each decile, the actual claims and the predicted claims (predicted frequency × exposure), and divide each by the decile's exposure.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s6State.piles, 300);
        await sceneFadeOut(ctx, ep10s6State.totals, 300);
        await sceneFadeIn(ctx, ep10s6State.strip, 600);
      },
    },
    {
      caption: `The lift chart: actual frequency (bars) against predicted (dots) in each decile. Actual climbs from ${motorDec(ep10d6Lift[0].actual_freq, 4)} to ${motorDec(ep10d6Lift[9].actual_freq, 4)}: the model separates low risks from high.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s6State.strip, 300);
        await sceneFadeIn(ctx, ep10s6State.chart.g, 300);
        for (const b of ep10s6State.bars) {
          await ctx.animate(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 160 });
          b.style.opacity = "1";
        }
        await sceneFadeIn(ctx, ep10s6State.line, 500);
        for (const d of ep10s6State.dots) d.style.opacity = "1";
      },
    },
    {
      caption: `The top decile's actual frequency is ${ep10Sm.lift_ratio} times the bottom's. But it came in below prediction, ${ep10d6Lift[9].actual} claims against ${motorDec(ep10d6Lift[9].predicted, 1)}: worth investigating.`,
      more: {
        title: "Reading a lift chart",
        text: [
          `Lift: ${motorDec(ep10d6Lift[9].actual_freq, 4)} ÷ ${motorDec(ep10d6Lift[0].actual_freq, 4)} = ${ep10Sm.lift_ratio}. A model that sorted no better than chance would give flat bars; the steeper the climb, the better it sorts.`,
          `Good calibration means the dots sit on the bars. Most deciles do, within chance: a decile holds only about ${ep10d6Per} claims, and chance moves a count of ${ep10d6Per} by about √${ep10d6Per} ≈ ${motorDec(Math.sqrt(ep10d6Per), 1)} either way.`,
          `The top decile is off by more: ${ep10d6Lift[9].actual} actual against ${motorDec(ep10d6Lift[9].predicted, 1)} predicted, a gap of ${motorDec(ep10d6Lift[9].predicted - ep10d6Lift[9].actual, 1)} when chance gives about √${motorDec(ep10d6Lift[9].predicted, 1)} ≈ ${motorDec(Math.sqrt(ep10d6Lift[9].predicted), 1)}. Multiplying several high factors may overshoot for the riskiest drivers; an analyst would look at who sits in that decile before trusting the model's highest prices.`,
        ],
      },
      run: async (ctx) => {
        const { ax, g } = ep10s6State.chart;
        for (const k of [0, 9]) {
          ctx.el("rect", { x: ax.sx(k + 1) - 42, y: ax.sy(0.14), width: 84, height: ax.sy(0) - ax.sy(0.14), rx: 10, style: "fill: none; stroke: var(--tone-prompt); stroke-width: 3; stroke-dasharray: 8 6" }, g);
        }
        await ctx.wait(500);
      },
    },
  ],
};
