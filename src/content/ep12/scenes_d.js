/**
 * scenes_d.js — episode 12, scene 5 and decision 3: credibility-blending a
 * relativity towards the borrowed one. A worked example (9 claims where 5
 * were expected), then the learner blends the Small Book's rural relativity.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fSqrt, fFrac, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep12Borrow, ep12Cred, ep12Rel, ep12Choose, ep12Tabs } from "./ep12_world.js";

const ep12W = ep12Cred.worked;
const ep12Full = motorNum(ep12Cred.full);

/**
 * A pull line: from the borrowed value (1, left) towards the level's own A/E (right),
 * with a marker where the blend lands.
 */
function ep12Pull(ctx, parent, y, own, blend, labels) {
  const g = ctx.el("g", {}, parent);
  const x1 = 360;
  const x2 = 1240;
  const sx = (v) => x1 + ((v - 1) / (own - 1)) * (x2 - x1);
  ctx.el("line", { x1, y1: y, x2, y2: y, style: "stroke: rgba(251,241,220,0.35); stroke-width: 8; stroke-linecap: round" }, g);
  ctx.el("circle", { cx: x1, cy: y, r: 14, style: "fill: var(--tone-model)" }, g);
  ctx.el("circle", { cx: x2, cy: y, r: 14, style: "fill: var(--tone-claims)" }, g);
  sceneText(ctx, g, labels[0], x1, y + 52, { anchor: "middle", cls: "scene-small", tone: "model" });
  sceneText(ctx, g, labels[1], x2, y + 52, { anchor: "middle", cls: "scene-small", tone: "claims" });
  const mark = ctx.el("g", {}, g);
  ctx.el("polygon", { points: `${sx(blend)},${y - 18} ${sx(blend) - 16},${y - 44} ${sx(blend) + 16},${y - 44}`, style: "fill: var(--tone-right)" }, mark);
  sceneText(ctx, mark, labels[2], sx(blend), y - 58, { anchor: "middle", cls: "scene-small", tone: "right" });
  mark.style.opacity = "0";
  return { group: g, mark };
}

/* ------------------------------------------------------------ scene 5 */

const ep12s5State = { f1: null, f2: null, pull: null };
const ep12s5Ids1 = ["c-lhs", "c-eq", "c-z", "c-x", "c-ae", "c-plus", "c-1z", "c-x2", "c-one"];
const ep12s5Ids2 = ["d-z", "d-zv", "d-x", "d-ae", "d-plus", "d-1z", "d-eq", "d-ans"];

function ep12s5Setup(ctx) {
  ep12s5State.f1 = formulaDraw(ctx, fRow([
    fText("adjustment", { id: "c-lhs", tone: "right" }), fOp("=", { id: "c-eq" }),
    fText("Z", { id: "c-z", tone: "prompt" }), fOp("×", { id: "c-x" }), fFrac(fText("A"), fText("E"), { id: "c-ae", tone: "claims" }),
    fOp("+", { id: "c-plus" }), fParen(fRow([fNum("1"), fOp("−"), fText("Z")]), "(", { id: "c-1z", tone: "prompt" }),
    fOp("×", { id: "c-x2" }), fNum("1", { id: "c-one", tone: "model" }),
  ]), { x: 800, y: 110, size: 44, align: "centre" });
  ep12s5State.f2 = formulaDraw(ctx, fRow([
    fText("Z =", { id: "d-z", tone: "prompt" }), fSqrt(fFrac(fNum(String(ep12W.n)), fNum(ep12Full)), { id: "d-zv", tone: "prompt" }),
    fRow([fText(`= ${motorDec(ep12W.z, 2)}`), fOp("→")], { id: "d-x" }),
    fText(`${motorDec(ep12W.z, 2)} × ${motorDec(ep12W.ae, 2)}`, { id: "d-ae", tone: "claims" }), fOp("+", { id: "d-plus" }),
    fText(motorDec(1 - ep12W.z, 2), { id: "d-1z", tone: "model" }), fOp("=", { id: "d-eq" }),
    fNum(motorDec(ep12W.adjustment, 2), { id: "d-ans", tone: "right" }),
  ]), { x: 800, y: 290, size: 40, align: "centre" });
  formulaHide(ep12s5State.f1, ep12s5Ids1);
  formulaHide(ep12s5State.f2, ep12s5Ids2);
  ep12s5State.pull = ep12Pull(ctx, ctx.root, 520, ep12W.ae, ep12W.adjustment,
    ["borrowed: × 1", `own data: A/E ${motorDec(ep12W.ae, 2)}`, `blend ${motorDec(ep12W.adjustment, 2)}`]);
  ep12s5State.pull.group.style.opacity = "0";
}

export const ep12Scene5 = {
  id: "ep12-s5",
  title: "Credibility blending",
  kind: "film",
  setup: ep12s5Setup,
  beats: [
    {
      caption: `A gentler fix: credibility. Keep the borrowed relativity, then nudge it by the level's actual ÷ expected claims, A/E, trusted with weight Z = √(n ÷ ${ep12Full}).`,
      more: {
        title: "Blending towards the borrowed relativity",
        text: [
          "A is the level's actual injury claims; E is what the borrowed model expected for that level. If borrowing were perfect for the level, A/E would be about 1.",
          `Credibility from the Tuning Shop says how far to believe the level's own A/E: Z = √(n ÷ ${ep12Full}), where n is its claim count, capped at 1. The rest of the weight, 1 − Z, stays on the borrowed answer, which means an adjustment of 1.`,
          "The blended relativity is then the borrowed (property-damage) relativity × the adjustment. With few claims the adjustment stays near 1; with many it moves towards the level's own A/E.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep12s5State.f1, ep12s5Ids1, { each: 260 }),
    },
    {
      caption: `Say a level has ${ep12W.n} injury claims where the borrowed model expected ${ep12W.expected}: A/E = ${motorDec(ep12W.ae, 2)}. Z = √(${ep12W.n} ÷ ${ep12Full}) = ${motorDec(ep12W.z, 2)}. Adjustment = ${motorDec(ep12W.adjustment, 2)}.`,
      more: {
        title: "The worked example, step by step",
        text: [
          `A/E = ${ep12W.n} ÷ ${ep12W.expected} = ${motorDec(ep12W.ae, 2)}: the level had ${Math.round((ep12W.ae - 1) * 100)}% more claims than borrowing predicted.`,
          `Z = √(${ep12W.n} ÷ ${ep12Full}) = √${motorDec(ep12W.inside_sqrt, 4)} = ${motorDec(ep12W.z_exact, 4)}, about ${motorDec(ep12W.z, 2)}. So 1 − Z = ${motorDec(1 - ep12W.z, 2)}.`,
          `Adjustment = ${motorDec(ep12W.z, 2)} × ${motorDec(ep12W.ae, 2)} + ${motorDec(1 - ep12W.z, 2)} × 1 = ${motorDec(ep12W.z * ep12W.ae, 3)} + ${motorDec(1 - ep12W.z, 2)} = ${motorDec(ep12W.z * ep12W.ae + 1 - ep12W.z, 3)}, which rounds to ${motorDec(ep12W.adjustment, 2)}. The level's relativity becomes its borrowed relativity × ${motorDec(ep12W.adjustment, 2)}.`,
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep12s5State.f2, ep12s5Ids2, { each: 240 });
        await sceneFadeIn(ctx, ep12s5State.pull.group, 400);
        await sceneFadeIn(ctx, ep12s5State.pull.mark, 400);
      },
    },
    {
      caption: `${ep12W.n} claims earn ${motorPct(ep12W.z, 0)} trust, so an ${Math.round((ep12W.ae - 1) * 100)}% excess becomes a ${Math.round((ep12W.adjustment - 1) * 100)}% nudge. Rightly: with ${ep12W.expected} expected, luck alone gives ${ep12W.n} or more ${motorPct(ep12W.chance_or_more, 0)} of the time.`,
      more: {
        title: "Is 9 against 5 real?",
        text: [
          `If the borrowed model were exactly right, the level's claims would be a Poisson count with mean ${ep12W.expected}. The chance of ${ep12W.n} or more is 1 − P(0 to ${ep12W.n - 1}) = ${motorDec(ep12W.chance_or_more, 3)}: about 1 level in ${Math.round(1 / ep12W.chance_or_more)} would look this bad by pure luck.`,
          "With a dozen levels in a tariff, one or two such surprises are expected even when nothing is wrong. Credibility protects against chasing them, while still letting a real, persistent difference show through as the claims pile up over the years.",
        ],
      },
      run: (ctx) => ctx.animate(ep12s5State.pull.mark, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 900 }),
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep12dRu = ep12Cred.rural;
const ep12d3State = { group: null, answer: null };

function ep12d3Setup(ctx) {
  motorCard(ctx, ctx.root, 330, 40, {
    width: 940, title: "Rural drivers, injury claims", tone: "claims", size: 30,
    lines: [`Actual claims A: ${ep12dRu.n}`, `Expected by the borrowed model E: ${motorDec(ep12dRu.expected, 1)}  (A/E = ${motorDec(ep12dRu.ae, 2)})`,
      `Property-damage rural relativity: ${ep12Rel(ep12dRu.pd_relativity)}`, `Full credibility: ${ep12Full} claims`],
  });
  ep12d3State.answer = sceneText(ctx, ctx.root, "", 800, 440, { anchor: "middle", size: 34, tone: "right" });
  ep12d3State.group = ctx.el("g", {});
}

const ep12d3Hints = {
  full: `That trusts the ${ep12dRu.n} claims completely (Z = 1), which needs ${ep12Full} claims. Here Z = √(${ep12dRu.n} ÷ ${ep12Full}).`,
  linear: `That used Z = ${ep12dRu.n} ÷ ${ep12Full} = ${motorDec(ep12dRu.linear_z, 2)}. Credibility takes the square root: Z = √(${ep12dRu.n} ÷ ${ep12Full}).`,
};

export const ep12Decision3 = {
  id: "ep12-d3",
  title: "Blend the rural relativity",
  kind: "decision",
  setup: ep12d3Setup,
  beats: [
    {
      caption: `Your call. Rural drivers: ${ep12dRu.n} injury claims, where the borrowed model expected ${motorDec(ep12dRu.expected, 1)} (that is ${motorDec(ep12Borrow.ratio, 4)} × ${ep12dRu.pd_claims} rural property-damage claims).`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Blend the rural relativity: property damage's relativity times the credibility adjustment. Which value is right?",
      run: (ctx) => ep12Choose(ctx, ep12d3State.group, {
        prompt: "Blended rural relativity",
        options: ep12Tabs(["full", "right", "linear"], [ep12Rel(ep12dRu.full_trust), ep12Rel(ep12dRu.blended), ep12Rel(ep12dRu.linear_blended)]),
        answer: "right", hints: ep12d3Hints,
      }),
    },
    {
      caption: `Z = √(${ep12dRu.n} ÷ ${ep12Full}) = ${motorDec(ep12dRu.z, 2)}; adjustment ${motorDec(ep12dRu.adjustment, 2)}; ${ep12Rel(ep12dRu.pd_relativity)} × ${motorDec(ep12dRu.adjustment, 2)} = ${ep12Rel(ep12dRu.blended)}. Towards the true ${motorDec(ep12dRu.true, 2)}, cautiously: more claims would move it further.`,
      more: {
        title: "The rural blend, step by step",
        text: [
          `A/E = ${ep12dRu.n} ÷ ${motorDec(ep12dRu.expected, 1)} = ${motorDec(ep12dRu.ae, 2)}. Z = √(${ep12dRu.n} ÷ ${ep12Full}) = √${motorDec(ep12dRu.inside_sqrt, 4)} = ${motorDec(ep12dRu.z, 2)}.`,
          `Adjustment = ${motorDec(ep12dRu.z, 2)} × ${motorDec(ep12dRu.ae, 2)} + ${motorDec(1 - ep12dRu.z, 2)} = ${motorDec(ep12dRu.z * ep12dRu.ae + 1 - ep12dRu.z, 4)}, about ${motorDec(ep12dRu.adjustment, 2)}. Blended relativity = ${ep12Rel(ep12dRu.pd_relativity)} × ${motorDec(ep12dRu.adjustment, 2)} = ${ep12Rel(ep12dRu.blended)}.`,
          `Full trust would give ${ep12Rel(ep12dRu.pd_relativity)} × ${motorDec(ep12dRu.ae, 2)} = ${ep12Rel(ep12dRu.full_trust)}, closer to the truth this time, but on another book the same ${ep12dRu.n} claims could as easily point the wrong way, as drivers 60+ did. Credibility trades a little bias for a lot less wobble.`,
        ],
      },
      run: async (ctx) => {
        ep12d3State.group.replaceChildren();
        ep12d3State.answer.textContent = `Blended rural relativity: ${ep12Rel(ep12dRu.blended)}`;
        await sceneFadeIn(ctx, ep12d3State.answer, 500);
      },
    },
  ],
};
