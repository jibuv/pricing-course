/**
 * scenes_d.js — episode 5, decision 3 and scene 7, the showpiece: Bailey's
 * method by hand on the Tiny Motor Book. Four balance scales (older, young,
 * standard, sports) compare actual with predicted claims; each age step and
 * car step levels two of them, and round by round all four settle.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep05Scale } from "./ep05_world.js";

const ep05Bai = bibleFigures.ep05.bailey;
const ep05Steps = ep05Bai.steps;
const ep05Cl = bibleFigures.tiny.raw.cells;
const ep05Groups = ["older", "young", "standard", "sports"];
const ep05Fa = (v) => motorDec(v, 5);
const ep05Fb = (v) => motorDec(v, 4);
const ep05Mg = (v) => motorNum(v, 1);
const ep05X = ep05Cl.map((c) => motorNum(c.exposure));
const ep05Nd = ep05Cl.map((c) => c.claims);
const ep05XOld = motorNum(ep05Cl[0].exposure + ep05Cl[1].exposure);
const ep05XYoung = motorNum(ep05Cl[2].exposure + ep05Cl[3].exposure);

/* ---------------------------------------------------------- the board */

/** Chips for the four factors, two lines of working, a step tag and four scales. */
function ep05BoardDraw(ctx) {
  const board = { chips: [], lines: [], scales: [], tag: null };
  board.tag = sceneText(ctx, ctx.root, "", 80, 70, { tone: "cost", size: 30 });
  const names = ["Older frequency", "Young frequency", "Standard factor", "Sports factor"];
  names.forEach((name, i) => {
    const x = 260 + i * 360;
    const g = ctx.el("g", {});
    ctx.el("rect", { x: x - 150, y: 96, width: 300, height: 92, rx: 16, style: "fill: rgba(255,244,214,0.07); stroke: var(--tone-model); stroke-width: 3" }, g);
    sceneText(ctx, g, name, x, 128, { anchor: "middle", cls: "scene-small" });
    const value = sceneText(ctx, g, i < 2 ? "?" : "1", x, 172, { anchor: "middle", tone: "model", size: 38 });
    board.chips.push({ g, value });
  });
  board.lines = [250, 300].map((y) => sceneText(ctx, ctx.root, "", 800, y, { anchor: "middle", size: 30, tone: "prompt" }));
  board.scales = ep05Groups.map((g, i) => {
    const s = ep05Scale(ctx, ctx.root, 260 + i * 360, 615, { label: g[0].toUpperCase() + g.slice(1), places: 1, scale: 0.85 });
    s.set(0, 0);
    return s;
  });
  return board;
}

/** Put a step on the board: its factors in the chips and its margins on the scales. */
async function ep05BoardStep(ctx, board, k, ms = 1400) {
  const step = ep05Steps[k];
  board.tag.textContent = `Round ${step.round} · ${step.kind} step`;
  const first = step.kind === "age" ? 0 : 2;
  const fmt = step.kind === "age" ? ep05Fa : ep05Fb;
  for (let j = 0; j < 2; j += 1) {
    board.chips[first + j].value.textContent = fmt(step.factors[j]);
    ctx.animate(board.chips[first + j].g, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 500 });
  }
  await Promise.all(board.scales.map((s, i) => s.tilt(ctx, ep05Bai.actual[ep05Groups[i]], step.margins[ep05Groups[i]], ms)));
}

/** The working for a step, as two lines. */
function ep05BoardWork(k) {
  const step = ep05Steps[k];
  const prev = k > 0 ? ep05Steps[k - 1].factors : [1, 1];
  if (step.kind === "age") {
    const [fs, fp] = prev.map((v) => (k > 0 ? ep05Fb(v) : "1"));
    return [
      `Older: ${ep05Bai.actual.older} ÷ (${ep05X[0]} × ${fs} + ${ep05X[1]} × ${fp}) = ${ep05Bai.actual.older} ÷ ${motorNum(step.den[0], k ? 2 : 0)} = ${ep05Fa(step.factors[0])}`,
      `Young: ${ep05Bai.actual.young} ÷ (${ep05X[2]} × ${fs} + ${ep05X[3]} × ${fp}) = ${ep05Bai.actual.young} ÷ ${motorNum(step.den[1], k ? 2 : 0)} = ${ep05Fa(step.factors[1])}`,
    ];
  }
  const [fo, fy] = prev.map(ep05Fa);
  return [
    `Standard: ${ep05Bai.actual.standard} ÷ (${ep05X[0]} × ${fo} + ${ep05X[2]} × ${fy}) = ${ep05Bai.actual.standard} ÷ ${motorNum(step.den[0], 2)} = ${ep05Fb(step.factors[0])}`,
    `Sports: ${ep05Bai.actual.sports} ÷ (${ep05X[1]} × ${fo} + ${ep05X[3]} × ${fy}) = ${ep05Bai.actual.sports} ÷ ${motorNum(step.den[1], 2)} = ${ep05Fb(step.factors[1])}`,
  ];
}

function ep05BoardLines(board, lines) {
  board.lines[0].textContent = lines[0];
  board.lines[1].textContent = lines[1];
}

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
    "Age step: age frequency = that age's claims ÷ its car-years × car factors",
    "Car step: car factor = that car's claims ÷ its car-years × age frequencies",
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
          `Older drivers' balance equation: ${ep05Nd[0]} + ${ep05Nd[1]} = ${ep05X[0]} × older frequency × standard factor + ${ep05X[1]} × older frequency × sports factor.`,
          `Hold the car factors fixed and the older frequency is the only unknown. Take it outside the bracket and divide: older frequency = ${ep05Bai.actual.older} ÷ (${ep05X[0]} × standard factor + ${ep05X[1]} × sports factor).`,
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
const ep05R1 = ep05Steps[1];
const ep05R2 = ep05Steps[3];
const ep05Last = ep05Steps[ep05Steps.length - 1];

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
      caption: `Round 1, age step. Older: ${ep05Bai.actual.older} claims ÷ ${ep05XOld} car-years = ${ep05Fa(ep05Steps[0].factors[0])}. Young: ${ep05Bai.actual.young} ÷ ${ep05XYoung} = ${ep05Fa(ep05Steps[0].factors[1])}. The age scales balance; the car scales do not.`,
      more: {
        title: "Round 1, age step, in full",
        text: [
          `Both car factors are 1, so older drivers have ${ep05X[0]} × 1 + ${ep05X[1]} × 1 = ${ep05XOld} weighted car-years: ${ep05Bai.actual.older} ÷ ${ep05XOld} = ${ep05Fa(ep05Steps[0].factors[0])}. Young: ${ep05X[2]} + ${ep05X[3]} = ${ep05XYoung}, and ${ep05Bai.actual.young} ÷ ${ep05XYoung} = ${ep05Fa(ep05Steps[0].factors[1])}.`,
          `Standard cars now predict ${ep05X[0]} × ${ep05Fa(ep05Steps[0].factors[0])} + ${ep05X[2]} × ${ep05Fa(ep05Steps[0].factors[1])} = ${ep05Mg(ep05Steps[0].margins.standard)} claims, against ${ep05Bai.actual.standard} actual: too many.`,
          `Sports cars predict ${ep05X[1]} × ${ep05Fa(ep05Steps[0].factors[0])} + ${ep05X[3]} × ${ep05Fa(ep05Steps[0].factors[1])} = ${ep05Mg(ep05Steps[0].margins.sports)}, against ${ep05Bai.actual.sports}: too few. Sports cars need a bigger factor than standard ones.`,
        ],
      },
      run: async (ctx) => {
        ep05BoardLines(ep05s7State.board, ep05BoardWork(0));
        await ep05BoardStep(ctx, ep05s7State.board, 0);
      },
    },
    {
      caption: `Car step. Standard: ${ep05Bai.actual.standard} ÷ ${ep05Mg(ep05R1.den[0])} = ${ep05Fb(ep05R1.factors[0])}. Sports: ${ep05Bai.actual.sports} ÷ ${ep05Mg(ep05R1.den[1])} = ${ep05Fb(ep05R1.factors[1])}. The car scales balance, and the age scales tip: older now predicts ${ep05Mg(ep05R1.margins.older)}.`,
      more: {
        title: "Round 1, car step, in full",
        text: [
          `Standard cars: ${ep05X[0]} × ${ep05Fa(ep05Steps[0].factors[0])} + ${ep05X[2]} × ${ep05Fa(ep05Steps[0].factors[1])} = ${motorNum(ep05R1.den[0], 2)}, so the standard factor is ${ep05Bai.actual.standard} ÷ ${motorNum(ep05R1.den[0], 2)} = ${ep05Fb(ep05R1.factors[0])}.`,
          `Sports cars: ${ep05X[1]} × ${ep05Fa(ep05Steps[0].factors[0])} + ${ep05X[3]} × ${ep05Fa(ep05Steps[0].factors[1])} = ${motorNum(ep05R1.den[1], 2)}, so the sports factor is ${ep05Bai.actual.sports} ÷ ${motorNum(ep05R1.den[1], 2)} = ${ep05Fb(ep05R1.factors[1])}.`,
          `Older drivers now predict ${ep05X[0]} × ${ep05Fa(ep05Steps[0].factors[0])} × ${ep05Fb(ep05R1.factors[0])} + ${ep05X[1]} × ${ep05Fa(ep05Steps[0].factors[0])} × ${ep05Fb(ep05R1.factors[1])} = ${ep05Mg(ep05R1.margins.older)}, against ${ep05Bai.actual.older}. Young predict ${ep05Mg(ep05R1.margins.young)} against ${ep05Bai.actual.young}.`,
        ],
      },
      run: async (ctx) => {
        await ep05BoardStep(ctx, ep05s7State.board, 0, 0);
        ep05BoardLines(ep05s7State.board, ep05BoardWork(1));
        await ep05BoardStep(ctx, ep05s7State.board, 1);
      },
    },
    {
      caption: `After one round: base = ${ep05Fa(ep05Steps[0].factors[0])} × ${ep05Fb(ep05R1.factors[0])} = ${motorDec(ep05R1.base, 4)}, young = ${ep05Fa(ep05Steps[0].factors[1])} ÷ ${ep05Fa(ep05Steps[0].factors[0])} = ${motorDec(ep05R1.young, 3)}, sports = ${ep05Fb(ep05R1.factors[1])} ÷ ${ep05Fb(ep05R1.factors[0])} = ${motorDec(ep05R1.sports, 3)}.`,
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
      caption: `Round 2, both steps. The tips shrink: older drivers now predict ${ep05Mg(ep05R2.margins.older)} against ${ep05Bai.actual.older}. Base ${motorDec(ep05R2.base, 4)}, young ${motorDec(ep05R2.young, 3)}, sports ${motorDec(ep05R2.sports, 3)}.`,
      more: {
        title: "Round 2, in full",
        text: [...ep05BoardWork(2), ...ep05BoardWork(3)].map((t) => `${t}.`).concat([
          `Base = ${ep05Fa(ep05Steps[2].factors[0])} × ${ep05Fb(ep05R2.factors[0])} = ${motorDec(ep05R2.base, 4)}; young = ${ep05Fa(ep05Steps[2].factors[1])} ÷ ${ep05Fa(ep05Steps[2].factors[0])} = ${motorDec(ep05R2.young, 3)}; sports = ${ep05Fb(ep05R2.factors[1])} ÷ ${ep05Fb(ep05R2.factors[0])} = ${motorDec(ep05R2.sports, 3)}.`,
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
          `Round 3 ends at base ${motorDec(ep05Steps[5].base, 4)}, young ${motorDec(ep05Steps[5].young, 3)}, sports ${motorDec(ep05Steps[5].sports, 3)}; round 4 gives the same to the decimals shown. When a whole round changes nothing you can see, stop.`,
          `Every scale now balances: older ${ep05Mg(ep05Last.margins.older)}, young ${ep05Mg(ep05Last.margins.young)}, standard ${ep05Mg(ep05Last.margins.standard)} and sports ${ep05Mg(ep05Last.margins.sports)} predicted claims, exactly the actual totals.`,
          `These are the maximum likelihood numbers: they solve all the balance equations at once. Software fitting a Poisson model to these four cells gives the same base ${motorDec(bibleFigures.tiny.fit.relativities.base, 4)}, young ${motorDec(bibleFigures.tiny.fit.relativities.young, 3)} and sports ${motorDec(bibleFigures.tiny.fit.relativities.sports, 3)}.`,
        ],
      },
      run: async (ctx) => {
        await ep05BoardStep(ctx, ep05s7State.board, 3, 0);
        for (let k = 4; k < ep05Steps.length; k += 1) {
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
