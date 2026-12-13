/**
 * scene_choice.js — demo decision point 1, "Which has more corners?": a
 * choice between two shapes. A wrong choice plays its consequence and asks
 * again; the right one goes on to explain itself. The picture is drawn here,
 * the choice is answered by the shared choice widget.
 */

/** The right answer and the two options the learner sees. */
const demoChoiceAnswer = "square";
const demoChoiceOptions = [
  { id: "square", label: "Square", x: 420, y: 580, width: 380, height: 90 },
  { id: "triangle", label: "Triangle", x: 820, y: 580, width: 380, height: 90 },
];
const demoSquareCorners = [[300, 240], [560, 240], [560, 500], [300, 500]];

/** What the beats carry between them, rebuilt by every `setup`. */
const demoChoiceState = { shapes: null, group: null };

/**
 * Draw a square on the left and a triangle on the right, both faint until the
 * first beat brings them up.
 *
 * @param {Object} ctx The scene context.
 * @returns {void}
 */
function demoChoiceSetup(ctx) {
  demoChoiceState.shapes = ctx.el("g", { class: "demo-shapes" });
  ctx.el("rect", {
    x: 300, y: 240, width: 260, height: 260, rx: 12, style: "fill:var(--colour-amber)",
  }, demoChoiceState.shapes);
  ctx.el("polygon", {
    points: "1190,240 1060,500 1320,500", style: "fill:var(--colour-teal)",
  }, demoChoiceState.shapes);
  demoChoiceState.shapes.setAttribute("opacity", "0");
  demoChoiceState.group = ctx.el("g", { class: "demo-choice" });
}

/**
 * Ask until the learner picks the square. A wrong pick is named on the
 * caption, the choice is cleared and asked again.
 *
 * @param {Object} ctx The scene context.
 * @returns {Promise<void>}
 */
async function demoChoiceAsk(ctx) {
  for (;;) {
    demoChoiceState.group.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root: demoChoiceState.group, prompt: "Which shape has more corners?",
      options: demoChoiceOptions, answer: demoChoiceAnswer,
    });
    if (chosen === demoChoiceAnswer) return;
    ctx.hint("A triangle has three corners. Look again.", 4000);
    await ctx.wait(4000);
  }
}

/**
 * Mark the four corners of the square, one after another.
 *
 * @param {Object} ctx The scene context.
 * @returns {Promise<void>}
 */
async function demoChoiceMarkCorners(ctx) {
  for (const [x, y] of demoSquareCorners) {
    const dot = ctx.el("circle", { cx: x, cy: y, r: 14, style: "fill:var(--colour-paper)" }, demoChoiceState.shapes);
    await ctx.animate(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  }
}

/** Episode demo, decision point 1. */
export const demoDecision1 = {
  id: "demo-d1",
  title: "Which has more corners?",
  kind: "decision",
  setup: demoChoiceSetup,
  beats: [
    {
      caption: "Two shapes. One of them has more corners than the other.",
      run: (ctx) => ctx.animate(demoChoiceState.shapes, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 }),
    },
    {
      caption: "Choose the shape with more corners.",
      run: (ctx) => demoChoiceAsk(ctx),
    },
    {
      caption: "A square has four corners. A triangle has three.",
      run: (ctx) => demoChoiceMarkCorners(ctx),
    },
    {
      caption: "A corner is a point where two sides meet.",
      run: (ctx) => ctx.wait(600),
    },
  ],
};
