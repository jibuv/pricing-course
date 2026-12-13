/**
 * scenes_a.js — episode 12, scenes 1–2: arriving at the Desert Crossing,
 * where injury claims are rare (150 against 1,821 property-damage claims),
 * and the two signs of thin data: few claims per level, and ranges wider
 * than the effects they measure.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorNum, motorPct, motorDec } from "../shared/motor_format.js";
import { ep12Exposure, ep12Thin, ep12Keys, ep12Names, ep12Rel, ep12Desert, ep12Dots, ep12Chart, ep12RangeMark } from "./ep12_world.js";


/* ------------------------------------------------------------ scene 1 */

const ep12s1State = { desert: null, car: null, pd: null, bi: null, bar: null };

function ep12s1Setup(ctx) {
  ep12s1State.desert = ep12Desert(ctx, ctx.root);
  ep12s1State.car = motorCar(ctx, ctx.root, 300, 560, { body: "sedan", tone: "sky", scale: 0.8 });
  const sign = ctx.el("g", {});
  ctx.el("rect", { x: 100, y: 80, width: 460, height: 86, rx: 14, style: "fill: var(--tone-cost)" }, sign);
  ctx.el("rect", { x: 322, y: 166, width: 16, height: 270, style: "fill: rgba(251,241,220,0.6)" }, sign);
  sceneText(ctx, sign, "The Desert Crossing", 330, 136, { anchor: "middle", size: 40 }).style.fill = "#2E2618";
  ep12s1State.pd = ctx.el("g", {});
  ctx.el("rect", { x: 70, y: 40, width: 1460, height: 620, rx: 24, style: "fill: rgba(30,22,8,0.88)" }, ep12s1State.pd);
  sceneText(ctx, ep12s1State.pd, `Property damage: ${motorNum(ep12Thin.pd_claims)} claims`, 140, 110, { tone: "sky", size: 32 });
  ep12Dots(ctx, ep12s1State.pd, { x: 140, y: 140, n: ep12Thin.pd_claims, cols: 76, size: 9, gap: 3, tone: "sky" });
  ep12s1State.bi = ctx.el("g", {}, ep12s1State.pd);
  sceneText(ctx, ep12s1State.bi, `Bodily injury: ${ep12Thin.bi_claims} claims`, 140, 480, { tone: "claims", size: 32 });
  ep12Dots(ctx, ep12s1State.bi, { x: 140, y: 510, n: ep12Thin.bi_claims, cols: 76, size: 9, gap: 3, tone: "claims" });
  ep12s1State.bar = ctx.el("g", {}, ep12s1State.pd);
  const x0 = 1100;
  ctx.el("rect", { x: x0, y: 160, width: 60, height: 440, rx: 8, style: "fill: rgba(255,255,255,0.08)" }, ep12s1State.bar);
  const h = (ep12Thin.bi_claims / ep12Thin.full) * 440;
  ctx.el("rect", { x: x0, y: 600 - h, width: 60, height: h, rx: 8, style: "fill: var(--tone-claims)" }, ep12s1State.bar);
  sceneText(ctx, ep12s1State.bar, `${motorNum(ep12Thin.full)} needed`, x0 + 80, 172, { cls: "scene-small", tone: "prompt" });
  sceneText(ctx, ep12s1State.bar, `${ep12Thin.bi_claims} held`, x0 + 80, 600 - h + 10, { cls: "scene-small", tone: "claims" });
  for (const n of [ep12s1State.pd, ep12s1State.bi, ep12s1State.bar]) n.style.opacity = "0";
}

export const ep12Scene1 = {
  id: "ep12-s1",
  title: "The Desert Crossing",
  kind: "film",
  setup: ep12s1Setup,
  beats: [
    {
      caption: "The Desert Crossing: long, empty roads where serious crashes are rare. Here we price third-party bodily injury, the cost of hurting someone else.",
      more: {
        title: "What bodily injury covers",
        text: [
          "Third-party bodily injury pays for harm the insured driver causes to other people: medical care, rehabilitation, lost income, and compensation when someone is killed or disabled.",
          "Such claims are rare, because most crashes only bend metal. But when they happen they can be enormous, because a person's care and lost earnings have no natural ceiling the way a car's value does.",
          "In India, third-party liability for death and bodily injury has no upper limit (as of 2026-12). That makes this peril both thin and heavy-tailed: few claims, and some of them very large.",
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep12s1State.car, [{ transform: "translate(-200px, 560px) scale(0.8)" }, { transform: "translate(300px, 560px) scale(0.8)" }], { duration: 1200, easing: "ease-out" });
      },
    },
    {
      caption: `The Small Motor Book holds ${motorNum(ep12Thin.pd_claims)} property-damage claims but only ${ep12Thin.bi_claims} bodily-injury claims, over the same ${motorNum(Math.round(ep12Exposure))} car-years. Each square is one claim.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep12s1State.pd, 600);
        await sceneFadeIn(ctx, ep12s1State.bi, 500);
      },
    },
    {
      caption: `Full credibility needs ${motorNum(ep12Thin.full)} claims, as the Tuning Shop showed. ${ep12Thin.bi_claims} is only ${motorPct(ep12Thin.share_of_full, 1)} of that. This is thin data.`,
      more: {
        title: "Thin data",
        text: [
          `Thin data means too few claims to measure each effect reliably. At the Tuning Shop we found that about ${motorNum(ep12Thin.full)} claims are needed before an estimate is within 5% of the truth nine times in ten: 1.645√N ≤ 0.05N gives N ≥ (1.645 ÷ 0.05)² ≈ ${motorNum(ep12Thin.full)}.`,
          `The whole book has ${ep12Thin.bi_claims} injury claims: ${ep12Thin.bi_claims} ÷ ${motorNum(ep12Thin.full)} = ${motorPct(ep12Thin.share_of_full, 1)} of the standard. And a model does not use them all at once: each level of each factor has only its own share. The smallest level here has just ${ep12Thin.claims_per_level_min}.`,
          "Thin is about the number of claims, not the number of policies. Fifty thousand policies can still be thin data for a peril that rarely happens.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep12s1State.bar, 600),
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep12s2State = { table: null, chart: null, marks: [] };

function ep12s2Setup(ctx) {
  const rows = ep12Thin.levels.map((l) => [ep12Names[l.key] + (l.base ? " (base)" : ""), motorNum(l.exposure), String(l.bi_claims), motorNum(l.pd_claims)]);
  ep12s2State.table = motorTable(ctx, ctx.root, {
    x: 290, y: 110, widths: [380, 280, 250, 250], rowHeight: 64, size: 28,
    header: ["Level", "Car-years", "Injury claims", "Property claims"], rows, tones: [null, "exposure", "claims", "sky"],
  }).group;
  ep12s2State.table.style.opacity = "0";
  ep12s2State.chart = ctx.el("g", {});
  const chart = ep12Chart(ctx, ep12s2State.chart, { x: 400, y: 130, width: 760, step: 92, lo: 0.4, hi: 3.4, ticks: [0.5, 1, 1.5, 2, 2.5, 3], keys: ep12Keys });
  ep12s2State.marks = ep12Keys.map((k, i) => {
    const r = ep12Thin.direct[k];
    const g = ep12RangeMark(ctx, ep12s2State.chart, chart, chart.ys[i], r, "claims");
    sceneText(ctx, g, `${ep12Rel(r.fitted)} (${ep12Rel(r.low)} to ${ep12Rel(r.high)})`, chart.sx(3.4) + 20, chart.ys[i] + 8, { cls: "scene-small", tone: "claims" });
    return g;
  });
  sceneText(ctx, ep12s2State.chart, "The book's own injury model: relativities and ranges", 800, 56, { anchor: "middle", size: 30 });
  ep12s2State.chart.style.opacity = "0";
}

const ep12Metro = ep12Thin.direct["location=metro"];
const ep12Sixty = ep12Thin.levels.find((l) => l.key === "driver_age=60+");

export const ep12Scene2 = {
  id: "ep12-s2",
  title: "Spotting thin data",
  kind: "film",
  setup: ep12s2Setup,
  beats: [
    {
      caption: `Sign one: few claims per level. Drivers aged 60+ have ${ep12Sixty.bi_claims} injury claims, against ${ep12Sixty.pd_claims} for property damage. A few dozen claims cannot pin down a relativity.`,
      run: (ctx) => sceneFadeIn(ctx, ep12s2State.table, 600),
    },
    {
      caption: `Sign two: ranges wider than the effects. The book's own injury model puts metro at ${ep12Rel(ep12Metro.fitted)}, but its range runs from ${ep12Rel(ep12Metro.low)} to ${ep12Rel(ep12Metro.high)}.`,
      more: {
        title: "Reading the direct injury model",
        text: [
          `This is a Poisson GLM fitted directly to the ${ep12Thin.bi_claims} injury claims, with driver age and location as factors and ln(exposure) as the offset, exactly like the frequency model at Frequency Street.`,
          `Metro's fitted ${ep12Rel(ep12Metro.fitted)} says ${ep12Metro.effect_pct}% more injury claims than other urban areas. But the range of plausible values runs from ${ep12Rel(ep12Metro.low)} to ${ep12Rel(ep12Metro.high)}: from ${-ep12Metro.low_pct}% fewer to ${ep12Metro.high_pct}% more. The range is ${motorDec(ep12Metro.high - ep12Metro.low, 3)} wide, ${motorDec((ep12Metro.high - ep12Metro.low) / (ep12Metro.fitted - 1), 1)} times the ${motorDec(ep12Metro.fitted - 1, 2)} effect it measures.`,
          `${ep12Thin.direct_contain_one} of the ${ep12Thin.count} ranges include 1, so the data cannot even say which way those levels go. The property-damage model, fitted to ${motorNum(ep12Thin.pd_claims)} claims, puts metro between ${ep12Rel(ep12Metro.pd_low)} and ${ep12Rel(ep12Metro.pd_high)}: far narrower.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s2State.table, 300);
        await sceneFadeIn(ctx, ep12s2State.chart, 600);
      },
    },
  ],
};
