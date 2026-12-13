/**
 * scenes_g.js — episode 12, scene 9: when "injury = a constant × property
 * damage" is the honest model, why India's centrally set third-party premium
 * turns this work to monitoring and reserving, and the payoff: Rohan's
 * bodily-injury line, €92.84, plus the €1.13 large-loss load.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar, motorPerson, motorCard } from "../shared/motor_objects.js";
import { motorNum, motorDec, motorEur } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep12Borrow, ep12Payoff, ep12Large } from "./ep12_world.js";

const ep12Y = ep12Payoff;
const ep12s9State = { checks: null, india: null, rohan: null, f1: null, f2: null, f3: null, total: null };
const ep12s9Ids1 = ["r-base", "r-x1", "r-age", "r-x2", "r-loc", "r-eq", "r-pd"];
const ep12s9Ids2 = ["s-pd", "s-x", "s-ratio", "s-eq", "s-bi"];
const ep12s9Ids3 = ["t-bi", "t-x", "t-sev", "t-eq", "t-line", "t-plus", "t-load", "t-eq2", "t-all"];

function ep12s9Setup(ctx) {
  ep12s9State.checks = ctx.el("g", {});
  const lines = ["Injury and property damage come from the same crashes",
    `No adjustment proves itself: rural's deviance drop ${motorDec(ep12Borrow.rural.drop, 2)} is under ${motorDec(ep12Borrow.rural.cut, 2)}`,
    "Credibility keeps every blend close to the borrowed shape"];
  lines.forEach((t, i) => {
    const g = ctx.el("g", {}, ep12s9State.checks);
    ctx.el("circle", { cx: 220, cy: 160 + i * 130, r: 30, style: "fill: var(--tone-right)" }, g);
    sceneText(ctx, g, "✓", 220, 172 + i * 130, { anchor: "middle", size: 34 }).style.fill = "#2E2618";
    sceneText(ctx, g, t, 280, 172 + i * 130, { size: 32 });
    g.style.opacity = "0";
  });
  ep12s9State.india = motorCard(ctx, ctx.root, 200, 530, {
    width: 1200, title: "India, as of 2026-12", tone: "premium", size: 26,
    lines: ["Third-party premiums: set centrally (Ministry of Road Transport and Highways, with IRDAI)"],
  }).group;
  ep12s9State.india.style.opacity = "0";
  ep12s9State.rohan = ctx.el("g", {});
  motorPerson(ctx, ep12s9State.rohan, 200, 330, { tone: "paper", scale: 0.85, label: "Rohan, 22" });
  motorCar(ctx, ep12s9State.rohan, 470, 330, { body: "sports", tone: "claims", scale: 0.9 });
  ep12s9State.rohan.style.opacity = "0";
  ep12s9State.f1 = formulaDraw(ctx, fRow([
    fNum(motorDec(ep12Y.pd_base, 4), { id: "r-base", tone: "sky" }), fOp("×", { id: "r-x1" }), fNum(motorDec(ep12Y.young, 3), { id: "r-age", tone: "sky" }),
    fOp("×", { id: "r-x2" }), fNum(motorDec(ep12Y.metro, 3), { id: "r-loc", tone: "sky" }), fOp("=", { id: "r-eq" }),
    fNum(motorDec(ep12Y.pd_frequency, 4), { id: "r-pd", tone: "sky" }),
  ]), { x: 1080, y: 130, size: 38, align: "centre" });
  ep12s9State.f2 = formulaDraw(ctx, fRow([
    fNum(motorDec(ep12Y.pd_frequency, 4), { id: "s-pd", tone: "sky" }), fOp("×", { id: "s-x" }), fNum(motorDec(ep12Y.ratio, 4), { id: "s-ratio", tone: "model" }),
    fOp("=", { id: "s-eq" }), fNum(motorDec(ep12Y.bi_frequency, 5), { id: "s-bi", tone: "claims" }),
  ]), { x: 1080, y: 240, size: 38, align: "centre" });
  ep12s9State.f3 = formulaDraw(ctx, fRow([
    fNum(motorDec(ep12Y.bi_frequency, 5), { id: "t-bi", tone: "claims" }), fOp("×", { id: "t-x" }), fText(motorEur(ep12Y.capped_severity), { id: "t-sev", tone: "cost" }),
    fOp("=", { id: "t-eq" }), fText(motorEur(ep12Y.line, 2), { id: "t-line", tone: "cost" }), fOp("+", { id: "t-plus" }),
    fText(motorEur(ep12Y.load, 2), { id: "t-load", tone: "rose" }), fOp("=", { id: "t-eq2" }), fText(motorEur(ep12Y.together, 2), { id: "t-all", tone: "premium" }),
  ]), { x: 800, y: 520, size: 42, align: "centre" });
  formulaHide(ep12s9State.f1, ep12s9Ids1);
  formulaHide(ep12s9State.f2, ep12s9Ids2);
  formulaHide(ep12s9State.f3, ep12s9Ids3);
}

export const ep12Scene9 = {
  id: "ep12-s9",
  title: "The honest model, and Rohan's line",
  kind: "film",
  setup: ep12s9Setup,
  beats: [
    {
      caption: "When is \"injury = a constant × property damage\" the honest model? When both come from the same crashes and the thin injury data cannot prove a different shape.",
      more: {
        title: "Honest, not lazy",
        text: [
          `A model is honest when it claims no more than the data can support. ${ep12Borrow.bi_claims} injury claims support one number well, the ratio ${motorDec(ep12Borrow.ratio, 4)}, and not much more.`,
          `The rural adjustment looked real, ${motorDec(ep12Borrow.rural.adjustment, 3)}, and in this simulated world it is. But its range included 1, and its test fell short. Building it into every rural price on that evidence would be guessing.`,
          "So the plain model is the honest default, watched closely. If pooled years or industry data later confirm a different shape for some level, add that one adjustment then.",
        ],
      },
      run: async (ctx) => {
        for (const g of ep12s9State.checks.children) await sceneFadeIn(ctx, g, 400);
      },
    },
    {
      caption: "In India the third-party premium is set centrally, since 2022-23 by the Ministry of Road Transport and Highways with IRDAI. An insurer's injury model then serves monitoring and reserving.",
      more: {
        title: "Monitoring and reserving",
        text: [
          "When the regulator sets the third-party price, an Indian insurer cannot charge its own injury relativities. The modelling still matters.",
          "Monitoring: comparing actual injury claims with what the model expects, segment by segment, shows where the set price is losing money and where the book is drifting. Pooled through the IIB, such figures inform the centrally set premiums.",
          "Reserving: injury claims take years to settle, and many are reported late (IBNR, from the Records Room). A model of how many to expect, and how large, helps set aside enough money for claims not yet paid.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep12s9State.india, 600),
    },
    {
      caption: `Rohan. His property-damage frequency is ${motorDec(ep12Y.pd_base, 4)} × ${motorDec(ep12Y.young, 3)} × ${motorDec(ep12Y.metro, 3)} = ${motorDec(ep12Y.pd_frequency, 4)}. Times the ratio ${motorDec(ep12Y.ratio, 4)}: ${motorDec(ep12Y.bi_frequency, 5)} injury claims a year.`,
      more: {
        title: "Rohan's injury frequency",
        text: [
          `The property-damage model's base is ${motorDec(ep12Y.pd_base, 4)}. Rohan is aged 22 (× ${motorDec(ep12Y.young, 3)}) and lives in a metro area (× ${motorDec(ep12Y.metro, 3)}): ${motorDec(ep12Y.pd_base, 4)} × ${motorDec(ep12Y.young, 3)} × ${motorDec(ep12Y.metro, 3)} = ${motorDec(ep12Y.pd_base * ep12Y.young * ep12Y.metro, 5)}, which rounds to ${motorDec(ep12Y.pd_frequency, 4)}.`,
          `Borrowing strength: injury claims = ${motorDec(ep12Y.ratio, 4)} × property-damage claims. ${motorDec(ep12Y.pd_frequency, 4)} × ${motorDec(ep12Y.ratio, 4)} = ${motorDec(ep12Y.pd_frequency * ep12Y.ratio, 6)}, about ${motorDec(ep12Y.bi_frequency, 5)}: roughly one injury claim in ${motorNum(Math.round(1 / ep12Y.bi_frequency))} years.`,
          "Rohan's quote uses the plain borrowed model, with no adjustment: he is not rural, and no adjustment passed its test.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s9State.checks, 300);
        await sceneFadeOut(ctx, ep12s9State.india, 300);
        await sceneFadeIn(ctx, ep12s9State.rohan, 500);
        await formulaBuild(ctx, ep12s9State.f1, ep12s9Ids1, { each: 220 });
        await formulaBuild(ctx, ep12s9State.f2, ep12s9Ids2, { each: 260 });
      },
    },
    {
      caption: `Times the capped severity: ${motorDec(ep12Y.bi_frequency, 5)} × ${motorEur(ep12Y.capped_severity)} = ${motorEur(ep12Y.line, 2)}. Add the large-loss load, ${motorEur(ep12Y.load, 2)}: ${motorEur(ep12Y.together, 2)} a year for the harm he might do to others.`,
      more: {
        title: "Rohan's bodily-injury cost",
        text: [
          `Attritional part: frequency × capped severity = ${motorDec(ep12Y.bi_frequency, 5)} × ${motorNum(ep12Y.capped_severity)} = ${motorDec(ep12Y.bi_frequency * ep12Y.capped_severity, 4)}, about ${motorEur(ep12Y.line, 2)}. The capped severity is the book's average injury claim with each cut at ${motorEur(ep12Large.cap)}.`,
          `Large part: the load of ${motorEur(ep12Y.load, 2)} per car-year, the same for every car. Together ${motorEur(ep12Y.line, 2)} + ${motorEur(ep12Y.load, 2)} = ${motorEur(ep12Y.together, 2)}.`,
          "These two lines join Rohan's own-damage and property-damage lines at the Price Tag Office. Remember the tail's warning, though: the load rests on three claims.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep12s9State.f3, ep12s9Ids3, { each: 220 }),
    },
  ],
};
