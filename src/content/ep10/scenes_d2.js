/**
 * scenes_d2.js — episode 10, scene 7: a double lift chart compares the
 * Frequency Street model with the older driver-age-only tariff on the test set.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorDec } from "../shared/motor_format.js";
import { ep10Sm } from "./ep10_world.js";

const ep10d7Dl = ep10Sm.double_lift;
const ep10d7Per = Math.round(ep10Sm.split.test_claims / 10);

/* ------------------------------------------------------------ scene 7 */

const ep10s7State = { g: null, ax: null, lines: {} };
const ep10s7Series = [["current", "muted", "current tariff (driver age only)"], ["new", "model", "Frequency Street model"], ["actual", "claims", "actual"]];

function ep10s7Setup(ctx) {
  const g = ctx.el("g", {});
  const ax = motorAxes(ctx, g, {
    x: 300, y: 590, width: 1000, height: 430, xmin: 0.5, xmax: 10.5, ymin: 0.5, ymax: 1.8,
    xticks: ep10d7Dl.map((d, i) => ({ v: i + 1, t: motorDec(d.ratio, 2) })),
    yticks: [0.6, 1, 1.4, 1.8].map((v) => ({ v, t: motorDec(v, 1) })),
    xlabel: "decile of new ÷ current (its average ratio shown)", ylabel: "frequency ÷ its own test-set average",
  });
  ctx.el("line", { x1: 300, y1: ax.sy(1), x2: 1300, y2: ax.sy(1), style: "stroke: rgba(251,241,220,0.4); stroke-width: 2; stroke-dasharray: 8 6" }, g);
  ep10s7State.lines = {};
  ep10s7Series.forEach(([key, tone, label], i) => {
    const line = motorPolyline(ctx, g, ep10d7Dl.map((d, j) => [ax.sx(j + 1), ax.sy(d[key])]), tone, key === "actual" ? 6 : 5);
    if (key === "current") line.style.strokeDasharray = "12 8";
    line.style.opacity = "0";
    const legend = sceneText(ctx, g, label, 330, 180 + i * 34, { tone, cls: "scene-small" });
    legend.style.opacity = "0";
    ep10s7State.lines[key] = [line, legend];
  });
  ep10s7State.g = g;
  ep10s7State.ax = ax;
}

export const ep10Scene7 = {
  id: "ep10-s7",
  title: "Double lift",
  kind: "film",
  setup: ep10s7Setup,
  beats: [
    {
      caption: "To compare two models, sort the test policies by new prediction ÷ current prediction, and cut into deciles again. That is a double lift chart.",
      more: {
        title: "Why sort by the ratio",
        text: [
          "Two models mostly agree. What matters is where they disagree. The ratio new ÷ current is below 1 where the new model thinks a driver is safer than the current tariff does, and above 1 where it thinks the driver is riskier.",
          `Sorting by that ratio puts the strongest disagreements at the two ends: here the average ratio runs from ${motorDec(ep10d7Dl[0].ratio, 2)} in the first decile to ${motorDec(ep10d7Dl[9].ratio, 2)} in the last.`,
          "In each decile we plot three things, each divided by its own average over the whole test set so they share one scale: actual frequency, the new model's prediction, and the current tariff's.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10s7State.lines.current[1], 300);
        await sceneFadeIn(ctx, ep10s7State.lines.current[0], 600);
      },
    },
    {
      caption: "On the left the new model calls these drivers cheaper than the current tariff does; on the right, dearer. Which line does the actual experience follow?",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10s7State.lines.new[1], 300);
        await sceneFadeIn(ctx, ep10s7State.lines.new[0], 600);
        await sceneFadeIn(ctx, ep10s7State.lines.actual[1], 300);
        await sceneFadeIn(ctx, ep10s7State.lines.actual[0], 900);
      },
    },
    {
      caption: `At both ends, actual follows the new model. First decile: actual ${motorDec(ep10d7Dl[0].actual, 2)}, new ${motorDec(ep10d7Dl[0].new, 2)}, current ${motorDec(ep10d7Dl[0].current, 2)}. Last: ${motorDec(ep10d7Dl[9].actual, 2)}, ${motorDec(ep10d7Dl[9].new, 2)}, ${motorDec(ep10d7Dl[9].current, 2)}.`,
      more: {
        title: "Reading the double lift chart",
        text: [
          `The current tariff's line is nearly flat: it cannot see location, body or vehicle age, so it charges these deciles almost alike (${motorDec(ep10d7Dl[0].current, 2)} to ${motorDec(ep10d7Dl[9].current, 2)}).`,
          `The actual experience is not flat: ${motorDec(ep10d7Dl[0].actual, 2)} in the first decile and ${motorDec(ep10d7Dl[9].actual, 2)} in the last, close to the new model's ${motorDec(ep10d7Dl[0].new, 2)} and ${motorDec(ep10d7Dl[9].new, 2)}. Where the two models disagree, the drivers behave as the new model says.`,
          `The middle deciles wobble, as they should with about ${ep10d7Per} claims each. Read the ends and the overall slope, not every zig-zag.`,
        ],
      },
      run: async (ctx) => {
        const { ax, g } = { ax: ep10s7State.ax, g: ep10s7State.g };
        for (const k of [0, 9]) {
          ctx.el("circle", { cx: ax.sx(k + 1), cy: ax.sy(ep10d7Dl[k].actual), r: 26, style: "fill: none; stroke: var(--tone-prompt); stroke-width: 4" }, g);
        }
        await ctx.wait(500);
      },
    },
  ],
};
