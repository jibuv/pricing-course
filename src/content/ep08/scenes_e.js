/**
 * scenes_e.js — episode 8, scene 8 and decision 3: own-damage severity put
 * back together from its pieces (write-off chance × net write-off cost plus
 * repair chance × average repair), worked for a new and an old car; the
 * learner predicts which costs more per claim; then Rohan's own figure.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorEur, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fParen, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep08Signed } from "./ep08_world.js";

const [ep08New, ep08Old] = bibleFigures.ep08.two_cars.cars;
const ep08Ro = bibleFigures.rohan.od_severity;
const ep08Ro8 = bibleFigures.ep08.rohan;
const ep08Sal = bibleFigures.ep08.yard.salvage_share;
const ep08eFit = bibleFigures.small.total_loss;
const ep08Betas = bibleFigures.ep08.tl.fitted_betas;
const ep08Eta = (c) => `${c.terms.map(([, b], i) => (i === 0 ? ep08Signed(b, 3) : `${b < 0 ? "−" : "+"} ${motorDec(Math.abs(b), 3)}`)).join(" ")} = ${ep08Signed(c.eta, 3)}`;
const ep08Age = { "0-2": "0–2 years", "8+": "8+ years" };

/** A car with its figures underneath; returns the car group and the line nodes. */
function ep08CarCard(ctx, x, car, tone, lines) {
  const g = ctx.el("g", {});
  motorCar(ctx, g, x, 250, { body: "sedan", tone, scale: 0.8 });
  sceneText(ctx, g, `${motorEur(car.value)} car, ${ep08Age[car.vehicle_age]}`, x, 310, { anchor: "middle", tone });
  const nodes = lines.map(([text, t], i) => {
    const n = sceneText(ctx, g, text, x, 370 + i * 50, { anchor: "middle", cls: "scene-small", tone: t, size: 26 });
    n.style.opacity = "0";
    return n;
  });
  return { g, nodes };
}

/* ------------------------------------------------------------ scene 8 */

const ep08s8State = { formula: null, cards: [] };
const ep08s8Ids = ["f-sev", "f-eq", "f-p", "f-x1", "f-tl", "f-plus", "f-q", "f-x2", "f-part"];

function ep08s8Lines(c) {
  return [
    [`η = ${ep08Eta(c)}`, "place"],
    [`P(write-off) = ${motorDec(c.p_total_loss, 4)}`, "rose"],
    [`Write-off: ${motorEur(c.value)} − ${motorEur(c.salvage)} = ${motorEur(c.total_loss_cost)}`, "cost"],
    [`Average repair: ${motorEur(c.partial)}`, "blade"],
  ];
}

function ep08s8Setup(ctx) {
  ep08s8State.formula = formulaDraw(ctx, fRow([
    fText("Severity", { id: "f-sev", tone: "cost" }), fOp("=", { id: "f-eq" }), fVar("P", { id: "f-p", tone: "rose" }), fOp("×", { id: "f-x1" }),
    fParen(fRow([fText("value"), fOp("−"), fText("salvage")]), "(", { id: "f-tl" }), fOp("+", { id: "f-plus" }),
    fParen(fRow([fNum("1"), fOp("−"), fVar("P", { tone: "rose" })]), "(", { id: "f-q" }), fOp("×", { id: "f-x2" }),
    fText("average repair", { id: "f-part", tone: "blade" }),
  ]), { x: 800, y: 110, size: 40, align: "centre" });
  formulaHide(ep08s8State.formula, ep08s8Ids);
  ep08s8State.cards = [ep08CarCard(ctx, 420, ep08New, "sky", ep08s8Lines(ep08New)), ep08CarCard(ctx, 1180, ep08Old, "muted", ep08s8Lines(ep08Old))];
  for (const c of ep08s8State.cards) c.g.style.opacity = "0";
}

export const ep08Scene8 = {
  id: "ep08-s8",
  title: "Putting the claim back together",
  kind: "film",
  setup: ep08s8Setup,
  beats: [
    {
      caption: "An own-damage claim is either a write-off, with probability P, costing the value minus salvage, or a repair. Average the two outcomes, weighted by their chances.",
      more: "This is an expected value, as at the Dice Hall: each outcome times its probability, added up. The two outcomes are a write-off (probability P, cost = value − salvage) and a repair (probability 1 − P, cost = the average repair for that car). P comes from the logistic regression; the average repair comes from a Gamma model fitted to repair claims only, as at the Severity Garage. Each piece has its own model, and this formula joins them.",
      run: (ctx) => formulaBuild(ctx, ep08s8State.formula, ep08s8Ids, { each: 250 }),
    },
    {
      caption: `Two sedans. A new ${motorEur(ep08New.value)} car: η = ${ep08Signed(ep08New.eta, 3)}, P = ${motorDec(ep08New.p_total_loss, 4)}. An old ${motorEur(ep08Old.value)} car: η = ${ep08Signed(ep08Old.eta, 3)}, P = ${motorDec(ep08Old.p_total_loss, 4)}.`,
      more: {
        title: "Each car's write-off probability",
        text: [
          `New car (0 to 2 years, ${motorEur(15000)} to ${motorEur(40000)}): η = intercept + β for 0 to 2 years = ${ep08Eta(ep08New)}. Then e^${motorDec(-ep08New.eta, 3)} = ${motorDec(ep08New.exp_neg_eta, 3)} and P = 1 ÷ (1 + ${motorDec(ep08New.exp_neg_eta, 3)}) = ${motorDec(ep08New.p_total_loss, 4)}.`,
          `Old car (8 years or more, under ${motorEur(15000)}): η = intercept + β for 8+ years + β for under ${motorEur(15000)} = ${ep08Eta(ep08Old)}. Then e^${motorDec(-ep08Old.eta, 3)} = ${motorDec(ep08Old.exp_neg_eta, 3)} and P = 1 ÷ (1 + ${motorDec(ep08Old.exp_neg_eta, 3)}) = ${motorDec(ep08Old.p_total_loss, 4)}.`,
          `Each β is the natural log of a fitted odds ratio from the write-off model: β = ln(odds ratio). For example ln(${motorDec(ep08eFit.odds_ratios["vehicle_age=0-2"], 3)}) = ${ep08Signed(ep08Betas["vehicle_age=0-2"], 3)}.`,
        ],
      },
      run: async (ctx) => {
        for (const c of ep08s8State.cards) {
          await sceneFadeIn(ctx, c.g, 400);
          for (const n of c.nodes.slice(0, 2)) await sceneFadeIn(ctx, n, 300);
        }
      },
    },
    {
      caption: `A write-off costs value minus ${Math.round(ep08Sal * 100)}% salvage: ${motorEur(ep08New.total_loss_cost)} and ${motorEur(ep08Old.total_loss_cost)}. Their average repairs, from the Small Book's repair model: ${motorEur(ep08New.partial)} and ${motorEur(ep08Old.partial)}.`,
      more: `The repair model is a Gamma GLM fitted to the repair claims alone. Its base average is ${motorEur(ep08New.base_severity)}. The new car only differs from the base in age: ${motorEur(ep08New.base_severity)} × ${motorDec(ep08New.severity_relativities[0], 3)} = ${motorEur(ep08New.partial)}. The old car differs in age and value: ${motorEur(ep08Old.base_severity)} × ${motorDec(ep08Old.severity_relativities[0], 3)} × ${motorDec(ep08Old.severity_relativities[1], 3)} = ${motorEur(ep08Old.partial)}. Old, cheap cars cost less to repair. Salvage: 0.20 × ${motorEur(ep08New.value)} = ${motorEur(ep08New.salvage)} and 0.20 × ${motorEur(ep08Old.value)} = ${motorEur(ep08Old.salvage)}.`,
      run: async (ctx) => {
        for (const c of ep08s8State.cards) for (const n of c.nodes.slice(2)) await sceneFadeIn(ctx, n, 300);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep08d3State = { group: null, cards: [], results: [], rohan: null };
const ep08d3Options = [
  { id: "new", label: "The new car", x: 220, y: 580, width: 360, height: 84 },
  { id: "old", label: "The old car", x: 620, y: 580, width: 360, height: 84 },
  { id: "same", label: "About the same", x: 1020, y: 580, width: 360, height: 84 },
];
const ep08d3Hints = {
  old: `The old car is written off more often, but a write-off costs only ${motorEur(ep08Old.total_loss_cost)} and a repair ${motorEur(ep08Old.partial)}. Multiply each cost by its chance.`,
  same: `Work out P × write-off cost + (1 − P) × repair for each car: the two answers differ by about ${motorEur(Math.round((ep08New.severity - ep08Old.severity) / 100) * 100)}.`,
};

function ep08d3Setup(ctx) {
  ep08d3State.cards = [ep08New, ep08Old].map((c, i) => {
    const card = ep08CarCard(ctx, i === 0 ? 420 : 1180, c, i === 0 ? "sky" : "muted", ep08s8Lines(c).slice(1));
    for (const n of card.nodes) n.style.opacity = "1";
    return card;
  });
  ep08d3State.results = [ep08New, ep08Old].map((c, i) => {
    const n = sceneText(ctx, ctx.root, `${motorEur(c.tl_part)} + ${motorEur(c.partial_part)} = ${motorEur(c.severity)}`, i === 0 ? 420 : 1180, 560, { anchor: "middle", tone: "cost", size: 34 });
    n.style.opacity = "0";
    return n;
  });
  const ro = ctx.el("g", {});
  motorCar(ctx, ro, 800, 300, { body: "sports", tone: "claims", scale: 1.1 });
  sceneText(ctx, ro, `Rohan: ${motorEur(ep08Ro8.value)} sports car, 3 to 7 years`, 800, 380, { anchor: "middle", tone: "claims" });
  sceneText(ctx, ro, `${motorDec(ep08Ro.p_total_loss, 4)} × ${motorEur(ep08Ro.total_loss_cost)} + ${motorDec(ep08Ro8.one_minus_p, 4)} × ${motorEur(ep08Ro.partial_severity)}`, 800, 470, { anchor: "middle", size: 34 });
  sceneText(ctx, ro, `= ${motorEur(ep08Ro8.tl_part)} + ${motorEur(ep08Ro8.partial_part)} = ${motorEur(ep08Ro.severity)}`, 800, 540, { anchor: "middle", tone: "cost", size: 40 });
  ro.style.opacity = "0";
  ep08d3State.rohan = ro;
  ep08d3State.group = ctx.el("g", {});
}

export const ep08Decision3 = {
  id: "ep08-d3",
  title: "Which car's claim costs more?",
  kind: "decision",
  setup: ep08d3Setup,
  beats: [
    { caption: `Your call. The old car is ${motorDec(ep08Old.p_total_loss / ep08New.p_total_loss, 1)} times as likely to be written off. On average, whose own-damage claim costs more?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the car whose average own-damage claim is more expensive. Use the formula: P × write-off cost + (1 − P) × average repair.",
      run: async (ctx) => {
        for (;;) {
          ep08d3State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep08d3State.group, prompt: "Higher average claim?", options: ep08d3Options, answer: "new" });
          if (chosen === "new") return;
          ctx.hint(ep08d3Hints[chosen], 6500);
          await ctx.wait(6500);
        }
      },
    },
    {
      caption: `New: ${motorDec(ep08New.p_total_loss, 4)} × ${motorEur(ep08New.total_loss_cost)} + ${motorDec(1 - ep08New.p_total_loss, 4)} × ${motorEur(ep08New.partial)} = ${motorEur(ep08New.severity)}. Old: ${motorEur(ep08Old.severity)}. More write-offs, yet cheaper claims.`,
      more: `New car: write-off part ${motorDec(ep08New.p_total_loss, 4)} × ${motorEur(ep08New.total_loss_cost)} = ${motorEur(ep08New.tl_part)}; repair part ${motorDec(1 - ep08New.p_total_loss, 4)} × ${motorEur(ep08New.partial)} = ${motorEur(ep08New.partial_part)}; total ${motorEur(ep08New.severity)}. Old car: ${motorDec(ep08Old.p_total_loss, 4)} × ${motorEur(ep08Old.total_loss_cost)} = ${motorEur(ep08Old.tl_part)}; ${motorDec(1 - ep08Old.p_total_loss, 4)} × ${motorEur(ep08Old.partial)} = ${motorEur(ep08Old.partial_part)}; total ${motorEur(ep08Old.severity)}. The old car's write-offs are frequent but each is small, because its value is small. A likelier write-off does not mean a dearer claim.`,
      run: async (ctx) => {
        ep08d3State.group.replaceChildren();
        for (const n of ep08d3State.results) await sceneFadeIn(ctx, n, 400);
      },
    },
    {
      caption: `Rohan's ${motorEur(ep08Ro8.value)} sports car: η = ${ep08Signed(ep08Ro.eta, 3)}, P = ${motorDec(ep08Ro.p_total_loss, 4)}. His average own-damage claim is ${motorEur(ep08Ro.severity)}. Keep it: his price at the Price Tag Office uses it.`,
      more: `Rohan's car is 3 to 7 years old and worth ${motorEur(ep08Ro8.value)}, both base levels, and a sports car. So η = ${ep08Signed(ep08eFit.intercept, 3)} + ln(${motorDec(ep08eFit.odds_ratios["body=sports"], 3)}) = ${ep08Signed(ep08Ro.eta, 3)}; e^${motorDec(-ep08Ro.eta, 3)} = ${motorDec(ep08Ro8.exp_neg_eta, 3)}, P = ${motorDec(ep08Ro.p_total_loss, 4)}. A write-off costs ${motorEur(ep08Ro8.value)} − ${motorEur(ep08Ro8.salvage)} = ${motorEur(ep08Ro.total_loss_cost)}. His average repair, from the repair model: base ${motorEur(ep08Ro.partial_base)} × sports ${motorDec(ep08Ro.partial_factors["body=sports"], 3)} = ${motorEur(ep08Ro.partial_severity)}. Severity = ${motorEur(ep08Ro8.tl_part)} + ${motorEur(ep08Ro8.partial_part)} = ${motorEur(ep08Ro.severity)}.`,
      run: async (ctx) => {
        for (const c of ep08d3State.cards) await sceneFadeOut(ctx, c.g, 250);
        for (const n of ep08d3State.results) await sceneFadeOut(ctx, n, 250);
        await sceneFadeIn(ctx, ep08d3State.rohan, 600);
      },
    },
  ],
};
