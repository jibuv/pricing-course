/**
 * lab5_scenes.js — Exercise 5, "From pure premium to Rohan's price": add up
 * Rohan's lines, load for expenses and profit, set his no-claim bonus, then
 * apply the regulator's limits to reach the price he was quoted.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorEur, motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const lab5R = bibleFigures.rohan;
const lab5L = lab5R.lines;
const lab5X = lab5R.expenses;
const lab5Band = lab5R.band;
const lab5Eur = (v) => motorEur(v, 2);
const lab5Rd = (v) => Math.round(v * 100) / 100;
const lab5Plr = lab5Rd(1 - lab5X.variable - lab5X.profit);
const lab5Years = lab5R.profile.ncb_years;
const lab5Ink = "#14232B";

/** The tag's lines, in the order they are filled in. */
const lab5Lines = [
  { label: "Own damage", value: lab5Eur(lab5L.own_damage), tone: "cost" },
  { label: "Third-party property", value: lab5Eur(lab5L.tp_property), tone: "cost" },
  { label: "Third-party injury", value: lab5Eur(lab5L.tp_injury), tone: "cost" },
  { label: "Large-loss load", value: lab5Eur(lab5L.large_loss_load), tone: "cost" },
  { label: "Pure premium", value: lab5Eur(lab5R.pure_premium), tone: "cost", rule: true },
  { label: "Gross premium", value: lab5Eur(lab5R.gross), tone: "premium", rule: true },
  { label: `After NCB, ${lab5Years} years`, value: lab5Eur(lab5R.after_ncb), tone: "premium" },
  { label: "Rohan pays", value: lab5Eur(lab5R.final_price), tone: "right", rule: true },
];

/** Rohan's price tag on the right; the first `shown` lines are visible. */
function lab5Tag(ctx, shown) {
  const x0 = 1010;
  const y0 = 60;
  const w = 540;
  const g = ctx.el("g", {});
  ctx.el("path", { d: `M${x0 + 50} ${y0} L${x0 + w - 50} ${y0} L${x0 + w} ${y0 + 50} L${x0 + w} ${y0 + 590} L${x0} ${y0 + 590} L${x0} ${y0 + 50} Z`, style: "fill: var(--tone-paper); stroke: rgba(0,0,0,0.3); stroke-width: 3" }, g);
  ctx.el("circle", { cx: x0 + w / 2, cy: y0 + 34, r: 12, style: "fill: #233A2E" }, g);
  const title = sceneText(ctx, g, "Rohan, 22 · one year's cover", x0 + w / 2, y0 + 90, { anchor: "middle", size: 26 });
  title.style.fill = "#46505a";
  const lines = lab5Lines.map((line, i) => {
    const y = y0 + 150 + i * 56;
    const lg = ctx.el("g", {}, g);
    if (line.rule) ctx.el("line", { x1: x0 + 24, y1: y - 36, x2: x0 + w - 24, y2: y - 36, style: "stroke: rgba(20,35,43,0.45); stroke-width: 2" }, lg);
    ctx.el("rect", { x: x0 + 24, y: y - 20, width: 10, height: 24, rx: 3, style: `fill: var(--tone-${line.tone}); stroke: rgba(0,0,0,0.45); stroke-width: 1.5` }, lg);
    for (const t of [sceneText(ctx, lg, line.label, x0 + 48, y, { size: 26 }), sceneText(ctx, lg, line.value, x0 + w - 28, y, { anchor: "end", size: 26 })]) {
      t.style.fill = lab5Ink;
      if (line.rule) t.style.fontWeight = "700";
    }
    lg.style.opacity = i < shown ? "1" : "0";
    return lg;
  });
  return { g, lines };
}

/** Ask a choice until it is right. */
async function lab5Choose(ctx, group, spec) {
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) return;
    ctx.hint(spec.hints[chosen], 7000);
    await ctx.wait(7000);
  }
}

/* ------------------------------------------------------------ scene 1 */

const lab5s1State = { tag: null, card: null };

function lab5s1Setup(ctx) {
  lab5s1State.card = motorCard(ctx, ctx.root, 90, 150, {
    width: 760, title: "Rohan's profile", tone: "premium", size: 28,
    lines: ["22 years old, lives in a metro area", `Four-year-old sports car worth ${motorEur(lab5R.profile.value)}`, `Claim-free years: ${lab5Years}`],
  }).group;
  lab5s1State.tag = lab5Tag(ctx, 0);
}

export const lab5Scene1 = {
  id: "lab5-s1",
  title: "Rohan's pure premium",
  kind: "film",
  setup: lab5s1Setup,
  beats: [
    {
      caption: "Exercise 5. Rebuild Rohan's price yourself, from the model's expected claims to the figure on his quote.",
      run: (ctx) => ctx.wait(600),
    },
    {
      caption: `The models give his expected claims cost, line by line: own damage, third-party property, third-party injury, and a small load for large losses.`,
      more: {
        title: "Where the four lines come from",
        text: [
          `Own damage is frequency × severity for damage to Rohan's own car: ${lab5Eur(lab5L.own_damage)}. Third-party property and third-party injury cover what he might do to others: ${lab5Eur(lab5L.tp_property)} and ${lab5Eur(lab5L.tp_injury)}.`,
          `Injury claims above the cap were taken out of the injury model and spread over every policy as a large-loss load: ${lab5Eur(lab5L.large_loss_load)} per car-year.`,
          "Each figure is an expected cost for one year of cover: claims only, no running costs, no profit.",
        ],
      },
      run: async (ctx) => {
        for (const l of lab5s1State.tag.lines.slice(0, 4)) await sceneFadeIn(ctx, l, 300);
      },
    },
    {
      caption: `Add them: ${lab5Eur(lab5L.own_damage)} + ${lab5Eur(lab5L.tp_property)} + ${lab5Eur(lab5L.tp_injury)} + ${lab5Eur(lab5L.large_loss_load)} = ${lab5Eur(lab5R.pure_premium)}, Rohan's pure premium.`,
      run: (ctx) => sceneFadeIn(ctx, lab5s1State.tag.lines[4], 400),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const lab5d1State = { tag: null, formula: null, group: null, split: null };
const lab5d1Ids = ["g", "eq", "top", "plr"];
const lab5d1Add = lab5Rd(lab5Rd(lab5R.pure_premium * (1 + lab5X.variable + lab5X.profit)) + lab5X.fixed);
const lab5d1Late = lab5Rd(lab5Rd(lab5R.pure_premium / lab5Plr) + lab5X.fixed);
const lab5d1Options = [
  { id: "add", label: lab5Eur(lab5d1Add), x: 60, y: 580, width: 280, height: 90 },
  { id: "late", label: lab5Eur(lab5d1Late), x: 360, y: 580, width: 280, height: 90 },
  { id: "right", label: lab5Eur(lab5R.gross), x: 660, y: 580, width: 280, height: 90 },
];
const lab5d1Hints = {
  add: `Adding ${motorPct(lab5X.variable + lab5X.profit, 0)} of the pure premium falls short: the expenses and profit are shares of the final price, not of the claims. Divide by ${motorDec(lab5Plr, 2)}.`,
  late: `The fixed ${motorEur(lab5X.fixed)} must go in before dividing, or the ${motorPct(lab5X.variable, 0)} and ${motorPct(lab5X.profit, 0)} taken from the price would not cover it.`,
};

function lab5d1Setup(ctx) {
  lab5d1State.tag = lab5Tag(ctx, 5);
  lab5d1State.formula = formulaDraw(ctx, fRow([
    fText("gross", { id: "g", tone: "premium" }), fOp("=", { id: "eq" }),
    fFrac(fRow([fNum(motorNum(lab5R.pure_premium, 2), { tone: "cost" }), fOp("+"), fNum(String(lab5X.fixed), { tone: "premium" })]),
      fParen(fRow([fNum("1"), fOp("−"), fNum(motorDec(lab5X.variable, 2)), fOp("−"), fNum(motorDec(lab5X.profit, 2))])), { id: "top" }),
    fText("", { id: "plr" }),
  ]), { x: 500, y: 330, size: 40, align: "centre" });
  formulaHide(lab5d1State.formula, lab5d1Ids);
  sceneText(ctx, ctx.root, `Fixed expense ${motorEur(lab5X.fixed)} a policy · variable expense ${motorPct(lab5X.variable, 0)} · profit ${motorPct(lab5X.profit, 0)}`, 500, 150, { anchor: "middle", size: 26 });
  lab5d1State.split = sceneText(ctx, ctx.root, "", 500, 500, { anchor: "middle", size: 26, tone: "prompt" });
  lab5d1State.group = ctx.el("g", {});
}

export const lab5Decision1 = {
  id: "lab5-d1",
  title: "Load for expenses and profit",
  kind: "decision",
  setup: lab5d1Setup,
  beats: [
    {
      caption: `The insurer spends ${motorEur(lab5X.fixed)} on every policy, ${motorPct(lab5X.variable, 0)} of each price on commission and running costs, and wants ${motorPct(lab5X.profit, 0)} of each price as profit.`,
      run: (ctx) => formulaBuild(ctx, lab5d1State.formula, lab5d1Ids, { each: 300 }),
    },
    {
      caption: "Your call. What gross premium covers the claims, the fixed expense, the variable expense and the profit?",
      run: (ctx) => lab5Choose(ctx, lab5d1State.group, { prompt: "Rohan's gross premium", options: lab5d1Options, answer: "right", hints: lab5d1Hints }),
    },
    {
      caption: `(${lab5Eur(lab5R.pure_premium)} + ${motorEur(lab5X.fixed)}) ÷ ${motorDec(lab5Plr, 2)} = ${lab5Eur(lab5R.gross)}. Check: ${motorPct(lab5X.variable, 0)} and ${motorPct(lab5X.profit, 0)} of it, plus ${motorEur(lab5X.fixed)}, plus the claims, add back up.`,
      more: {
        title: "Why divide by the permissible loss ratio",
        text: [
          `The variable expense and profit are shares of the gross premium G itself. So G must satisfy G = pure premium + fixed expense + ${motorDec(lab5X.variable, 2)}G + ${motorDec(lab5X.profit, 2)}G. Move the G terms left: G × (1 − ${motorDec(lab5X.variable, 2)} − ${motorDec(lab5X.profit, 2)}) = ${lab5Eur(lab5R.pure_premium)} + ${motorEur(lab5X.fixed)}.`,
          `1 − ${motorDec(lab5X.variable, 2)} − ${motorDec(lab5X.profit, 2)} = ${motorDec(lab5Plr, 2)} is the permissible loss ratio: the share of the price left for claims and fixed costs. G = ${lab5Eur(lab5R.pure_premium + lab5X.fixed)} ÷ ${motorDec(lab5Plr, 2)} = ${lab5Eur(lab5R.gross)}.`,
          `Check: ${motorPct(lab5X.variable, 0)} × ${lab5Eur(lab5R.gross)} = ${lab5Eur(lab5Rd(lab5X.variable * lab5R.gross))}; ${motorPct(lab5X.profit, 0)} × ${lab5Eur(lab5R.gross)} = ${lab5Eur(lab5Rd(lab5X.profit * lab5R.gross))}; adding ${motorEur(lab5X.fixed)} and ${lab5Eur(lab5R.pure_premium)} gives ${lab5Eur(lab5Rd(lab5Rd(lab5X.variable * lab5R.gross) + lab5Rd(lab5X.profit * lab5R.gross) + lab5X.fixed + lab5R.pure_premium))}.`,
        ],
      },
      run: async (ctx) => {
        lab5d1State.group.replaceChildren();
        lab5d1State.split.textContent = `${lab5Eur(lab5Rd(lab5X.variable * lab5R.gross))} + ${lab5Eur(lab5Rd(lab5X.profit * lab5R.gross))} + ${motorEur(lab5X.fixed)} + ${lab5Eur(lab5R.pure_premium)} = ${lab5Eur(lab5R.gross)}`;
        await sceneFadeIn(ctx, lab5d1State.tag.lines[5], 400);
        await sceneFadeIn(ctx, lab5d1State.split, 400);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const lab5d2State = { tag: null, group: null, readout: null, scale: [] };
const lab5d2Start = 3;
const lab5d2Price = (y) => lab5Rd(lab5R.gross * (1 - lab5R.ncb_scale[y]));

function lab5d2Show(y) {
  lab5d2State.readout.textContent = `${y} claim-free years: ${lab5Eur(lab5R.gross)} × (1 − ${motorDec(lab5R.ncb_scale[y], 2)}) = ${lab5Eur(lab5d2Price(y))}`;
  lab5d2State.scale.forEach((t, k) => { t.style.fill = k === y ? "var(--tone-sun)" : ""; });
}

function lab5d2Setup(ctx) {
  lab5d2State.tag = lab5Tag(ctx, 6);
  sceneText(ctx, ctx.root, "No-claim bonus (illustration)", 500, 130, { anchor: "middle", size: 28, tone: "premium" });
  lab5d2State.scale = lab5R.ncb_scale.map((d, k) => sceneText(ctx, ctx.root, `${k} yr: −${motorPct(d, 0)}`, 140 + (k % 3) * 260, 200 + Math.floor(k / 3) * 56, { size: 28 }));
  lab5d2State.readout = sceneText(ctx, ctx.root, "", 500, 420, { anchor: "middle", size: 28, tone: "prompt" });
  sceneText(ctx, ctx.root, `Rohan's profile: claim-free years ${lab5Years}`, 500, 340, { anchor: "middle", size: 26 });
  lab5d2State.group = ctx.el("g", {});
  lab5d2Show(lab5d2Start);
}

async function lab5d2Ask(ctx) {
  let value = lab5d2Start;
  for (;;) {
    lab5d2State.group.replaceChildren();
    value = await ctx.ask({
      type: "slider", root: lab5d2State.group, prompt: "Claim-free years", x1: 160, x2: 840, y: 560,
      min: 0, max: 5, step: 1, value, target: lab5Years, tolerance: 0.1, stops: [0, 1, 2, 3, 4, 5],
      format: (v) => `${v} years`, onChange: (v) => lab5d2Show(v),
    });
    lab5d2Show(value);
    if (Math.abs(value - lab5Years) < 0.1) return;
    ctx.hint(`Check Rohan's profile: he has ${lab5Years} claim-free years, so his discount is ${motorPct(lab5R.ncb_scale[lab5Years], 0)}.`, 3000);
  }
}

export const lab5Decision2 = {
  id: "lab5-d2",
  title: "Apply the no-claim bonus",
  kind: "decision",
  setup: lab5d2Setup,
  beats: [
    {
      caption: "Each year without a claim earns a discount, the no-claim bonus (NCB). Your turn: set the slider to Rohan's claim-free years and read his price.",
      more: {
        title: "How the NCB works",
        text: [
          `The scale here is an illustration shaped like an Indian one: ${lab5R.ncb_scale.map((d, k) => `${k} years ${motorPct(d, 0)}`).join(", ")}. The discount multiplies the gross premium: price × (1 − discount).`,
          `With ${lab5d2Start} claim-free years Rohan would pay ${lab5Eur(lab5R.gross)} × (1 − ${motorDec(lab5R.ncb_scale[lab5d2Start], 2)}) = ${lab5Eur(lab5d2Price(lab5d2Start))}. But he has only just started driving his own car.`,
        ],
      },
      run: (ctx) => lab5d2Ask(ctx),
    },
    {
      caption: `${lab5Years} claim-free years: no discount yet. ${lab5Eur(lab5R.gross)} × (1 − ${motorDec(lab5R.ncb_discount, 0)}) = ${lab5Eur(lab5R.after_ncb)}, Rohan's technical price.`,
      run: async (ctx) => {
        lab5d2State.group.replaceChildren();
        lab5d2Show(lab5Years);
        await sceneFadeIn(ctx, lab5d2State.tag.lines[6], 400);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const lab5d3State = { tag: null, group: null };
const lab5d3X = (v) => 120 + (v / 2000) * 760;

function lab5d3Setup(ctx) {
  lab5d3State.tag = lab5Tag(ctx, 7);
  sceneText(ctx, ctx.root, "The regulator's limits (illustration)", 500, 130, { anchor: "middle", size: 28, tone: "premium" });
  sceneText(ctx, ctx.root, `At least ${motorEur(lab5Band.floor)}; at most ${motorPct(lab5Band.cap_pct, 0)} of the car's value`, 500, 190, { anchor: "middle", size: 26 });
  sceneText(ctx, ctx.root, `${motorPct(lab5Band.cap_pct, 0)} × ${motorEur(lab5R.profile.value)} = ${motorEur(lab5Band.cap)}`, 500, 240, { anchor: "middle", size: 26 });
  const g = ctx.el("g", {});
  ctx.el("rect", { x: lab5d3X(lab5Band.floor), y: 380, width: lab5d3X(lab5Band.cap) - lab5d3X(lab5Band.floor), height: 40, rx: 8, style: "fill: var(--tone-right); fill-opacity: 0.25" }, g);
  sceneText(ctx, g, "allowed prices", (lab5d3X(lab5Band.floor) + lab5d3X(lab5Band.cap)) / 2, 368, { anchor: "middle", cls: "scene-small" });
  lab5d3State.group = ctx.el("g", {});
}

export const lab5Decision3 = {
  id: "lab5-d3",
  title: "The regulator's limits",
  kind: "decision",
  setup: lab5d3Setup,
  beats: [
    {
      caption: `Last step. In this market the regulator says a price must be at least ${motorEur(lab5Band.floor)} and at most ${motorPct(lab5Band.cap_pct, 0)} of the car's value. Your call: what does Rohan pay?`,
      more: "This rule is an illustration shaped like a UAE rule for saloon cars: a fixed minimum, and a maximum set as a share of the car's value. Prices inside the limits stand; a price below the minimum is raised to it; a price above the maximum is cut to it.",
      run: async (ctx) => {
        for (;;) {
          lab5d3State.group.replaceChildren();
          const chosen = await ctx.ask({
            type: "marker", root: lab5d3State.group, y: 400, prompt: "What Rohan pays", value: "tech", answer: "cap",
            stops: [
              { id: "floor", x: lab5d3X(lab5Band.floor), label: motorEur(lab5Band.floor) },
              { id: "cap", x: lab5d3X(lab5Band.cap), label: motorEur(lab5Band.cap) },
              { id: "tech", x: lab5d3X(lab5R.after_ncb), label: lab5Eur(lab5R.after_ncb) },
            ],
          });
          if (chosen === "cap") return;
          ctx.hint(chosen === "tech" ? `${lab5Eur(lab5R.after_ncb)} is above the ${motorEur(lab5Band.cap)} maximum, so it is not allowed.` : `${motorEur(lab5Band.floor)} is the minimum; it applies only to prices below it. Rohan's is far above.`, 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `Cut to the maximum: Rohan pays ${motorEur(lab5R.final_price)}, the quote he was given. The other ${lab5Eur(lab5Rd(lab5R.after_ncb - lab5R.final_price))} of his expected cost must be paid by someone else.`,
      more: {
        title: "Rohan's price, line by line",
        text: [
          `Pure premium ${lab5Eur(lab5R.pure_premium)}; gross premium (${lab5Eur(lab5R.pure_premium)} + ${motorEur(lab5X.fixed)}) ÷ ${motorDec(lab5Plr, 2)} = ${lab5Eur(lab5R.gross)}; no-claim bonus for ${lab5Years} years leaves ${lab5Eur(lab5R.after_ncb)}, his technical price.`,
          `The regulator's maximum is ${motorPct(lab5Band.cap_pct, 0)} × ${motorEur(lab5R.profile.value)} = ${motorEur(lab5Band.cap)}, so the price is cut to ${motorEur(lab5R.final_price)}. The insurer still expects to pay out what the technical price was built to cover, so the shortfall of ${lab5Eur(lab5Rd(lab5R.after_ncb - lab5R.final_price))} has to come from other customers' prices.`,
        ],
      },
      run: async (ctx) => {
        lab5d3State.group.replaceChildren();
        await sceneFadeIn(ctx, lab5d3State.tag.lines[7], 500);
      },
    },
  ],
};
