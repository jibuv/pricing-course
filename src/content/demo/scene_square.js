/**
 * scene_square.js — demo scene 1, "A square": a film scene with captions, one
 * movement and a counter. No interaction. The beats are in this file because
 * they are short; a longer scene would move them to its own file.
 */

import { svgText } from "../../interfaces/stage/svg.js";

/** What the beats carry between them, rebuilt by every `setup`. */
const demoSquareState = { square: null, counter: null };

/**
 * Draw the starting picture: a ground line, a square waiting to the left and
 * a counter showing zero.
 *
 * @param {Object} ctx The scene context.
 * @returns {void}
 */
function demoSquareSetup(ctx) {
  ctx.el("rect", { x: 0, y: 600, width: 1600, height: 4, style: "fill:var(--colour-paper);opacity:0.4" });
  demoSquareState.square = ctx.el("g", { class: "demo-square" });
  ctx.el("rect", {
    x: 620, y: 300, width: 260, height: 260, rx: 12, style: "fill:var(--colour-amber)",
  }, demoSquareState.square);
  demoSquareState.counter = svgText("0", {
    class: "demo-count", x: 800, y: 240, "text-anchor": "middle",
    style: "font-size:72px;fill:var(--colour-paper);font-family:var(--font-figure)",
  }, ctx.root);
}

/** Episode demo, scene 1. */
export const demoScene1 = {
  id: "demo-s1",
  title: "A square",
  kind: "film",
  setup: demoSquareSetup,
  beats: [
    {
      caption: "This is a demonstration episode. Its pictures are placeholders.",
      run: (ctx) => ctx.animate(demoSquareState.square,
        [{ transform: "translate(-700px, 0px)", opacity: 0 }, { transform: "translate(0px, 0px)", opacity: 1 }],
        { duration: 900, easing: "ease-out" }),
    },
    {
      caption: "A square has four sides of equal length.",
      // "More info": the fuller explanation behind the I key, for when a caption's few words are not enough.
      more: {
        title: "Why every side is equal",
        text: [
          "A square is a rectangle whose length and width are the same. Call that length s.",
          "Its perimeter is s + s + s + s = 4 × s, and its area is s × s, written s².",
          "So a square of side 3 has perimeter 4 × 3 = 12 and area 3 × 3 = 9. This panel is where a course explains a page step by step.",
        ],
      },
      run: (ctx) => ctx.animate(demoSquareState.square,
        [{ transform: "translate(0px, 0px)" }, { transform: "translate(0px, -40px)" }, { transform: "translate(0px, 0px)" }],
        { duration: 800, easing: "ease-in-out" }),
    },
    {
      caption: "Counting the sides gives the same answer every time: four.",
      run: (ctx) => ctx.countTo(demoSquareState.counter, 0, 4, 1600),
    },
  ],
};
