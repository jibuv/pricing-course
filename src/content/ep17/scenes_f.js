/**
 * scenes_f.js — episode 17, scenes 6 and 7: Exhibit 11, new relativities
 * dropped into the tariff on the old base (a hidden rate rise), then the way
 * out of the museum: the whole road of seventeen stations, Rohan's quote
 * against his technical price, and a send-off to The Lab, The Forum and the capstone.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorEur, motorPct, motorDec } from "../shared/motor_format.js";
import { motorPerson, motorPhone, motorCar } from "../shared/motor_objects.js";
import { motorTable } from "../shared/motor_chart.js";
import { mapStations, mapLines } from "../course/stations.js";
import { ep17F, ep17Exhibit, ep17Stamp, ep17Room, ep17Plinth, ep17Brass } from "./ep17_world.js";

const ep17Ob = ep17F.off_balance;
const ep17Rohan = bibleFigures.rohan;
const ep17Gap = ep17F.recap;
const ep17Ob14 = bibleFigures.ep14.off_balance;

/* ------------------------------------------------------------ scene 6 */

const ep17s6State = { cols: null, rise: null, fix: null, stamp: null };
const ep17s6Names = { older_standard: "Older, standard", older_sports: "Older, sports", young_standard: "Young, standard", young_sports: "Young, sports" };

function ep17s6Setup(ctx) {
  ep17Exhibit(ctx, { n: 11, title: "The rate rise nobody approved", body: "sports", tone: "premium", tilt: -8 });
  const t = motorTable(ctx, ctx.root, {
    x: 490, y: 180, widths: [290, 230, 260, 260], rowHeight: 54, size: 26,
    header: ["Cell", "Old price", "New, old base", "New, rebased"],
    rows: ep17Ob.cells.map((c) => [ep17s6Names[c.cell], motorEur(c.old_price, 2), motorEur(c.new_at_old_base, 2), motorEur(c.new_price, 2)]),
    tones: [null, "premium", "wrong", "right"],
  });
  ep17s6State.cols = t.cells;
  for (const row of t.cells.slice(0)) for (const c of row.slice(2)) c.style.opacity = "0";
  ep17s6State.rise = ctx.el("g", {});
  sceneText(ctx, ep17s6State.rise, `Book income: ${motorEur(ep17Ob.old_total, 0)} → ${motorEur(ep17Ob.new_total, 2)}, up ${motorPct(ep17Ob.hidden_rise, 2)}`, 1005, 480, { anchor: "middle", size: 32, tone: "wrong" });
  ep17s6State.rise.style.opacity = "0";
  ep17s6State.fix = sceneText(ctx, ctx.root, `New base: ${motorEur(ep17Ob.old_base)} × ${motorEur(ep17Ob.old_total, 0)} ÷ ${motorEur(ep17Ob.new_total, 2)} = ${motorEur(ep17Ob.new_base, 2)}`, 1005, 540, { anchor: "middle", size: 32, tone: "right" });
  ep17s6State.fix.style.opacity = "0";
  ep17s6State.stamp = ep17Stamp(ctx, ctx.root, 1005, 595, "CAUSE: NO OFF-BALANCE");
}

async function ep17s6Show(ctx, col) {
  for (const row of ep17s6State.cols) await sceneFadeIn(ctx, row[col], 150);
}

export const ep17Scene6 = {
  id: "ep17-s6",
  title: "Exhibit 11: the forgotten off-balance",
  kind: "film",
  setup: ep17s6Setup,
  beats: [
    {
      caption: `Exhibit 11. The Tiny Motor Book's new relativities (young ${motorDec(ep17Ob14.new_young, 3)}, sports ${motorDec(ep17Ob14.new_sports, 3)}) went into the tariff on the old ${motorEur(ep17Ob.old_base)} base. The memo said: no rate change.`,
      run: (ctx) => ep17s6Show(ctx, 2),
    },
    {
      caption: `Same cars, same base, new relativities: the book's income rises from ${motorEur(ep17Ob.old_total, 0)} to ${motorEur(ep17Ob.new_total, 2)}. A hidden ${motorPct(ep17Ob.hidden_rise, 2)} rate increase that nobody approved.`,
      more: {
        title: "Where the rise comes from",
        text: [
          `Old tariff: ${motorEur(ep17Ob.old_base)} × old relativities (young ${motorDec(ep17Ob14.old_young, 1)}, sports ${motorDec(ep17Ob14.old_sports, 1)}). Each cell's price × its car-years, added up over the ${ep17Ob.exposure} car-years, gives ${motorEur(ep17Ob.old_total, 0)}.`,
          `The new relativities are larger on average, so the same base times the new relativities gives ${motorEur(ep17Ob.new_total, 2)}: ${motorEur(ep17Ob.rise_amount, 2)} more, or ${motorEur(ep17Ob.new_total, 2)} ÷ ${motorEur(ep17Ob.old_total, 0)} − 1 = ${motorPct(ep17Ob.hidden_rise, 2)}.`,
          "Relativities only say how cells compare with the base cell. Changing them moves the overall rate level too, unless the base is adjusted to undo it. That adjustment is the off-balance, from the Price Tag Office.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep17s6State.rise, 500),
    },
    {
      caption: `The fix: rebase so income is unchanged. New base ${motorEur(ep17Ob.new_base, 2)}, × ${motorDec(ep17Ob.factor, 4)}. Then any rate change is a separate decision, visible and approved.`,
      more: `Off-balance factor = old income ÷ new income at the old base = ${motorEur(ep17Ob.old_total, 0)} ÷ ${motorEur(ep17Ob.new_total, 2)} = ${motorDec(ep17Ob.factor, 4)}. New base = ${motorEur(ep17Ob.old_base)} × ${motorEur(ep17Ob.old_total, 0)} ÷ ${motorEur(ep17Ob.new_total, 2)} = ${motorEur(ep17Ob.new_base, 2)}. Now some cells go down (older drivers in standard cars, from ${motorEur(ep17Ob.cells[0].old_price, 2)} to ${motorEur(ep17Ob.cells[0].new_price, 2)}) and some go up (young drivers in sports cars, ${motorEur(ep17Ob.cells[3].old_price, 2)} to ${motorEur(ep17Ob.cells[3].new_price, 2)}), while the book as a whole brings in what it did before. If the book needs more money, that is a rate change, decided and shown on its own.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep17s6State.fix, 400);
        await ep17s6Show(ctx, 3);
        await sceneFadeIn(ctx, ep17s6State.stamp, 300);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 7 */

const ep17s7State = { map: null, rings: [], rohan: null, doors: null, last: null };
const ep17s7Tones = { main: "cost", engine: "premium", factory: "claims", critics: "exposure", outer: "model", repair: "rose" };

function ep17s7Setup(ctx) {
  ep17Room(ctx);
  const map = ctx.el("g", { transform: "translate(80 -170) scale(0.9)" });
  for (const line of mapLines) {
    ctx.el("polyline", { points: line.points.map((p) => p.join(",")).join(" "), style: `fill: none; stroke: var(--tone-${ep17s7Tones[line.tone]}); stroke-opacity: 0.6; stroke-width: 10; stroke-linecap: round; stroke-linejoin: round` }, map);
  }
  ep17s7State.rings = Object.entries(mapStations).map(([n, s]) => {
    const g = ctx.el("g", {}, map);
    ctx.el("circle", { cx: s.x, cy: s.y, r: 24, style: `fill: #2a0e0e; stroke: ${ep17Brass}; stroke-width: 5` }, g);
    sceneText(ctx, g, n, s.x, s.y + 8, { anchor: "middle", cls: "scene-small" });
    sceneText(ctx, g, s.name.replace(/^The /, ""), s.x, s.y - 40, { anchor: "middle", cls: "scene-small", size: 21 });
    g.style.opacity = "0.15";
    return g;
  });
  ep17s7State.map = map;
  const r = ctx.el("g", {});
  motorPerson(ctx, r, 300, 560, { tone: "paper", scale: 1, label: "Rohan, 22" });
  motorCar(ctx, r, 620, 560, { body: "sports", tone: "claims", scale: 1.1 });
  const phone = motorPhone(ctx, r, 1000, 300, { title: "His quote", figure: motorEur(ep17Rohan.final_price), sub: "the price he pays" });
  phone.group.setAttribute("transform", "translate(1000 300) scale(0.85)");
  sceneText(ctx, r, "Technical price", 1360, 200, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, r, motorEur(ep17Rohan.after_ncb, 2), 1360, 262, { anchor: "middle", size: 56, tone: "premium" });
  sceneText(ctx, r, "Paid by other customers", 1360, 380, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, r, motorEur(ep17Rohan.after_ncb - ep17Rohan.final_price, 2), 1360, 440, { anchor: "middle", size: 48, tone: "cost" });
  r.style.opacity = "0";
  ep17s7State.rohan = r;
  const doors = ctx.el("g", {});
  [["The Lab", "hands-on guides on real data", "premium"], ["The Forum", "modelling exercises, checked answers", "exposure"], ["The capstone", "a whole portfolio, end to end", "cost"]].forEach(([name, line, tone], i) => {
    const x = 330 + i * 470;
    ctx.el("rect", { x: x - 150, y: 140, width: 300, height: 400, rx: 150, style: `fill: rgba(16,4,4,0.6); stroke: var(--tone-${tone}); stroke-width: 6` }, doors);
    ctx.el("rect", { x: x - 110, y: 260, width: 220, height: 280, rx: 110, style: `fill: var(--tone-${tone}); fill-opacity: 0.18` }, doors);
    sceneText(ctx, doors, name, x, 230, { anchor: "middle", size: 36, tone });
    sceneText(ctx, doors, line, x, 600, { anchor: "middle", cls: "scene-small" });
  });
  doors.style.opacity = "0";
  ep17s7State.doors = doors;
  const last = ctx.el("g", {});
  const p = ep17Plinth(ctx, last, 800, 640, { n: 12, width: 220, height: 200 });
  sceneText(ctx, last, "Keep this plinth empty", 800, p.top - 60, { anchor: "middle", size: 40 }).style.fill = ep17Brass;
  last.style.opacity = "0";
  ep17s7State.last = last;
}

export const ep17Scene7 = {
  id: "ep17-s7",
  title: "The road behind you",
  kind: "film",
  setup: ep17s7Setup,
  beats: [
    {
      caption: "Seventeen stations, from the Quote Desk to here. You learned to measure exposure, fit frequency and severity, check a model, and turn it into a price.",
      more: {
        title: "The road in one breath",
        text: [
          "Quote Desk to Translator: expected cost, exposure, frequency × severity, clean data with trend and development, the probability behind claim counts and costs, and the GLM's three parts.",
          "Balance Scales to Salvage Yard: fitting by maximum likelihood, the frequency model with its offset, the severity model, and total losses by logistic regression.",
          "Test Track to Mixing Room: deviance, tests and intervals, residuals and lift, better factors, thin bodily-injury data, and Tweedie.",
          "Price Tag Office to here: off-balance, expenses and the no-claim bonus, regulation and fairness, methods beyond GLMs, and the traps in this museum.",
        ],
      },
      run: async (ctx) => {
        for (const g of ep17s7State.rings) {
          await ctx.animate(g, [{ opacity: 0.15 }, { opacity: 1 }], { duration: 140 });
          g.style.opacity = "1";
        }
      },
    },
    {
      caption: `And Rohan? His insurer quoted ${motorEur(ep17Rohan.final_price)}. You rebuilt his technical price: ${motorEur(ep17Rohan.after_ncb, 2)}. The premium band caps him, so other customers carry ${motorEur(ep17Rohan.after_ncb - ep17Rohan.final_price, 2)} of his cost.`,
      more: `Rohan's technical price, ${motorEur(ep17Rohan.after_ncb, 2)}, is his pure premium of ${motorEur(ep17Rohan.pure_premium, 2)} (own damage, property damage, bodily injury and a large-loss load) grossed up for expenses and profit, with no no-claim discount yet. The illustrative band caps his premium at ${motorPct(ep17Rohan.band.cap_pct, 0)} of his car's value, ${motorEur(ep17Rohan.final_price)}. The difference, ${motorEur(ep17Rohan.after_ncb, 2)} − ${motorEur(ep17Rohan.final_price)} = ${motorEur(ep17Gap.gap, 2)}, about ${motorPct(ep17Gap.gap_share, 1)} of his technical price, is a cross-subsidy paid by other customers. His ${motorEur(ep17Rohan.final_price)} is not his expected cost: now you can say exactly why.`,
      run: async (ctx) => {
        await ctx.animate(ep17s7State.map, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
        ep17s7State.map.style.opacity = "0";
        await sceneFadeIn(ctx, ep17s7State.rohan, 600);
      },
    },
    {
      caption: "Keep practising. The Lab has hands-on guides on real data, The Forum has modelling exercises with checked answers, and the capstone prices a whole portfolio end to end.",
      run: async (ctx) => {
        ep17s7State.map.style.opacity = "0";
        await ctx.animate(ep17s7State.rohan, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
        ep17s7State.rohan.style.opacity = "0";
        await sceneFadeIn(ctx, ep17s7State.doors, 600);
      },
    },
    {
      caption: "One plinth in the museum is still empty. Keep it that way: ask what every number measures and where its data came from. Safe travels.",
      run: async (ctx) => {
        ep17s7State.map.style.opacity = "0";
        ep17s7State.rohan.style.opacity = "0";
        await ctx.animate(ep17s7State.doors, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 });
        ep17s7State.doors.style.opacity = "0";
        await sceneFadeIn(ctx, ep17s7State.last, 600);
      },
    },
  ],
};
