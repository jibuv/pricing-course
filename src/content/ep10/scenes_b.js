/**
 * scenes_b.js — episode 10, scenes 3 and 4: the deviance residual worked by
 * hand, the "+ − − +" corner pattern, the Small Motor Book's residual cloud,
 * then actual versus expected: why groups in the model always give 1.00.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorGrid, motorAxes, motorTable } from "../shared/motor_chart.js";
import { motorDec, motorNum } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum, fSqrt, fVar, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep10Res, ep10Sm, ep10TinyFit, ep10Pos, ep10SignTone, ep10Signed, ep10CellName, ep10AeChart } from "./ep10_world.js";

const ep10b3Sp = ep10Res.cells[1];
const ep10b3Cloud = ep10Sm.cloud;
const ep10b3Ys = ep10b3Cloud.filter((c) => c.young_sports).length;

/* ------------------------------------------------------------ scene 3 */

const ep10s3State = { formula: null, numbers: null, grid: null, signs: [], cloud: null };
const ep10s3F = ["d1", "d2", "d3", "d4", "d5"];
const ep10s3N = ["m1", "m2", "m3", "m4", "m5", "m6", "m7"];

function ep10s3Cloud(ctx) {
  const g = ctx.el("g", {});
  const ax = motorAxes(ctx, g, {
    x: 260, y: 400, width: 1100, height: 330, xmin: 0, xmax: ep10b3Cloud.length + 1, ymin: -3, ymax: 3,
    yticks: [{ v: -2, t: "−2" }, { v: 0, t: "0" }, { v: 2, t: "+2" }],
    xlabel: `the ${ep10b3Cloud.length} cells, from fewest fitted claims to most`, ylabel: "Pearson residual",
  });
  ax.group.querySelector("line").setAttribute("y1", ax.sy(0));
  ax.group.querySelector("line").setAttribute("y2", ax.sy(0));
  for (const v of [-2, 2]) ctx.el("line", { x1: 260, y1: ax.sy(v), x2: 1360, y2: ax.sy(v), style: "stroke: rgba(251,241,220,0.35); stroke-width: 2; stroke-dasharray: 8 6" }, g);
  ep10b3Cloud.forEach((c, i) => {
    const y = Math.max(-3, Math.min(3, c.pearson));
    ctx.el("circle", { cx: ax.sx(i + 1), cy: ax.sy(y), r: c.young_sports ? 10 : 6, style: `fill: var(--tone-${c.young_sports ? "claims" : "model"}); opacity: ${c.young_sports ? 1 : 0.75}` }, g);
  });
  sceneText(ctx, g, "● young drivers in sports cars", 1360, 70 + 0, { anchor: "end", tone: "claims", cls: "scene-small" });
  g.setAttribute("transform", "translate(0 120)");
  g.style.opacity = "0";
  return g;
}

function ep10s3Setup(ctx) {
  ep10s3State.formula = formulaDraw(ctx, fRow([
    fText("deviance residual", { id: "d1", tone: "prompt" }), fOp("=", { id: "d2" }), fText("sign(y − μ)", { id: "d3" }), fOp("×", { id: "d4" }),
    fSqrt(fRow([fNum("2"), fParen(fRow([fVar("y", { tone: "claims" }), fText(" ln"), fParen(fFrac(fVar("y", { tone: "claims" }), fVar("μ", { tone: "model" }))), fOp("−"), fParen(fRow([fVar("y", { tone: "claims" }), fOp("−"), fVar("μ", { tone: "model" })]))]), "[")]), { id: "d5" }),
  ]), { x: 800, y: 200, size: 40, align: "centre" });
  formulaHide(ep10s3State.formula, ep10s3F);
  const c = ep10b3Sp;
  ep10s3State.numbers = formulaDraw(ctx, fRow([
    fNum("2", { id: "m1" }), fParen(fRow([fNum(c.actual, { tone: "claims" }), fOp("×"), fNum(motorDec(c.ln_ratio, 5)), fOp("−"), fParen(fNum(motorDec(c.raw, 1)))]), "[", { id: "m2" }),
    fOp("=", { id: "m3" }), fNum(`2 × [${motorDec(c.y_ln, 3)} + ${motorDec(-c.raw, 1)}]`, { id: "m4" }), fOp("=", { id: "m5" }),
    fNum(motorDec(c.unit_deviance, 3), { id: "m6" }), fText(`→ −√${motorDec(c.unit_deviance, 3)} = ${motorDec(c.deviance_residual, 2)}`, { id: "m7", tone: "rose" }),
  ]), { x: 800, y: 420, size: 36, align: "centre" });
  formulaHide(ep10s3State.numbers, ep10s3N);
  ep10s3State.grid = motorGrid(ctx, ctx.root, { x: 395, y: 110, cell: [360, 200], gap: 20 });
  ep10s3State.grid.group.style.opacity = "0";
  ep10s3State.signs = ep10Res.cells.map((cell, i) => {
    const [a, b] = ep10Pos[i];
    const t = sceneText(ctx, ep10s3State.grid.boxes[a][b], cell.raw > 0 ? "+" : "−", 180, 120, { anchor: "middle", tone: ep10SignTone(cell.raw), size: 110 });
    sceneText(ctx, ep10s3State.grid.boxes[a][b], ep10Signed(cell.deviance_residual, 2), 180, 176, { anchor: "middle", tone: ep10SignTone(cell.raw), cls: "scene-small" });
    return t;
  });
  ep10s3State.cloud = ep10s3Cloud(ctx);
}

export const ep10Scene3 = {
  id: "ep10-s3",
  title: "Deviance residuals and patterns",
  kind: "film",
  setup: ep10s3Setup,
  beats: [
    {
      caption: "A second kind, the deviance residual, takes each cell's share of the deviance, square-roots it, and keeps the sign of y − μ.",
      more: {
        title: "Where the deviance residual comes from",
        text: [
          "At the Test Track the Poisson deviance was a sum over cells: 2 × [y ln(y ÷ μ) − (y − μ)] for each cell, added up. Each cell's term is never negative.",
          "Take the square root of a cell's term and give it the sign of y − μ (plus if more claims than fitted, minus if fewer). That is the deviance residual.",
          "Because it is a square root of the cell's own piece, the deviance residuals squared add back up to the deviance. Pearson and deviance residuals are usually close; the deviance version behaves better when counts are small.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep10s3State.formula, ep10s3F, { each: 320 }),
    },
    {
      caption: `Older, sports: 2 × [${ep10b3Sp.actual} × ln(${ep10b3Sp.actual} ÷ ${motorDec(ep10b3Sp.fitted, 1)}) + ${motorDec(-ep10b3Sp.raw, 1)}] = ${motorDec(ep10b3Sp.unit_deviance, 3)}. Its square root, signed minus: ${motorDec(ep10b3Sp.deviance_residual, 2)}.`,
      more: {
        title: "The deviance residual, step by step",
        text: [
          `y = ${ep10b3Sp.actual}, μ = ${motorDec(ep10b3Sp.fitted, 1)}. Ratio: ${ep10b3Sp.actual} ÷ ${motorDec(ep10b3Sp.fitted, 1)} = ${motorDec(ep10b3Sp.ratio, 5)}. Its natural logarithm: ln(${motorDec(ep10b3Sp.ratio, 5)}) = ${motorDec(ep10b3Sp.ln_ratio, 5)}.`,
          `Times y: ${ep10b3Sp.actual} × ${motorDec(ep10b3Sp.ln_ratio, 5)} = ${motorDec(ep10b3Sp.y_ln, 3)}. Subtract y − μ = ${motorDec(ep10b3Sp.raw, 1)}, which adds ${motorDec(-ep10b3Sp.raw, 1)}: ${motorDec(ep10b3Sp.y_ln, 3)} + ${motorDec(-ep10b3Sp.raw, 1)} = ${motorDec(ep10b3Sp.half_inside, 3)}. Double it: ${motorDec(ep10b3Sp.unit_deviance, 3)}.`,
          `Square root: √${motorDec(ep10b3Sp.unit_deviance, 3)} = ${motorDec(-ep10b3Sp.deviance_residual, 2)}; y is below μ, so the sign is minus: ${motorDec(ep10b3Sp.deviance_residual, 2)}.`,
          `All four: ${ep10Res.cells.map((c) => ep10Signed(c.deviance_residual, 2)).join(", ")}. Squared and added: ${motorDec(ep10Res.deviance, 2)}, the Test Track's deviance of ${motorDec(ep10Res.exact_deviance, 2)} apart from rounding.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep10s3State.numbers, ep10s3N, { each: 260 }),
    },
    {
      caption: "Now read the signs. Plus in two opposite corners, minus in the other two: the mark of a missing separate young-sports factor.",
      more: {
        title: "The corner pattern",
        text: [
          "Suppose young drivers in sports cars really claim more than young × sports predicts. The model has no number for that one cell, so it spreads the extra over the whole young row and the whole sports column.",
          "Then young/sports is under-predicted (+), young/standard and older/sports are over-predicted (−), and older/standard ends up + to keep every row and column balanced.",
          `Here the residuals are small, about ±0.5. With ten times the data each Pearson residual grows by √10 = ${motorDec(ep10Res.sqrt10, 2)}: ${ep10Res.cells.map((c) => ep10Signed(c.pearson_x10, 2)).join(", ")}. That is the Test Track's finding: the pattern is chance at 1× and real at 10×.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s3State.formula.group, 300);
        await sceneFadeOut(ctx, ep10s3State.numbers.group, 300);
        await sceneFadeIn(ctx, ep10s3State.grid.group, 500);
        for (const s of ep10s3State.signs) await ctx.animate(s, [{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "scale(1)" }], { duration: 350 });
      },
    },
    {
      caption: `On the Small Motor Book's ${ep10b3Cloud.length} cells, Pearson residuals should form a shapeless cloud around zero. Most do; the ${ep10b3Ys} young-sports cells sit high, averaging ${ep10Signed(ep10Sm.cloud_young_sports_mean, 2)}.`,
      more: {
        title: "What good residuals look like",
        text: [
          "The model is Frequency Street's own-damage frequency model: driver age, body, location and vehicle age, fitted to the whole Small Motor Book. Each dot is one combination of the four factors.",
          "If the model is right, every dot is a draw of chance: scattered either side of zero, mostly inside ±2, with no slope, curve or cluster. A shape means the model has missed something.",
          `The ${ep10b3Ys} cells of young drivers in sports cars (orange) sit mostly above zero, averaging ${ep10Signed(ep10Sm.cloud_young_sports_mean, 2)}. One cell high could be chance; a whole group high is a pattern.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s3State.grid.group, 300);
        await sceneFadeIn(ctx, ep10s3State.cloud, 700);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 4 */

const ep10s4State = { formula: null, table: null, value: null, ys: null };
const ep10b4Ae = ep10Sm.ae;
const ep10b4Os = ep10TinyFit.cells[0];
const ep10b4Band = { under_15k: "Under €15k", "15k-40k": "€15k–40k", over_40k: "Over €40k" };

function ep10s4Setup(ctx) {
  ep10s4State.formula = formulaDraw(ctx, fRow([
    fText("A/E", { id: "a1", tone: "prompt" }), fOp("=", { id: "a2" }),
    fFrac(fText("actual claims", { tone: "claims" }), fText("expected claims", { tone: "model" }), { id: "a3" }), fOp("=", { id: "a4" }),
    fFrac(fNum(ep10b4Os.actual, { tone: "claims" }), fNum(motorDec(ep10b4Os.fitted, 1), { tone: "model" }), { id: "a5" }), fOp("=", { id: "a6" }),
    fNum(motorDec(ep10b4Os.a_over_e, 3), { id: "a7" }),
  ]), { x: 800, y: 130, size: 40, align: "centre" });
  formulaHide(ep10s4State.formula, ["a1", "a2", "a3", "a4", "a5", "a6", "a7"]);
  ep10s4State.table = motorTable(ctx, ctx.root, {
    x: 430, y: 330, widths: [260, 220, 220, 140], rowHeight: 56,
    header: ["Tiny Book group", "Actual", "Expected", "A/E"],
    rows: ep10TinyFit.margins.map((m) => [m.group, String(m.actual), motorDec(m.fitted, 1), motorDec(m.actual / m.fitted, 2)]),
    tones: [null, "claims", "model", "right"],
  });
  ep10s4State.table.group.style.opacity = "0";
  ep10s4State.value = ep10AeChart(ctx, ctx.root, {
    x: 560, y: 330, width: 700, step: 90,
    rows: ep10b4Ae.new_by_value_band.map((r) => ({ label: ep10b4Band[r.level], value: r.a_over_e })),
  });
  ep10s4State.value.group.style.opacity = "0";
  ep10s4State.ys = ctx.el("g", {});
  const y = ep10b4Ae.young_sports;
  sceneText(ctx, ep10s4State.ys, `${y.actual} actual`, 560, 380, { anchor: "middle", tone: "claims", size: 64 });
  sceneText(ctx, ep10s4State.ys, `${motorDec(y.expected, 1)} expected`, 1040, 380, { anchor: "middle", tone: "model", size: 64 });
  sceneText(ctx, ep10s4State.ys, `A/E = ${y.actual} ÷ ${motorDec(y.expected, 1)} = ${motorDec(y.a_over_e, 2)}`, 800, 500, { anchor: "middle", tone: "blade", size: 48 });
  sceneText(ctx, ep10s4State.ys, "Young drivers in sports cars, Small Motor Book", 800, 260, { anchor: "middle", cls: "scene-label" });
  ep10s4State.ys.style.opacity = "0";
}

export const ep10Scene4 = {
  id: "ep10-s4",
  title: "Actual versus expected",
  kind: "film",
  setup: ep10s4Setup,
  beats: [
    {
      caption: `Actual versus expected, A/E for short, divides actual claims by the model's expected claims for a group. Above 1, the model undercharges it. Older, standard: ${motorDec(ep10b4Os.a_over_e, 3)}.`,
      run: (ctx) => formulaBuild(ctx, ep10s4State.formula, ["a1", "a2", "a3", "a4", "a5", "a6", "a7"], { each: 260 }),
    },
    {
      caption: `Now group by a factor the model uses. Older drivers: ${ep10TinyFit.margins[0].actual} actual, ${motorDec(ep10TinyFit.margins[0].fitted, 1)} expected, A/E 1.00. Every such group balances exactly.`,
      more: {
        title: "Why A/E is 1.00 for every factor in the model",
        text: [
          "At the Balance Scales, setting the slope of the log-likelihood to zero gave one balance equation per parameter: for every level of every factor in the model, fitted claims add up to actual claims. The intercept does the same for the whole book.",
          `So older drivers have ${ep10TinyFit.margins[0].actual} actual and ${motorDec(ep10TinyFit.margins[0].fitted, 1)} fitted claims, sports cars ${ep10TinyFit.margins[3].actual} and ${motorDec(ep10TinyFit.margins[3].fitted, 1)}. A/E = 1.00 every time.`,
          "That is guaranteed by the fitting, so it proves nothing about the model. A/E is useful only for groups the model did not use.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10s4State.table.group, 600);
      },
    },
    {
      caption: `So test groups the model does not use. The Small Book's frequency model has no value band; its A/E by value band is ${ep10b4Ae.new_by_value_band.map((r) => motorDec(r.a_over_e, 2)).join(", ")}. No problem there.`,
      more: {
        title: "A/E on a group outside the model",
        text: [
          `The Small Motor Book's own-damage frequency model uses driver age, body, location and vehicle age. Its expected claims by value band: ${ep10b4Ae.new_by_value_band.map((r) => `${ep10b4Band[r.level]} ${r.actual} actual ÷ ${motorDec(r.expected, 1)} expected = ${motorDec(r.a_over_e, 2)}`).join("; ")}.`,
          "All within a whisker of 1, so leaving value band out of the frequency model costs nothing. (Value matters a great deal for severity, which is a different model.)",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s4State.table.group, 300);
        await sceneFadeIn(ctx, ep10s4State.value.group, 300);
        await ep10s4State.value.grow(400);
      },
    },
    {
      caption: `Young drivers in sports cars, a group the model never treats separately: ${ep10b4Ae.young_sports.actual} claims against ${motorDec(ep10b4Ae.young_sports.expected, 1)} expected. A/E ${motorDec(ep10b4Ae.young_sports.a_over_e, 2)}: undercharged by a quarter.`,
      more: {
        title: "The residual cloud, confirmed",
        text: [
          `Adding up the young-sports cells: ${ep10b4Ae.young_sports.actual} actual own-damage claims against ${motorDec(ep10b4Ae.young_sports.expected, 1)} expected. ${ep10b4Ae.young_sports.actual} ÷ ${motorDec(ep10b4Ae.young_sports.expected, 1)} = ${motorDec(ep10b4Ae.young_sports.a_over_e, 2)}.`,
          `Young drivers in sports cars are charged about ${motorNum(Math.round((ep10b4Ae.young_sports.a_over_e - 1) * 100))}% too little, and the other young drivers and other sports cars pay a little too much to balance it. The Tuning Shop shows how to give the model this missing factor.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s4State.value.group, 300);
        await sceneFadeIn(ctx, ep10s4State.ys, 600);
      },
    },
  ],
};
