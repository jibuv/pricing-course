/**
 * scenes_a2.js — episode 10, decision 1: every Tiny Motor Book cell misses
 * by the same 4.1 claims; the learner finds the worst fit by its spread.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorDec } from "../shared/motor_format.js";
import { ep10Res, ep10Board, ep10Signed, ep10CellName } from "./ep10_world.js";

const ep10a2Os = ep10Res.cells[0];
const ep10a2Sp = ep10Res.cells[1];

/* --------------------------------------------------------- decision 1 */

const ep10d1State = { board: null, group: null };
const ep10d1Options = [
  { id: "older_standard", label: "Older, standard", x: 170, y: 560, width: 400, height: 90 },
  { id: "older_sports", label: "Older, sports", x: 600, y: 560, width: 400, height: 90 },
  { id: "same", label: "All four equally", x: 1030, y: 560, width: 400, height: 90 },
];
const ep10d1Hints = {
  older_standard: `It is the biggest cell, so ${motorDec(ep10a2Os.raw, 1)} out of ${motorDec(ep10a2Os.fitted, 1)} is a small slip: ${motorDec(ep10a2Os.raw, 1)} ÷ ${motorDec(ep10a2Os.root_fitted, 2)} = ${motorDec(ep10a2Os.pearson, 2)}.`,
  same: "The raw misses are equal, but the cells' spreads are not: divide each miss by √fitted before comparing.",
};

function ep10d1Setup(ctx) {
  ep10d1State.board = ep10Board(ctx, ctx.root, { x: 240, y: 70 });
  ep10d1State.board.cells.forEach((c, i) => {
    c.band.style.opacity = "0";
    c.note.textContent = `raw ${ep10Signed(ep10Res.cells[i].raw, 1)}`;
  });
  ep10d1State.group = ctx.el("g", {});
}

export const ep10Decision1 = {
  id: "ep10-d1",
  title: "Which cell fits worst?",
  kind: "decision",
  setup: ep10d1Setup,
  beats: [
    { caption: `Your call. Every cell misses by ${motorDec(ep10a2Os.raw, 1)} claims. Using the fitted counts, which cell does the model fit worst?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the cell whose Pearson residual is furthest from zero, ignoring its sign.",
      run: async (ctx) => {
        for (;;) {
          ep10d1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep10d1State.group, prompt: "Worst fit?", options: ep10d1Options, answer: "older_sports" });
          if (chosen === "older_sports") return;
          ctx.hint(ep10d1Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `Older, sports: ${motorDec(ep10a2Sp.raw, 1)} ÷ ${motorDec(ep10a2Sp.root_fitted, 2)} = ${motorDec(ep10a2Sp.pearson, 2)}, the largest. The same miss is bigger news where fewer claims are expected.`,
      more: {
        title: "All four Pearson residuals",
        text: [
          ...ep10Res.cells.map((c) => `${ep10CellName[c.cell]}: ${ep10Signed(c.raw, 1)} ÷ √${motorDec(c.fitted, 1)} = ${ep10Signed(c.raw, 1)} ÷ ${motorDec(c.root_fitted, 2)} = ${ep10Signed(c.pearson, 2)}.`),
          "All four are well inside ±2, so none is alarming on its own. Their signs, though, tell a story of their own.",
        ],
      },
      run: async (ctx) => {
        ep10d1State.group.replaceChildren();
        ep10d1State.board.cells.forEach((c, i) => { c.note.textContent = `Pearson ${ep10Signed(ep10Res.cells[i].pearson, 2)}`; });
        for (const c of ep10d1State.board.cells) await sceneFadeIn(ctx, c.band, 300);
        sceneText(ctx, ctx.root, "Same miss, narrower band: further out in standard deviations", 800, 600, { anchor: "middle", tone: "prompt", size: 30 });
      },
    },
  ],
};
