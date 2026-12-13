/**
 * scenes_g.js — episode 5, decision 4: every margin balances but no cell
 * matches; three numbers cannot fit four cells.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorGrid } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";

const ep05Fit = bibleFigures.tiny.fit;
const ep05Fd = bibleFigures.ep05.fitted;
const ep05Rel = ep05Fit.relativities;
const ep05F1 = (v) => motorNum(v, 1);
const ep05Act = ep05Fd.cells.map((c) => c.claims);
const ep05Pre = ep05Fd.cells.map((c) => c.fitted);
const ep05Mar = Object.fromEntries(ep05Fit.margins.map((m) => [m.group, m]));

/* --------------------------------------------------------- decision 4 */

const ep05d4State = { grid: null, margins: null, group: null, extra: null };
const ep05d4Options = [
  { id: "soon", label: "Bailey stopped too soon", x: 110, y: 560, width: 440, height: 90 },
  { id: "three", label: "3 numbers cannot fit 4 cells", x: 580, y: 560, width: 440, height: 90 },
  { id: "rounding", label: "Rounding errors", x: 1050, y: 560, width: 440, height: 90 },
];
const ep05d4Hints = {
  soon: "Rounds 3 and 4 changed nothing, and every margin already balances exactly. More rounds would not move a single cell.",
  rounding: `The gaps are ${motorNum(Math.min(...ep05Act.map((a, i) => Math.abs(a - ep05Pre[i]))), 1)} claims or more. Rounding the factors moves a cell by less than 0.1 of a claim.`,
};

function ep05d4Setup(ctx) {
  ep05d4State.grid = motorGrid(ctx, ctx.root, { x: 250, y: 110, cell: [380, 130], gap: 18 });
  [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([a, b], i) => {
    const lines = ep05d4State.grid.fill(a, b, [`actual ${ep05Act[i]}`, `predicted ${ep05F1(ep05Pre[i])}`], "claims");
    lines[1].style.fill = "var(--tone-model)";
    lines[1].style.fontSize = "28px";
  });
  ep05d4State.margins = ctx.el("g", {});
  const rowY = [110 + 65, 110 + 130 + 18 + 65];
  ["older", "young"].forEach((g, i) => {
    sceneText(ctx, ep05d4State.margins, ep05F1(ep05Mar[g].fitted), 1210, rowY[i], { tone: "model", size: 32 });
    sceneText(ctx, ep05d4State.margins, `actual ${ep05Mar[g].actual}`, 1210, rowY[i] + 34, { cls: "scene-small", tone: "claims" });
  });
  ["standard", "sports"].forEach((g, j) => {
    const x = 400 + j * 398 + 190;
    sceneText(ctx, ep05d4State.margins, `${ep05F1(ep05Mar[g].fitted)} = actual ${ep05Mar[g].actual}`, x, 460, { anchor: "middle", tone: "model", size: 30 });
  });
  sceneText(ctx, ep05d4State.margins, "totals", 1210, 110 - 18, { cls: "scene-small" });
  ep05d4State.margins.style.opacity = "0";
  ep05d4State.extra = sceneText(ctx, ctx.root, `young, sports: ${ep05Act[3]} ÷ ${ep05F1(ep05Pre[3])} = ×${motorDec(ep05Fd.young_sports_extra, 3)} more than the model says`, 800, 600, { anchor: "middle", tone: "prompt", size: 34 });
  ep05d4State.extra.style.opacity = "0";
  ep05d4State.group = ctx.el("g", {});
}

export const ep05Decision4 = {
  id: "ep05-d4",
  title: "Level margins, uneven cells",
  kind: "decision",
  setup: ep05d4Setup,
  beats: [
    {
      caption: `Now check cell by cell. Predicted ${ep05Pre.map(ep05F1).join(", ").replace(/, ([^,]+)$/, " and $1")}; actual ${ep05Act.join(", ").replace(/, (\d+)$/, " and $1")}. Not one cell matches exactly.`,
      more: {
        title: "Where the predicted claims come from",
        text: [
          `Each cell's predicted claims = exposure × base × its factors, with the final base ${motorDec(ep05Fd.base, 5)}, young ${motorDec(ep05Fd.young, 4)} and sports ${motorDec(ep05Fd.sports, 4)} (shown rounded elsewhere as ${motorDec(ep05Rel.base, 4)}, ${motorDec(ep05Rel.young, 3)}, ${motorDec(ep05Rel.sports, 3)}).`,
          `Older, standard: ${motorNum(ep05Fd.cells[0].exposure)} × ${motorDec(ep05Fd.base, 5)} = ${ep05F1(ep05Pre[0])}. Older, sports: ${motorNum(ep05Fd.cells[1].exposure)} × ${motorDec(ep05Fd.base, 5)} × ${motorDec(ep05Fd.sports, 4)} = ${ep05F1(ep05Pre[1])}.`,
          `Young, standard: ${motorNum(ep05Fd.cells[2].exposure)} × ${motorDec(ep05Fd.base, 5)} × ${motorDec(ep05Fd.young, 4)} = ${ep05F1(ep05Pre[2])}. Young, sports: ${motorNum(ep05Fd.cells[3].exposure)} × ${motorDec(ep05Fd.base, 5)} × ${motorDec(ep05Fd.young, 4)} × ${motorDec(ep05Fd.sports, 4)} = ${ep05F1(ep05Pre[3])}.`,
        ],
      },
      run: (ctx) => ctx.wait(800),
    },
    {
      caption: `Yet every total balances: ${ep05F1(ep05Pre[0])} + ${ep05F1(ep05Pre[1])} = ${ep05Mar.older.actual} older claims, ${ep05F1(ep05Pre[0])} + ${ep05F1(ep05Pre[2])} = ${ep05Mar.standard.actual} standard, and the same for young and sports.`,
      run: (ctx) => sceneFadeIn(ctx, ep05d4State.margins, 700),
    },
    {
      caption: "Your call. The fit is finished and every margin balances. Why can the four cells not match one by one?",
      run: async (ctx) => {
        for (;;) {
          ep05d4State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep05d4State.group, prompt: "Why do the cells not match?", options: ep05d4Options, answer: "three" });
          if (chosen === "three") return;
          ctx.hint(ep05d4Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: "Three numbers, four cells: something must give. A separate factor for the young-sports cell would fit all four exactly. Whether it earns its place is a question for later.",
      more: {
        title: "Four cells, three numbers",
        text: [
          "The model has three numbers (base, young, sports) but there are four cells. The balance equations use up all three, so they can make the four totals right, but not every cell.",
          `The young-sports cell has ${ep05Act[3]} claims against ${ep05F1(ep05Pre[3])} predicted: ${ep05Act[3]} ÷ ${ep05F1(ep05Pre[3])} = ${motorDec(ep05Fd.young_sports_extra, 3)}. A fourth number, a separate factor for young drivers in sports cars, would close that gap, and then the other three cells would match too.`,
          `Is the gap real, or just chance in ${ep05Act[3]} claims? That needs tools for testing a model, which come later in the course.`,
        ],
      },
      run: async (ctx) => {
        ep05d4State.group.replaceChildren();
        await ctx.animate(ep05d4State.grid.boxes[1][1], [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 900 });
        await sceneFadeIn(ctx, ep05d4State.extra, 500);
      },
    },
  ],
};
