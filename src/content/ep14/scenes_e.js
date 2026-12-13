/**
 * scenes_e.js — episode 14, scene 6 and decision 3: the no-claim bonus as a
 * staircase (India's standard scale, the UAE's reported one), applied as a
 * multiplier at the end; then the learner finds how a past-claims factor and
 * the NCB together count one claim twice.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard, motorPerson } from "../shared/motor_objects.js";
import { motorDec } from "../shared/motor_format.js";
import { ep14F, ep14Eur, ep14Pc, ep14Choose } from "./ep14_world.js";

const ep14N = ep14F.ncb;
const ep14Dc = ep14F.double_count;

/* ------------------------------------------------------------ scene 6 */

const ep14s6State = { india: [], uae: null, pick: null, slider: null, rule: null };
const ep14s6Base = 540;
const ep14s6H = 0.38;

function ep14s6Stairs(ctx, parent, x0, w, gap, scale, prices, tone) {
  return scale.map((d, i) => {
    const g = ctx.el("g", {}, parent);
    const x = x0 + i * (w + gap);
    const h = prices[i] * ep14s6H;
    ctx.el("rect", { x, y: ep14s6Base - h, width: w, height: h, rx: 8, style: `fill: var(--tone-${tone})` }, g);
    sceneText(ctx, g, ep14Eur(prices[i]).replace(".00", ""), x + w / 2, ep14s6Base - h - 14, { anchor: "middle", size: 24 });
    if (d > 0) sceneText(ctx, g, `−${ep14Pc(d)}`, x + w / 2, ep14s6Base - h + 36, { anchor: "middle", size: 24 }).style.fill = "#14232B";
    sceneText(ctx, g, `${i} yr${i === 1 ? "" : "s"}`, x + w / 2, ep14s6Base + 32, { anchor: "middle", cls: "scene-small" });
    return g;
  });
}

function ep14s6Setup(ctx) {
  sceneText(ctx, ctx.root, "India, standard policy wording", 160, 80, { size: 28, tone: "premium" });
  sceneText(ctx, ctx.root, `Gross premium ${ep14Eur(ep14N.price).replace(".00", "")} before the NCB, by claim-free years`, 160, 116, { cls: "scene-small" });
  ep14s6State.india = ep14s6Stairs(ctx, ctx.root, 160, 110, 30, ep14N.india, ep14N.india_prices, "premium");
  ep14s6State.uae = ctx.el("g", {});
  sceneText(ctx, ep14s6State.uae, "UAE, reported (2018)", 1080, 80, { size: 28, tone: "sky" });
  ep14s6Stairs(ctx, ep14s6State.uae, 1080, 90, 25, ep14N.uae, ep14N.uae_prices, "sky");
  ep14s6State.uae.style.opacity = "0";
  ep14s6State.pick = sceneText(ctx, ctx.root, "", 160, 620, { size: 32, tone: "premium" });
  ep14s6State.slider = ctx.el("g", {});
  ep14s6State.rule = sceneText(ctx, ctx.root, `Price after NCB = gross premium × (1 − discount) · 3 years: ${ep14Eur(ep14N.price).replace(".00", "")} × (1 − ${motorDec(ep14N.india[3], 2)}) = ${ep14Eur(ep14N.india_prices[3]).replace(".00", "")}`, 800, 640, { anchor: "middle", size: 32, tone: "prompt" });
  ep14s6State.rule.style.opacity = "0";
}

function ep14s6Show(k) {
  ep14s6State.india.forEach((g, i) => { g.style.opacity = i === k ? "1" : "0.35"; });
  ep14s6State.pick.textContent = `${k} claim-free year${k === 1 ? "" : "s"}: ${ep14Eur(ep14N.price).replace(".00", "")} × (1 − ${motorDec(ep14N.india[k], 2)}) = ${ep14Eur(ep14N.india_prices[k])}`;
}

export const ep14Scene6 = {
  id: "ep14-s6",
  title: "The no-claim bonus",
  kind: "film",
  setup: ep14s6Setup,
  beats: [
    {
      caption: `A no-claim bonus, or NCB, is a discount for years without a claim. India's standard scale: ${ep14N.india.slice(1).map((d) => ep14Pc(d)).join(", ")} off after one to five claim-free years.`,
      more: {
        title: "The NCB in India",
        text: [
          `The standard private car policy wording in India gives a no-claim bonus on the own-damage premium: ${ep14N.india.slice(1).map((d, i) => `${ep14Pc(d)} after ${i + 1} claim-free year${i ? "s" : ""}`).join(", ")} or more. It lapses if the policy is not renewed within 90 days, and a claim sends it back to zero.`,
          `The staircase shows a driver whose gross premium before the bonus is ${ep14Eur(ep14N.price)}. In India the discount applies to the own-damage part only; to keep the picture simple, here it multiplies the whole price.`,
          "As of 2026-12. Scales are set by policy wording and differ by market and insurer.",
        ],
      },
      run: async (ctx) => {
        for (const g of ep14s6State.india) await sceneFadeIn(ctx, g, 250);
      },
    },
    {
      caption: `Slide through the claim-free years to five. A driver with a ${ep14Eur(ep14N.price).replace(".00", "")} gross premium pays ${ep14Eur(ep14N.india_prices[1]).replace(".00", "")} after one year, down to ${ep14Eur(ep14N.india_prices[5]).replace(".00", "")} after five.`,
      run: async (ctx) => {
        ep14s6State.slider.replaceChildren();
        ep14s6Show(0);
        await ctx.ask({
          type: "slider", root: ep14s6State.slider, prompt: "Claim-free years", x1: 1080, x2: 1500, y: 620,
          min: 0, max: 5, step: 1, value: 0, stops: [0, 1, 2, 3, 4, 5].map((v) => ({ value: v, label: String(v) })),
          format: (v) => `${v} yrs`, onChange: (v) => ep14s6Show(v), until: (v) => v === 5, answer: 5,
        });
        ep14s6State.slider.replaceChildren();
        ep14s6Show(5);
      },
    },
    {
      caption: `In the UAE, discounts of ${ep14N.uae.slice(1).map((d) => ep14Pc(d)).join(", ")} after one to three claim-free years have been reported. Scales differ by market; the method is the same.`,
      more: {
        title: "The UAE's reported scale",
        text: [
          `Secondary sources report that a 2018 amendment to the UAE's motor rules set no-claims discounts of ${ep14N.uae.slice(1).map((d, i) => `${ep14Pc(d)} after ${i + 1} claim-free year${i ? "s" : ""}`).join(", ")}, off the minimum premium, plus a 10% loyalty reduction on renewal with the same insurer.`,
          "We could only partly verify this, so treat it as reported, not as the rule. The staircase is drawn on the same gross premium as India's for comparison.",
          "Either way, an NCB rewards a history of no claims: the longer the record, the bigger the discount, up to a ceiling.",
        ],
      },
      run: async (ctx) => {
        ep14s6State.india.forEach((g) => { g.style.opacity = "1"; });
        ep14s6State.pick.textContent = "";
        await sceneFadeIn(ctx, ep14s6State.uae, 600);
      },
    },
    {
      caption: `The NCB is applied multiplicatively, at the end: price = gross premium × (1 − discount). Three claim-free years in India: ${ep14Eur(ep14N.price).replace(".00", "")} × (1 − ${motorDec(ep14N.india[3], 2)}) = ${ep14Eur(ep14N.india_prices[3]).replace(".00", "")}.`,
      more: {
        title: "Why multiply at the end",
        text: [
          `A discount of ${ep14Pc(ep14N.india[3])} means the driver pays 1 − ${motorDec(ep14N.india[3], 2)} = ${motorDec(1 - ep14N.india[3], 2)} of the price: ${ep14Eur(ep14N.price)} × ${motorDec(1 - ep14N.india[3], 2)} = ${ep14Eur(ep14N.india_prices[3])}.`,
          "Applied last, it multiplies the whole gross premium, so the expense and profit loadings shrink in the same proportion as the claims part. It works like one more relativity: one that depends on the driver's record, not on the car.",
          "Subtracting a fixed amount instead would give the same euros off to cheap and expensive policies alike, which is not how the scales are written.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s6State.rule, 500),
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep14d3State = { group: null, reveal: null };
const ep14d3Options = [
  { id: "model", label: motorDec(ep14Dc.factor, 2), x: 260, y: 470, width: 340, height: 90 },
  { id: "added", label: motorDec(ep14Dc.added, 2), x: 630, y: 470, width: 340, height: 90 },
  { id: "right", label: motorDec(ep14Dc.ratio, 3), x: 1000, y: 470, width: 340, height: 90 },
];
const ep14d3Hints = {
  model: `${motorDec(ep14Dc.factor, 2)} is the model's factor alone. Driver B also gets ${ep14Pc(ep14Dc.discount)} off, so B pays only ${motorDec(ep14Dc.claim_free, 2)} of the base. Divide A's ${motorDec(ep14Dc.claimer, 2)} by B's ${motorDec(ep14Dc.claim_free, 2)}.`,
  added: `Factors multiply, they do not add. Compare the two prices: A pays base × ${motorDec(ep14Dc.claimer, 2)}, B pays base × ${motorDec(ep14Dc.claim_free, 2)}. Divide one by the other.`,
};

function ep14d3Setup(ctx) {
  motorPerson(ctx, ctx.root, 200, 380, { tone: "claims", scale: 0.85, label: "Driver A" });
  motorCard(ctx, ctx.root, 280, 80, { width: 480, title: "A: a claim last year", tone: "claims", size: 26,
    lines: [`Model: × ${motorDec(ep14Dc.factor, 2)} for the past claim`, "NCB: none, × 1", `Price: base × ${motorDec(ep14Dc.claimer, 2)}`] });
  motorPerson(ctx, ctx.root, 880, 380, { tone: "right", scale: 0.85, label: "Driver B" });
  motorCard(ctx, ctx.root, 960, 80, { width: 520, title: "B: claim-free", tone: "right", size: 26,
    lines: ["Model: × 1", `NCB: ${ep14Pc(ep14Dc.discount)} off, × ${motorDec(ep14Dc.claim_free, 2)}`, `Price: base × ${motorDec(ep14Dc.claim_free, 2)}`] });
  ep14d3State.group = ctx.el("g", {});
  ep14d3State.reveal = ctx.el("g", {});
  sceneText(ctx, ep14d3State.reveal, `A ÷ B = ${motorDec(ep14Dc.claimer, 2)} ÷ ${motorDec(ep14Dc.claim_free, 2)} = ${motorDec(ep14Dc.ratio, 3)}`, 800, 480, { anchor: "middle", size: 44, tone: "wrong" });
  sceneText(ctx, ep14d3State.reveal, `The data say ${motorDec(ep14Dc.factor, 2)}: A is charged ${ep14Pc(ep14Dc.overcharge)} too much`, 800, 560, { anchor: "middle", size: 36, tone: "prompt" });
  ep14d3State.reveal.style.opacity = "0";
}

export const ep14Decision3 = {
  id: "ep14-d3",
  title: "Counted twice?",
  kind: "decision",
  setup: ep14d3Setup,
  beats: [
    {
      caption: `Your call. A frequency model finds drivers with a claim last year have ${motorDec(ep14Dc.factor, 2)} times the frequency. The tariff also gives claim-free drivers a ${ep14Pc(ep14Dc.discount)} NCB.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Otherwise identical, how many times driver B's price does driver A pay? Both prices are on the cards.",
      run: (ctx) => ep14Choose(ctx, ep14d3State.group, { prompt: "A's price ÷ B's price?", options: ep14d3Options, answer: "right", hints: ep14d3Hints }),
    },
    {
      caption: `${motorDec(ep14Dc.claimer, 2)} ÷ ${motorDec(ep14Dc.claim_free, 2)} = ${motorDec(ep14Dc.ratio, 3)}, but the data say ${motorDec(ep14Dc.factor, 2)}. The past claim raised the frequency and cancelled the discount: counted twice. The Crash Museum returns to this trap.`,
      more: {
        title: "Why an NCB and a model can double count",
        text: [
          `The frequency model already found that a claim last year predicts ${motorDec(ep14Dc.factor, 2)} times the claims. The NCB rewards the same fact, the absence of claims, a second time. Together they set A's price at ${motorDec(ep14Dc.ratio, 3)} times B's: ${motorDec(ep14Dc.ratio, 3)} ÷ ${motorDec(ep14Dc.factor, 2)} − 1 = ${ep14Pc(ep14Dc.overcharge)} more than the claims justify.`,
          "Two common fixes: leave claims history out of the model and let the NCB carry it, or fit the model with the NCB level as a rating factor so its relativity measures only what the NCB does not already cover.",
          `The French data behind the course's labs has a bonus-malus column for exactly this reason. Rohan has ${ep14F.rohan.ncb_years} claim-free years, so for him the question does not arise yet.`,
        ],
      },
      run: async (ctx) => {
        ep14d3State.group.replaceChildren();
        await sceneFadeIn(ctx, ep14d3State.reveal, 600);
      },
    },
  ],
};
