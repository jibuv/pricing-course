/**
 * scenes_d2.js — episode 2, scene 6: the age-to-age factors chain into a
 * factor to ultimate; ultimate and IBNR for every accident year.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep02s6Tri = bibleFigures.ep02.triangle;
const ep02s6W = ep02s6Tri.weighted;
const ep02s6Y24 = ep02s6Tri.rows[3];
const ep02s6D3 = (v) => motorDec(v, 3);

/* ------------------------------------------------------------ scene 6 */

const ep02s6State = { chain: null, ult: null, table: null };
const ep02s6Ids = { chain: ["c-name", "c-eq", "c-a", "c-x1", "c-b", "c-x2", "c-c", "c-eq2", "c-v"], ult: ["u-name", "u-eq", "u-a", "u-x", "u-f", "u-eq2", "u-v"] };

function ep02s6Setup(ctx) {
  ep02s6State.chain = formulaDraw(ctx, fRow([
    fText("Factor to ultimate at 12 months", { id: "c-name", tone: "sun" }), fOp("=", { id: "c-eq" }),
    fNum(ep02s6D3(ep02s6W[0].factor), { id: "c-a" }), fOp("×", { id: "c-x1" }), fNum(ep02s6D3(ep02s6W[1].factor), { id: "c-b" }), fOp("×", { id: "c-x2" }),
    fNum(ep02s6D3(ep02s6W[2].factor), { id: "c-c" }), fOp("=", { id: "c-eq2" }), fNum(ep02s6D3(ep02s6Tri.to_ultimate[0]), { id: "c-v", tone: "sun" }),
  ]), { x: 800, y: 200, size: 42, align: "centre" });
  ep02s6State.ult = formulaDraw(ctx, fRow([
    fText(`Ultimate ${ep02s6Y24.year}`, { id: "u-name", tone: "model" }), fOp("=", { id: "u-eq" }),
    fNum(motorNum(ep02s6Y24.incurred), { id: "u-a", tone: "claims" }), fOp("×", { id: "u-x" }), fNum(ep02s6D3(ep02s6Y24.to_ultimate), { id: "u-f", tone: "sun" }),
    fOp("=", { id: "u-eq2" }), fNum(motorNum(ep02s6Y24.ultimate, 1), { id: "u-v", tone: "model" }),
  ]), { x: 800, y: 330, size: 46, align: "centre" });
  formulaHide(ep02s6State.chain, ep02s6Ids.chain);
  formulaHide(ep02s6State.ult, ep02s6Ids.ult);
  ep02s6State.table = motorTable(ctx, ctx.root, {
    x: 200, y: 150, widths: [220, 230, 300, 230, 220], rowHeight: 62, size: 28,
    header: ["Accident year", "Incurred", "Factor to ultimate", "Ultimate", "IBNR"],
    rows: [...ep02s6Tri.rows.map((r) => [String(r.year), motorNum(r.incurred), ep02s6D3(r.to_ultimate), motorNum(r.ultimate, 1), motorNum(r.ibnr, 1)]),
      ["Total", "", "", "", motorNum(ep02s6Tri.ibnr_total, 1)]],
    tones: [null, "claims", "sun", "model", "prompt"],
  }).group;
  ep02s6State.table.style.opacity = "0";
}

export const ep02Scene6 = {
  id: "ep02-s6",
  title: "To ultimate",
  kind: "film",
  setup: ep02s6Setup,
  beats: [
    {
      caption: `Chain the factors. A year at 12 months must still grow 12 to 24, 24 to 36 and 36 to 48: ${ep02s6D3(ep02s6W[0].factor)} × ${ep02s6D3(ep02s6W[1].factor)} × ${ep02s6D3(ep02s6W[2].factor)} = ${ep02s6D3(ep02s6Tri.to_ultimate[0])}.`,
      more: {
        title: "Why the factors multiply",
        text: [
          `From 12 to 24 months incurred is multiplied by ${ep02s6D3(ep02s6W[0].factor)}; the result is then multiplied by ${ep02s6D3(ep02s6W[1].factor)} to reach 36 months, and by ${ep02s6D3(ep02s6W[2].factor)} to reach 48. Doing all three at once: ${ep02s6D3(ep02s6W[0].factor)} × ${ep02s6D3(ep02s6W[1].factor)} × ${ep02s6D3(ep02s6W[2].factor)} = ${ep02s6D3(ep02s6Tri.to_ultimate[0])}.`,
          `We assume nothing changes after 48 months (our oldest year shows no later ages). If it did, a further tail factor would join the chain.`,
          `A year already 24 months old needs only the last two: ${ep02s6D3(ep02s6W[1].factor)} × ${ep02s6D3(ep02s6W[2].factor)} = ${ep02s6D3(ep02s6Tri.to_ultimate[1])}. A year at 36 months needs ${ep02s6D3(ep02s6W[2].factor)}.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep02s6State.chain, ep02s6Ids.chain, { each: 250 }),
    },
    {
      caption: `So ${ep02s6Y24.year}'s ultimate is ${motorNum(ep02s6Y24.incurred)} × ${ep02s6D3(ep02s6Y24.to_ultimate)} = ${motorNum(ep02s6Y24.ultimate, 1)} thousand euros, and its IBNR is ${motorNum(ep02s6Y24.ultimate, 1)} − ${motorNum(ep02s6Y24.incurred)} = ${motorNum(ep02s6Y24.ibnr, 1)}.`,
      run: (ctx) => formulaBuild(ctx, ep02s6State.ult, ep02s6Ids.ult, { each: 300 }),
    },
    {
      caption: `Every accident year gets its own factor. Old years are nearly finished; the youngest needs the most. Total IBNR across the four years: ${motorNum(ep02s6Tri.ibnr_total, 1)} thousand euros.`,
      more: {
        title: "The whole triangle to ultimate",
        text: [
          ep02s6Tri.rows.map((r) => `${r.year}: ${motorNum(r.incurred)} × ${ep02s6D3(r.to_ultimate)} = ${motorNum(r.ultimate, 1)}, IBNR ${motorNum(r.ibnr, 1)}.`).join(" "),
          `Total IBNR = ${ep02s6Tri.rows.map((r) => motorNum(r.ibnr, 1)).join(" + ")} = ${motorNum(ep02s6Tri.ibnr_total, 1)} thousand euros.`,
          "This method (factors from the triangle, chained and applied to the latest incurred) is called the chain ladder. Prices are then built on ultimate claims, never on the incurred figures of young years.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep02s6State.chain.group, 250);
        await sceneFadeOut(ctx, ep02s6State.ult.group, 250);
        await sceneFadeIn(ctx, ep02s6State.table, 600);
      },
    },
  ],
};
