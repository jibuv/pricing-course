/**
 * lab1_scenes.js — Exercise 1, "Pure premium by hand": the Tiny Motor Book's
 * table, the learner drops each cell's frequency into place, prices the young
 * sports cell, then works out the whole book's figures.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const lab1Cells = bibleFigures.tiny.raw.cells;
const lab1Total = bibleFigures.tiny.raw.total;
const lab1Names = ["Older, standard", "Older, sports", "Young, standard", "Young, sports"];
const lab1Widths = [290, 170, 130, 200, 200, 190, 230];
const lab1X = 95;
const lab1Y = 150;
const lab1Rh = 76;
const lab1Ys = lab1Cells[3];
const lab1F4 = (v) => motorDec(v, 4);
const lab1Mean = (lab1Cells.reduce((s, c) => s + Math.round(c.frequency * 10000), 0) / 4) / 10000;
const lab1Sum = lab1Cells.reduce((s, c) => s + Math.round(c.frequency * 10000), 0) / 10000;

/** Left edge of column k. @returns {number} */
function lab1ColX(k) {
  return lab1X + lab1Widths.slice(0, k).reduce((a, b) => a + b, 0);
}

/**
 * The table, with the columns already worked out filled in.
 *
 * @param {Object} ctx Scene context.
 * @param {{freq?: boolean, sev?: boolean, pp?: boolean, total?: boolean}} done What is filled in.
 * @returns {{table: Object}} The table.
 */
function lab1Table(ctx, done) {
  const rows = lab1Cells.map((c, i) => [lab1Names[i], motorNum(c.exposure), String(c.claims), motorEur(c.cost),
    done.freq ? lab1F4(c.frequency) : "", done.sev ? motorEur(c.severity) : "", done.pp ? motorEur(c.pure_premium, 2) : ""]);
  rows.push(["Whole book", "", "", "", "", "", ""]);
  const table = motorTable(ctx, ctx.root, {
    x: lab1X, y: lab1Y, widths: lab1Widths, rowHeight: lab1Rh, size: 26,
    header: ["Cell", "Exposure", "Claims", "Cost", "Frequency", "Severity", "Pure premium"],
    rows, tones: [null, "exposure", "claims", "cost", "claims", "cost", "premium"],
  });
  table.rows[5].style.opacity = done.total ? "1" : "0";
  return table;
}

/** Fill one column of the four cells. */
function lab1FillColumn(table, k, texts) {
  texts.forEach((t, i) => { table.cells[i + 1][k].textContent = t; });
}

/** Ask a choice until it is right; a wrong pick shows its hint and asks again. */
async function lab1Choose(ctx, group, spec) {
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) return;
    ctx.hint(spec.hints[chosen], 7000);
    await ctx.wait(7000);
  }
}

/* ------------------------------------------------------------ scene 1 */

const lab1s1State = { table: null, formulas: null };
const lab1s1Ids = ["a1", "a2", "a3", "b1", "b2", "b3", "c1", "c2", "c3"];

function lab1s1Setup(ctx) {
  lab1s1State.table = lab1Table(ctx, {});
  lab1s1State.table.group.style.opacity = "0";
  lab1s1State.formulas = formulaDraw(ctx, fRow([
    fText("frequency", { id: "a1", tone: "claims" }), fOp("=", { id: "a2" }),
    fFrac(fText("claims", { tone: "claims" }), fText("exposure", { tone: "exposure" }), { id: "a3" }), fText("   ", {}),
    fText("severity", { id: "b1", tone: "cost" }), fOp("=", { id: "b2" }),
    fFrac(fText("cost", { tone: "cost" }), fText("claims", { tone: "claims" }), { id: "b3" }), fText("   ", {}),
    fText("pure premium", { id: "c1", tone: "premium" }), fOp("=", { id: "c2" }),
    fFrac(fText("cost", { tone: "cost" }), fText("exposure", { tone: "exposure" }), { id: "c3" }),
  ]), { x: 800, y: 600, size: 34, align: "centre" });
  formulaHide(lab1s1State.formulas, lab1s1Ids);
}

export const lab1Scene1 = {
  id: "lab1-s1",
  title: "The Tiny Motor Book, blank",
  kind: "film",
  setup: lab1s1Setup,
  beats: [
    {
      caption: "Exercise 1. The Tiny Motor Book: four cells of drivers, one year of cover. You will fill in every empty box by hand.",
      run: (ctx) => sceneFadeIn(ctx, lab1s1State.table.group, 700),
    },
    {
      caption: "Each cell gives its exposure in car-years, its claims, and what those claims cost. Three ratios turn them into a price.",
      more: {
        title: "The three ratios",
        text: [
          "Exposure is time at risk, counted in car-years: one car insured for a whole year is one car-year.",
          "Frequency = claims ÷ exposure: how many claims each car-year brings, on average. Severity = cost ÷ claims: what one claim costs, on average. Pure premium = cost ÷ exposure: the claims cost of one car-year.",
          "Frequency × severity = (claims ÷ exposure) × (cost ÷ claims). The claims cancel, top and bottom, leaving cost ÷ exposure. So the pure premium can be found either way.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, lab1s1State.formulas, lab1s1Ids, { each: 250 }),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const lab1d1State = { table: null, group: null };
const lab1d1Order = [3, 0, 2, 1];  // tokens are laid out in this cell order

function lab1d1Setup(ctx) {
  lab1d1State.table = lab1Table(ctx, {});
  lab1d1State.group = ctx.el("g", {});
}

function lab1d1Ask(ctx) {
  const left = lab1ColX(4);
  const targets = lab1Cells.map((c, i) => ({
    id: c.cell, label: "", colour: "var(--tone-claims)", x: left + 24, y: lab1Y + (i + 1) * lab1Rh - lab1Rh + 18, width: lab1Widths[4] - 20, height: lab1Rh - 8,
  }));
  const items = lab1d1Order.map((k, j) => ({ id: lab1Cells[k].cell, label: lab1F4(lab1Cells[k].frequency), x: 470 + j * 220, y: 620, width: 170, height: 60 }));
  const pairs = Object.fromEntries(lab1Cells.map((c) => [c.cell, c.cell]));
  return ctx.ask({
    type: "drag", root: lab1d1State.group, items, targets, pairs, answer: pairs,
    hintFor: (id) => {
      const c = lab1Cells.find((x) => x.cell === id);
      return `${lab1F4(c.frequency)} = ${c.claims} ÷ ${motorNum(c.exposure)}. Find the cell with ${c.claims} claims and ${motorNum(c.exposure)} car-years.`;
    },
  });
}

export const lab1Decision1 = {
  id: "lab1-d1",
  title: "Fill in the frequencies",
  kind: "decision",
  setup: lab1d1Setup,
  beats: [
    {
      caption: "Your turn. Work out claims ÷ exposure for each cell, then drag each frequency into its row.",
      run: async (ctx) => {
        await lab1d1Ask(ctx);
        lab1d1State.group.replaceChildren();
        lab1FillColumn(lab1d1State.table, 4, lab1Cells.map((c) => lab1F4(c.frequency)));
      },
    },
    {
      caption: `Young drivers in sports cars claim most often: ${lab1Ys.claims} ÷ ${lab1Ys.exposure} = ${lab1F4(lab1Ys.frequency)} claims per car-year, more than twice the older standard drivers’ ${lab1F4(lab1Cells[0].frequency)}.`,
      more: {
        title: "The four divisions",
        text: lab1Cells.map((c, i) => `${lab1Names[i]}: ${c.claims} claims ÷ ${motorNum(c.exposure)} car-years = ${lab1F4(c.frequency)} claims per car-year.`).concat([
          "Frequency is a rate, so it is always claims divided by the time at risk, never claims alone.",
        ]),
      },
      run: async (ctx) => {
        lab1FillColumn(lab1d1State.table, 4, lab1Cells.map((c) => lab1F4(c.frequency)));
        await ctx.wait(500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const lab1d2State = { table: null, group: null };
const lab1d2Wrong = Math.round((lab1Ys.severity / lab1Ys.frequency) * 100) / 100;
const lab1d2Options = [
  { id: "divide", label: motorEur(lab1d2Wrong, 2), x: 260, y: 580, width: 340, height: 90 },
  { id: "right", label: motorEur(lab1Ys.pure_premium, 2), x: 630, y: 580, width: 340, height: 90 },
  { id: "severity", label: motorEur(lab1Ys.severity, 2), x: 1000, y: 580, width: 340, height: 90 },
];
const lab1d2Hints = {
  divide: `That is severity ÷ frequency. Multiply them: the claims cancel only in ${lab1F4(lab1Ys.frequency)} × ${motorEur(lab1Ys.severity)}.`,
  severity: `${motorEur(lab1Ys.severity)} is what one claim costs. Only ${lab1F4(lab1Ys.frequency)} claims arrive per car-year, so multiply by that.`,
};

function lab1d2Setup(ctx) {
  lab1d2State.table = lab1Table(ctx, { freq: true });
  lab1d2State.group = ctx.el("g", {});
}

export const lab1Decision2 = {
  id: "lab1-d2",
  title: "Price the young sports cell",
  kind: "decision",
  setup: lab1d2Setup,
  beats: [
    {
      caption: `Severity is cost ÷ claims. For older drivers in standard cars: ${motorEur(lab1Cells[0].cost)} ÷ ${lab1Cells[0].claims} = ${motorEur(lab1Cells[0].severity)} a claim.`,
      run: async (ctx) => {
        lab1FillColumn(lab1d2State.table, 5, lab1Cells.map((c) => motorEur(c.severity)));
        await ctx.wait(500);
      },
    },
    {
      caption: "Your call. What is the pure premium of a young driver in a sports car, for one car-year?",
      run: (ctx) => lab1Choose(ctx, lab1d2State.group, { prompt: "Pure premium, young sports", options: lab1d2Options, answer: "right", hints: lab1d2Hints }),
    },
    {
      caption: `${lab1F4(lab1Ys.frequency)} × ${motorEur(lab1Ys.severity)} = ${motorEur(lab1Ys.pure_premium, 2)}. Check: ${motorEur(lab1Ys.cost)} ÷ ${lab1Ys.exposure} car-years gives the same.`,
      more: {
        title: "Two roads to the same price",
        text: [
          `Frequency × severity: ${lab1F4(lab1Ys.frequency)} × ${motorEur(lab1Ys.severity)} = ${motorEur(lab1Ys.pure_premium, 2)}.`,
          `Cost ÷ exposure: ${motorEur(lab1Ys.cost)} ÷ ${lab1Ys.exposure} = ${motorEur(lab1Ys.pure_premium, 2)}.`,
          ...lab1Cells.slice(0, 3).map((c, i) => `${lab1Names[i]}: ${lab1F4(c.frequency)} × ${motorEur(c.severity)} = ${motorEur(c.pure_premium, 2)}.`),
          "The pure premium covers claims only: no running costs and no profit.",
        ],
      },
      run: async (ctx) => {
        lab1d2State.group.replaceChildren();
        lab1FillColumn(lab1d2State.table, 6, lab1Cells.map((c) => motorEur(c.pure_premium, 2)));
        await ctx.wait(500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const lab1d3State = { table: null, group: null };
const lab1d3Options = [
  { id: "sum", label: lab1F4(lab1Sum), x: 260, y: 580, width: 340, height: 90 },
  { id: "mean", label: lab1F4(lab1Mean), x: 630, y: 580, width: 340, height: 90 },
  { id: "right", label: lab1F4(lab1Total.frequency), x: 1000, y: 580, width: 340, height: 90 },
];
const lab1d3Hints = {
  sum: "Adding four frequencies counts the car-years four times over. Add the claims and the exposure first, then divide.",
  mean: `Averaging the four gives the ${lab1Ys.exposure} young sports car-years as much say as the ${motorNum(lab1Cells[0].exposure)} older standard ones. Add claims and exposure first.`,
};

function lab1d3Setup(ctx) {
  lab1d3State.table = lab1Table(ctx, { freq: true, sev: true, pp: true, total: true });
  lab1d3State.group = ctx.el("g", {});
}

export const lab1Decision3 = {
  id: "lab1-d3",
  title: "The whole book",
  kind: "decision",
  setup: lab1d3Setup,
  beats: [
    {
      caption: `Now the whole book. Add each column: ${lab1Cells.map((c) => motorNum(c.exposure)).join(" + ")} = ${motorNum(lab1Total.exposure)} car-years, ${lab1Total.claims} claims, ${motorEur(lab1Total.cost)} of cost.`,
      run: async (ctx) => {
        const row = lab1d3State.table.cells[5];
        row[1].textContent = motorNum(lab1Total.exposure);
        row[2].textContent = String(lab1Total.claims);
        row[3].textContent = motorEur(lab1Total.cost);
        await ctx.wait(500);
      },
    },
    {
      caption: "Your call. What is the frequency of the whole book?",
      run: (ctx) => lab1Choose(ctx, lab1d3State.group, { prompt: "Frequency of the whole book", options: lab1d3Options, answer: "right", hints: lab1d3Hints }),
    },
    {
      caption: `${lab1Total.claims} ÷ ${motorNum(lab1Total.exposure)} = ${lab1F4(lab1Total.frequency)}. Severity ${motorEur(lab1Total.cost)} ÷ ${lab1Total.claims} = ${motorEur(lab1Total.severity, 2)}; pure premium ${motorEur(lab1Total.cost)} ÷ ${motorNum(lab1Total.exposure)} = ${motorEur(lab1Total.pure_premium, 2)}.`,
      more: {
        title: "An exposure-weighted average",
        text: [
          `The book's frequency is total claims ÷ total exposure: ${lab1Total.claims} ÷ ${motorNum(lab1Total.exposure)} = ${lab1F4(lab1Total.frequency)}. This is the exposure-weighted average of the four cell frequencies: each cell counts in proportion to its car-years.`,
          `The plain average, (${lab1Cells.map((c) => lab1F4(c.frequency)).join(" + ")}) ÷ 4 = ${lab1F4(lab1Mean)}, is too high: it treats the small, risky young sports cell as if it were as big as the older standard cell.`,
          `The same rule gives the book's severity, ${motorEur(lab1Total.cost)} ÷ ${lab1Total.claims} = ${motorEur(lab1Total.severity, 2)}, and its pure premium, ${motorEur(lab1Total.cost)} ÷ ${motorNum(lab1Total.exposure)} = ${motorEur(lab1Total.pure_premium, 2)}.`,
        ],
      },
      run: async (ctx) => {
        lab1d3State.group.replaceChildren();
        const row = lab1d3State.table.cells[5];
        row[4].textContent = lab1F4(lab1Total.frequency);
        row[5].textContent = motorEur(lab1Total.severity, 2);
        row[6].textContent = motorEur(lab1Total.pure_premium, 2);
        await ctx.wait(500);
      },
    },
  ],
};
