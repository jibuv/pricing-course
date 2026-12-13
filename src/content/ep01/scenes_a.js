/**
 * scenes_a.js — episode 1, scenes 1–2 and decision 1: Rohan's quote, a crowd
 * of 1,000 drivers whose claims are shared out, and the learner's first call.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCar, motorPerson, motorPhone } from "../shared/motor_objects.js";
import { motorEur, motorNum } from "../shared/motor_format.js";

const ep01Rohan = bibleFigures.rohan;
const ep01Crowd = bibleFigures.ep01.crowd;

/* ------------------------------------------------------------ scene 1 */

const ep01s1State = { car: null, person: null, phone: null, road: null };

function ep01s1Setup(ctx) {
  ctx.el("rect", { x: 0, y: 560, width: 1600, height: 6, style: "fill: rgba(251,241,220,0.25)" });
  ep01s1State.car = motorCar(ctx, ctx.root, 560, 560, { body: "sports", tone: "claims", scale: 1.5 });
  ep01s1State.person = motorPerson(ctx, ctx.root, 260, 560, { tone: "paper", scale: 1.1, label: "Rohan, 22" });
  ep01s1State.phone = motorPhone(ctx, ctx.root, 1180, 330, { title: "Car insurance, 1 year", figure: "", sub: "Comprehensive cover" });
  ep01s1State.road = ctx.el("g", {});
  for (const node of [ep01s1State.car, ep01s1State.person, ep01s1State.phone.group]) node.style.opacity = "0";
}

async function ep01s1Road(ctx) {
  const g = ep01s1State.road;
  for (const node of [ep01s1State.car, ep01s1State.person, ep01s1State.phone.group]) node.style.opacity = "0";
  const xs = [140, 300, 460, 620, 780, 940, 1100, 1260, 1420];
  ctx.el("line", { x1: 120, y1: 330, x2: 1460, y2: 330, style: "stroke: rgba(251,241,220,0.4); stroke-width: 8; stroke-linecap: round" }, g);
  xs.forEach((x, i) => {
    const ring = ctx.el("circle", { cx: x, cy: 330, r: 26, style: `fill: #101A3D; stroke: ${i === 0 ? "var(--tone-cost)" : "rgba(251,241,220,0.5)"}; stroke-width: 5` }, g);
    ring.style.opacity = "0";
  });
  sceneText(ctx, g, "The Quote Desk", 140, 280, { anchor: "middle", tone: "cost" });
  sceneText(ctx, g, "… seventeen stations …", 800, 420, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, g, "The price tag", 1420, 280, { anchor: "middle" });
  for (const ring of g.querySelectorAll("circle")) await ctx.animate(ring, [{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
  for (const ring of g.querySelectorAll("circle")) ring.style.opacity = "1";
}

export const ep01Scene1 = {
  id: "ep01-s1",
  title: "Rohan's quote",
  kind: "film",
  setup: ep01s1Setup,
  beats: [
    {
      caption: "This is Rohan. He is 22, lives in a busy city, and has just bought a four-year-old sports car.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s1State.person, 500);
        await ctx.animate(ep01s1State.car, [{ opacity: 0, transform: "translate(-200px, 560px) scale(1.5)" }, { opacity: 1, transform: "translate(560px, 560px) scale(1.5)" }], { duration: 900, easing: "ease-out" });
        ep01s1State.car.style.opacity = "1";
      },
    },
    {
      caption: `His insurer quotes ${motorEur(ep01Rohan.final_price)} for a year of cover. Rohan has one question: why that number?`,
      more: {
        title: "The question this course answers",
        text: [
          `Rohan's quote of ${motorEur(ep01Rohan.final_price)} is not made up on the spot. Behind it sit years of claims from thousands of drivers, statistical models, and loadings for running costs and profit.`,
          "Over seventeen stations you will learn each step an actuary takes. At the Price Tag Office you will rebuild this exact figure, line by line, from the course's own data.",
          "Rohan, his car and his insurer are invented, so every number can be checked. The methods are the ones pricing teams use every day.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s1State.phone.group, 500);
        await ctx.countTo(ep01s1State.phone.figure, 0, ep01Rohan.final_price, 1400, (v) => motorEur(v));
      },
    },
    {
      caption: "To answer him, we follow his quote along a road of seventeen stations. This first one is the Quote Desk.",
      run: async (ctx) => {
        for (const node of [ep01s1State.car, ep01s1State.person, ep01s1State.phone.group]) {
          await ctx.animate(node, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
        }
        await ep01s1Road(ctx);
      },
    },
    {
      caption: "An insurer sells a promise: if you crash, we pay. The price is fixed before anyone knows who will crash.",
      run: (ctx) => ctx.wait(800),
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep01s2State = { dots: [], formula: null, total: null };
const ep01Cols = 50;

function ep01s2Setup(ctx) {
  ep01s2State.dots = [];
  const g = ctx.el("g", { class: "ep01-crowd" });
  for (let i = 0; i < ep01Crowd.drivers; i += 1) {
    const dot = ctx.el("circle", { cx: 230 + (i % ep01Cols) * 23, cy: 110 + Math.floor(i / ep01Cols) * 23, r: 8, style: "fill: var(--tone-exposure); opacity: 0" }, g);
    ep01s2State.dots.push(dot);
  }
  ep01s2State.formula = sceneText(ctx, ctx.root, "", 800, 640, { anchor: "middle", cls: "scene-big" });
  ep01s2State.formula.style.fontSize = "52px";
}

/** Which dots claim: spread evenly so the picture is fair, not clumped. */
function ep01ClaimDots() {
  const step = ep01Crowd.drivers / ep01Crowd.claims;
  return Array.from({ length: ep01Crowd.claims }, (_, k) => Math.floor(k * step + (k * 7) % 11));
}

export const ep01Scene2 = {
  id: "ep01-s2",
  title: "A promise priced in advance",
  kind: "film",
  setup: ep01s2Setup,
  beats: [
    {
      caption: `Picture ${motorNum(ep01Crowd.drivers)} drivers like Rohan's neighbours, each insured for one whole year.`,
      run: async (ctx) => {
        for (const d of ep01s2State.dots) d.style.opacity = "1";
        await ctx.animate(ep01s2State.dots[0].parentNode, [{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
      },
    },
    {
      caption: `In a typical year, about ${ep01Crowd.claims} of them make a claim. Nobody knows in advance which ${ep01Crowd.claims}.`,
      run: async (ctx) => {
        for (const i of ep01ClaimDots()) ep01s2State.dots[i].style.fill = "var(--tone-claims)";
        await ctx.wait(600);
      },
    },
    {
      caption: `Each claim costs ${motorEur(ep01Crowd.average_claim)} on average. Together: ${ep01Crowd.claims} × ${motorEur(ep01Crowd.average_claim)} = ${motorEur(ep01Crowd.total_cost)}.`,
      run: (ctx) => ctx.countTo(ep01s2State.formula, 0, ep01Crowd.total_cost, 1200, (v) => `${ep01Crowd.claims} × ${motorEur(ep01Crowd.average_claim)} = ${motorEur(v)}`),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep01d1State = { group: null, answer: null };
const ep01d1Options = [
  { id: "eighty", label: "€80", x: 260, y: 560, width: 340, height: 90 },
  { id: "two-hundred", label: motorEur(ep01Crowd.per_driver), x: 630, y: 560, width: 340, height: 90 },
  { id: "average-claim", label: motorEur(ep01Crowd.average_claim), x: 1000, y: 560, width: 340, height: 90 },
];
const ep01d1Hints = {
  eighty: `€80 is the number of claims, not money. ${ep01Crowd.claims} claims tell you how many, not how much.`,
  "average-claim": `${motorEur(ep01Crowd.average_claim)} is what one claim costs. Only ${ep01Crowd.claims} of the ${motorNum(ep01Crowd.drivers)} drivers claim.`,
};

function ep01d1Setup(ctx) {
  sceneText(ctx, ctx.root, `Claims to pay: ${motorEur(ep01Crowd.total_cost)}`, 800, 220, { anchor: "middle", cls: "scene-big", tone: "claims" }).style.fontSize = "56px";
  sceneText(ctx, ctx.root, `Drivers sharing the cost: ${motorNum(ep01Crowd.drivers)}`, 800, 320, { anchor: "middle", cls: "scene-big", tone: "exposure" }).style.fontSize = "56px";
  ep01d1State.answer = sceneText(ctx, ctx.root, "", 800, 450, { anchor: "middle", cls: "scene-big", tone: "premium" });
  ep01d1State.group = ctx.el("g", { class: "ep01-d1-choice" });
}

async function ep01d1Ask(ctx) {
  for (;;) {
    ep01d1State.group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: ep01d1State.group, prompt: "What must each driver pay?", options: ep01d1Options, answer: "two-hundred" });
    if (chosen === "two-hundred") return;
    ctx.hint(ep01d1Hints[chosen], 5000);
    await ctx.wait(5000);
  }
}

export const ep01Decision1 = {
  id: "ep01-d1",
  title: "What should each driver pay?",
  kind: "decision",
  setup: ep01d1Setup,
  beats: [
    { caption: "Your call. The insurer must collect enough to pay every claim. Shared fairly, what must each driver pay?", run: (ctx) => ctx.wait(400) },
    { caption: `Choose the amount each of the ${motorNum(ep01Crowd.drivers)} drivers must pay to cover the year’s claims.`, run: (ctx) => ep01d1Ask(ctx) },
    {
      caption: `${motorEur(ep01Crowd.total_cost)} ÷ ${motorNum(ep01Crowd.drivers)} = ${motorEur(ep01Crowd.per_driver)}. This is the expected cost of one driver for one year.`,
      more: {
        title: "Expected cost: a long-run average",
        text: [
          `No single driver costs ${motorEur(ep01Crowd.per_driver)}. Most of the ${motorNum(ep01Crowd.drivers)} cost nothing; ${ep01Crowd.claims} cost about ${motorEur(ep01Crowd.average_claim)} each.`,
          `The expected cost is what one driver costs on average, if you could insure a great many drivers like them. Here: ${ep01Crowd.claims} × ${motorEur(ep01Crowd.average_claim)} = ${motorEur(ep01Crowd.total_cost)} of claims, divided by ${motorNum(ep01Crowd.drivers)} drivers, gives ${motorEur(ep01Crowd.per_driver)} each.`,
          "Charging every driver the expected cost pays for the claims. The insurer also has running costs and needs a profit, so the real price is higher. That comes later, at the Price Tag Office.",
        ],
      },
      run: (ctx) => ctx.countTo(ep01d1State.answer, 0, ep01Crowd.per_driver, 1000, (v) => `${motorEur(v)} each`),
    },
  ],
};
