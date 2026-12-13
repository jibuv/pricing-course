/**
 * scenes_a.js — episode 13, scenes 1–2: arriving at the Mixing Room, where the
 * frequency and severity models pour into one pure premium for the base car,
 * then why the relativities multiply and the coefficients add.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorEur, motorDec, motorNum } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fSub, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep13Comb, ep13Flask, ep13Pour } from "./ep13_world.js";

const ep13Bf = ep13Comb.base_frequency;
const ep13Bs = ep13Comb.base_severity;

/* ------------------------------------------------------------ scene 1 */

const ep13s1State = { freq: null, sev: null, bowl: null, formula: null, cards: null };
const ep13s1Ids = ["pp", "eq", "f", "x", "s"];

function ep13s1Setup(ctx) {
  const sign = ctx.el("g", {});
  ctx.el("rect", { x: 560, y: 30, width: 480, height: 76, rx: 14, style: "fill: var(--tone-premium)" }, sign);
  sceneText(ctx, sign, "The Mixing Room", 800, 82, { anchor: "middle", size: 40 }).style.fill = "#1B1433";
  ep13s1State.freq = ep13Flask(ctx, ctx.root, { x: 260, y: 400, tone: "claims", title: "Frequency model", value: `base ${motorDec(ep13Bf, 4)} claims per car-year`, level: 0.62 });
  ep13s1State.sev = ep13Flask(ctx, ctx.root, { x: 1340, y: 400, tone: "cost", title: "Severity model", value: `base ${motorEur(ep13Bs)} per repair claim`, level: 0.62 });
  for (const f of [ep13s1State.freq, ep13s1State.sev]) f.group.style.opacity = "0";
  const bowl = ctx.el("g", {});
  ctx.el("path", { d: "M640 360 Q800 520 960 360 Z", style: "fill: var(--tone-premium); fill-opacity: 0.85; stroke: rgba(251,241,220,0.8); stroke-width: 4" }, bowl);
  ctx.el("rect", { x: 620, y: 350, width: 360, height: 14, rx: 7, style: "fill: rgba(251,241,220,0.8)" }, bowl);
  sceneText(ctx, bowl, "Pure premium", 800, 300, { anchor: "middle", tone: "premium" });
  bowl.style.opacity = "0";
  ep13s1State.bowl = bowl;
  ep13s1State.formula = formulaDraw(ctx, fRow([
    fText(motorEur(ep13Comb.base_pp, 2), { id: "pp", tone: "premium" }), fOp("=", { id: "eq" }),
    fText(motorDec(ep13Bf, 4), { id: "f", tone: "claims" }), fOp("×", { id: "x" }),
    fText(motorEur(ep13Bs), { id: "s", tone: "cost" }),
  ]), { x: 800, y: 600, size: 48, align: "centre" });
  formulaHide(ep13s1State.formula, ep13s1Ids);
  const cards = ctx.el("g", {});
  motorCard(ctx, cards, 120, 500, { width: 620, title: "Frequency: claims per car-year", tone: "claims", size: 24, lines: ["Driver age · body type · location · vehicle age"] });
  motorCard(ctx, cards, 860, 500, { width: 620, title: "Severity: cost per repair claim", tone: "cost", size: 24, lines: ["Body type · value band · vehicle age"] });
  cards.style.opacity = "0";
  ep13s1State.cards = cards;
}

export const ep13Scene1 = {
  id: "ep13-s1",
  title: "The Mixing Room",
  kind: "film",
  setup: ep13s1Setup,
  beats: [
    {
      caption: "Welcome to the Mixing Room. Two models arrive from earlier stations: one counts claims per car-year, the other prices each claim. Here they mix into one figure.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep13s1State.freq.group, 400);
        await sceneFadeIn(ctx, ep13s1State.sev.group, 400);
        await sceneFadeIn(ctx, ep13s1State.bowl, 400);
      },
    },
    {
      caption: `The base car: ${motorDec(ep13Bf, 4)} claims per car-year × ${motorEur(ep13Bs)} per claim = ${motorEur(ep13Comb.base_pp, 2)}. Its pure premium, the expected cost per car-year.`,
      more: {
        title: "Why frequency × severity is the expected cost",
        text: [
          `Frequency is claims per car-year; severity is cost per claim. Multiply them and the "claims" cancel: (claims ÷ car-year) × (€ ÷ claim) = € ÷ car-year.`,
          `For the base car of the Small Motor Book: ${motorDec(ep13Bf, 4)} × ${motorNum(ep13Bs)} = ${motorDec(ep13Comb.base_pp, 2)}. On average, a base car costs ${motorEur(ep13Comb.base_pp, 2)} of repairs a year.`,
          "The severity model here is the one for partial repairs from the Severity Garage. Total losses and third-party claims are separate perils with their own models; we add the perils up later.",
        ],
      },
      run: async (ctx) => {
        await Promise.all([ep13Pour(ctx, ctx.root, [290, 170], [770, 380], "claims"), ep13Pour(ctx, ctx.root, [1310, 170], [830, 380], "cost")]);
        await formulaBuild(ctx, ep13s1State.formula, ep13s1Ids, { each: 260 });
      },
    },
    {
      caption: "Most cars are not base cars. Each model has its own relativities, and the two models do not even use the same rating factors. How do they mix?",
      more: "The frequency model uses four factors: driver age, body type, location and vehicle age. The partial-repair severity model uses three: body type, value band and vehicle age. Body type and vehicle age are in both; driver age and location only change how often claims happen; value band only changes what a repair costs.",
      run: async (ctx) => {
        await ctx.animate(ep13s1State.formula.group, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
        ep13s1State.formula.group.style.opacity = "0";
        await sceneFadeIn(ctx, ep13s1State.cards, 500);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep13s2State = { f1: null, f2: null, f3: null };
const ep13s2Ids1 = ["a-pp", "a-eq", "a-f", "a-x", "a-s"];
const ep13s2Ids2 = ["b-eq", "b-base", "b-x", "b-rel"];
const ep13s2Ids3 = ["c-lhs", "c-eq", "c-base", "c-p", "c-beta"];

function ep13s2Setup(ctx) {
  sceneText(ctx, ctx.root, "Both models use a log link: a base times relativities", 800, 80, { anchor: "middle", cls: "scene-small" });
  ep13s2State.f1 = formulaDraw(ctx, fRow([
    fText("pure premium", { id: "a-pp", tone: "premium" }), fOp("=", { id: "a-eq" }),
    fParen(fRow([fText("base"), fSub(fText(" "), fText("f")), fOp("×"), fText("rel"), fSub(fText(" "), fText("f"))]), "(", { id: "a-f", tone: "claims" }),
    fOp("×", { id: "a-x" }),
    fParen(fRow([fText("base"), fSub(fText(" "), fText("s")), fOp("×"), fText("rel"), fSub(fText(" "), fText("s"))]), "(", { id: "a-s", tone: "cost" }),
  ]), { x: 800, y: 210, size: 44, align: "centre" });
  ep13s2State.f2 = formulaDraw(ctx, fRow([
    fOp("=", { id: "b-eq" }),
    fParen(fRow([fText("base"), fSub(fText(" "), fText("f")), fOp("×"), fText("base"), fSub(fText(" "), fText("s"))]), "(", { id: "b-base", tone: "premium" }),
    fOp("×", { id: "b-x" }),
    fParen(fRow([fText("rel"), fSub(fText(" "), fText("f")), fOp("×"), fText("rel"), fSub(fText(" "), fText("s"))]), "(", { id: "b-rel", tone: "model" }),
  ]), { x: 800, y: 340, size: 44, align: "centre" });
  ep13s2State.f3 = formulaDraw(ctx, fRow([
    fText("ln(pure premium)", { id: "c-lhs", tone: "premium" }), fOp("=", { id: "c-eq" }),
    fParen(fRow([fSub(fVar("β"), fText("0f")), fOp("+"), fSub(fVar("β"), fText("0s"))]), "(", { id: "c-base", tone: "premium" }),
    fOp("+", { id: "c-p" }),
    fParen(fRow([fSub(fVar("β"), fText("f")), fOp("+"), fSub(fVar("β"), fText("s"))]), "(", { id: "c-beta", tone: "model" }),
  ]), { x: 800, y: 540, size: 44, align: "centre" });
  formulaHide(ep13s2State.f1, ep13s2Ids1);
  formulaHide(ep13s2State.f2, ep13s2Ids2);
  formulaHide(ep13s2State.f3, ep13s2Ids3);
}

export const ep13Scene2 = {
  id: "ep13-s2",
  title: "Multiply the relativities, add the coefficients",
  kind: "film",
  setup: ep13s2Setup,
  beats: [
    {
      caption: "Frequency is its base times its relativities; so is severity. Write the pure premium out: two brackets multiplied together.",
      run: (ctx) => formulaBuild(ctx, ep13s2State.f1, ep13s2Ids1, { each: 300 }),
    },
    {
      caption: "Numbers can be multiplied in any order, so regroup: the base pure premium times (frequency relativity × severity relativity).",
      more: {
        title: "Regrouping a product",
        text: [
          "For any numbers, a × b × c × d = (a × c) × (b × d): multiplication does not care about order or grouping.",
          `So (base frequency × frequency relativity) × (base severity × severity relativity) = (${motorDec(ep13Bf, 4)} × ${motorNum(ep13Bs)}) × (frequency relativity × severity relativity) = ${motorDec(ep13Comb.base_pp, 2)} × (frequency relativity × severity relativity).`,
          "The first bracket is the base car's pure premium. The second is the pure premium relativity: the two models' relativities multiplied.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep13s2State.f2, ep13s2Ids2, { each: 300 }),
    },
    {
      caption: "Take logs and every × becomes +. On the log scale the two models' coefficients simply add: β for the pure premium = β from frequency + β from severity.",
      more: {
        title: "The same thing on the log scale",
        text: [
          "The log rule: ln(a × b) = ln(a) + ln(b). A relativity is e to the power of its coefficient β, so ln(relativity) = β.",
          `The bases: ln(${motorDec(ep13Bf, 4)}) = ${motorDec(ep13Comb.ln_base_f, 4)} and ln(${motorNum(ep13Bs)}) = ${motorDec(ep13Comb.ln_base_s, 4)}. Add them: ${motorDec(ep13Comb.ln_base_sum, 4)}. Undo the log: e^${motorDec(ep13Comb.ln_base_sum, 4)} = ${motorDec(ep13Comb.exp_base_sum, 2)}, the base pure premium again (a cent apart, from rounding the logs to four places).`,
          "So a pure premium model with a log link can be written down without fitting anything new: add the two coefficients for each level.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep13s2State.f3, ep13s2Ids3, { each: 300 }),
    },
  ],
};
