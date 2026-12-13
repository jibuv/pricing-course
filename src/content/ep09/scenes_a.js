/**
 * scenes_a.js — episode 9, scenes 1–2: arriving at the Test Track, the Tiny
 * Motor Book's fitted claims beside the actual ones, and the Poisson deviance
 * worked out cell by cell.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fVar, fParen, fBigOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep09Tiny, ep09Dev, ep09Track, ep09PairBars, ep09CellName, ep09And } from "./ep09_world.js";

const ep09FitCells = ep09Tiny.fit.cells;
const ep09Rows = ep09Dev.rows;

/* ------------------------------------------------------------ scene 1 */

const ep09s1State = { track: null, car: null, bars: null, ring: null };

function ep09s1Setup(ctx) {
  ep09s1State.track = ep09Track(ctx, ctx.root, 800, 330);
  ep09s1State.car = motorCar(ctx, ctx.root, 800, 560, { body: "sports", tone: "claims", scale: 0.8 });
  ep09s1State.car.style.opacity = "0";
  ep09s1State.bars = ep09PairBars(ctx, ctx.root, {
    x: 280, base: 520, height: 330,
    actual: ep09FitCells.map((c) => c.actual), fitted: ep09FitCells.map((c) => c.fitted),
    fittedText: ep09FitCells.map((c) => motorDec(c.fitted, 1)), names: ep09FitCells.map((c) => ep09CellName(c.cell)),
  });
  ep09s1State.bars.group.style.opacity = "0";
  ep09s1State.ring = ctx.el("rect", { x: 1070, y: 150, width: 220, height: 432, rx: 18, style: "fill: none; stroke: var(--tone-sun); stroke-width: 5; opacity: 0" });
}

export const ep09Scene1 = {
  id: "ep09-s1",
  title: "The Test Track",
  kind: "film",
  setup: ep09s1Setup,
  beats: [
    {
      caption: "Rohan's quote now rests on fitted models. At the Test Track we check them: does each variable earn its place, and how sure can we be?",
      run: async (ctx) => {
        ep09s1State.car.style.opacity = "1";
        await ctx.animate(ep09s1State.car, [
          { transform: "translate(300px, 560px) scale(0.8)" }, { transform: "translate(1300px, 560px) scale(0.8)" },
        ], { duration: 2200, easing: "ease-in-out" });
        ep09s1State.car.setAttribute("transform", "translate(1300 560) scale(0.8)");
      },
    },
    {
      caption: `The Tiny Motor Book's fitted model beside what really happened: ${ep09And(ep09FitCells.map((c) => c.actual))} claims, against fitted ${ep09And(ep09FitCells.map((c) => motorDec(c.fitted, 1)))}.`,
      more: {
        title: "The model on test",
        text: [
          `This is the three-parameter frequency model fitted at the Balance Scales: a base frequency of ${motorDec(ep09Tiny.fit.relativities.base, 4)}, times ${motorDec(ep09Tiny.fit.relativities.young, 3)} for a young driver, times ${motorDec(ep09Tiny.fit.relativities.sports, 3)} for a sports car.`,
          "Each fitted claim count is that frequency times the cell's exposure. Because of the balance property, the fitted claims add up to the actual claims for older and young drivers, and for standard and sports cars.",
          "Inside each cell, though, the fit is not exact. This episode is about measuring that gap and deciding what it means.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep09s1State.track, 300);
        await sceneFadeOut(ctx, ep09s1State.car, 200);
        await sceneFadeIn(ctx, ep09s1State.bars.group, 700);
      },
    },
    {
      caption: `Young drivers in sports cars had ${ep09FitCells[3].actual} claims; the model expected ${motorDec(ep09FitCells[3].fitted, 1)}. Does that cell need a factor of its own, or is the gap just luck?`,
      more: "Adding a parameter always makes a model fit its own data better, or at least no worse. So a better fit alone proves nothing. The question is whether the improvement is bigger than chance alone would give. The tools on this track answer it: the deviance, the likelihood ratio test, AIC and BIC, and standard errors.",
      run: (ctx) => sceneFadeIn(ctx, ep09s1State.ring, 500),
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep09s2State = { formula: null, table: null, total: null };
const ep09s2Ids = ["d-name", "d-eq", "d-two", "d-sum", "d-a", "d-minus", "d-b"];

function ep09s2Setup(ctx) {
  ep09s2State.formula = formulaDraw(ctx, fRow([
    fText("D", { id: "d-name", tone: "sun" }), fOp("=", { id: "d-eq" }), fNum("2", { id: "d-two" }),
    fBigOp("Σ", fText("cells"), null, fText(""), { id: "d-sum" }),
    fParen(fRow([
      fRow([fVar("y", { tone: "claims" }), fText("\u00A0ln"), fParen(fFrac(fVar("y", { tone: "claims" }), fVar("μ", { tone: "model" })))], { id: "d-a" }),
      fOp("−", { id: "d-minus" }),
      fParen(fRow([fVar("y", { tone: "claims" }), fOp("−"), fVar("μ", { tone: "model" })]), "(", { id: "d-b" }),
    ]), "["),
  ]), { x: 800, y: 150, size: 46, align: "centre" });
  formulaHide(ep09s2State.formula, ep09s2Ids);
  ep09s2State.table = motorTable(ctx, ctx.root, {
    x: 230, y: 290, widths: [300, 120, 160, 230, 150, 180], rowHeight: 60, size: 28,
    header: ["Cell", "y", "μ", "y ln(y/μ)", "y − μ", "term"],
    rows: [...ep09Rows.map((r) => [ep09CellName(r.cell), String(r.actual), motorDec(r.fitted, 2), motorDec(r.y_ln, 3), motorDec(r.y_minus_mu, 2), motorDec(r.term, 3)]),
      ["Sum of terms", "", "", "", "", motorDec(ep09Dev.sum_terms, 3)]],
    tones: [null, "claims", "model", null, null, "sun"],
  });
  for (const row of ep09s2State.table.rows) row.style.opacity = "0";
  ep09s2State.total = sceneText(ctx, ctx.root, `D = 2 × ${motorDec(ep09Dev.sum_terms, 3)} = ${motorDec(ep09Dev.deviance, 2)}`, 800, 660, { anchor: "middle", tone: "sun", size: 44 });
  ep09s2State.total.style.opacity = "0";
}

const ep09s2Rows = (from, to) => ep09s2State.table.rows.slice(from, to);
const ep09s2Lines = (r) => `${r.actual} × ln(${r.actual} ÷ ${motorDec(r.fitted, 2)}) = ${r.actual} × ${motorDec(r.ln, 5)} = ${motorDec(r.y_ln, 3)}; minus (${r.actual} − ${motorDec(r.fitted, 2)}) = ${motorDec(r.y_minus_mu, 2)}; term ${motorDec(r.y_ln, 3)} − (${motorDec(r.y_minus_mu, 2)}) = ${motorDec(r.term, 3)}.`;

export const ep09Scene2 = {
  id: "ep09-s2",
  title: "Deviance, cell by cell",
  kind: "film",
  setup: ep09s2Setup,
  beats: [
    {
      caption: "To measure how far a model sits from its data, actuaries use the deviance. For claim counts it adds one term per cell.",
      more: {
        title: "Reading the deviance formula",
        text: [
          "y is a cell's actual number of claims and μ (the Greek letter mu) is the number the model expected. ln is the natural logarithm, and Σ means add the bracket up over all the cells.",
          "Each bracket measures the gap between y and μ in one cell. The 2 in front puts the result on the same scale as the chance yardstick met later on this track.",
          "This is the Poisson deviance, the one used for claim frequency models.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep09s2State.formula, ep09s2Ids, { each: 380 });
        await sceneFadeIn(ctx, ep09s2Rows(0, 1)[0], 400);
      },
    },
    {
      caption: "If y equals μ, then y ÷ μ = 1, ln 1 = 0 and the term is zero. Any gap, above or below, makes the term positive.",
      more: {
        title: "Why every term is zero or positive",
        text: [
          "Write r = y ÷ μ. The term y ln(y/μ) − (y − μ) equals μ × (r ln r − r + 1).",
          "At r = 1: 1 × 0 − 1 + 1 = 0. At r = 0.5 (half the expected claims): 0.5 × (−0.693) − 0.5 + 1 = 0.153. At r = 2 (twice): 2 × 0.693 − 2 + 1 = 0.386.",
          "The bracket is lowest, exactly zero, when actual equals fitted, and grows on both sides. So the deviance adds up gaps without letting a cell above its fit cancel a cell below it.",
        ],
      },
      run: (ctx) => ctx.wait(600),
    },
    {
      caption: (() => {
        const r = ep09Rows[0];
        return `Older, standard: ${r.actual} × ln(${r.actual} ÷ ${motorDec(r.fitted, 2)}) = ${motorDec(r.y_ln, 3)}. Take away ${r.actual} − ${motorDec(r.fitted, 2)} = ${motorDec(r.y_minus_mu, 2)}, and the term is ${motorDec(r.term, 3)}.`;
      })(),
      more: { title: "The first cell, step by step", text: ["The fitted counts are shown to two decimals so the sum comes out exactly.", ep09s2Lines(ep09Rows[0])] },
      run: (ctx) => sceneFadeIn(ctx, ep09s2Rows(1, 2)[0], 500),
    },
    {
      caption: `The other cells work the same way: ${ep09And(ep09Rows.slice(1).map((r) => motorDec(r.term, 3)))}. Cells below their fit count just as much as cells above.`,
      more: { title: "The other three cells", text: ep09Rows.slice(1).map((r) => `${ep09CellName(r.cell)}: ${ep09s2Lines(r)}`) },
      run: async (ctx) => {
        for (const row of ep09s2Rows(2, 5)) await sceneFadeIn(ctx, row, 350);
      },
    },
    {
      caption: `Add the four terms: ${motorDec(ep09Dev.sum_terms, 3)}. Double it: the simpler model's deviance is ${motorDec(ep09Dev.deviance, 2)}. Small, but small enough?`,
      more: `Sum: ${ep09Rows.map((r) => motorDec(r.term, 3)).join(" + ")} = ${motorDec(ep09Dev.sum_terms, 3)}. Times 2: ${motorDec(2 * ep09Dev.sum_terms, 3)}, which rounds to ${motorDec(ep09Dev.deviance, 2)}. A deviance on its own has no unit and no pass mark; it becomes useful when two models are compared, which is where this track goes. The "simpler model" is the three-parameter one: base, young and sports, ${motorNum(3)} parameters in all.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09s2Rows(5, 6)[0], 400);
        await sceneFadeIn(ctx, ep09s2State.total, 600);
      },
    },
  ],
};
