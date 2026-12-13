/**
 * scene_numbers.js — demo scene 2, "Numbers": dots appear in two groups of
 * three and a counter adds them up. A film scene with no interaction.
 */

import { svgText } from "../../interfaces/stage/svg.js";

/** Dots of each group, and the counter, rebuilt by every `setup`. */
const demoNumbersState = { groups: [], counter: null };

/**
 * Draw two rows of three hidden dots and a counter showing zero.
 *
 * @param {Object} ctx The scene context.
 * @returns {void}
 */
function demoNumbersSetup(ctx) {
  demoNumbersState.groups = [0, 1].map((row) => [0, 1, 2].map((column) => ctx.el("circle", {
    class: "demo-dot", cx: 480 + column * 320, cy: 320 + row * 180, r: 46,
    style: "fill:var(--colour-teal);opacity:0",
  })));
  demoNumbersState.counter = svgText("0", {
    class: "demo-count", x: 800, y: 240, "text-anchor": "middle",
    style: "font-size:72px;fill:var(--colour-paper);font-family:var(--font-figure)",
  }, ctx.root);
}

/**
 * Fade in one row of dots, one after another.
 *
 * @param {Object} ctx The scene context.
 * @param {number} row 0 or 1.
 * @returns {Promise<void>}
 */
async function demoNumbersShowRow(ctx, row) {
  for (const dot of demoNumbersState.groups[row]) {
    await ctx.animate(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 260 });
  }
}

/** Episode demo, scene 2. */
export const demoScene2 = {
  id: "demo-s2",
  title: "Numbers",
  kind: "film",
  setup: demoNumbersSetup,
  beats: [
    {
      caption: "Two groups of three dots.",
      run: (ctx) => demoNumbersShowRow(ctx, 0),
    },
    {
      caption: "Two groups of three make six.",
      run: (ctx) => demoNumbersShowRow(ctx, 1),
    },
    {
      caption: "Three and three is six.",
      run: (ctx) => ctx.countTo(demoNumbersState.counter, 0, 6, 1400),
    },
  ],
};
