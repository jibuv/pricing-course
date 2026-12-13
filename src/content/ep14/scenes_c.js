/**
 * scenes_c.js — episode 14, scene 4 and decision 2: what a pure premium does
 * not pay for (fixed and variable expenses, a profit loading); then the learner
 * finds the gross premium for a €300 pure premium, where adding 25% on top tempts.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard, motorCoin } from "../shared/motor_objects.js";
import { motorDec } from "../shared/motor_format.js";
import { ep14G, ep14Eur, ep14Pc, ep14Choose } from "./ep14_world.js";

/* ------------------------------------------------------------ scene 4 */

const ep14s4State = { cards: [], ask: null };
const ep14s4Cards = [
  ["Pure premium", "cost", [`${ep14Eur(ep14G.pure)} expected claims`, "from the models"]],
  ["Fixed expense", "sky", [`${ep14Eur(ep14G.fixed)} per policy`, "issuing, systems, staff"]],
  ["Variable expense", "rose", [`${ep14Pc(ep14G.variable)} of the premium`, "commission, premium tax"]],
  ["Profit loading", "sun", [`${ep14Pc(ep14G.profit)} of the premium`, "the insurer's margin"]],
];

function ep14s4Setup(ctx) {
  ep14s4State.cards = ep14s4Cards.map(([title, tone, lines], i) => {
    const g = ctx.el("g", {});
    const x = 40 + i * 385;
    motorCard(ctx, g, x, 250, { width: 360, title, tone, lines, size: 24 });
    motorCoin(ctx, g, x + 180, 170, 46, tone, i === 0 ? "€" : i === 1 ? "€" : "%");
    g.style.opacity = "0";
    return g;
  });
  ep14s4State.ask = sceneText(ctx, ctx.root, "Gross premium = the price charged = ?", 800, 520, { anchor: "middle", size: 44, tone: "premium" });
  ep14s4State.ask.style.opacity = "0";
}

export const ep14Scene4 = {
  id: "ep14-s4",
  title: "Expenses and profit",
  kind: "film",
  setup: ep14s4Setup,
  beats: [
    {
      caption: `A pure premium pays claims only. Running costs come in two kinds: fixed expenses, euros per policy, and variable expenses, a percentage of the premium charged.`,
      more: {
        title: "Fixed and variable expenses",
        text: [
          "A fixed expense costs the same for every policy, whatever its price: issuing documents, the policy system, the staff who answer calls. It is quoted in euros per policy.",
          "A variable expense grows with the premium itself: a broker's or agent's commission is a percentage of the premium, and so is a premium tax. It is quoted as a percentage of the premium charged, not of the pure premium.",
          `Our example: pure premium ${ep14Eur(ep14G.pure)}, fixed expense ${ep14Eur(ep14G.fixed)} per policy, variable expense ${ep14Pc(ep14G.variable)} of the premium.`,
        ],
      },
      run: async (ctx) => {
        for (const card of ep14s4State.cards.slice(0, 3)) await sceneFadeIn(ctx, card, 400);
      },
    },
    {
      caption: `Last, a profit loading: ${ep14Pc(ep14G.profit)} of the premium kept as the insurer's margin. The gross premium, the price charged, must cover all four. What is it?`,
      more: {
        title: "Profit loading and gross premium",
        text: [
          "An insurer holds capital so it can pay claims in a bad year. The owners of that capital expect a return, so the price carries a profit loading, usually set as a percentage of the premium.",
          "The gross premium is the full price charged to the customer: pure premium plus every loading. The word gross means nothing has been taken off yet.",
          `So we need a number G with G = ${ep14Eur(ep14G.pure)} + ${ep14Eur(ep14G.fixed)} + ${ep14Pc(ep14G.variable)} of G + ${ep14Pc(ep14G.profit)} of G. G appears on both sides: that is what makes it interesting.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14s4State.cards[3], 400);
        await sceneFadeIn(ctx, ep14s4State.ask, 500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep14d2State = { group: null, bar: null };
const ep14d2Options = [
  { id: "ontop", label: ep14Eur(ep14G.on_top), x: 260, y: 500, width: 340, height: 90 },
  { id: "after", label: ep14Eur(ep14G.fixed_after), x: 630, y: 500, width: 340, height: 90 },
  { id: "right", label: ep14Eur(ep14G.gross), x: 1000, y: 500, width: 340, height: 90 },
];
const ep14d2Hints = {
  ontop: `Check it: ${ep14Pc(ep14G.variable)} of ${ep14Eur(ep14G.on_top)} is ${ep14Eur(ep14G.on_top_variable)}, ${ep14Pc(ep14G.profit)} is ${ep14Eur(ep14G.on_top_profit)}. ${ep14Eur(ep14G.pure)} + ${ep14Eur(ep14G.fixed)} + those = ${ep14Eur(ep14G.on_top_need)}: more than it brings in. The percentages apply to the premium, not to the costs.`,
  after: `Check it: ${ep14Pc(ep14G.variable)} of ${ep14Eur(ep14G.fixed_after)} is ${ep14Eur(ep14G.fixed_after_variable)}, ${ep14Pc(ep14G.profit)} is ${ep14Eur(ep14G.fixed_after_profit)}. Everything needed adds to ${ep14Eur(ep14G.fixed_after_need)}: short. Commission is paid on the fixed-expense part too.`,
};
const ep14d2Parts = [
  ["Claims", ep14G.pure, "cost"], ["Fixed", ep14G.fixed, "sky"],
  [`${ep14Pc(ep14G.variable)}`, ep14G.variable_amount, "rose"], [`${ep14Pc(ep14G.profit)}`, ep14G.profit_amount, "sun"],
];

function ep14d2Setup(ctx) {
  sceneText(ctx, ctx.root, `Claims ${ep14Eur(ep14G.pure)} · fixed ${ep14Eur(ep14G.fixed)} · variable ${ep14Pc(ep14G.variable)} of premium · profit ${ep14Pc(ep14G.profit)} of premium`, 800, 120, { anchor: "middle", size: 32 });
  sceneText(ctx, ctx.root, `A premium works if it equals ${ep14Eur(ep14G.pure)} + ${ep14Eur(ep14G.fixed)} + ${ep14Pc(ep14G.variable)} of itself + ${ep14Pc(ep14G.profit)} of itself`, 800, 190, { anchor: "middle", size: 30, tone: "prompt" });
  ep14d2State.group = ctx.el("g", {});
  ep14d2State.bar = ctx.el("g", {});
  const x0 = 200;
  const scale = 1200 / ep14G.gross;
  let x = x0;
  for (const [label, v, tone] of ep14d2Parts) {
    const w = v * scale;
    ctx.el("rect", { x, y: 290, width: w - 4, height: 90, rx: 8, style: `fill: var(--tone-${tone})` }, ep14d2State.bar);
    sceneText(ctx, ep14d2State.bar, label, x + w / 2, 276, { anchor: "middle", cls: "scene-small" });
    if (w > 120) sceneText(ctx, ep14d2State.bar, ep14Eur(v), x + w / 2, 348, { anchor: "middle", size: 30 }).style.fill = "#14232B";
    else sceneText(ctx, ep14d2State.bar, ep14Eur(v), x + w / 2, 414, { anchor: "middle", size: 24, tone });
    x += w;
  }
  sceneText(ctx, ep14d2State.bar, `${ep14Eur(ep14G.pure)} + ${ep14Eur(ep14G.fixed)} + ${ep14Eur(ep14G.variable_amount)} + ${ep14Eur(ep14G.profit_amount)} = ${ep14Eur(ep14G.gross)}`, 800, 480, { anchor: "middle", size: 38, tone: "right" });
  ep14d2State.bar.style.opacity = "0";
}

export const ep14Decision2 = {
  id: "ep14-d2",
  title: "Load the premium",
  kind: "decision",
  setup: ep14d2Setup,
  beats: [
    {
      caption: `Your call. Which gross premium pays ${ep14Eur(ep14G.pure)} of claims, ${ep14Eur(ep14G.fixed)} of fixed expense, and ${ep14Pc(ep14G.variable)} plus ${ep14Pc(ep14G.profit)} of itself?`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: `Choose the gross premium. Test any option: take ${ep14Pc(ep14G.variable)} and ${ep14Pc(ep14G.profit)} of it, add the claims and fixed expense, and see if it balances.`,
      run: (ctx) => ep14Choose(ctx, ep14d2State.group, { prompt: "Gross premium?", options: ep14d2Options, answer: "right", hints: ep14d2Hints, ms: 9000 }),
    },
    {
      caption: `${ep14Eur(ep14G.gross)} balances: ${ep14Pc(ep14G.variable)} of it is ${ep14Eur(ep14G.variable_amount)}, ${ep14Pc(ep14G.profit)} is ${ep14Eur(ep14G.profit_amount)}, and with claims and fixed expense that is exactly ${ep14Eur(ep14G.gross)}. Adding ${ep14Pc(ep14G.variable + ep14G.profit)} on top falls short.`,
      more: {
        title: "Why adding a percentage on top falls short",
        text: [
          `Adding ${ep14Pc(ep14G.variable + ep14G.profit)} to ${ep14Eur(ep14G.top)} gives ${ep14Eur(ep14G.top)} × ${motorDec(1 + ep14G.variable + ep14G.profit, 2)} = ${ep14Eur(ep14G.on_top)}. But the commission and profit are ${ep14Pc(ep14G.variable + ep14G.profit)} of the premium, ${ep14Eur(ep14G.on_top)}, not of ${ep14Eur(ep14G.top)}: ${ep14Eur(ep14G.on_top_variable)} + ${ep14Eur(ep14G.on_top_profit)} = ${ep14Eur(ep14G.on_top_variable + ep14G.on_top_profit)}, leaving ${ep14Eur(ep14G.on_top - ep14G.on_top_variable - ep14G.on_top_profit)} for ${ep14Eur(ep14G.top)} of costs. ${ep14Eur(ep14G.on_top_short)} short on every policy.`,
          `${ep14Eur(ep14G.gross)}: ${ep14Pc(ep14G.variable)} × ${motorDec(ep14G.gross, 0)} = ${ep14Eur(ep14G.variable_amount)} and ${ep14Pc(ep14G.profit)} × ${motorDec(ep14G.gross, 0)} = ${ep14Eur(ep14G.profit_amount)}. ${ep14Eur(ep14G.gross)} − ${ep14Eur(ep14G.variable_amount)} − ${ep14Eur(ep14G.profit_amount)} = ${ep14Eur(ep14G.top)}, exactly the claims plus the fixed expense.`,
          "Guessing and checking works, but there is a formula that lands on it first time.",
        ],
      },
      run: async (ctx) => {
        ep14d2State.group.replaceChildren();
        await sceneFadeIn(ctx, ep14d2State.bar, 600);
      },
    },
  ],
};
