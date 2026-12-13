/**
 * scenes_d.js — episode 11, scene 5: aliasing and multicollinearity (body
 * type against value band in the Small Motor Book), the correlation
 * coefficient in plain words, and identical columns no fit can separate.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { bibleFigures } from "../bible/figures.js";
import { ep11Fig } from "./ep11_world.js";

const ep11Mix = bibleFigures.small.body_value_mix;
const ep11Al = ep11Fig.aliasing;
const ep11Bands = [["under_15k", "under €15k", "sky"], ["15k-40k", "€15k-40k", "premium"], ["over_40k", "over €40k", "cost"]];

/* ------------------------------------------------------------ scene 5 */

const ep11s5State = { stack: null, scale: null, marker: null, venn: null, twins: null };

function ep11s5Setup(ctx) {
  const st = ctx.el("g", {});
  Object.keys(ep11Mix).forEach((body, i) => {
    const y = 170 + i * 90;
    sceneText(ctx, st, body, 340, y + 34, { anchor: "end" });
    let x = 360;
    for (const [key, , tone] of ep11Bands) {
      const w = ep11Mix[body][key] * 900;
      ctx.el("rect", { x, y, width: w, height: 52, style: `fill: var(--tone-${tone})` }, st);
      if (w > 90) sceneText(ctx, st, motorPct(ep11Mix[body][key], 1), x + w / 2, y + 35, { anchor: "middle", cls: "scene-small" }).style.fill = "#14232B";
      x += w;
    }
  });
  ep11Bands.forEach(([, label, tone], i) => {
    ctx.el("rect", { x: 380 + i * 300, y: 548, width: 30, height: 24, rx: 5, style: `fill: var(--tone-${tone})` }, st);
    sceneText(ctx, st, label, 422 + i * 300, 568, { cls: "scene-small" });
  });
  ep11s5State.stack = st;
  const sc = ctx.el("g", {});
  const sx = (v) => 800 + v * 500;
  ctx.el("line", { x1: sx(-1), y1: 330, x2: sx(1), y2: 330, style: "stroke: rgba(251,241,220,0.6); stroke-width: 4" }, sc);
  for (const [v, t, d] of [[-1, "−1", "one up, other down"], [0, "0", "no link"], [1, "+1", "always together"]]) {
    ctx.el("line", { x1: sx(v), y1: 314, x2: sx(v), y2: 346, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, sc);
    sceneText(ctx, sc, t, sx(v), 390, { anchor: "middle" });
    sceneText(ctx, sc, d, sx(v), 424, { anchor: "middle", cls: "scene-small", tone: "muted" });
  }
  ep11s5State.marker = ctx.el("g", { transform: `translate(${sx(ep11Al.corr_sports_over40k)} 0)` }, sc);
  ctx.el("circle", { cx: 0, cy: 330, r: 16, style: "fill: var(--tone-model)" }, ep11s5State.marker);
  sceneText(ctx, ep11s5State.marker, `sports and over €40k: ${motorDec(ep11Al.corr_sports_over40k, 2)}`, 0, 280, { anchor: "middle", tone: "model" });
  ep11s5State.scale = sc;
  const vn = ctx.el("g", {});
  ctx.el("circle", { cx: 680, cy: 340, r: 170, style: "fill: rgba(255,122,89,0.35); stroke: var(--tone-claims); stroke-width: 3" }, vn);
  ctx.el("circle", { cx: 900, cy: 340, r: 230, style: "fill: rgba(255,194,61,0.25); stroke: var(--tone-cost); stroke-width: 3" }, vn);
  sceneText(ctx, vn, `Sports: ${motorNum(ep11Al.sports_cars)}`, 520, 120, { anchor: "middle", tone: "claims" });
  sceneText(ctx, vn, `Over €40k: ${motorNum(ep11Al.over40k_cars)}`, 1050, 92, { anchor: "middle", tone: "cost" });
  sceneText(ctx, vn, motorNum(ep11Al.sports_over40k), 755, 330, { anchor: "middle", size: 40 });
  sceneText(ctx, vn, "both", 755, 368, { anchor: "middle", cls: "scene-small" });
  ep11s5State.venn = vn;
  const pattern = [1, 0, 0, 1, 0, 1];
  ep11s5State.twins = motorTable(ctx, ctx.root, {
    x: 520, y: 170, widths: [200, 180, 220], rowHeight: 62, size: 28, tones: [null, "claims", "cost"],
    header: ["Policy", "sports", "over €40k"], rows: pattern.map((v, i) => [`Car ${i + 1}`, String(v), String(v)]),
  }).group;
  sceneText(ctx, ep11s5State.twins, "Same numbers in both columns: the software drops one and calls it aliased", 800, 600, { anchor: "middle", tone: "muted" });
  for (const n of [st, sc, vn, ep11s5State.twins]) n.style.opacity = "0";
}

export const ep11Scene5 = {
  id: "ep11-s5",
  title: "Two factors, one story",
  kind: "film",
  setup: ep11s5Setup,
  beats: [
    {
      caption: `Two factors can tell the same story. In the Small Motor Book ${motorPct(ep11Mix.sports.over_40k, 1)} of sports cars are worth over €40k; only ${motorPct(ep11Mix.hatchback.over_40k, 1)} of hatchbacks are.`,
      run: (ctx) => sceneFadeIn(ctx, ep11s5State.stack, 700),
    },
    {
      caption: `The correlation coefficient measures how two columns move together, from −1 through 0 to +1. The sports dummy and the over-€40k dummy score ${motorDec(ep11Al.corr_sports_over40k, 2)}.`,
      more: {
        title: "Correlation in plain words",
        text: [
          "Take two columns of numbers, one value per car. If big values in one tend to come with big values in the other, the correlation is positive; if big comes with small, it is negative; if there is no pattern, it is near 0.",
          "The recipe: subtract each column's average, multiply the two differences car by car, average those products, then divide by the two standard deviations. Dividing keeps the answer between −1 and +1, whatever the units.",
          `Here each column is a dummy (1 or 0). ${motorNum(ep11Al.sports_over40k)} of the ${motorNum(ep11Al.sports_cars)} sports cars are over €40k, so the columns often agree, but most over-€40k cars (${motorPct(1 - ep11Al.share_of_over40k_that_are_sports, 1)}) are not sports cars. Result: ${motorDec(ep11Al.corr_sports_over40k, 2)}, a clear but partial link.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s5State.stack, 300);
        await sceneFadeIn(ctx, ep11s5State.scale, 400);
        await ctx.animate(ep11s5State.marker, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
      },
    },
    {
      caption: "When two columns overlap heavily, the model struggles to split an effect between them. Standard errors widen and relativities swing. That is multicollinearity.",
      more: {
        title: "Why overlap makes estimates wobble",
        text: [
          `If expensive cars and sports cars were always the same cars, a high claim cost could be credited to either. The only evidence that separates them comes from the cars in one circle but not the other: here ${motorNum(ep11Al.sports_cars - ep11Al.sports_over40k)} sports cars under €40k and ${motorNum(ep11Al.over40k_cars - ep11Al.sports_over40k)} other cars over €40k.`,
          "The fewer such cars, the less information, and the wider the standard errors. A small change in the data can then move one relativity up and the other down, while their product, the price for a car in both, hardly changes.",
          "Signs to look for: wide intervals, relativities that change a lot when a factor is added or removed, and correlations near +1 or −1.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s5State.scale, 300);
        await sceneFadeIn(ctx, ep11s5State.venn, 600);
      },
    },
    {
      caption: "If the overlap were perfect, every sports car over €40k and no other car, the two columns would be identical. No fit can separate them. That is aliasing.",
      more: {
        title: "Aliasing",
        text: [
          "Two columns are aliased when one can be made exactly from others. Identical columns are the simplest case; another is a full set of dummies for every level plus an intercept, which is why each factor keeps one base level.",
          "With aliased columns there is no single best answer: raise one coefficient, lower the other by the same amount, and every fitted value stays the same. The fitting software either stops with an error or drops one column and reports it as aliased.",
          "The fix is a decision, not a calculation: keep one of the two factors, or combine them into one.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s5State.venn, 300);
        await sceneFadeIn(ctx, ep11s5State.twins, 600);
      },
    },
  ],
};
