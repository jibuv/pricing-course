/**
 * scenes_g.js — episode 14, decision 4 and scene 8 (the showpiece, second
 * half): the learner grosses up Rohan's pure premium; the tag gains its
 * loadings and NCB line; then his €1,200 quote from the Quote Desk returns,
 * below the technical price, and the question is left open.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard, motorPhone } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep14R, ep14Eur, ep14Pc, ep14Choose, ep14Tag } from "./ep14_world.js";
import { ep14Row } from "./scenes_f.js";
import { formulaBuild } from "../../interfaces/formula/formula_draw.js";

const ep14gPlr = motorDec(ep14R.plr, 2);
const ep14gLoad = ep14Pc(ep14R.variable + ep14R.profit);

/* --------------------------------------------------------- decision 4 */

const ep14d4State = { group: null, left: null, tag: null, card: null };
const ep14d4Options = [
  { id: "ontop", label: ep14Eur(ep14R.wrong_on_top), x: 50, y: 440, width: 280, height: 90 },
  { id: "after", label: ep14Eur(ep14R.wrong_fixed_after), x: 350, y: 440, width: 280, height: 90 },
  { id: "right", label: ep14Eur(ep14R.gross), x: 650, y: 440, width: 280, height: 90 },
];
const ep14d4Hints = {
  ontop: `That adds ${ep14gLoad} to ${ep14Eur(ep14R.top)}. Commission and profit are ${ep14gLoad} of the premium itself, so divide by ${ep14gPlr} instead.`,
  after: `That grosses up the claims but adds the ${ep14Eur(ep14R.fixed)} afterwards. Commission is paid on the whole premium, fixed part included: (PP + F) ÷ ${ep14gPlr}.`,
};

function ep14d4Setup(ctx) {
  ep14d4State.tag = ep14Tag(ctx, ctx.root, 5);
  ep14d4State.card = motorCard(ctx, ctx.root, 60, 70, {
    width: 870, title: "Rohan's loadings", tone: "premium", size: 27,
    lines: [`Pure premium ${ep14Eur(ep14R.pure)}`, `Fixed expense ${ep14Eur(ep14R.fixed)} per policy`, `Variable expense ${ep14Pc(ep14R.variable)}, profit ${ep14Pc(ep14R.profit)}, both of the premium`],
  }).group;
  ep14d4State.group = ctx.el("g", {});
  ep14d4State.left = ctx.el("g", {});
}

export const ep14Decision4 = {
  id: "ep14-d4",
  title: "Gross up Rohan",
  kind: "decision",
  setup: ep14d4Setup,
  beats: [
    {
      caption: `Your call. Rohan's insurer has a fixed expense of ${ep14Eur(ep14R.fixed)} per policy, variable expense of ${ep14Pc(ep14R.variable)} and a profit loading of ${ep14Pc(ep14R.profit)}. What is his gross premium?`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose Rohan's gross premium. You derived the formula at the start of this station.",
      run: (ctx) => ep14Choose(ctx, ep14d4State.group, { prompt: "Rohan's gross premium?", options: ep14d4Options, answer: "right", hints: ep14d4Hints }),
    },
    {
      caption: `G = (${motorNum(ep14R.pure, 2)} + ${motorNum(ep14R.fixed, 0)}) ÷ (1 − ${motorDec(ep14R.variable, 2)} − ${motorDec(ep14R.profit, 2)}) = ${motorNum(ep14R.top, 2)} ÷ ${ep14gPlr} = ${ep14Eur(ep14R.gross)}. Three more lines on the tag.`,
      more: {
        title: "Rohan's gross premium, step by step",
        text: [
          `On top: pure premium plus fixed expense, ${ep14Eur(ep14R.pure)} + ${ep14Eur(ep14R.fixed)} = ${ep14Eur(ep14R.top)}.`,
          `Below: the permissible loss ratio, 1 − ${motorDec(ep14R.variable, 2)} − ${motorDec(ep14R.profit, 2)} = ${ep14gPlr}.`,
          `${motorNum(ep14R.top, 2)} ÷ ${ep14gPlr} = ${ep14Eur(ep14R.gross)}. The wrong options: ${ep14Eur(ep14R.top)} × ${motorDec(1 + ep14R.variable + ep14R.profit, 2)} = ${ep14Eur(ep14R.wrong_on_top)} (percentages added on top), and ${motorNum(ep14R.pure, 2)} ÷ ${ep14gPlr} + ${motorNum(ep14R.fixed, 0)} = ${ep14Eur(ep14R.wrong_fixed_after)} (fixed expense not grossed up).`,
        ],
      },
      run: async (ctx) => {
        ep14d4State.group.replaceChildren();
        ep14d4State.card.style.opacity = "0";
        const left = ep14d4State.left;
        left.replaceChildren();
        sceneText(ctx, left, "Gross premium", 490, 110, { anchor: "middle", size: 36, tone: "premium" });
        const rows = [
          ep14Row(ctx, left, [["G", "premium"], ["="], [`(${motorNum(ep14R.pure, 2)} + ${motorNum(ep14R.fixed, 0)})`, "cost"], ["÷"], [`(1 − ${motorDec(ep14R.variable, 2)} − ${motorDec(ep14R.profit, 2)})`]], 260, 34),
          ep14Row(ctx, left, [["="], [motorNum(ep14R.top, 2), "cost"], ["÷"], [ep14gPlr]], 360, 40),
          ep14Row(ctx, left, [["="], [ep14Eur(ep14R.gross), "premium"]], 470, 54),
        ];
        for (const r of rows) await formulaBuild(ctx, r.drawing, r.ids, { each: 180 });
        for (const i of [5, 6, 7]) await sceneFadeIn(ctx, ep14d4State.tag.lines[i], 350);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 8 */

const ep14s8State = { tag: null, split: null, phone: null, gap: null };
const ep14s8Parts = [
  ["claims", ep14R.pure, "cost"], ["fixed", ep14R.fixed, "sky"],
  ["variable", ep14R.variable_amount, "rose"], ["profit", ep14R.profit_amount, "sun"],
];

function ep14s8Setup(ctx) {
  ep14s8State.tag = ep14Tag(ctx, ctx.root, 8);
  ep14s8State.split = ctx.el("g", {});
  sceneText(ctx, ep14s8State.split, `Where Rohan's ${ep14Eur(ep14R.gross)} goes`, 490, 110, { anchor: "middle", size: 34, tone: "premium" });
  const scale = 860 / ep14R.gross;
  let x = 60;
  ep14s8Parts.forEach(([label, v, tone], i) => {
    const w = v * scale;
    ctx.el("rect", { x, y: 200, width: Math.max(3, w - 4), height: 110, rx: 8, style: `fill: var(--tone-${tone})` }, ep14s8State.split);
    const y = 370 + i * 52;
    sceneText(ctx, ep14s8State.split, label, 120, y, { size: 30, tone });
    sceneText(ctx, ep14s8State.split, ep14Eur(v), 600, y, { anchor: "end", size: 30 });
    const why = ["the pure premium", "per policy", `${ep14Pc(ep14R.variable)} of ${ep14Eur(ep14R.gross)}`, `${ep14Pc(ep14R.profit)} of ${ep14Eur(ep14R.gross)}`][i];
    sceneText(ctx, ep14s8State.split, why, 630, y, { cls: "scene-small", tone: "muted" });
    x += w;
  });
  ep14s8State.split.style.opacity = "0";
  ep14s8State.phone = motorPhone(ctx, ctx.root, 330, 330, { title: "Car insurance", figure: `€${motorNum(ep14R.quote, 0)}`, sub: "Rohan's quote" }).group;
  ep14s8State.phone.style.opacity = "0";
  ep14s8State.gap = ctx.el("g", {});
  sceneText(ctx, ep14s8State.gap, "Technical price", 720, 230, { anchor: "middle", size: 28 });
  sceneText(ctx, ep14s8State.gap, ep14Eur(ep14R.technical), 720, 274, { anchor: "middle", size: 36, tone: "premium" });
  sceneText(ctx, ep14s8State.gap, "Quoted", 720, 350, { anchor: "middle", size: 28 });
  sceneText(ctx, ep14s8State.gap, ep14Eur(ep14R.quote), 720, 394, { anchor: "middle", size: 36, tone: "sun" });
  sceneText(ctx, ep14s8State.gap, `Short by ${ep14Eur(ep14R.gap)}`, 720, 480, { anchor: "middle", size: 34, tone: "wrong" });
  ep14s8State.gap.style.opacity = "0";
}

export const ep14Scene8 = {
  id: "ep14-s8",
  title: "The technical price",
  kind: "film",
  setup: ep14s8Setup,
  beats: [
    {
      caption: `Where the ${ep14Eur(ep14R.gross)} goes: ${ep14Eur(ep14R.pure)} for claims, ${ep14Eur(ep14R.fixed)} fixed expense, ${ep14Eur(ep14R.variable_amount)} variable expense, ${ep14Eur(ep14R.profit_amount)} profit. Every part is covered exactly.`,
      more: `Variable expense: ${motorDec(ep14R.variable, 2)} × ${motorNum(ep14R.gross, 2)} = ${ep14Eur(ep14R.variable_amount)}. Profit: ${motorDec(ep14R.profit, 2)} × ${motorNum(ep14R.gross, 2)} = ${ep14Eur(ep14R.profit_amount)}. Add them to the claims and the fixed expense: ${ep14Eur(ep14R.pure)} + ${ep14Eur(ep14R.fixed)} + ${ep14Eur(ep14R.variable_amount)} + ${ep14Eur(ep14R.profit_amount)} = ${ep14Eur(ep14R.pure + ep14R.fixed + ep14R.variable_amount + ep14R.profit_amount)}, the gross premium. Claims take ${ep14Pc(ep14R.pure / ep14R.gross, 1)} of it; claims and fixed expense together take exactly the permissible loss ratio, ${ep14Pc(ep14R.plr)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep14s8State.split, 600),
    },
    {
      caption: `Rohan has ${ep14R.ncb_years} claim-free years, so his NCB is ${ep14Pc(ep14R.ncb_discount)}. His technical price, rebuilt line by line from the course's own models: ${ep14Eur(ep14R.technical)}.`,
      more: {
        title: "Rohan's technical price",
        text: [
          `No-claim bonus: ${ep14R.ncb_years} claim-free years is the first step of the scale, a ${ep14Pc(ep14R.ncb_discount)} discount. ${ep14Eur(ep14R.gross)} × (1 − ${motorDec(ep14R.ncb_discount, 0)}) = ${ep14Eur(ep14R.technical)}.`,
          `So the technical price is ${ep14Eur(ep14R.technical)}: the pure premium of ${ep14Eur(ep14R.pure)} from the frequency, severity and large-loss models, loaded for a ${ep14Eur(ep14R.fixed)} fixed expense, ${ep14Pc(ep14R.variable)} variable expense and ${ep14Pc(ep14R.profit)} profit.`,
          "A claim-free year next year would earn him the first discount on the scale.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14s8State.tag.lines[8], 400);
        await sceneFadeIn(ctx, ep14s8State.tag.lines[9], 600);
        await ctx.animate(ep14s8State.tag.lines[9], [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 900 });
      },
    },
    {
      caption: `Now remember the Quote Desk. Rohan's insurer quoted ${ep14Eur(ep14R.quote)}: ${ep14Eur(ep14R.gap)} less than his technical price. The quote covers only ${ep14Pc(ep14R.quote_share, 0)} of what he is expected to cost.`,
      more: `${ep14Eur(ep14R.technical)} − ${ep14Eur(ep14R.quote)} = ${ep14Eur(ep14R.gap)}. ${ep14Eur(ep14R.quote)} ÷ ${ep14Eur(ep14R.technical)} = ${motorDec(ep14R.quote_share, 4)}, about ${ep14Pc(ep14R.quote_share, 0)}. Even the pure premium alone, ${ep14Eur(ep14R.pure)}, is more than the quote: at ${ep14Eur(ep14R.quote)}, Rohan's expected claims are not covered, before a single euro of expenses.`,
      run: async (ctx) => {
        await ctx.animate(ep14s8State.split, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
        ep14s8State.split.style.opacity = "0";
        await sceneFadeIn(ctx, ep14s8State.phone, 500);
        await sceneFadeIn(ctx, ep14s8State.gap, 500);
      },
    },
    {
      caption: "So why would an insurer quote less than the cost? Nothing on this tag is wrong. The answer lies outside it, at the Regulator's Gate, where Rohan drives on.",
      run: (ctx) => ctx.animate(ep14s8State.gap, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 1200 }),
    },
  ],
};
