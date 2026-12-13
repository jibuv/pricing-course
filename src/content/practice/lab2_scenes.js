/**
 * lab2_scenes.js — Exercise 2, "Fit the Tiny Motor Book by Bailey": the
 * recipe, the learner balances the older row with a slider, picks the sports
 * factor, then watches the rounds settle and checks every total balances.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorGrid, motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const lab2Cells = bibleFigures.tiny.raw.cells;
const lab2Fit = bibleFigures.tiny.fit;
const lab2Rounds = lab2Fit.bailey;
const lab2R = (v, p) => Math.round(v * 10 ** p) / 10 ** p;
const [lab2Os, lab2Osp, lab2Ys, lab2Ysp] = lab2Cells;
const lab2Act = Object.fromEntries(lab2Fit.margins.map((m) => [m.group, m.actual]));
const lab2RowE = [lab2Os.exposure + lab2Osp.exposure, lab2Ys.exposure + lab2Ysp.exposure];
const lab2Fo = lab2R(lab2Act.older / lab2RowE[0], 5);
const lab2Fy = lab2R(lab2Act.young / lab2RowE[1], 5);
const lab2DenS = lab2R(lab2Os.exposure * lab2Fo + lab2Ys.exposure * lab2Fy, 2);
const lab2DenP = lab2R(lab2Osp.exposure * lab2Fo + lab2Ysp.exposure * lab2Fy, 2);
const lab2Std = lab2R(lab2Act.standard / lab2DenS, 4);
const lab2Spt = lab2R(lab2Act.sports / lab2DenP, 4);
const lab2F5 = (v) => motorDec(v, 5);
const lab2F4 = (v) => motorDec(v, 4);

/**
 * The board: the 2 × 2 grid, a chip for each age frequency and car factor, and a balance scale.
 *
 * @param {Object} ctx Scene context.
 * @param {string[]} chips Starting text of the four chips: older, young, standard, sports.
 * @returns {Object} The board's parts.
 */
function lab2Board(ctx, chips) {
  const grid = motorGrid(ctx, ctx.root, { x: 40, y: 110, cell: [260, 130], gap: 14 });
  lab2Cells.forEach((c, i) => grid.fill(Math.floor(i / 2), i % 2, [`${motorNum(c.exposure)} car-years`, `${c.claims} claims`], "exposure"));
  const chip = (x, y, w, name, text) => {
    const g = ctx.el("g", {});
    ctx.el("rect", { x, y, width: w, height: 104, rx: 16, style: "fill: rgba(255,244,214,0.07); stroke: var(--tone-model); stroke-width: 3" }, g);
    sceneText(ctx, g, name, x + w / 2, y + 36, { anchor: "middle", cls: "scene-small" });
    return { g, value: sceneText(ctx, g, text, x + w / 2, y + 84, { anchor: "middle", tone: "model", size: 36 }) };
  };
  const out = { grid };
  out.chips = [
    chip(750, 123, 250, "Older frequency", chips[0]), chip(750, 267, 250, "Young frequency", chips[1]),
    chip(190, 408, 260, "Standard factor", chips[2]), chip(464, 408, 260, "Sports factor", chips[3]),
  ];
  return out;
}

/** A balance scale: actual claims in the left pan, fitted claims in the right. */
function lab2Scale(ctx, x, y, label) {
  const g = ctx.el("g", {});
  const post = "fill: rgba(251,241,220,0.75)";
  ctx.el("rect", { x: x - 70, y: y - 10, width: 140, height: 14, rx: 7, style: post }, g);
  ctx.el("rect", { x: x - 6, y: y - 200, width: 12, height: 196, rx: 5, style: post }, g);
  const beam = ctx.el("g", {}, g);
  ctx.el("line", { x1: -170, y1: 0, x2: 170, y2: 0, style: "stroke: var(--tone-paper); stroke-width: 9; stroke-linecap: round" }, beam);
  const cap = ctx.el("circle", { cx: x, cy: y - 200, r: 13, style: "fill: var(--tone-cost)" }, g);
  const pans = [-170, 170].map((dx, k) => {
    const p = ctx.el("g", {}, g);
    ctx.el("path", { d: "M -80 40 Q 0 120 80 40 Z", style: `fill: var(--tone-${k ? "model" : "claims"}); fill-opacity: 0.45; stroke: var(--tone-${k ? "model" : "claims"}); stroke-width: 4` }, p);
    ctx.el("line", { x1: 0, y1: 0, x2: -70, y2: 40, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, p);
    ctx.el("line", { x1: 0, y1: 0, x2: 70, y2: 40, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, p);
    sceneText(ctx, p, k ? "fitted" : "actual", 0, -16, { anchor: "middle", cls: "scene-small" });
    return { p, dx, text: sceneText(ctx, p, "", 0, 72, { anchor: "middle", size: 28 }) };
  });
  const title = sceneText(ctx, g, label, x, y + 46, { anchor: "middle", size: 28 });
  const set = (actual, fitted) => {
    const a = (Math.max(-14, Math.min(14, ((fitted - actual) / actual) * 70)) * Math.PI) / 180;
    beam.setAttribute("transform", `translate(${x} ${y - 200}) rotate(${(a * 180) / Math.PI})`);
    pans.forEach((pan) => {
      pan.p.setAttribute("transform", `translate(${x + pan.dx * Math.cos(a)} ${y - 200 + pan.dx * Math.sin(a)})`);
    });
    pans[0].text.textContent = motorNum(actual, 1);
    pans[1].text.textContent = motorNum(fitted, 1);
    cap.style.fill = Math.abs(actual - fitted) < 0.05 ? "var(--tone-right)" : "var(--tone-cost)";
  };
  return { g, set, title };
}

/* ------------------------------------------------------------ scene 1 */

const lab2s1State = { board: null, formula: null };
const lab2s1Ids = ["c", "eq", "e", "x1", "a", "x2", "b"];

function lab2s1Setup(ctx) {
  lab2s1State.board = lab2Board(ctx, ["?", "?", "?", "?"]);
  lab2s1State.formula = formulaDraw(ctx, fRow([
    fText("fitted claims", { id: "c", tone: "model" }), fOp("=", { id: "eq" }), fText("exposure", { id: "e", tone: "exposure" }),
    fOp("×", { id: "x1" }), fText("age frequency", { id: "a", tone: "claims" }), fOp("×", { id: "x2" }), fText("car factor", { id: "b", tone: "model" }),
  ]), { x: 800, y: 600, size: 36, align: "centre" });
  formulaHide(lab2s1State.formula, lab2s1Ids);
}

export const lab2Scene1 = {
  id: "lab2-s1",
  title: "Bailey's recipe",
  kind: "film",
  setup: lab2s1Setup,
  beats: [
    {
      caption: "Exercise 2. Fit the Tiny Motor Book by Bailey's method, with a pencil: one frequency for each age, one factor for each kind of car.",
      run: (ctx) => ctx.wait(600),
    },
    {
      caption: "The model says each cell's fitted claims are its exposure times its age frequency times its car factor.",
      run: (ctx) => formulaBuild(ctx, lab2s1State.formula, lab2s1Ids, { each: 250 }),
    },
    {
      caption: "Bailey's aim: every row and every column balances, so fitted claims add up to actual claims. Start with both car factors at 1.",
      more: {
        title: "The recipe, step by step",
        text: [
          "Bailey's minimum bias method chooses the factors so that, for every level of every factor, the fitted claims add up to the actual claims. That is the balance property, the same one maximum likelihood gives a Poisson model.",
          "Age step: hold the car factors fixed. For each age, frequency = that row's actual claims ÷ the sum of exposure × car factor along the row.",
          "Car step: hold the age frequencies fixed. For each car, factor = that column's actual claims ÷ the sum of exposure × age frequency down the column.",
          "Repeat both steps until nothing changes. In this exercise frequencies are rounded to 5 decimals and car factors to 4, as you would with a pencil.",
        ],
      },
      run: async (ctx) => {
        lab2s1State.board.chips[2].value.textContent = "1";
        lab2s1State.board.chips[3].value.textContent = "1";
        await ctx.wait(500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const lab2d1State = { board: null, scale: null, group: null, work: null };

function lab2d1Setup(ctx) {
  lab2d1State.board = lab2Board(ctx, ["?", "?", "1", "1"]);
  lab2d1State.scale = lab2Scale(ctx, 1290, 470, "Older drivers");
  lab2d1State.scale.set(lab2Act.older, lab2RowE[0] * 0.07);
  lab2d1State.work = sceneText(ctx, ctx.root, "", 1290, 560, { anchor: "middle", size: 28, tone: "prompt" });
  lab2d1State.group = ctx.el("g", {});
}

function lab2d1Show(f) {
  lab2d1State.board.chips[0].value.textContent = lab2F5(f);
  lab2d1State.scale.set(lab2Act.older, lab2RowE[0] * f);
  lab2d1State.work.textContent = `(${motorNum(lab2Os.exposure)} + ${lab2Osp.exposure}) × ${lab2F5(f)} = ${motorNum(lab2RowE[0] * f, 1)}`;
}

async function lab2d1Ask(ctx) {
  let value = 0.07;
  for (;;) {
    lab2d1State.group.replaceChildren();
    value = await ctx.ask({
      type: "slider", root: lab2d1State.group, prompt: "Older frequency", x1: 300, x2: 1100, y: 640,
      min: 0.06, max: 0.11, step: 0.0004, value, target: lab2Fo, tolerance: 0.0001,
      format: (v) => lab2F5(v), onChange: (v) => lab2d1Show(v),
    });
    lab2d1Show(value);
    if (Math.abs(value - lab2Fo) < 0.0001) return;
    const fitted = lab2RowE[0] * value;
    ctx.hint(fitted > lab2Act.older ? `Too high: the fitted ${motorNum(fitted, 1)} is more than the ${lab2Act.older} actual claims. Move left.` : `Too low: the fitted ${motorNum(fitted, 1)} is less than the ${lab2Act.older} actual claims. Move right.`, 3000);
  }
}

export const lab2Decision1 = {
  id: "lab2-d1",
  title: "Balance the older row",
  kind: "decision",
  setup: lab2d1Setup,
  beats: [
    {
      caption: `Your turn. With both car factors at 1, the older row fits ${motorNum(lab2Os.exposure)} × f + ${lab2Osp.exposure} × f claims. Move f until the scale balances at ${lab2Act.older}.`,
      run: async (ctx) => {
        lab2d1Show(0.07);
        await lab2d1Ask(ctx);
      },
    },
    {
      caption: `Balanced: ${lab2Act.older} ÷ ${motorNum(lab2RowE[0])} = ${lab2F5(lab2Fo)}. The young row works the same way: ${lab2Act.young} ÷ (${lab2Ys.exposure} + ${lab2Ysp.exposure}) = ${lab2F5(lab2Fy)}.`,
      more: {
        title: "The age step in round 1",
        text: [
          `Older drivers had ${lab2Os.claims} + ${lab2Osp.claims} = ${lab2Act.older} claims on ${motorNum(lab2Os.exposure)} + ${lab2Osp.exposure} = ${motorNum(lab2RowE[0])} car-years. With both car factors at 1, the fitted claims are ${motorNum(lab2RowE[0])} × f. Setting that equal to ${lab2Act.older} gives f = ${lab2Act.older} ÷ ${motorNum(lab2RowE[0])} = ${lab2F5(lab2Fo)}.`,
          `Young drivers: ${lab2Ys.claims} + ${lab2Ysp.claims} = ${lab2Act.young} claims on ${lab2Ys.exposure} + ${lab2Ysp.exposure} = ${motorNum(lab2RowE[1])} car-years, so ${lab2Act.young} ÷ ${motorNum(lab2RowE[1])} = ${lab2F5(lab2Fy)}.`,
          "In round 1 these are just each row's own frequency. From round 2 on, the car factors are no longer 1, so each car-year is weighted by its car factor.",
        ],
      },
      run: async (ctx) => {
        lab2d1State.group.replaceChildren();
        lab2d1Show(lab2Fo);
        lab2d1State.board.chips[1].value.textContent = lab2F5(lab2Fy);
        await sceneFadeIn(ctx, lab2d1State.board.chips[1].g, 400);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const lab2d2State = { board: null, group: null, work: null };
const lab2d2NoAge = lab2R(lab2Act.sports / (lab2Osp.exposure + lab2Ysp.exposure), 4);
const lab2d2OneAge = lab2R(lab2Act.sports / lab2R((lab2Osp.exposure + lab2Ysp.exposure) * lab2Fo, 2), 4);
const lab2d2Options = [
  { id: "none", label: lab2F4(lab2d2NoAge), x: 260, y: 560, width: 340, height: 90 },
  { id: "right", label: lab2F4(lab2Spt), x: 630, y: 560, width: 340, height: 90 },
  { id: "one", label: lab2F4(lab2d2OneAge), x: 1000, y: 560, width: 340, height: 90 },
];
const lab2d2Hints = {
  none: `That divides by car-years alone. Each car-year must be weighted by its age frequency: ${lab2Osp.exposure} × ${lab2F5(lab2Fo)} + ${lab2Ysp.exposure} × ${lab2F5(lab2Fy)}.`,
  one: `That uses the older frequency for both rows. The ${lab2Ysp.exposure} young car-years run at ${lab2F5(lab2Fy)}.`,
};

function lab2d2Setup(ctx) {
  lab2d2State.board = lab2Board(ctx, [lab2F5(lab2Fo), lab2F5(lab2Fy), "1", "1"]);
  lab2d2State.work = sceneText(ctx, ctx.root, "", 1160, 470, { anchor: "middle", size: 28, tone: "prompt" });
  lab2d2State.group = ctx.el("g", {});
}

export const lab2Decision2 = {
  id: "lab2-d2",
  title: "The car step",
  kind: "decision",
  setup: lab2d2Setup,
  beats: [
    {
      caption: `Now hold the age frequencies and fix the car factors. Sports column: ${lab2Act.sports} actual claims, from ${lab2Osp.exposure} older and ${lab2Ysp.exposure} young car-years.`,
      run: async (ctx) => {
        lab2d2State.work.textContent = `${lab2Act.sports} ÷ (${lab2Osp.exposure} × ${lab2F5(lab2Fo)} + ${lab2Ysp.exposure} × ${lab2F5(lab2Fy)})`;
        await sceneFadeIn(ctx, lab2d2State.work, 400);
      },
    },
    {
      caption: "Your call. What sports factor balances the sports column?",
      run: async (ctx) => {
        for (;;) {
          lab2d2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: lab2d2State.group, prompt: "Sports factor", options: lab2d2Options, answer: "right" });
          if (chosen === "right") return;
          ctx.hint(lab2d2Hints[chosen], 7000);
          await ctx.wait(7000);
        }
      },
    },
    {
      caption: `${lab2Act.sports} ÷ ${motorNum(lab2DenP, 2)} = ${lab2F4(lab2Spt)}. Standard: ${lab2Act.standard} ÷ (${motorNum(lab2Os.exposure)} × ${lab2F5(lab2Fo)} + ${lab2Ys.exposure} × ${lab2F5(lab2Fy)}) = ${lab2Act.standard} ÷ ${motorNum(lab2DenS, 2)} = ${lab2F4(lab2Std)}.`,
      more: {
        title: "The car step in round 1",
        text: [
          `Sports: ${lab2Osp.exposure} × ${lab2F5(lab2Fo)} = ${motorNum(lab2Osp.exposure * lab2Fo, 2)} fitted claims per unit of car factor from older drivers, and ${lab2Ysp.exposure} × ${lab2F5(lab2Fy)} = ${motorNum(lab2Ysp.exposure * lab2Fy, 2)} from young drivers. Together ${motorNum(lab2DenP, 2)}. The factor that makes them add to ${lab2Act.sports} is ${lab2Act.sports} ÷ ${motorNum(lab2DenP, 2)} = ${lab2F4(lab2Spt)}.`,
          `Standard: ${motorNum(lab2Os.exposure)} × ${lab2F5(lab2Fo)} + ${lab2Ys.exposure} × ${lab2F5(lab2Fy)} = ${motorNum(lab2DenS, 2)}, so ${lab2Act.standard} ÷ ${motorNum(lab2DenS, 2)} = ${lab2F4(lab2Std)}.`,
          `As a tariff: the base (older, standard) is ${lab2F5(lab2Fo)} × ${lab2F4(lab2Std)} = ${lab2F5(lab2Rounds[0].base)}. But the columns now balance and the rows no longer do, so another round is needed.`,
        ],
      },
      run: async (ctx) => {
        lab2d2State.group.replaceChildren();
        lab2d2State.board.chips[3].value.textContent = lab2F4(lab2Spt);
        lab2d2State.board.chips[2].value.textContent = lab2F4(lab2Std);
        await sceneFadeIn(ctx, lab2d2State.board.chips[2].g, 400);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const lab2s2State = { table: null, check: null };
const lab2s2Show = [0, 1, 2, 3, lab2Rounds.length - 1];

function lab2s2Setup(ctx) {
  lab2s2State.table = motorTable(ctx, ctx.root, {
    x: 80, y: 110, widths: [200, 220, 220, 220], rowHeight: 62, size: 28,
    header: ["Round", "Base", "Young ×", "Sports ×"],
    rows: lab2s2Show.map((k) => [String(k + 1), lab2F5(lab2Rounds[k].base), lab2F4(lab2Rounds[k].rel_a), lab2F4(lab2Rounds[k].rel_b)]),
    tones: [null, "model", "model", "model"],
  });
  lab2s2State.table.rows.slice(1).forEach((r) => { r.style.opacity = "0"; });
  const fc = lab2Fit.cells;
  const rows = [["Older", fc[0], fc[1], lab2Act.older], ["Young", fc[2], fc[3], lab2Act.young]];
  const cols = [["Standard", fc[0], fc[2], lab2Act.standard], ["Sports", fc[1], fc[3], lab2Act.sports]];
  lab2s2State.check = ctx.el("g", {});
  sceneText(ctx, lab2s2State.check, "Fitted claims, by total", 1260, 120, { anchor: "middle", cls: "scene-small" });
  [...rows, ...cols].forEach(([name, a, b, act], i) => {
    sceneText(ctx, lab2s2State.check, `${name}: ${motorNum(a.fitted, 1)} + ${motorNum(b.fitted, 1)} = ${motorNum(a.fitted + b.fitted, 1)}`, 1260, 200 + i * 100, { anchor: "middle", size: 30, tone: "model" });
    sceneText(ctx, lab2s2State.check, `actual ${act}`, 1260, 238 + i * 100, { anchor: "middle", cls: "scene-small" });
  });
  lab2s2State.check.style.opacity = "0";
}

export const lab2Scene2 = {
  id: "lab2-s2",
  title: "Round after round",
  kind: "film",
  setup: lab2s2Setup,
  beats: [
    {
      caption: "Round 2 starts again from the new car factors: an age step, then a car step. Each round, the numbers move less.",
      more: {
        title: "Why the rounds settle",
        text: [
          "Each age step balances the rows but unbalances the columns a little; each car step balances the columns but unbalances the rows a little. The disturbance shrinks every time, so the factors settle.",
          `The table shows the tariff after each round: base = older frequency × standard factor, young × = young frequency ÷ older frequency, sports × = sports factor ÷ standard factor. Round 1 uses your ${lab2F5(lab2Fo)}, ${lab2F5(lab2Fy)}, ${lab2F4(lab2Std)} and ${lab2F4(lab2Spt)}.`,
          "The table keeps every decimal while it works, so a last digit can differ by 1 from your pencil working.",
        ],
      },
      run: async (ctx) => {
        for (const r of lab2s2State.table.rows.slice(1, 4)) await sceneFadeIn(ctx, r, 400);
      },
    },
    {
      caption: `By round 4 nothing moves, and round ${lab2Rounds.length} is the same: base ${motorDec(lab2Fit.relativities.base, 4)}, young × ${motorDec(lab2Fit.relativities.young, 3)}, sports × ${motorDec(lab2Fit.relativities.sports, 3)}. The Poisson model gives exactly these.`,
      run: async (ctx) => {
        for (const r of lab2s2State.table.rows.slice(4)) await sceneFadeIn(ctx, r, 400);
      },
    },
    {
      caption: "Now check the balance. Every row and every column: the fitted claims add up to the actual claims.",
      more: {
        title: "Checking the balance property",
        text: [
          `With base ${motorDec(lab2Fit.relativities.base, 4)}, young × ${motorDec(lab2Fit.relativities.young, 3)} and sports × ${motorDec(lab2Fit.relativities.sports, 3)}, the fitted claims of the four cells are ${lab2Fit.cells.map((c) => motorNum(c.fitted, 1)).join(", ")}.`,
          "Add them along each row and down each column, and every total matches the actual claims. That is what Bailey's method promised.",
          `Single cells need not match: older drivers in standard cars had ${lab2Fit.cells[0].actual} claims against ${motorNum(lab2Fit.cells[0].fitted, 1)} fitted. The model has only three numbers for four cells, so it balances totals, not every cell.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, lab2s2State.check, 600),
    },
  ],
};
