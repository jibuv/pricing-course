/**
 * scenes_c.js — episode 15, scenes 4–5: how many years a capped price takes
 * to reach its target, worked with logs; then the rules in two markets, India
 * and the UAE, as of 2026-12 (design/market-facts.md).
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorEur, motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fFrac } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep15Years, ep15Mkt } from "./ep15_world.js";

/* ------------------------------------------------------------ scene 4 */

const ep15s4State = { steps: [], formula: null, nums: null };
const ep15s4W = ["w-n", "w-eq", "w-l", "w-frac", "w-r"];
const ep15s4N = ["n-l", "n-frac", "n-r", "n-eq1", "n-l2", "n-frac2", "n-r2", "n-eq2", "n-l3", "n-q", "n-r3", "n-eq3", "n-ans"];
const ep15Y = ep15Years;

function ep15s4Setup(ctx) {
  const ax = motorAxes(ctx, ctx.root, {
    x: 300, y: 420, width: 1000, height: 300, xmin: 0, xmax: 3.4, ymin: 480, ymax: 660,
    xticks: [0, 1, 2, 3].map((v) => ({ v, t: v === 0 ? "now" : `year ${v}` })),
    yticks: [500, 550, 600, 650].map((v) => ({ v, t: motorEur(v) })), ylabel: "young sports drivers' price",
  });
  ctx.el("line", { x1: ax.sx(0), y1: ax.sy(ep15Y.new), x2: ax.sx(3.4), y2: ax.sy(ep15Y.new), style: "stroke: var(--tone-model); stroke-width: 3; stroke-dasharray: 12 8" });
  sceneText(ctx, ctx.root, `target ${motorEur(ep15Y.new, 2)}`, ax.sx(3.4), ax.sy(ep15Y.new) - 14, { anchor: "end", cls: "scene-small", tone: "model" });
  ep15s4State.steps = ep15Y.path.map((v, i) => {
    const g = ctx.el("g", {});
    if (i > 0) motorPolyline(ctx, g, [[ax.sx(i - 1), ax.sy(ep15Y.path[i - 1])], [ax.sx(i), ax.sy(ep15Y.path[i - 1])], [ax.sx(i), ax.sy(v)]], "premium", 5);
    ctx.el("circle", { cx: ax.sx(i), cy: ax.sy(v), r: 10, style: "fill: var(--tone-premium)" }, g);
    sceneText(ctx, g, motorEur(v, 2), ax.sx(i) + 16, ax.sy(v) + 34, { cls: "scene-small", tone: "premium" });
    g.style.opacity = "0";
    return g;
  });
  ep15s4State.formula = formulaDraw(ctx, fRow([
    fText("n", { id: "w-n", tone: "sun" }), fOp("=", { id: "w-eq" }), fText("⌈", { id: "w-l" }),
    fFrac(fText("ln(target ÷ old)", { tone: "model" }), fText("ln(1 + c)", { tone: "premium" }), { id: "w-frac" }), fText("⌉", { id: "w-r" }),
  ]), { x: 800, y: 535, size: 36, align: "centre" });
  ep15s4State.nums = formulaDraw(ctx, fRow([
    fText("⌈", { id: "n-l" }), fFrac(fText(`ln(${motorDec(ep15Y.ratio, 4)})`, { tone: "model" }), fText(`ln(${motorDec(1 + ep15Y.c, 2)})`, { tone: "premium" }), { id: "n-frac" }), fText("⌉", { id: "n-r" }),
    fOp("=", { id: "n-eq1" }), fText("⌈", { id: "n-l2" }), fFrac(fNum(motorDec(ep15Y.ln_ratio, 4), { tone: "model" }), fNum(motorDec(ep15Y.ln_step, 4), { tone: "premium" }), { id: "n-frac2" }), fText("⌉", { id: "n-r2" }),
    fOp("=", { id: "n-eq2" }), fText("⌈", { id: "n-l3" }), fNum(motorDec(ep15Y.quotient, 3), { id: "n-q" }), fText("⌉", { id: "n-r3" }),
    fOp("=", { id: "n-eq3" }), fNum(String(ep15Y.years), { id: "n-ans", tone: "sun" }),
  ]), { x: 800, y: 640, size: 34, align: "centre" });
  formulaHide(ep15s4State.formula, ep15s4W);
  formulaHide(ep15s4State.nums, ep15s4N);
}

export const ep15Scene4 = {
  id: "ep15-s4",
  title: "Years to the target",
  kind: "film",
  setup: ep15s4Setup,
  beats: [
    {
      caption: `A cap delays a price; it does not cancel it. Young sports drivers: ${motorEur(ep15Y.old)} now, target ${motorEur(ep15Y.new, 2)}, rising at most ${motorPct(ep15Y.c, 0)} a year.`,
      run: async (ctx) => {
        for (const g of ep15s4State.steps) await sceneFadeIn(ctx, g, 400);
      },
    },
    {
      caption: "Each year multiplies the price by at most 1 + c. How many years n until it reaches the target? Count with logs, then round up.",
      more: {
        title: "Where the formula comes from",
        text: [
          "After n capped years the price is old × (1 + c)^n. We want the first n with old × (1 + c)^n ≥ target.",
          "Divide both sides by old: (1 + c)^n ≥ target ÷ old. Take the natural logarithm of both sides; a power comes down in front: n × ln(1 + c) ≥ ln(target ÷ old).",
          "Divide by ln(1 + c), which is positive: n ≥ ln(target ÷ old) ÷ ln(1 + c). Years are whole numbers, so take the next whole number up. The brackets ⌈ ⌉ mean exactly that: round up.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep15s4State.formula, ep15s4W, { each: 300 }),
    },
    {
      caption: `${motorDec(ep15Y.ln_ratio, 4)} ÷ ${motorDec(ep15Y.ln_step, 4)} = ${motorDec(ep15Y.quotient, 3)}: two full rises are not enough, so it takes ${ep15Y.years} years. The third rise stops at the target.`,
      more: {
        title: "The arithmetic, step by step",
        text: [
          `Target ÷ old = ${motorDec(ep15Y.new, 2)} ÷ ${motorDec(ep15Y.old, 0)} = ${motorDec(ep15Y.ratio, 4)}. ln(${motorDec(ep15Y.ratio, 4)}) = ${motorDec(ep15Y.ln_ratio, 4)} and ln(${motorDec(1 + ep15Y.c, 2)}) = ${motorDec(ep15Y.ln_step, 4)}.`,
          `${motorDec(ep15Y.ln_ratio, 4)} ÷ ${motorDec(ep15Y.ln_step, 4)} = ${motorDec(ep15Y.quotient, 3)}. Rounded up: ${ep15Y.years} years.`,
          `Check on the staircase: ${motorDec(ep15Y.path[0], 0)} × 1.10 = ${motorDec(ep15Y.path[1], 2)}; × 1.10 = ${motorDec(ep15Y.path[2], 2)}, still short of ${motorDec(ep15Y.new, 2)}. A third rise would reach ${motorDec(ep15Y.path[2] * 1.1, 2)}, but the clamp stops it at the target, ${motorEur(ep15Y.new, 2)}.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep15s4State.nums, ep15s4N, { each: 160 }),
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep15s5State = { filing: null, india: null, marks: [], uae: null, uaeMarks: [] };
const ep15In = ep15Mkt.india;
const ep15Ae = ep15Mkt.uae;

/** A milestone on a timeline: a dot, a year and up to two lines of text. */
function ep15s5Mark(ctx, parent, x, y, year, lines, tone, up) {
  const g = ctx.el("g", {}, parent);
  ctx.el("circle", { cx: x, cy: y, r: 14, style: `fill: var(--tone-${tone})` }, g);
  const dy = up ? -1 : 1;
  ctx.el("line", { x1: x, y1: y + dy * 16, x2: x, y2: y + dy * 48, style: `stroke: var(--tone-${tone}); stroke-width: 3` }, g);
  const base = up ? y - 150 : y + 84;
  sceneText(ctx, g, year, x, base, { anchor: "middle", size: 30, tone });
  lines.forEach((t, i) => sceneText(ctx, g, t, x, base + 34 + i * 30, { anchor: "middle", cls: "scene-small" }));
  g.style.opacity = "0";
  return g;
}

function ep15s5Setup(ctx) {
  sceneText(ctx, ctx.root, `As of ${ep15Mkt.as_of}`, 1540, 50, { anchor: "end", cls: "scene-small", tone: "sun" });
  ep15s5State.filing = motorCard(ctx, ctx.root, 400, 200, {
    width: 800, title: "A rate filing", tone: "sun", size: 30,
    lines: ["The insurer sends the regulator its new rates", "and the reasoning and data behind them", "before (or as) the tariff is used"],
  }).group;
  ep15s5State.filing.style.opacity = "0";
  ep15s5State.india = ctx.el("g", {});
  sceneText(ctx, ep15s5State.india, "India · regulator: IRDAI", 120, 90, { size: 32, tone: "premium" });
  ctx.el("line", { x1: 160, y1: 330, x2: 1460, y2: 330, style: "stroke: rgba(251,241,220,0.5); stroke-width: 4" }, ep15s5State.india);
  ep15s5State.marks = [
    ep15s5Mark(ctx, ep15s5State.india, 300, 330, String(ep15In.detariffed_year), ["tariffs withdrawn:", "own damage detariffed"], "premium", true),
    ep15s5Mark(ctx, ep15s5State.india, 560, 330, String(ep15In.od_freedom_year), ["full own-damage", "pricing freedom"], "premium", false),
    ep15s5Mark(ctx, ep15s5State.india, 780, 330, String(ep15In.iib_year), ["IIB set up:", "industry data"], "exposure", true),
    ep15s5Mark(ctx, ep15s5State.india, 1200, 330, ep15In.tp_since, ["third party notified by", "MoRTH, with IRDAI"], "claims", true),
    ep15s5Mark(ctx, ep15s5State.india, 1200, 330, ep15In.addon_month, ["pay-as-you-drive add-ons", "to own damage allowed"], "model", false),
  ];
  ep15s5State.india.style.opacity = "0";
  ep15s5State.uae = ctx.el("g", {});
  sceneText(ctx, ep15s5State.uae, "UAE · regulator: Central Bank of the UAE", 120, 90, { size: 32, tone: "premium" });
  const ux = (yr) => 260 + ((yr - 2015) / 6) * 1080;
  ctx.el("line", { x1: 200, y1: 330, x2: 1460, y2: 330, style: "stroke: rgba(251,241,220,0.5); stroke-width: 4" }, ep15s5State.uae);
  ep15s5State.uaeMarks = [
    ep15s5Mark(ctx, ep15s5State.uae, ux(ep15Ae.decision_year), 330, String(ep15Ae.decision_year), [`Decision No. ${ep15Ae.decision}: premium limits`, `(in force ${ep15Ae.in_force})`], "sun", false),
    ep15s5Mark(ctx, ep15s5State.uae, ux(ep15Ae.merger_year), 330, String(ep15Ae.merger_year), ["Insurance Authority merged", "into the Central Bank"], "premium", true),
  ];
  const band = ctx.el("g", {}, ep15s5State.uae);
  ctx.el("rect", { x: 300, y: 560, width: 1000, height: 70, rx: 35, style: "fill: var(--tone-sun); fill-opacity: 0.22; stroke: var(--tone-sun); stroke-width: 3" }, band);
  sceneText(ctx, band, `minimum AED ${motorNum(ep15Ae.saloon_min_aed)}`, 330, 606, { size: 28, tone: "sun" });
  sceneText(ctx, band, `maximum ${motorPct(ep15Ae.saloon_max_pct, 0)} of the car's value`, 1270, 606, { anchor: "end", size: 28, tone: "sun" });
  sceneText(ctx, band, "Saloon, comprehensive cover: reported limits (secondary sources, partly verified)", 800, 540, { anchor: "middle", cls: "scene-small" });
  band.style.opacity = "0";
  ep15s5State.band = band;
  ep15s5State.uae.style.opacity = "0";
}

export const ep15Scene5 = {
  id: "ep15-s5",
  title: "The rules in two markets",
  kind: "film",
  setup: ep15s5Setup,
  beats: [
    {
      caption: "Every market has a regulator. In many, an insurer must send its new rates, with the reasoning behind them, to the regulator: a rate filing.",
      more: {
        title: "Rate filings",
        text: [
          "A rate filing is the pack an insurer sends a regulator about its prices: the rates themselves, the data and models behind them, and often the expected effect on customers, such as the dislocation.",
          "What must be filed, and whether the regulator approves before use or only reviews afterwards, differs from market to market. The rest of this page looks at two markets this course cares about, India and the UAE.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15s5State.filing, 500),
    },
    {
      caption: `India: motor tariffs were withdrawn from January ${ep15In.detariffed_year}. Own damage became detariffed: each insurer sets its own price, with full freedom from ${ep15In.od_freedom_year}.`,
      more: {
        title: "Detariffed",
        text: [
          "Detariffed means the regulator no longer publishes one tariff that every insurer must charge. Before 2007, Indian motor prices followed a set tariff.",
          `From January ${ep15In.detariffed_year} motor tariffs were withdrawn, and full own-damage pricing freedom followed in ${ep15In.od_freedom_year}. That is why an Indian insurer needs its own frequency and severity models for own damage, the kind built in this course.`,
          `Facts as of ${ep15Mkt.as_of}. Source: CAG Report 15 of 2007-08, chapter 2.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep15s5State.filing, 300);
        await sceneFadeIn(ctx, ep15s5State.india, 300);
        await sceneFadeIn(ctx, ep15s5State.marks[0], 400);
        await sceneFadeIn(ctx, ep15s5State.marks[1], 400);
      },
    },
    {
      caption: `Third-party premiums are still set centrally: since ${ep15In.tp_since} by the Ministry of Road Transport and Highways, with IRDAI. Industry data from the IIB, set up in ${ep15In.iib_year}, feeds that pricing.`,
      more: {
        title: "Third party in India",
        text: [
          `Third-party premiums are notified centrally: since ${ep15In.tp_since} by the Ministry of Road Transport and Highways (MoRTH) in consultation with IRDAI (MoRTH GSR 394(E), 25 May 2022, as reported by Business Today).`,
          `The Insurance Information Bureau of India (IIB) was set up under IRDA in ${ep15In.iib_year}. It collects industry data, including motor, used for third-party pricing. So for third party an Indian insurer does not set its own price; for own damage it does.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15s5State.marks[2], 400);
        await sceneFadeIn(ctx, ep15s5State.marks[3], 400);
      },
    },
    {
      caption: `Since ${ep15In.addon_month}, IRDAI allows pay-as-you-drive and pay-how-you-drive add-ons to own-damage cover: prices that follow how much, and how, the car is driven.`,
      more: `IRDAI's circular of ${ep15In.addon_date}, "Introduction of new add-ons in Motor Insurance", allows Pay As You Drive and Pay How You Drive add-ons to own-damage cover. They need data from the car or a phone, which the Research Lab returns to. As of ${ep15Mkt.as_of}.`,
      run: (ctx) => sceneFadeIn(ctx, ep15s5State.marks[4], 400),
    },
    {
      caption: `The UAE: motor insurance is regulated by the Central Bank of the UAE, since the Insurance Authority was merged into it in ${ep15Ae.merger_year}.`,
      more: `${ep15Ae.decree} merged the Insurance Authority into the Central Bank of the UAE (CBUAE). Rules the Insurance Authority made earlier, such as the motor decisions of 2016, are part of what the Central Bank now oversees. As of ${ep15Mkt.as_of}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep15s5State.india, 300);
        await sceneFadeIn(ctx, ep15s5State.uae, 300);
        for (const m of ep15s5State.uaeMarks) await sceneFadeIn(ctx, m, 400);
      },
    },
    {
      caption: `Decision No. ${ep15Ae.decision} of ${ep15Ae.decision_year} set premium limits. For a saloon's comprehensive cover, reported: a minimum of AED ${motorNum(ep15Ae.saloon_min_aed)}, a maximum of ${motorPct(ep15Ae.saloon_max_pct, 0)} of its value. A premium band.`,
      more: {
        title: "A premium band",
        text: [
          "A premium band is a floor and a cap set by a regulator: the price charged must lie between them, whatever the insurer's model says.",
          `Insurance Authority Board Decision No. ${ep15Ae.decision} of ${ep15Ae.decision_year} (motor tariffs, from ${ep15Ae.in_force}; the unified policy wording is Decision No. ${ep15Ae.wording_decision} of ${ep15Ae.decision_year}). As reported by secondary sources, and only partly verified: comprehensive cover, saloon, minimum AED ${motorNum(ep15Ae.saloon_min_aed)} and maximum ${motorPct(ep15Ae.saloon_max_pct, 0)} of vehicle value; SUV, minimum AED ${motorNum(ep15Ae.suv_min_aed)} and maximum ${motorPct(ep15Ae.suv_max_pct, 0)}; third party, 4-cylinder saloon, AED ${motorNum(ep15Ae.tp_min_aed)} to AED ${motorNum(ep15Ae.tp_max_aed)}.`,
          `Treat these figures as an illustration of how a band works, as of ${ep15Mkt.as_of}, and check the current rules before using them.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15s5State.band, 500),
    },
  ],
};
