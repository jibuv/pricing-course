/**
 * scenes_f.js — episode 5, decision 3 and scene 7, the showpiece: Bailey's
 * method by hand on the Tiny Motor Book. Each age step and car step levels two
 * of the four balance scales; round by round all four settle.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep05BoardDraw, ep05BoardStep, ep05BoardWork, ep05BoardLines, ep05Fa, ep05Fb } from "./ep05_bailey.js";

const ep05Baif = bibleFigures.ep05.bailey;
const ep05Stepsf = ep05Baif.steps;
const ep05Clf = bibleFigures.tiny.raw.cells;
const ep05Mg = (v) => motorNum(v, 1);
const ep05Xf = ep05Clf.map((c) => motorNum(c.exposure));
const ep05Nd = ep05Clf.map((c) => c.claims);
const ep05XOld = motorNum(ep05Clf[0].exposure + ep05Clf[1].exposure);
const ep05XYoung = motorNum(ep05Clf[2].exposure + ep05Clf[3].exposure);

/* --------------------------------------------------------- decision 3 */

const ep05d3State = { board: null, group: null };
const ep05d3Options = [
  { id: "age", label: "Older and young", x: 230, y: 330, width: 360, height: 80 },
  { id: "car", label: "Standard and sports", x: 620, y: 330, width: 360, height: 80 },
  { id: "all", label: "All four", x: 1010, y: 330, width: 360, height: 80 },
];
const ep05d3Hints = {
  car: "The age step changes only the two age frequencies. Every cell's prediction moves, but nothing forces the car totals to match: they stay off.",
  all: "Only two numbers change in an age step. Two numbers can level two scales, not four.",
};

function ep05d3Setup(ctx) {
  ep05d3State.board = ep05BoardDraw(ctx);
  ep05d3State.board.tag.textContent = "Bailey's method";
  ep05BoardLines(ep05d3State.board, [
    "Age step: age frequency = its claims ÷ Σ (car-years × car factor)",
    "Car step: car factor = its claims ÷ Σ (car-years × age frequency)",
  ]);
  ep05d3State.group = ctx.el("g", {});
}

export const ep05Decision3 = {
  id: "ep05-d3",
  title: "Which scales will balance?",
  kind: "decision",
  setup: ep05d3Setup,
  beats: [
    {
      caption: "Bailey solves the balance equations by turns, with both car factors starting at 1. The age step sets each age frequency so that its own scale balances.",
      more: {
        title: "Why the steps look like this",
        text: [
          `Older drivers' balance equation: ${ep05Nd[0]} + ${ep05Nd[1]} = ${ep05Xf[0]} × older frequency × standard factor + ${ep05Xf[1]} × older frequency × sports factor.`,
          `Hold the car factors fixed and the older frequency is the only unknown. Take it outside the bracket and divide: older frequency = ${ep05Baif.actual.older} ÷ (${ep05Xf[0]} × standard factor + ${ep05Xf[1]} × sports factor).`,
          "The car step is the same idea the other way round: hold the age frequencies fixed and solve each car equation for its factor.",
          "Here the base level's frequency is carried by the older frequency and the standard factor together; at the end we turn them into a base and two relativities.",
        ],
      },
      run: (ctx) => ctx.wait(600),
    },
    {
      caption: "Predict before we compute. After an age step, which scales are sure to hang level?",
      run: async (ctx) => {
        for (;;) {
          ep05d3State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep05d3State.group, prompt: "Level after an age step?", options: ep05d3Options, answer: "age" });
          if (chosen === "age") return;
          ctx.hint(ep05d3Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: "Only the age scales. The car step then levels the car scales, which tips the age scales a little. Back and forth, the tips shrink.",
      run: async (ctx) => {
        ep05d3State.group.replaceChildren();
        await ctx.wait(500);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 7 */

const ep05s7State = { board: null };
const ep05R1 = ep05Stepsf[1];
const ep05R2 = ep05Stepsf[3];
const ep05Last = ep05Stepsf[ep05Stepsf.length - 1];

function ep05s7Setup(ctx) {
  ep05s7State.board = ep05BoardDraw(ctx);
  ep05s7State.board.tag.textContent = "Round 1";
}

export const ep05Scene7 = {
  id: "ep05-s7",
  title: "Bailey by hand",
  kind: "film",
  setup: ep05s7Setup,
  beats: [
    {
      caption: `Round 1, age step. Older: ${ep05Baif.actual.older} claims ÷ ${ep05XOld} car-years = ${ep05Fa(ep05Stepsf[0].factors[0])}. Young: ${ep05Baif.actual.young} ÷ ${ep05XYoung} = ${ep05Fa(ep05Stepsf[0].factors[1])}. The age scales balance; the car scales do not.`,
      more: {
        title: "Round 1, age step, in full",
        text: [
          `Both car factors are 1, so older drivers have ${ep05Xf[0]} × 1 + ${ep05Xf[1]} × 1 = ${ep05XOld} weighted car-years: ${ep05Baif.actual.older} ÷ ${ep05XOld} = ${ep05Fa(ep05Stepsf[0].factors[0])}. Young: ${ep05Xf[2]} + ${ep05Xf[3]} = ${ep05XYoung}, and ${ep05Baif.actual.young} ÷ ${ep05XYoung} = ${ep05Fa(ep05Stepsf[0].factors[1])}.`,
          `Standard cars now predict ${ep05Xf[0]} × ${ep05Fa(ep05Stepsf[0].factors[0])} + ${ep05Xf[2]} × ${ep05Fa(ep05Stepsf[0].factors[1])} = ${ep05Mg(ep05Stepsf[0].margins.standard)} claims, against ${ep05Baif.actual.standard} actual: too many.`,
          `Sports cars predict ${ep05Xf[1]} × ${ep05Fa(ep05Stepsf[0].factors[0])} + ${ep05Xf[3]} × ${ep05Fa(ep05Stepsf[0].factors[1])} = ${ep05Mg(ep05Stepsf[0].margins.sports)}, against ${ep05Baif.actual.sports}: too few. Sports cars need a bigger factor than standard ones.`,
        ],
      },
      run: async (ctx) => {
        ep05BoardLines(ep05s7State.board, ep05BoardWork(0));
        await ep05BoardStep(ctx, ep05s7State.board, 0);
      },
    },
    {
      caption: `Car step. Standard: ${ep05Baif.actual.standard} ÷ ${ep05Mg(ep05R1.den[0])} = ${ep05Fb(ep05R1.factors[0])}. Sports: ${ep05Baif.actual.sports} ÷ ${ep05Mg(ep05R1.den[1])} = ${ep05Fb(ep05R1.factors[1])}. The car scales balance, and the age scales tip: older now predicts ${ep05Mg(ep05R1.margins.older)}.`,
      more: {
        title: "Round 1, car step, in full",
        text: [
          `Standard cars: ${ep05Xf[0]} × ${ep05Fa(ep05Stepsf[0].factors[0])} + ${ep05Xf[2]} × ${ep05Fa(ep05Stepsf[0].factors[1])} = ${motorNum(ep05R1.den[0], 2)}, so the standard factor is ${ep05Baif.actual.standard} ÷ ${motorNum(ep05R1.den[0], 2)} = ${ep05Fb(ep05R1.factors[0])}.`,
          `Sports cars: ${ep05Xf[1]} × ${ep05Fa(ep05Stepsf[0].factors[0])} + ${ep05Xf[3]} × ${ep05Fa(ep05Stepsf[0].factors[1])} = ${motorNum(ep05R1.den[1], 2)}, so the sports factor is ${ep05Baif.actual.sports} ÷ ${motorNum(ep05R1.den[1], 2)} = ${ep05Fb(ep05R1.factors[1])}.`,
          `Older drivers now predict ${ep05Xf[0]} × ${ep05Fa(ep05Stepsf[0].factors[0])} × ${ep05Fb(ep05R1.factors[0])} + ${ep05Xf[1]} × ${ep05Fa(ep05Stepsf[0].factors[0])} × ${ep05Fb(ep05R1.factors[1])} = ${ep05Mg(ep05R1.margins.older)}, against ${ep05Baif.actual.older}. Young predict ${ep05Mg(ep05R1.margins.young)} against ${ep05Baif.actual.young}.`,
        ],
      },
      run: async (ctx) => {
        await ep05BoardStep(ctx, ep05s7State.board, 0, 0);
        ep05BoardLines(ep05s7State.board, ep05BoardWork(1));
        await ep05BoardStep(ctx, ep05s7State.board, 1);
      },
    },
    {
      caption: `After one round: base = ${ep05Fa(ep05Stepsf[0].factors[0])} × ${ep05Fb(ep05R1.factors[0])} = ${motorDec(ep05R1.base, 4)}, young = ${ep05Fa(ep05Stepsf[0].factors[1])} ÷ ${ep05Fa(ep05Stepsf[0].factors[0])} = ${motorDec(ep05R1.young, 3)}, sports = ${ep05Fb(ep05R1.factors[1])} ÷ ${ep05Fb(ep05R1.factors[0])} = ${motorDec(ep05R1.sports, 3)}.`,
      more: {
        title: "From four numbers to a base and two relativities",
        text: [
          "The base cell is older drivers in standard cars. Its frequency is older frequency × standard factor: the base.",
          "A young driver's frequency is always young ÷ older times an older driver's in the same car, so the young relativity is young frequency ÷ older frequency. Likewise the sports relativity is sports factor ÷ standard factor.",
          `Round 1 gives base ${motorDec(ep05R1.base, 4)}, young ×${motorDec(ep05R1.young, 3)}, sports ×${motorDec(ep05R1.sports, 3)}. The bible's exact iteration agrees: ${motorDec(bibleFigures.tiny.fit.bailey[0].base, 4)}, ${motorDec(bibleFigures.tiny.fit.bailey[0].rel_a, 3)}, ${motorDec(bibleFigures.tiny.fit.bailey[0].rel_b, 3)}.`,
        ],
      },
      run: async (ctx) => {
        await ep05BoardStep(ctx, ep05s7State.board, 1, 0);
        ep05BoardLines(ep05s7State.board, [
          `Round 1:  base ${motorDec(ep05R1.base, 4)}  ·  young ×${motorDec(ep05R1.young, 3)}  ·  sports ×${motorDec(ep05R1.sports, 3)}`, "",
        ]);
        await ctx.wait(400);
      },
    },
    {
      caption: `Round 2, both steps. The tips shrink: older drivers now predict ${ep05Mg(ep05R2.margins.older)} against ${ep05Baif.actual.older}. Base ${motorDec(ep05R2.base, 4)}, young ${motorDec(ep05R2.young, 3)}, sports ${motorDec(ep05R2.sports, 3)}.`,
      more: {
        title: "Round 2, in full",
        text: [...ep05BoardWork(2), ...ep05BoardWork(3)].map((t) => `${t}.`).concat([
          `Base = ${ep05Fa(ep05Stepsf[2].factors[0])} × ${ep05Fb(ep05R2.factors[0])} = ${motorDec(ep05R2.base, 4)}; young = ${ep05Fa(ep05Stepsf[2].factors[1])} ÷ ${ep05Fa(ep05Stepsf[2].factors[0])} = ${motorDec(ep05R2.young, 3)}; sports = ${ep05Fb(ep05R2.factors[1])} ÷ ${ep05Fb(ep05R2.factors[0])} = ${motorDec(ep05R2.sports, 3)}.`,
        ]),
      },
      run: async (ctx) => {
        await ep05BoardStep(ctx, ep05s7State.board, 1, 0);
        ep05BoardLines(ep05s7State.board, ep05BoardWork(2));
        await ep05BoardStep(ctx, ep05s7State.board, 2, 1100);
        await ctx.wait(500);
        ep05BoardLines(ep05s7State.board, ep05BoardWork(3));
        await ep05BoardStep(ctx, ep05s7State.board, 3, 1100);
      },
    },
    {
      caption: `Rounds 3 and 4 barely move anything. The numbers settle at base ${motorDec(ep05Last.base, 4)}, young ${motorDec(ep05Last.young, 3)}, sports ${motorDec(ep05Last.sports, 3)}, and all four scales hang level.`,
      more: {
        title: "When to stop",
        text: [
          `Round 3 ends at base ${motorDec(ep05Stepsf[5].base, 4)}, young ${motorDec(ep05Stepsf[5].young, 3)}, sports ${motorDec(ep05Stepsf[5].sports, 3)}; round 4 gives the same to the decimals shown. When a whole round changes nothing you can see, stop.`,
          `Every scale now balances: older ${ep05Mg(ep05Last.margins.older)}, young ${ep05Mg(ep05Last.margins.young)}, standard ${ep05Mg(ep05Last.margins.standard)} and sports ${ep05Mg(ep05Last.margins.sports)} predicted claims, exactly the actual totals.`,
          `These are the maximum likelihood numbers: they solve all the balance equations at once. Software fitting a Poisson model to these four cells gives the same base ${motorDec(bibleFigures.tiny.fit.relativities.base, 4)}, young ${motorDec(bibleFigures.tiny.fit.relativities.young, 3)} and sports ${motorDec(bibleFigures.tiny.fit.relativities.sports, 3)}.`,
        ],
      },
      run: async (ctx) => {
        await ep05BoardStep(ctx, ep05s7State.board, 3, 0);
        for (let k = 4; k < ep05Stepsf.length; k += 1) {
          ep05BoardLines(ep05s7State.board, ep05BoardWork(k));
          await ep05BoardStep(ctx, ep05s7State.board, k, 600);
        }
        ep05BoardLines(ep05s7State.board, [
          `Round ${ep05Last.round}:  base ${motorDec(ep05Last.base, 4)}  ·  young ×${motorDec(ep05Last.young, 3)}  ·  sports ×${motorDec(ep05Last.sports, 3)}`, "",
        ]);
        await sceneFadeIn(ctx, ep05s7State.board.lines[0], 500);
      },
    },
  ],
};
