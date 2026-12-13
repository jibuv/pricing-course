/**
 * scenes_a.js — episode 14, scenes 1–2: arriving at the Price Tag Office with
 * Rohan's blank price tag and the three jobs ahead; then the off-balance on the
 * Tiny Motor Book: new relativities at the old base rate raise the book's income.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCar, motorPerson } from "../shared/motor_objects.js";
import { motorGrid, motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { ep14Ob, ep14Eur, ep14Tag } from "./ep14_world.js";

const ep14Cells = ep14Ob.cells;
const ep14Pos = [[0, 0], [0, 1], [1, 0], [1, 1]];

/* ------------------------------------------------------------ scene 1 */

const ep14s1State = { signs: [], rohan: null, tag: null };
const ep14s1Jobs = [["1", "Rebalance the base rate", "model"], ["2", "Load for expenses and profit", "premium"], ["3", "Apply the no-claim bonus", "sun"]];

function ep14s1Setup(ctx) {
  ctx.el("rect", { x: 0, y: 600, width: 1600, height: 80, style: "fill: rgba(0,0,0,0.22)" });
  ep14s1State.rohan = ctx.el("g", {});
  motorPerson(ctx, ep14s1State.rohan, 170, 600, { tone: "paper", scale: 1, label: "Rohan, 22" });
  motorCar(ctx, ep14s1State.rohan, 500, 600, { body: "sports", tone: "claims", scale: 1.1 });
  ep14s1State.tag = ep14Tag(ctx, ctx.root, 0).group;
  ep14s1State.tag.style.opacity = "0";
  ep14s1State.signs = ep14s1Jobs.map(([n, text, tone], i) => {
    const g = ctx.el("g", {});
    const y = 70 + i * 100;
    ctx.el("rect", { x: 80, y, width: 800, height: 78, rx: 14, style: `fill: rgba(255,244,214,0.08); stroke: var(--tone-${tone}); stroke-width: 3` }, g);
    ctx.el("circle", { cx: 128, cy: y + 39, r: 24, style: `fill: var(--tone-${tone})` }, g);
    sceneText(ctx, g, n, 128, y + 49, { anchor: "middle", size: 28 }).style.fill = "#14232B";
    sceneText(ctx, g, text, 176, y + 50, { size: 32 });
    g.style.opacity = "0";
    return g;
  });
}

export const ep14Scene1 = {
  id: "ep14-s1",
  title: "The Price Tag Office",
  kind: "film",
  setup: ep14s1Setup,
  beats: [
    {
      caption: "The Price Tag Office. Every station so far built a piece of Rohan's expected cost. Here the pieces become a price he can be charged.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep14s1State.tag, 700);
      },
    },
    {
      caption: "A model gives expected claims. A tariff, the price list, needs three more jobs: rebalance the base rate, load for expenses and profit, apply the no-claim bonus.",
      more: {
        title: "From a model to a tariff",
        text: [
          "The models from Frequency Street to the Mixing Room say how much a car is expected to cost in claims: its pure premium. That is not yet a price.",
          "Three jobs remain. First, the new relativities must not quietly change the overall level of prices, so the base rate is rebalanced. Second, the insurer has running costs and needs a profit, so the pure premium is loaded. Third, discounts such as the no-claim bonus are applied.",
          "We practise each job on small numbers, then do all three for Rohan.",
        ],
      },
      run: async (ctx) => {
        for (const sign of ep14s1State.signs) await sceneFadeIn(ctx, sign, 400);
      },
    },
    {
      caption: "The result is Rohan's technical price: what his year of cover costs the insurer, claims plus expenses plus profit. By the end, this tag is full.",
      more: {
        title: "The technical price",
        text: [
          "The technical price is the price the insurer's own numbers say a policy should carry: expected claims, plus a fair share of the running costs, plus the profit margin, less any discount the tariff rules give.",
          "It is a calculation, not yet a decision. What the customer is finally quoted can differ, and why it might is a question this station ends on.",
          "The blank tag on the right will fill in, line by line, as we work through Rohan's own figures.",
        ],
      },
      run: async (ctx) => {
        await ctx.animate(ep14s1State.rohan, [{ opacity: 1 }, { opacity: 0.6 }], { duration: 500 });
        ep14s1State.rohan.style.opacity = "0.6";
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep14s2State = { grid: null, texts: [], table: null, rise: null };
const ep14RelText = (c, which) => {
  const young = c.cell.startsWith("young");
  const sports = c.cell.endsWith("sports");
  const y = which === "old" ? ep14Ob.old_young : ep14Ob.new_young;
  const s = which === "old" ? ep14Ob.old_sports : ep14Ob.new_sports;
  const parts = [young ? motorDec(y, which === "old" ? 2 : 3) : null, sports ? motorDec(s, which === "old" ? 2 : 3) : null].filter(Boolean);
  return `€${ep14Ob.old_base} × ${parts.length ? parts.join(" × ") : "1"}`;
};

function ep14s2Setup(ctx) {
  ep14s2State.grid = motorGrid(ctx, ctx.root, { x: 20, y: 150, cell: [290, 150], gap: 20 });
  ep14s2State.texts = ep14Cells.map((c, i) => {
    const [a, b] = ep14Pos[i];
    return ep14s2State.grid.fill(a, b, [ep14Eur(c.old_price), ep14RelText(c, "old"), `${motorNum(c.exposure)} car-years`], "premium");
  });
  for (const t of ep14s2State.texts) t[2].style.fill = "var(--tone-exposure)";
  sceneText(ctx, ctx.root, `Old tariff: base €${ep14Ob.old_base}, young × ${motorDec(ep14Ob.old_young, 2)}, sports × ${motorDec(ep14Ob.old_sports, 2)}`, 30, 50, { size: 28, tone: "premium" });
  ep14s2State.table = motorTable(ctx, ctx.root, {
    x: 860, y: 170, widths: [390, 300], rowHeight: 70, size: 30,
    header: ["Car-years × price", "Income"],
    rows: [...ep14Cells.map((c) => [`${motorNum(c.exposure)} × ${ep14Eur(c.old_price)}`, ep14Eur(c.old_income)]), ["Total", ep14Eur(ep14Ob.old_total)]],
    tones: [null, "premium"],
  });
  ep14s2State.table.group.style.opacity = "0";
  ep14s2State.rise = sceneText(ctx, ctx.root, "", 1200, 600, { anchor: "middle", size: 34, tone: "wrong" });
  ep14s2State.rise.style.opacity = "0";
}

function ep14s2New() {
  ep14Cells.forEach((c, i) => {
    ep14s2State.texts[i][0].textContent = ep14Eur(c.new_at_old_base);
    ep14s2State.texts[i][1].textContent = ep14RelText(c, "new");
    ep14s2State.table.cells[i + 1][0].textContent = `${motorNum(c.exposure)} × ${ep14Eur(c.new_at_old_base)}`;
    ep14s2State.table.cells[i + 1][1].textContent = ep14Eur(c.new_income_at_old_base);
  });
  ep14s2State.table.cells[5][1].textContent = ep14Eur(ep14Ob.new_total_at_old_base);
  ep14s2State.rise.textContent = `${motorPct(ep14Ob.hidden_rise, 2)} more income than before`;
}

export const ep14Scene2 = {
  id: "ep14-s2",
  title: "The off-balance",
  kind: "film",
  setup: ep14s2Setup,
  beats: [
    {
      caption: `First job, on the Tiny Motor Book. Its old tariff: base rate €${ep14Ob.old_base}, young drivers × ${motorDec(ep14Ob.old_young, 2)}, sports cars × ${motorDec(ep14Ob.old_sports, 2)}. Each cell's price is base × its relativities.`,
      more: {
        title: "The old tariff's four prices",
        text: [
          "A tariff writes every price as a base rate times one relativity per rating factor. The base cell, older drivers in standard cars, pays the base rate itself.",
          `Older, standard: €${ep14Ob.old_base} × 1 = ${ep14Eur(ep14Cells[0].old_price)}. Older, sports: €${ep14Ob.old_base} × ${motorDec(ep14Ob.old_sports, 2)} = ${ep14Eur(ep14Cells[1].old_price)}. Young, standard: €${ep14Ob.old_base} × ${motorDec(ep14Ob.old_young, 2)} = ${ep14Eur(ep14Cells[2].old_price)}. Young, sports: €${ep14Ob.old_base} × ${motorDec(ep14Ob.old_young, 2)} × ${motorDec(ep14Ob.old_sports, 2)} = ${ep14Eur(ep14Cells[3].old_price)}.`,
          "These relativities are older than the model fitted at the Balance Scales. The insurer now wants to switch to the new ones.",
        ],
      },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `Charge every car-year its price and the book brings in ${ep14Eur(ep14Ob.old_total)}: the sum of exposure × old price over the four cells.`,
      more: {
        title: "Adding up the income",
        text: [
          ...ep14Cells.map((c, i) => `${["Older, standard", "Older, sports", "Young, standard", "Young, sports"][i]}: ${motorNum(c.exposure)} car-years × ${ep14Eur(c.old_price)} = ${ep14Eur(c.old_income)}.`),
          `Total: ${ep14Cells.map((c) => ep14Eur(c.old_income)).join(" + ")} = ${ep14Eur(ep14Ob.old_total)}. Written with a sigma: Σ E × old price, where E is each cell's exposure.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s2State.table.group, 600),
    },
    {
      caption: `Now swap in the new model's relativities, young × ${motorDec(ep14Ob.new_young, 3)} and sports × ${motorDec(ep14Ob.new_sports, 3)}, keeping the €${ep14Ob.old_base} base. Income jumps to ${ep14Eur(ep14Ob.new_total_at_old_base)}.`,
      more: {
        title: "The new relativities at the old base",
        text: [
          `Older, sports: €${ep14Ob.old_base} × ${motorDec(ep14Ob.new_sports, 3)} = ${ep14Eur(ep14Cells[1].new_at_old_base)}. Young, standard: €${ep14Ob.old_base} × ${motorDec(ep14Ob.new_young, 3)} = ${ep14Eur(ep14Cells[2].new_at_old_base)}. Young, sports: €${ep14Ob.old_base} × ${motorDec(ep14Ob.new_young, 3)} × ${motorDec(ep14Ob.new_sports, 3)} = €${ep14Ob.old_base} × ${motorDec(ep14Cells[3].new_relativity, 6)} = ${ep14Eur(ep14Cells[3].new_at_old_base)}.`,
          `Income: ${ep14Cells.map((c) => ep14Eur(c.new_income_at_old_base)).join(" + ")} = ${ep14Eur(ep14Ob.new_total_at_old_base)}.`,
          `Compared with before: ${ep14Eur(ep14Ob.new_total_at_old_base)} ÷ ${ep14Eur(ep14Ob.old_total)} = ${motorDec(1 + ep14Ob.hidden_rise, 4)}, a rise of ${motorPct(ep14Ob.hidden_rise, 2)}.`,
        ],
      },
      run: async (ctx) => {
        ep14s2New();
        for (const t of ep14s2State.texts) await ctx.animate(t[0], [{ opacity: 0.2 }, { opacity: 1 }], { duration: 250 });
        await sceneFadeIn(ctx, ep14s2State.rise, 500);
      },
    },
    {
      caption: `Nobody chose a ${motorPct(ep14Ob.hidden_rise, 2)} price rise. That shift in the overall rate level, caused only by changing relativities, is the off-balance. The base rate must absorb it.`,
      more: {
        title: "Off-balance and rate level",
        text: [
          "The rate level is the overall level of a tariff's prices: what the whole book pays on average, for the same mix of cars and drivers.",
          "Changing relativities is meant to move money between cells: from groups that were overcharged to groups that were undercharged. It is not meant to change the total. But the new relativities are mostly bigger than the old ones, so at the same base every non-base cell pays more and the total rises.",
          "That unintended change in the rate level is the off-balance. The fix is to adjust the base rate, which every cell multiplies, so the total comes back to where it was.",
        ],
      },
      run: (ctx) => ctx.animate(ep14s2State.rise, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 900 }),
    },
  ],
};
