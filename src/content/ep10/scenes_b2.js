/**
 * scenes_b2.js — episode 10, scene 4: actual versus expected. Groups in the
 * model always give 1.00 (the balance property); groups outside it can show
 * a miss, such as young drivers in sports cars.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorDec, motorNum } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep10Sm, ep10TinyFit, ep10AeChart } from "./ep10_world.js";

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
