/**
 * scenes_f.js — episode 16, decision 4 and scene 8: the learner finds age's
 * fair (Shapley) share by averaging over both orders, and sees the shares add
 * up to prediction − average; then telematics and usage-based insurance,
 * with India's 2022 pay-as-you-drive add-ons.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut, scenePill } from "../shared/scene_draw.js";
import { motorBars } from "../shared/motor_chart.js";
import { motorCar, motorCard, motorPhone } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep16F, ep16Choose } from "./ep16_world.js";
import { ep16Lattice, ep16Share } from "./scenes_e.js";

const ep16Sv = ep16F.shapley;
const ep16Tm = ep16F.telematics;
const ep16Low = ep16Tm.drivers[0];
const ep16High = ep16Tm.drivers[ep16Tm.drivers.length - 1];

/* --------------------------------------------------------- decision 4 */

const ep16d4State = { group: null, lattice: null, sum: null };
const ep16d4Options = [
  { id: "first", label: `+${motorDec(ep16Sv.age_first, 1)}`, x: 120, y: 530, width: 320, height: 90 },
  { id: "second", label: `+${motorDec(ep16Sv.age_second, 1)}`, x: 460, y: 530, width: 320, height: 90 },
  { id: "fair", label: `+${ep16Share(ep16Sv.age)}`, x: 800, y: 530, width: 320, height: 90 },
  { id: "all", label: `+${motorDec(ep16Sv.gap, 1)}`, x: 1140, y: 530, width: 320, height: 90 },
];
const ep16d4Hints = {
  first: `${motorDec(ep16Sv.age_first, 1)} is what age adds only when it comes first. That order would be favoured over the other.`,
  second: `${motorDec(ep16Sv.age_second, 1)} is what age adds only when it comes second. Count both orders equally.`,
  all: `${motorDec(ep16Sv.gap, 1)} is the whole gap. Sports adds something in both orders, so it must get a share too.`,
};

function ep16d4Setup(ctx) {
  ep16d4State.lattice = ep16Lattice(ctx, ctx.root, 100, 150);
  ep16d4State.lattice.left.style.opacity = "1";
  ep16d4State.lattice.right.style.opacity = "1";
  ep16d4State.sum = sceneText(ctx, ctx.root, `${motorDec(ep16Sv.average, 1)} + ${ep16Share(ep16Sv.age)} + ${ep16Share(ep16Sv.body)} = ${motorDec(ep16Sv.both, 1)}`, 800, 590, { anchor: "middle", size: 48, tone: "model" });
  ep16d4State.sum.style.opacity = "0";
  ep16d4State.group = ctx.el("g", {});
}

export const ep16Decision4 = {
  id: "ep16-d4",
  title: "A fair share",
  kind: "decision",
  setup: ep16d4Setup,
  beats: [
    {
      caption: "Your call. Shapley's rule: no order of adding the variables is special, so every order counts equally. What is age's fair share of this driver's prediction?",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose age's Shapley value, in claims per 1,000 car-years.",
      run: (ctx) => ep16Choose(ctx, ep16d4State.group, { prompt: "Age's fair share?", options: ep16d4Options, answer: "fair", hints: ep16d4Hints }),
    },
    {
      caption: `Age: (${motorDec(ep16Sv.age_first, 1)} + ${motorDec(ep16Sv.age_second, 1)}) ÷ 2 = ${ep16Share(ep16Sv.age)}. Sports: (${motorDec(ep16Sv.body_first, 1)} + ${motorDec(ep16Sv.body_second, 1)}) ÷ 2 = ${ep16Share(ep16Sv.body)}. Together ${ep16Share(ep16Sv.sum)} = ${motorDec(ep16Sv.both, 1)} − ${motorDec(ep16Sv.average, 1)}.`,
      more: {
        title: "Why the shares always add up",
        text: [
          `Each order climbs from ${motorDec(ep16Sv.average, 1)} to ${motorDec(ep16Sv.both, 1)}, so in each order the two steps add up to the gap, ${motorDec(ep16Sv.gap, 1)}: ${motorDec(ep16Sv.age_first, 1)} + ${motorDec(ep16Sv.body_second, 1)} and ${motorDec(ep16Sv.body_first, 1)} + ${motorDec(ep16Sv.age_second, 1)}. Averaging two sets that each add to ${motorDec(ep16Sv.gap, 1)} gives a set that adds to ${motorDec(ep16Sv.gap, 1)}.`,
          "So the prediction is explained exactly: average driver + age's share + sports' share. That is the 'additive' in SHAP.",
          "With three variables there are 3 × 2 × 1 = 6 orders; with 10, over 3.6 million. SHAP software uses shortcuts, very fast ones for trees, to get the same averages without trying every order.",
        ],
      },
      run: async (ctx) => {
        ep16d4State.group.replaceChildren();
        await sceneFadeIn(ctx, ep16d4State.sum, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 8 */

const ep16s8State = { car: null, signals: null, bars: null, india: null, close: null };

function ep16s8Setup(ctx) {
  ctx.el("rect", { x: 0, y: 470, width: 1600, height: 6, style: "fill: rgba(251,241,220,0.25)" });
  ep16s8State.car = motorCar(ctx, ctx.root, 360, 470, { body: "sedan", tone: "sky", scale: 1.2 });
  ep16s8State.signals = ctx.el("g", {});
  for (const r of [40, 70, 100]) ctx.el("path", { d: `M${360 - r * 0.7} ${300 - r * 0.7} A ${r} ${r} 0 0 1 ${360 + r * 0.7} ${300 - r * 0.7}`, style: "fill: none; stroke: var(--tone-sky); stroke-width: 5; stroke-linecap: round" }, ep16s8State.signals);
  ["Distance driven", "Speed", "Harsh braking", "Time of day"].forEach((t, i) => scenePill(ctx, ep16s8State.signals, t, 1050, 150 + i * 90, { size: 30, tone: "sky" }));
  ep16s8State.signals.style.opacity = "0";
  ep16s8State.bars = motorBars(ctx, ctx.root, {
    x: 820, y: 170, width: 520, step: 90, max: ep16High.claims,
    rows: ep16Tm.drivers.map((d) => ({ label: `${motorNum(d.km)} km`, value: d.claims, text: motorDec(d.claims, 3), tone: "claims" })),
  });
  sceneText(ctx, ep16s8State.bars.group, "expected claims a year (illustration)", 820, 110, { cls: "scene-small" });
  ep16s8State.bars.group.style.opacity = "0";
  ep16s8State.india = motorPhone(ctx, ctx.root, 1150, 330, { title: "Own-damage add-ons", figure: "", sub: "India, IRDAI, 5 July 2022" });
  ep16s8State.india.figure.style.fontSize = "34px";
  ep16s8State.india.figure.textContent = "Pay as you drive";
  sceneText(ctx, ep16s8State.india.group, "Pay how you drive", 0, 90, { anchor: "middle", size: 34 }).style.fill = "#14232B";
  sceneText(ctx, ep16s8State.india.group, `as of ${bibleFigures.as_of}`, 0, 160, { anchor: "middle", cls: "scene-small" }).style.fill = "#46505a";
  ep16s8State.india.group.style.opacity = "0";
  ep16s8State.close = motorCard(ctx, ctx.root, 330, 120, {
    width: 940, title: "New tools, the same tests", tone: "prompt", size: 28,
    lines: ["Exposure: claims per car-year, or per kilometre", "Deviance: how far the fit sits from the data", "Unseen data: does it still work next year?"],
  }).group;
  ep16s8State.close.style.opacity = "0";
}

export const ep16Scene8 = {
  id: "ep16-s8",
  title: "Telematics",
  kind: "film",
  setup: ep16s8Setup,
  beats: [
    {
      caption: "Last, a change in the data itself. Telematics records how a car is really driven, through a box in the car or a phone app: distance, speed, braking, time of day.",
      run: (ctx) => sceneFadeIn(ctx, ep16s8State.signals, 700),
    },
    {
      caption: "A GLM's factors are stand-ins: age and place hint at how someone drives. Telematics measures the driving itself, so the price can follow the driver, not the group.",
      more: {
        title: "Stand-ins and direct measures",
        text: [
          "Rohan pays more partly because drivers aged 18–24 crash more on average. But some young drivers are careful, and the tariff cannot see them.",
          "Telematics data show each driver's own habits: how far, how fast, how hard the braking, how much night driving. A careful young driver can then earn a lower price than their age band suggests.",
          "The data need care too: they arrive in huge volumes, only from customers who agree to share them, and must be turned into rating factors before any model can use them.",
        ],
      },
      run: (ctx) => ctx.animate(ep16s8State.car, [{ transform: "translate(360px, 470px) scale(1.2)" }, { transform: "translate(420px, 470px) scale(1.2)" }, { transform: "translate(360px, 470px) scale(1.2)" }], { duration: 1400, easing: "ease-in-out" }),
    },
    {
      caption: `Usage-based insurance prices from that data. Pay as you drive charges by distance: at an illustrative ${motorDec(ep16Tm.per_10k, 2)} claims per 10,000 km, ${motorNum(ep16Low.km)} km expects ${motorDec(ep16Low.claims, 3)} claims; ${motorNum(ep16High.km)} km, ${motorDec(ep16High.claims, 2)}.`,
      more: {
        title: "Exposure in kilometres",
        text: [
          "Usage-based insurance means a price that depends on how much, or how, the car is used, as measured by telematics. Pay as you drive uses distance; pay how you drive also uses the style of driving.",
          `With distance, exposure is counted in kilometres instead of car-years. Expected claims = rate × distance. Here, illustratively, ${motorDec(ep16Tm.per_10k, 2)} claims per 10,000 km: ${ep16Tm.drivers.map((d) => `${motorNum(d.km)} km is ${motorDec(d.units, 1)} × 10,000 km, so ${motorDec(d.units, 1)} × ${motorDec(ep16Tm.per_10k, 2)} = ${motorDec(d.claims, 3)}`).join("; ")}.`,
          "Everything from Frequency Street carries over: ln(kilometres) simply becomes the offset in place of ln(car-years).",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep16s8State.signals, 300);
        ep16s8State.bars.group.style.opacity = "1";
        await ep16s8State.bars.grow(900);
      },
    },
    {
      caption: `In India, an IRDAI circular of 5 July 2022 allowed pay-as-you-drive and pay-how-you-drive add-ons to own-damage cover (as of ${bibleFigures.as_of}).`,
      more: "IRDAI is India's insurance regulator. Its circular \"Introduction of new add-ons in Motor Insurance\", dated 5 July 2022, allows insurers to offer Pay As You Drive and Pay How You Drive as add-ons to own-damage cover. Third-party premiums are still set centrally, so these add-ons change only the own-damage part of the price. This is stated as of the date shown; rules change, so check the current position before relying on it.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep16s8State.bars.group, 300);
        await sceneFadeIn(ctx, ep16s8State.india.group, 600);
      },
    },
    {
      caption: "Every new tool here still needs exposure, deviance and a test on unseen data. One station remains: the Crash Museum, where the classic mistakes are on show.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep16s8State.india.group, 300);
        await sceneFadeOut(ctx, ep16s8State.car, 300);
        await sceneFadeIn(ctx, ep16s8State.close, 600);
      },
    },
  ],
};
