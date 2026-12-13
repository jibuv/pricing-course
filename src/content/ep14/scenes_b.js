/**
 * scenes_b.js — episode 14, decision 1 and scene 3: the learner chooses the
 * base rate that undoes the off-balance; then who pays more and who pays less
 * at the new base, and an overall rate change built in on top.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fFrac } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep14F, ep14Ob, ep14Eur, ep14Choose, ep14CellNames, ep14Set } from "./ep14_world.js";

const ep14Rc = ep14F.rate_change;

/* --------------------------------------------------------- decision 1 */

const ep14d1State = { top: null, group: null, word: null, nums: null, factor: null };
const ep14d1W = ["w-lhs", "w-eq", "w-old", "w-x", "w-frac"];
const ep14d1N = ["n-old", "n-x", "n-frac", "n-eq", "n-ans"];
const ep14d1Options = [
  { id: "keep", label: ep14Eur(ep14Ob.old_base), x: 260, y: 500, width: 340, height: 90 },
  { id: "right", label: ep14Eur(ep14Ob.new_base), x: 630, y: 500, width: 340, height: 90 },
  { id: "inverted", label: ep14Eur(ep14Ob.wrong_inverted), x: 1000, y: 500, width: 340, height: 90 },
];
const ep14d1Hints = {
  keep: `Keeping €${ep14Ob.old_base} leaves income at ${ep14Eur(ep14Ob.new_total_at_old_base)}, ${motorPct(ep14Ob.hidden_rise, 2)} above before: a price rise nobody chose. The base must come down.`,
  inverted: `That multiplies €${ep14Ob.old_base} by new ÷ old, the wrong way up, and raises income further. Scale the base by old income ÷ new income, a number below 1.`,
};

function ep14d1Setup(ctx) {
  ep14d1State.top = ctx.el("g", {});
  sceneText(ctx, ep14d1State.top, `Old tariff's income: ${ep14Eur(ep14Ob.old_total)}`, 800, 180, { anchor: "middle", size: 40, tone: "premium" });
  sceneText(ctx, ep14d1State.top, `New relativities at base €${ep14Ob.old_base}: ${ep14Eur(ep14Ob.new_total_at_old_base)}`, 800, 270, { anchor: "middle", size: 40, tone: "wrong" });
  sceneText(ctx, ep14d1State.top, "Every price is base × relativities: change the base, and every price moves in proportion", 800, 360, { anchor: "middle", size: 28 });
  ep14d1State.group = ctx.el("g", {});
  ep14d1State.word = formulaDraw(ctx, fRow([
    fText("new base", { id: "w-lhs", tone: "premium" }), fOp("=", { id: "w-eq" }), fText("old base", { id: "w-old", tone: "premium" }), fOp("×", { id: "w-x" }),
    fFrac(fText("Σ E × old price"), fText("Σ E × new price at old base"), { id: "w-frac" }),
  ]), { x: 800, y: 200, size: 40, align: "centre" });
  ep14d1State.nums = formulaDraw(ctx, fRow([
    fNum(`€${ep14Ob.old_base}`, { id: "n-old", tone: "premium" }), fOp("×", { id: "n-x" }),
    fFrac(fNum(motorNum(ep14Ob.old_total, 2)), fNum(motorNum(ep14Ob.new_total_at_old_base, 2)), { id: "n-frac" }),
    fOp("=", { id: "n-eq" }), fNum(ep14Eur(ep14Ob.new_base), { id: "n-ans", tone: "right" }),
  ]), { x: 800, y: 420, size: 44, align: "centre" });
  formulaHide(ep14d1State.word, ep14d1W);
  formulaHide(ep14d1State.nums, ep14d1N);
  ep14d1State.factor = sceneText(ctx, ctx.root, `Off-balance factor: ${motorNum(ep14Ob.old_total, 2)} ÷ ${motorNum(ep14Ob.new_total_at_old_base, 2)} = ${motorDec(ep14Ob.factor, 4)}`, 800, 600, { anchor: "middle", size: 32, tone: "model" });
  ep14d1State.factor.style.opacity = "0";
}

export const ep14Decision1 = {
  id: "ep14-d1",
  title: "Rebalance the base",
  kind: "decision",
  setup: ep14d1Setup,
  beats: [
    {
      caption: `Your call. Keep the new relativities, but change the base rate so the book brings in its old ${ep14Eur(ep14Ob.old_total)} again. Which base does it?`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose the new base rate. The two totals are on screen; every price moves in proportion to the base.",
      run: (ctx) => ep14Choose(ctx, ep14d1State.group, { prompt: "New base rate?", options: ep14d1Options, answer: "right", hints: ep14d1Hints }),
    },
    {
      caption: `New base = old base × Σ E·old ÷ Σ E·new = €${ep14Ob.old_base} × ${motorDec(ep14Ob.factor, 4)} = ${ep14Eur(ep14Ob.new_base)}. The ${motorDec(ep14Ob.factor, 4)} is the off-balance factor.`,
      more: {
        title: "Why the ratio of the totals",
        text: [
          "Every price in the new tariff is base × the cell's new relativities. So the book's income is base × Σ E × (new relativities): double the base and the income doubles; scale the base by any number k and the income scales by k too.",
          `At the €${ep14Ob.old_base} base the income is ${ep14Eur(ep14Ob.new_total_at_old_base)}. We want ${ep14Eur(ep14Ob.old_total)}. So k = ${motorNum(ep14Ob.old_total, 2)} ÷ ${motorNum(ep14Ob.new_total_at_old_base, 2)} = ${motorDec(ep14Ob.factor, 4)}.`,
          `New base = €${ep14Ob.old_base} × ${motorNum(ep14Ob.old_total, 2)} ÷ ${motorNum(ep14Ob.new_total_at_old_base, 2)} = ${ep14Eur(ep14Ob.new_base)}. The off-balance factor is the k: it takes back exactly the rise the new relativities caused.`,
          "In practice the sums use the exposure of the most recent year, so the rebalancing matches the book as it will be written.",
        ],
      },
      run: async (ctx) => {
        ep14d1State.group.replaceChildren();
        ep14d1State.top.style.opacity = "0";
        await formulaBuild(ctx, ep14d1State.word, ep14d1W, { each: 250 });
        await formulaBuild(ctx, ep14d1State.nums, ep14d1N, { each: 250 });
        await sceneFadeIn(ctx, ep14d1State.factor, 400);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 3 */

const ep14s3State = { rows: [], share: null, rate: null };
const ep14s3Mid = 820;
const ep14s3Scale = 1700;

function ep14s3Setup(ctx) {
  ctx.el("line", { x1: ep14s3Mid, y1: 80, x2: ep14s3Mid, y2: 480, style: "stroke: rgba(251,241,220,0.5); stroke-width: 3" });
  sceneText(ctx, ctx.root, "cheaper", ep14s3Mid - 20, 56, { anchor: "end", cls: "scene-small", tone: "right" });
  sceneText(ctx, ctx.root, "dearer", ep14s3Mid + 20, 56, { cls: "scene-small", tone: "wrong" });
  ep14s3State.rows = ep14Ob.cells.map((c, i) => {
    const y = 140 + i * 100;
    const g = ctx.el("g", {});
    const h = 14 + (c.exposure / 2000) * 46;
    const w = Math.abs(c.change) * ep14s3Scale;
    const up = c.change > 0;
    sceneText(ctx, g, ep14CellNames[c.cell], 570, y + 2, { anchor: "end", size: 28 });
    sceneText(ctx, g, `${ep14Eur(c.old_price)} → ${ep14Eur(c.new_price)}`, 570, y + 32, { anchor: "end", cls: "scene-small", tone: "premium" });
    const bar = ctx.el("rect", { x: up ? ep14s3Mid : ep14s3Mid - w, y: y - h / 2, width: w, height: h, rx: 6, style: `fill: var(--tone-${up ? "wrong" : "right"})` }, g);
    sceneText(ctx, g, `${up ? "+" : "−"}${motorPct(Math.abs(c.change), 2)}`, up ? ep14s3Mid + w + 16 : ep14s3Mid + 16, y + 10, { size: 28, tone: up ? "wrong" : "right" });
    sceneText(ctx, g, `${motorNum(c.exposure)} car-years`, 1400, y + 10, { cls: "scene-small", tone: "exposure" });
    g.style.opacity = "0";
    return { g, bar };
  });
  ep14s3State.share = sceneText(ctx, ctx.root, `Cheaper: ${motorNum(ep14Ob.cheaper_exposure)} of ${motorNum(ep14Ob.exposure)} car-years (${motorPct(ep14Ob.cheaper_share, 0)}) · total income still about ${ep14Eur(ep14Ob.old_total)}`, 800, 540, { anchor: "middle", size: 28, tone: "exposure" });
  ep14s3State.share.style.opacity = "0";
  ep14s3State.rate = sceneText(ctx, ctx.root, `Rate level +${motorPct(ep14Rc.pct, 0)}: new base ${ep14Eur(ep14Ob.new_base)} × ${motorDec(1 + ep14Rc.pct, 2)} = ${ep14Eur(ep14Rc.base)}`, 800, 620, { anchor: "middle", size: 38, tone: "premium" });
  ep14s3State.rate.style.opacity = "0";
}

const ep14s3Os = ep14Ob.cells[0];
const ep14s3Ys = ep14Ob.cells[3];

export const ep14Scene3 = {
  id: "ep14-s3",
  title: "Who pays more, who pays less",
  kind: "film",
  setup: ep14s3Setup,
  beats: [
    {
      caption: `At the new base, prices move cell by cell. Older drivers in standard cars pay ${motorPct(-ep14s3Os.change, 2)} less; young drivers in sports cars ${motorPct(ep14s3Ys.change, 2)} more.`,
      more: {
        title: "The new prices, cell by cell",
        text: [
          `New price = new base × new relativities. Older, standard: ${ep14Eur(ep14Ob.new_base)} × 1 = ${ep14Eur(ep14Ob.cells[0].new_price)}. Older, sports: ${ep14Eur(ep14Ob.new_base)} × ${motorDec(ep14Ob.new_sports, 3)} = ${ep14Eur(ep14Ob.cells[1].new_price)}. Young, standard: ${ep14Eur(ep14Ob.new_base)} × ${motorDec(ep14Ob.new_young, 3)} = ${ep14Eur(ep14Ob.cells[2].new_price)}. Young, sports: ${ep14Eur(ep14Ob.new_base)} × ${motorDec(ep14s3Ys.new_relativity, 6)} = ${ep14Eur(ep14s3Ys.new_price)}.`,
          `Change = new ÷ old − 1. Older, standard: ${ep14Eur(ep14s3Os.new_price)} ÷ ${ep14Eur(ep14s3Os.old_price)} − 1 = −${motorPct(-ep14s3Os.change, 2)}. Young, sports: ${ep14Eur(ep14s3Ys.new_price)} ÷ ${ep14Eur(ep14s3Ys.old_price)} − 1 = +${motorPct(ep14s3Ys.change, 2)}.`,
          "Each bar's thickness shows the cell's car-years.",
        ],
      },
      run: async (ctx) => {
        for (const row of ep14s3State.rows) await sceneFadeIn(ctx, row.g, 300);
      },
    },
    {
      caption: `The total stays put, so the cheaper cells pay for the dearer ones. Here ${motorPct(ep14Ob.cheaper_share, 0)} of the car-years get cheaper: the biggest cell funds the rises elsewhere.`,
      more: {
        title: "Checking the total",
        text: [
          `Income at the new prices: ${ep14Ob.cells.map((c) => `${motorNum(c.exposure)} × ${ep14Eur(c.new_price)}`).join(" + ")} = ${ep14Ob.cells.map((c) => ep14Eur(c.new_income)).join(" + ")} = ${ep14Eur(ep14Ob.check_total)}.`,
          `That is ${ep14Eur(ep14Ob.check_gap)} short of ${ep14Eur(ep14Ob.old_total)} only because the base was rounded to the cent: across ${motorNum(ep14Ob.exposure)} car-years, a fraction of a cent per car-year adds up to a few euros.`,
          "This is typical: when relativities spread out, the big middle-of-the-road group usually gets a small cut, and the small risky groups get big rises.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep14s3State.share, 500),
    },
    {
      caption: `Need ${motorPct(ep14Rc.pct, 0)} more income overall? Build it in on top: ${ep14Eur(ep14Ob.new_base)} × ${motorDec(1 + ep14Rc.pct, 2)} = ${ep14Eur(ep14Rc.base)}. The rate level rises ${motorPct(ep14Rc.pct, 0)}; the relativities share it out.`,
      more: {
        title: "Off-balance first, then the rate change",
        text: [
          `An overall rate change is a deliberate decision about the rate level, for example because claims costs are rising. Apply it after the off-balance: target income ${ep14Eur(ep14Ob.old_total)} × ${motorDec(1 + ep14Rc.pct, 2)} = ${ep14Eur(ep14Rc.target_total)}.`,
          `So new base = old base × off-balance factor × (1 + rate change) = €${ep14Ob.old_base} × ${motorDec(ep14Ob.factor, 4)} × ${motorDec(1 + ep14Rc.pct, 2)}, which is ${ep14Eur(ep14Ob.new_base)} × ${motorDec(1 + ep14Rc.pct, 2)} = ${ep14Eur(ep14Rc.base)}.`,
          `The trap: skip the off-balance and set €${ep14Ob.old_base} × ${motorDec(1 + ep14Rc.pct, 2)} = ${ep14Eur(ep14Rc.forgot_off_balance)}. Income would then rise by ${motorDec(1 + ep14Ob.hidden_rise, 4)} × ${motorDec(1 + ep14Rc.pct, 2)} − 1 = ${motorPct(ep14Rc.forgot_total_rise, 2)}, not ${motorPct(ep14Rc.pct, 0)}.`,
        ],
      },
      run: async (ctx) => {
        for (const row of ep14s3State.rows) ep14Set(row.g, 0.45);
        await sceneFadeOut(ctx, ep14s3State.share, 200);
        await sceneFadeIn(ctx, ep14s3State.rate, 600);
      },
    },
  ],
};
