/**
 * scenes_d.js — episode 1, scene 7: from cost to price. The pure premium is
 * only the claims part of a price; the loss ratio; a tariff of rating
 * factors; the Small Motor Book; and the road ahead to Rohan's price tag.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCard, motorCar } from "../shared/motor_objects.js";
import { motorEur, motorNum, motorPct } from "../shared/motor_format.js";

const ep01Loss = bibleFigures.ep01.loss_ratio;
const ep01Small = bibleFigures.small.portfolio;
const ep01Quote = bibleFigures.rohan;

const ep01s7State = { stack: null, ratio: null, tariff: null, book: null, road: null };

/** A stacked price bar: claims, running costs, profit (shapes only, no figures). */
function ep01Stack(ctx) {
  const g = ctx.el("g", {});
  const parts = [["Claims: the pure premium", 640, "premium"], ["Running costs", 260, "model"], ["Profit", 100, "cost"]];
  let x = 300;
  for (const [label, w, tone] of parts) {
    ctx.el("rect", { x, y: 230, width: w, height: 90, rx: 8, style: `fill: var(--tone-${tone})` }, g);
    sceneText(ctx, g, label, x + w / 2, 370, { anchor: "middle", cls: "scene-small", tone });
    x += w;
  }
  sceneText(ctx, g, "The price", 800, 190, { anchor: "middle", size: 34 });
  return g;
}

function ep01s7Setup(ctx) {
  ep01s7State.stack = ep01Stack(ctx);
  ep01s7State.ratio = sceneText(ctx, ctx.root, "", 800, 520, { anchor: "middle", size: 40, tone: "prompt" });
  ep01s7State.tariff = motorCard(ctx, ctx.root, 420, 140, {
    width: 760, title: "A tariff: the insurer's price list", tone: "premium", size: 30,
    lines: ["Start from a base price", "× a factor for the driver's age", "× a factor for the car", "× a factor for where it is kept"],
  }).group;
  ep01s7State.book = motorCard(ctx, ctx.root, 260, 110, {
    width: 1080, title: `The Small Motor Book: ${motorNum(ep01Small.policies)} invented policies`, tone: "exposure", size: 28,
    lines: ["Five rating factors: driver age, body type, location, vehicle age, vehicle value",
      "Four kinds of claim: repairs to the car, cars written off,",
      "damage to other people's property, and injuries to people",
      "Big enough for real models; still small enough to check"],
  }).group;
  ep01s7State.road = ctx.el("g", {});
  const steps = ["Get the data right", "Model frequency", "Model severity", "Check the models", "Build the price", "Test the impact"];
  steps.forEach((s, i) => {
    const x = 170 + i * 252;
    ctx.el("circle", { cx: x, cy: 330, r: 22, style: "fill: var(--tone-cost)" }, ep01s7State.road);
    if (i < steps.length - 1) ctx.el("line", { x1: x + 26, y1: 330, x2: x + 226, y2: 330, style: "stroke: rgba(251,241,220,0.5); stroke-width: 6" }, ep01s7State.road);
    sceneText(ctx, ep01s7State.road, s, x, i % 2 ? 400 : 285, { anchor: "middle", cls: "scene-small" });
  });
  for (const n of [ep01s7State.tariff, ep01s7State.book, ep01s7State.road]) n.style.opacity = "0";
}

export const ep01Scene7 = {
  id: "ep01-s7",
  title: "From cost to price",
  kind: "film",
  setup: ep01s7Setup,
  beats: [
    {
      caption: "The pure premium covers claims only. A price must also pay for running the insurer, and leave a profit.",
      run: (ctx) => sceneFadeIn(ctx, ep01s7State.stack, 600),
    },
    {
      caption: `Claims divided by premium is the loss ratio. ${motorEur(ep01Loss.claims)} of claims on ${motorEur(ep01Loss.premium)} of premium is ${motorPct(ep01Loss.ratio, 1)}.`,
      more: {
        title: "The loss ratio",
        text: [
          "The loss ratio compares what an insurer paid out in claims with what it collected in premium: loss ratio = claims ÷ premium.",
          `Example: suppose the Tiny Motor Book's drivers paid ${motorEur(ep01Loss.premium)} in premium. Their claims cost ${motorEur(ep01Loss.claims)}. Loss ratio = ${motorNum(ep01Loss.claims)} ÷ ${motorNum(ep01Loss.premium)} = ${ep01Loss.ratio}, or ${motorPct(ep01Loss.ratio, 1)}.`,
          `What is left, here about ${Math.round((1 - ep01Loss.ratio) * 100)} cents of each euro, must pay running costs and profit. A loss ratio near or above 100% means the prices were too low. Managers read it first; actuaries ask why it moved.`,
        ],
      },
      run: async (ctx) => {
        ep01s7State.ratio.textContent = `Loss ratio = ${motorEur(ep01Loss.claims)} ÷ ${motorEur(ep01Loss.premium)} = ${motorPct(ep01Loss.ratio, 1)}`;
        await sceneFadeIn(ctx, ep01s7State.ratio, 500);
      },
    },
    {
      caption: "To set a price for each driver, insurers use a tariff: a base price, adjusted by rating factors such as age, car and place.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep01s7State.stack, 300);
        await sceneFadeOut(ctx, ep01s7State.ratio, 300);
        await sceneFadeIn(ctx, ep01s7State.tariff, 600);
      },
    },
    {
      caption: "Real tariffs need more data than four cells. So meet our second book, the Small Motor Book.",
      more: {
        title: "The Small Motor Book",
        text: [
          `It holds ${motorNum(ep01Small.policies)} invented policies, about ${motorNum(Math.round(ep01Small.exposure))} car-years, with every claim recorded. It was generated by a short script with a fixed starting point, so it is the same for every learner.`,
          "Its five rating factors are the driver's age band, the car's body type, the location (metro, other urban or rural), the vehicle's age, and its value band.",
          "We know the true effects that were built into it. That lets us check whether our models find the truth, which you can never do with real data.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep01s7State.tariff, 300);
        await sceneFadeIn(ctx, ep01s7State.book, 600);
      },
    },
    {
      caption: "The road ahead: get the data right, model frequency and severity, check the models, build the price, and test its impact.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep01s7State.book, 300);
        await sceneFadeIn(ctx, ep01s7State.road, 700);
      },
    },
    {
      caption: `At the Price Tag Office you will rebuild Rohan's ${motorEur(ep01Quote.final_price)} line by line. The road starts with data, in the Records Room.`,
      run: async (ctx) => {
        const car = motorCar(ctx, ep01s7State.road, 0, 0, { body: "sports", tone: "claims", scale: 0.45 });
        await ctx.animate(car, [{ transform: "translate(170px, 318px) scale(0.45)" }, { transform: "translate(1430px, 318px) scale(0.45)" }], { duration: 2600, easing: "ease-in-out" });
        car.setAttribute("transform", "translate(1430 318) scale(0.45)");
      },
    },
  ],
};
