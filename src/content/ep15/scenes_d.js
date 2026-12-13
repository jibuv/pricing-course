/**
 * scenes_d.js — episode 15, decision 3 and scene 6: the twist. Rohan's
 * technical price meets an illustrative premium band shaped like the UAE
 * saloon band and is clamped to the quote he saw at the Quote Desk; then who
 * pays the gap: a cross-subsidy.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorPhone, motorCar, motorCoin } from "../shared/motor_objects.js";
import { motorEur, motorNum, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep15Twist, ep15Rohan, ep15Choose, ep15Row, ep15PriceAxis } from "./ep15_world.js";

const ep15T = ep15Twist;

/* --------------------------------------------------------- decision 3 */

const ep15d3State = { group: null, stage: null, band: null, dot: null, formula: null, phone: null, sx: null };
const ep15d3F = ["f-ch", "f-eq", "f-min", "f-max", "f-t", "f-c1", "f-fl", "f-c2", "f-cap", "f-close", "f-eq2", "f-ans"];
const ep15d3Options = ep15Row([
  { id: "technical", label: motorEur(ep15T.technical, 2) }, { id: "cap", label: motorEur(ep15T.cap) }, { id: "floor", label: motorEur(ep15T.floor) },
], 520);
const ep15d3Hints = {
  technical: `${motorEur(ep15T.technical, 2)} is above the band's cap of ${motorEur(ep15T.cap)}. Inside a band, no price may go above the cap.`,
  floor: `The floor is a minimum: it only lifts prices that are below ${motorEur(ep15T.floor)}. Rohan's price is far above it, so the floor does nothing.`,
};

function ep15d3Setup(ctx) {
  const st = ctx.el("g", {});
  ep15d3State.stage = st;
  sceneText(ctx, st, "Illustration in euros, shaped like the UAE saloon band: not a real price", 800, 70, { anchor: "middle", cls: "scene-small", tone: "sun" });
  const axis = ep15PriceAxis(ctx, st, { x: 200, y: 400, width: 1200, max: 2000, step: 250 });
  ep15d3State.sx = axis.sx;
  const band = ctx.el("g", {}, st);
  ctx.el("rect", { x: axis.sx(ep15T.floor), y: 320, width: axis.sx(ep15T.cap) - axis.sx(ep15T.floor), height: 64, rx: 12, style: "fill: var(--tone-sun); fill-opacity: 0.25; stroke: var(--tone-sun); stroke-width: 3" }, band);
  sceneText(ctx, band, `floor ${motorEur(ep15T.floor)}`, axis.sx(ep15T.floor), 476, { anchor: "middle", cls: "scene-small", tone: "sun" });
  sceneText(ctx, band, `cap ${motorPct(ep15T.cap_pct, 0)} × ${motorEur(ep15T.value)} = ${motorEur(ep15T.cap)}`, axis.sx(ep15T.cap), 476, { anchor: "middle", cls: "scene-small", tone: "sun" });
  band.style.opacity = "0";
  ep15d3State.band = band;
  const dot = ctx.el("g", {}, st);
  ctx.el("circle", { cx: axis.sx(ep15T.technical), cy: 352, r: 18, style: "fill: var(--tone-premium)" }, dot);
  sceneText(ctx, dot, `technical ${motorEur(ep15T.technical, 2)}`, axis.sx(ep15T.technical), 200, { anchor: "middle", cls: "scene-small", tone: "premium" });
  motorCar(ctx, dot, axis.sx(ep15T.technical), 300, { body: "sports", tone: "claims", scale: 0.35 });
  dot.style.opacity = "0";
  ep15d3State.dot = dot;
  ep15d3State.formula = formulaDraw(ctx, fRow([
    fText("charged", { id: "f-ch", tone: "premium" }), fOp("=", { id: "f-eq" }), fText("min(", { id: "f-min" }), fText("max(", { id: "f-max" }),
    fNum(motorNum(ep15T.technical, 2), { id: "f-t", tone: "premium" }), fText(",\u00a0", { id: "f-c1" }), fNum(motorNum(ep15T.floor), { id: "f-fl", tone: "sun" }),
    fText("),\u00a0", { id: "f-c2" }), fNum(motorNum(ep15T.cap), { id: "f-cap", tone: "sun" }), fText(")", { id: "f-close" }),
    fOp("=", { id: "f-eq2" }), fNum(motorEur(ep15T.charged), { id: "f-ans", tone: "premium" }),
  ]), { x: 800, y: 560, size: 42, align: "centre" });
  formulaHide(ep15d3State.formula, ep15d3F);
  ep15d3State.phone = ctx.el("g", { transform: "translate(800 300) scale(0.75)" });
  motorPhone(ctx, ep15d3State.phone, 0, 0, { title: "Car insurance", figure: motorEur(ep15Rohan.final_price), sub: "One year, full cover" });
  ep15d3State.phone.style.opacity = "0";
  ep15d3State.group = ctx.el("g", {});
}

export const ep15Decision3 = {
  id: "ep15-d3",
  title: "Rohan meets the band",
  kind: "decision",
  setup: ep15d3Setup,
  beats: [
    {
      caption: `Your call. Suppose Rohan's insurer works inside a band shaped like the UAE saloon band: at least ${motorEur(ep15T.floor)}, at most ${motorPct(ep15T.cap_pct, 0)} of his ${motorEur(ep15T.value)} car.`,
      more: {
        title: "Rohan's band, an illustration",
        text: [
          `This band is invented for the course. It copies the shape reported for the UAE saloon band: a fixed minimum, and a maximum that is a share of the car's value. It uses euros, not dirhams, and its numbers are not a real price.`,
          `Floor: a fixed ${motorEur(ep15T.floor)}. Cap: ${motorPct(ep15T.cap_pct, 0)} of the car's value = 0.05 × ${motorNum(ep15T.value)} = ${motorEur(ep15T.cap)}. Whatever the model says, the price charged must lie from ${motorEur(ep15T.floor)} to ${motorEur(ep15T.cap)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15d3State.band, 500);
      },
    },
    {
      caption: `His technical price is ${motorEur(ep15T.technical, 2)}. What may the insurer charge him?`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15d3State.dot, 400);
        await ep15Choose(ctx, ep15d3State.group, { prompt: "Price charged?", options: ep15d3Options, answer: "cap", hints: ep15d3Hints });
      },
    },
    {
      caption: `The same clamp as price capping: charged = min(max(${motorNum(ep15T.technical, 2)}, ${motorNum(ep15T.floor)}), ${motorNum(ep15T.cap)}) = ${motorEur(ep15T.charged)}. The cap wins.`,
      more: {
        title: "The band as a clamp",
        text: [
          `Inner step, max: the larger of the technical price and the floor. max(${motorNum(ep15T.technical, 2)}, ${motorNum(ep15T.floor)}) = ${motorNum(ep15T.after_floor, 2)}. The floor changes nothing here.`,
          `Outer step, min: the smaller of that and the cap. min(${motorNum(ep15T.after_floor, 2)}, ${motorNum(ep15T.cap)}) = ${motorNum(ep15T.charged)}.`,
          "It is the clamp from price capping, with the band's floor and cap in place of old × (1 − c) and old × (1 + c).",
        ],
      },
      run: async (ctx) => {
        ep15d3State.group.replaceChildren();
        await formulaBuild(ctx, ep15d3State.formula, ep15d3F, { each: 180 });
        const sx = ep15d3State.sx;
        await ctx.animate(ep15d3State.dot, [{ transform: "translateX(0px)" }, { transform: `translateX(${sx(ep15T.charged) - sx(ep15T.technical)}px)` }], { duration: 1000, easing: "ease-in-out" });
        ep15d3State.dot.setAttribute("transform", `translate(${sx(ep15T.charged) - sx(ep15T.technical)} 0)`);
      },
    },
    {
      caption: `${motorEur(ep15Rohan.final_price)}: exactly the quote Rohan saw at the Quote Desk. It was never his expected cost. It was the band's cap.`,
      more: {
        title: "The twist",
        text: [
          `At the Quote Desk Rohan asked: why ${motorEur(ep15Rohan.final_price)}? Every station since has built part of the answer: his frequency, his severity, the expenses, the profit and the no-claim bonus, up to a technical price of ${motorEur(ep15T.technical, 2)}.`,
          `The last step is not a model at all. It is a rule: the price must sit inside the band, and ${motorPct(ep15T.cap_pct, 0)} of ${motorEur(ep15T.value)} is ${motorEur(ep15T.cap)}. Rohan is charged ${motorPct(ep15T.gap_share, 1)} less than his technical price.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep15d3State.stage, 400);
        await sceneFadeIn(ctx, ep15d3State.phone, 700);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 6 */

const ep15s6State = { bar: null, crowd: null, coins: [], label: null, def: null };
const ep15s6X = 160;
const ep15s6W = 700;
const ep15s6Sx = (v) => (v / ep15T.technical) * ep15s6W;

function ep15s6Setup(ctx) {
  const bar = ctx.el("g", {});
  sceneText(ctx, bar, `Rohan's expected claims, costs and profit: ${motorEur(ep15T.technical, 2)}`, ep15s6X, 150, { size: 30 });
  ctx.el("rect", { x: ep15s6X, y: 180, width: ep15s6Sx(ep15T.charged), height: 90, rx: 10, style: "fill: var(--tone-premium)" }, bar);
  ctx.el("rect", { x: ep15s6X + ep15s6Sx(ep15T.charged), y: 180, width: ep15s6Sx(ep15T.gap), height: 90, rx: 10, style: "fill: var(--tone-claims); fill-opacity: 0.35; stroke: var(--tone-claims); stroke-width: 3; stroke-dasharray: 10 6" }, bar);
  sceneText(ctx, bar, `charged ${motorEur(ep15T.charged)}`, ep15s6X + ep15s6Sx(ep15T.charged) / 2, 310, { anchor: "middle", cls: "scene-small", tone: "premium" });
  sceneText(ctx, bar, `gap ${motorEur(ep15T.gap, 2)}`, ep15s6X + ep15s6Sx(ep15T.charged) + ep15s6Sx(ep15T.gap) / 2, 310, { anchor: "middle", cls: "scene-small", tone: "claims" });
  bar.style.opacity = "0";
  ep15s6State.bar = bar;
  const crowd = ctx.el("g", {});
  sceneText(ctx, crowd, `The other ${ep15T.others} customers in a book of ${ep15T.book}`, 1240, 150, { anchor: "middle", cls: "scene-small", tone: "exposure" });
  ep15s6State.coins = [];
  for (let i = 0; i < ep15T.others; i += 1) {
    const x = 1030 + (i % 7) * 66;
    const y = 200 + Math.floor(i / 7) * 52;
    ctx.el("circle", { cx: x, cy: y, r: 18, style: "fill: var(--tone-exposure)" }, crowd);
    const coin = motorCoin(ctx, crowd, x, y, 12, "cost");
    coin.style.opacity = "0";
    ep15s6State.coins.push({ coin, x, y });
  }
  crowd.style.opacity = "0";
  ep15s6State.crowd = crowd;
  ep15s6State.label = sceneText(ctx, ctx.root, `${motorEur(ep15T.gap, 2)} ÷ ${ep15T.others} = ${motorEur(ep15T.per_other, 2)} more each`, 800, 600, { anchor: "middle", size: 40, tone: "cost" });
  ep15s6State.label.style.opacity = "0";
  ep15s6State.def = sceneText(ctx, ctx.root, "Held down for some, paid by others: a cross-subsidy", 800, 660, { anchor: "middle", size: 34, tone: "sun" });
  ep15s6State.def.style.opacity = "0";
}

export const ep15Scene6 = {
  id: "ep15-s6",
  title: "Who pays the gap?",
  kind: "film",
  setup: ep15s6Setup,
  beats: [
    {
      caption: `Rohan's expected claims, costs and profit still add up to ${motorEur(ep15T.technical, 2)}. The band lets the insurer collect only ${motorEur(ep15T.charged)}. The ${motorEur(ep15T.gap, 2)} gap does not vanish.`,
      run: (ctx) => sceneFadeIn(ctx, ep15s6State.bar, 600),
    },
    {
      caption: `Other customers pay it. Suppose one car in ${ep15T.book} is capped like Rohan's: for the book to balance, the other ${ep15T.others} pay ${motorEur(ep15T.per_other, 2)} more each.`,
      more: {
        title: "Sharing out the gap",
        text: [
          `The gap: ${motorNum(ep15T.technical, 2)} − ${motorNum(ep15T.charged)} = ${motorEur(ep15T.gap, 2)}. If the insurer still needs the whole book's premium to cover its expected claims, costs and profit, the shortfall must come from somewhere.`,
          `In this invented book of ${ep15T.book} cars, one is capped like Rohan's. Shared equally over the other ${ep15T.others}: ${motorNum(ep15T.gap, 2)} ÷ ${ep15T.others} = ${motorEur(ep15T.per_other, 2)} each, rounded to the cent.`,
          "In practice it is rarely shared equally: the insurer adds it where the band and the market allow, often to customers whose prices sit well inside the band.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15s6State.crowd, 400);
        for (const c of ep15s6State.coins) c.coin.style.opacity = "1";
        await ctx.wait(300);
        await sceneFadeIn(ctx, ep15s6State.label, 500);
      },
    },
    {
      caption: "When one group's price is held below its cost and others pay the difference, that is a cross-subsidy. Bands, caps and fairness rules all create them; actuaries measure them.",
      more: {
        title: "Cross-subsidy",
        text: [
          "A cross-subsidy is money flowing from one group of customers to another through the prices: some pay more than their expected cost so that others can pay less.",
          "Every rule on this page creates one. Price capping makes the customers whose prices fall pay for those whose rises are held back. A premium band makes the low-risk drivers pay for the high-risk drivers it caps. Measuring the size of each flow, and saying who pays it, is part of the actuary's job.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15s6State.def, 500),
    },
  ],
};
