/**
 * scenes_a.js — episode 15, scenes 1–2 and decision 1: Rohan's quote reaches
 * the Regulator's Gate; the Tiny Motor Book's old and new tariffs side by
 * side; the learner predicts which cell's price rises most.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCar, motorCard } from "../shared/motor_objects.js";
import { motorGrid } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fFrac } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep15Dis, ep15Twist, ep15Rohan, ep15Gate, ep15Chg, ep15Cell, ep15Choose, ep15Row } from "./ep15_world.js";

const ep15Old = ep15Dis.old_tariff;
const ep15New = ep15Dis.new_relativities;

/* ------------------------------------------------------------ scene 1 */

const ep15s1State = { car: null, tag: null, tagText: null, gate: null, checks: null };

function ep15s1Setup(ctx) {
  ctx.el("rect", { x: 0, y: 560, width: 1600, height: 6, style: "fill: rgba(251,241,220,0.25)" });
  ep15s1State.gate = ep15Gate(ctx, ctx.root, 1150, 560);
  ep15s1State.car = motorCar(ctx, ctx.root, 560, 560, { body: "sports", tone: "claims", scale: 1.2 });
  ep15s1State.car.style.opacity = "0";
  ep15s1State.tag = ctx.el("g", {});
  ctx.el("rect", { x: 380, y: 170, width: 360, height: 150, rx: 16, style: "fill: rgba(255,244,214,0.1); stroke: var(--tone-premium); stroke-width: 3" }, ep15s1State.tag);
  sceneText(ctx, ep15s1State.tag, "Technical price", 560, 220, { anchor: "middle", cls: "scene-small", tone: "premium" });
  ep15s1State.tagText = sceneText(ctx, ep15s1State.tag, motorEur(ep15Twist.technical, 2), 560, 290, { anchor: "middle", size: 54, tone: "premium" });
  ep15s1State.tag.style.opacity = "0";
  ep15s1State.checks = ctx.el("g", {});
  ["How far does each price move?", "Is it fair?", "Does it obey the rules?"].forEach((t, i) => {
    ctx.el("rect", { x: 140 + i * 450, y: 610, width: 420, height: 60, rx: 30, style: "fill: rgba(255,244,214,0.08); stroke: var(--tone-sun); stroke-width: 3" }, ep15s1State.checks);
    sceneText(ctx, ep15s1State.checks, t, 350 + i * 450, 650, { anchor: "middle", size: 26, tone: "sun" });
  });
  ep15s1State.checks.style.opacity = "0";
}

export const ep15Scene1 = {
  id: "ep15-s1",
  title: "The last gate",
  kind: "film",
  setup: ep15s1Setup,
  beats: [
    {
      caption: `Rohan's quote reaches the Regulator's Gate. At the Price Tag Office we rebuilt his technical price, line by line: ${motorEur(ep15Twist.technical, 2)}.`,
      run: async (ctx) => {
        await ctx.animate(ep15s1State.car, [{ opacity: 0, transform: "translate(-200px, 560px) scale(1.2)" }, { opacity: 1, transform: "translate(560px, 560px) scale(1.2)" }], { duration: 900, easing: "ease-out" });
        ep15s1State.car.style.opacity = "1";
        await sceneFadeIn(ctx, ep15s1State.tag, 500);
      },
    },
    {
      caption: `Yet at the Quote Desk his insurer quoted ${motorEur(ep15Rohan.final_price)}. Something stands between the model's price and the price he is charged. This gate holds the answer.`,
      more: {
        title: "Two prices for one driver",
        text: [
          `The technical price is what the models say Rohan should pay: his expected claims of ${motorEur(ep15Rohan.pure_premium, 2)}, plus expenses and profit, gave ${motorEur(ep15Rohan.gross, 2)}. He has no claim-free years, so no-claim bonus leaves it at ${motorEur(ep15Twist.technical, 2)}.`,
          `The price he was quoted, ${motorEur(ep15Rohan.final_price)}, is ${motorEur(ep15Twist.gap, 2)} lower. A model's price is not yet a price a customer pays. Before any price goes live it must pass checks: on customers, on fairness and on the market's rules.`,
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep15s1State.gate.arm, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 500 });
      },
    },
    {
      caption: "Three checks wait here: how far each customer's price moves, whether the prices are fair, and whether they obey the market's rules.",
      run: (ctx) => sceneFadeIn(ctx, ep15s1State.checks, 600),
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep15s2State = { grid: null, oldCard: null, newCard: null, olds: [], formula: null, nums: null };
const ep15s2W = ["w-ch", "w-eq", "w-frac", "w-m", "w-one"];
const ep15s2N = ["n-frac", "n-m", "n-one", "n-eq", "n-ans"];

/** The old-price lines of the Tiny Motor Book grid. */
function ep15s2Grid(ctx, parent, x, y) {
  const grid = motorGrid(ctx, parent, { x, y, cell: [300, 140], gap: 14 });
  const olds = [];
  for (const a of [0, 1]) {
    for (const b of [0, 1]) {
      const c = ep15Cell(a, b);
      olds.push(...grid.fill(a, b, [`old ${motorEur(c.old)}`, `${motorNum(c.exposure)} car-years`], "premium"));
    }
  }
  return { grid, olds };
}

function ep15s2Setup(ctx) {
  const g = ep15s2Grid(ctx, ctx.root, 60, 110);
  ep15s2State.grid = g.grid.group;
  ep15s2State.oldCard = motorCard(ctx, ctx.root, 900, 60, {
    width: 600, title: "Old tariff", tone: "premium", size: 26,
    lines: [`Base ${motorEur(ep15Old.base)}`, `Young driver × ${motorDec(ep15Old.young, 2)}`, `Sports car × ${motorDec(ep15Old.sports, 2)}`],
  }).group;
  ep15s2State.newCard = motorCard(ctx, ctx.root, 900, 290, {
    width: 600, title: "New tariff (same total premium)", tone: "model", size: 26,
    lines: [`Base ${motorEur(ep15Dis.new_base, 2)}`, `Young driver × ${motorDec(ep15New.young, 3)}`, `Sports car × ${motorDec(ep15New.sports, 3)}`],
  }).group;
  ep15s2State.formula = formulaDraw(ctx, fRow([
    fText("change", { id: "w-ch", tone: "sun" }), fOp("=", { id: "w-eq" }),
    fFrac(fText("new", { tone: "model" }), fText("old", { tone: "premium" }), { id: "w-frac" }), fOp("−", { id: "w-m" }), fNum("1", { id: "w-one" }),
  ]), { x: 500, y: 600, size: 40, align: "centre" });
  const c = ep15Cell(0, 0);
  ep15s2State.nums = formulaDraw(ctx, fRow([
    fFrac(fNum(motorDec(c.new, 2), { tone: "model" }), fNum(motorDec(c.old, 0), { tone: "premium" }), { id: "n-frac" }), fOp("−", { id: "n-m" }), fNum("1", { id: "n-one" }),
    fOp("=", { id: "n-eq" }), fNum(ep15Chg(c.change), { id: "n-ans", tone: "sun" }),
  ]), { x: 1150, y: 600, size: 40, align: "centre" });
  formulaHide(ep15s2State.formula, ep15s2W);
  formulaHide(ep15s2State.nums, ep15s2N);
  for (const n of [ep15s2State.grid, ep15s2State.oldCard, ep15s2State.newCard]) n.style.opacity = "0";
}

const ep15c00 = ep15Cell(0, 0);

export const ep15Scene2 = {
  id: "ep15-s2",
  title: "Old price, new price",
  kind: "film",
  setup: ep15s2Setup,
  beats: [
    {
      caption: `Back to the Tiny Motor Book. Its old tariff: a base of ${motorEur(ep15Old.base)}, × ${motorDec(ep15Old.young, 2)} for young drivers, × ${motorDec(ep15Old.sports, 2)} for sports cars. Each cell pays one price.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep15s2State.grid, 500);
        await sceneFadeIn(ctx, ep15s2State.oldCard, 500);
      },
    },
    {
      caption: `The new model: young × ${motorDec(ep15New.young, 3)}, sports × ${motorDec(ep15New.sports, 3)}, and a base of ${motorEur(ep15Dis.new_base, 2)} after the off-balance. The same total premium, shared out differently.`,
      more: {
        title: "Where the new tariff comes from",
        text: [
          `The relativities ${motorDec(ep15New.young, 3)} and ${motorDec(ep15New.sports, 3)} are the Tiny Motor Book's fitted main effects, from the Balance Scales. The base ${motorEur(ep15Dis.new_base, 2)} came from the off-balance at the Price Tag Office.`,
          `The off-balance chose the base so that the whole book pays the same premium as before: ${motorEur(ep15Dis.old_total)} under the old tariff. So on average nothing changes. But each cell's price does change, because the relativities changed.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15s2State.newCard, 600),
    },
    {
      caption: `Each customer's change is new ÷ old − 1. Older drivers in standard cars pay the base alone: ${motorDec(ep15c00.new, 2)} ÷ ${motorDec(ep15c00.old, 0)} − 1 = ${ep15Chg(ep15c00.change)}.`,
      more: {
        title: "A percentage change, step by step",
        text: [
          `Divide the new price by the old: ${motorDec(ep15c00.new, 2)} ÷ ${motorDec(ep15c00.old, 0)} = ${motorDec(ep15c00.ratio, 4)}. That says the new price is ${motorDec(ep15c00.ratio, 4)} times the old one.`,
          `Take away 1 (the old price itself): ${motorDec(ep15c00.ratio, 4)} − 1 = ${motorDec(ep15c00.change, 4)}. As a percentage, × 100: ${ep15Chg(ep15c00.change)}. A minus sign means the price falls; a plus sign means it rises.`,
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep15s2State.formula, ep15s2W, { each: 250 });
        await formulaBuild(ctx, ep15s2State.nums, ep15s2N, { each: 250 });
      },
    },
    {
      caption: "The spread of these changes across all customers is the dislocation. No new tariff should go live before someone has looked at it.",
      more: {
        title: "Dislocation",
        text: [
          "Dislocation is the pattern of price changes customers would see if the new tariff replaced the old one: who goes up, who goes down, and by how much.",
          "A tariff can be right on average and still shock some customers. A firm looks at the dislocation before launch to decide whether to soften big moves, explain them, or check the model again.",
        ],
      },
      run: (ctx) => ctx.wait(600),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep15d1State = { group: null, grid: null, changes: [] };
const ep15d1Options = ep15Row([
  { id: "older-sports", label: "Older, sports" }, { id: "young-standard", label: "Young, standard" }, { id: "young-sports", label: "Young, sports" },
], 560);
const ep15d1Hints = {
  "older-sports": `The sports factor rises from ${motorDec(ep15Old.sports, 2)} to ${motorDec(ep15New.sports, 3)}, but the base falls. Young sports drivers get the sports rise and the young rise.`,
  "young-standard": `The young factor rises from ${motorDec(ep15Old.young, 2)} to ${motorDec(ep15New.young, 3)}, but the base falls. Young sports drivers also get the sports rise.`,
};

function ep15d1Setup(ctx) {
  const g = ep15s2Grid(ctx, ctx.root, 60, 110);
  ep15d1State.grid = g.grid;
  motorCard(ctx, ctx.root, 900, 60, {
    width: 600, title: "Old → new", tone: "model", size: 26,
    lines: [`Base: ${motorEur(ep15Old.base)} → ${motorEur(ep15Dis.new_base, 2)}`, `Young: × ${motorDec(ep15Old.young, 2)} → × ${motorDec(ep15New.young, 3)}`,
      `Sports: × ${motorDec(ep15Old.sports, 2)} → × ${motorDec(ep15New.sports, 3)}`],
  });
  ep15d1State.changes = [];
  for (const a of [0, 1]) {
    for (const b of [0, 1]) {
      const c = ep15Cell(a, b);
      const t = sceneText(ctx, g.grid.boxes[a][b], `new ${motorEur(c.new, 2)} · ${ep15Chg(c.change)}`, 150, 122, { anchor: "middle", cls: "scene-small", tone: c.change > 0 ? "claims" : "premium" });
      t.style.opacity = "0";
      ep15d1State.changes.push(t);
    }
  }
  ep15d1State.group = ctx.el("g", {});
}

const ep15ys = ep15Cell(1, 1);

export const ep15Decision1 = {
  id: "ep15-d1",
  title: "Who feels it most?",
  kind: "decision",
  setup: ep15d1Setup,
  beats: [
    { caption: "Your call. The base falls for everyone, but the young and sports factors both rise. Whose price rises the most?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the cell whose customers see the biggest percentage rise.",
      run: (ctx) => ep15Choose(ctx, ep15d1State.group, { prompt: "Biggest rise?", options: ep15d1Options, answer: "young-sports", hints: ep15d1Hints }),
    },
    {
      caption: `Young drivers in sports cars: ${motorEur(ep15ys.old)} becomes ${motorEur(ep15ys.new, 2)}, a rise of ${ep15Chg(ep15ys.change)}. Older drivers in standard cars fall ${ep15Chg(ep15c00.change)}.`,
      more: {
        title: "Why young sports drivers rise most",
        text: [
          `Their old price used both old factors: ${motorEur(ep15Old.base)} × ${motorDec(ep15Old.young, 2)} × ${motorDec(ep15Old.sports, 2)} = ${motorEur(ep15ys.old)}, a combined factor of ${motorDec(ep15Dis.old_young_sports_factor, 2)}.`,
          `Their new price uses both new factors: ${motorDec(ep15Dis.new_base, 2)} × ${motorDec(ep15New.young, 3)} × ${motorDec(ep15New.sports, 3)} = ${motorEur(ep15ys.new, 2)}, a combined factor of ${motorDec(ep15Dis.new_young_sports_factor, 3)}.`,
          `Change: ${motorDec(ep15ys.new, 2)} ÷ ${motorDec(ep15ys.old, 0)} − 1 = ${motorDec(ep15ys.ratio, 4)} − 1 = ${ep15Chg(ep15ys.change)}. Both of their factors rose, so the lower base cannot make up for it. The other two cells each have one rising factor, and the lower base mostly cancels it.`,
        ],
      },
      run: async (ctx) => {
        for (const t of ep15d1State.changes) await sceneFadeIn(ctx, t, 300);
      },
    },
  ],
};

