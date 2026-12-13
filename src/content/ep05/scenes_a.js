/**
 * scenes_a.js — episode 5, scenes 1–2 and decision 1: the question (how are
 * a model's numbers chosen?), the likelihood of three drivers' record as a
 * product of Poisson chances, and the learner picks the most likely frequency.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorGrid, motorBars } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fNum, fSup, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep05Scale } from "./ep05_world.js";

const ep05Raw = bibleFigures.tiny.raw;
const ep05Three = bibleFigures.ep05.three;
const ep05Opt = (id) => ep05Three.options.find((o) => o.id === id);

/* ------------------------------------------------------------ scene 1 */

const ep05s1State = { scale: null, formula: null, grid: null, title: null, line: null };
const ep05s1Ids = ["m-f", "m-eq", "m-b", "m-x1", "m-a", "m-x2", "m-c"];

function ep05s1Setup(ctx) {
  ep05s1State.title = sceneText(ctx, ctx.root, "The Balance Scales", 800, 110, { anchor: "middle", cls: "scene-title" });
  ep05s1State.scale = ep05Scale(ctx, ctx.root, 800, 470, { scale: 1.25, hideText: true });
  ep05s1State.scale.set(bibleFigures.tiny.fit.margins[0].actual, bibleFigures.tiny.fit.margins[0].actual);
  ep05s1State.formula = formulaDraw(ctx, fRow([
    fText("frequency", { id: "m-f", tone: "claims" }), fOp("=", { id: "m-eq" }),
    fText("base", { id: "m-b", tone: "model" }), fOp("×", { id: "m-x1" }),
    fText("age factor", { id: "m-a", tone: "model" }), fOp("×", { id: "m-x2" }),
    fText("car factor", { id: "m-c", tone: "model" }),
  ]), { x: 800, y: 620, size: 44, align: "centre" });
  formulaHide(ep05s1State.formula, ep05s1Ids);
  ep05s1State.grid = motorGrid(ctx, ctx.root, { x: 330, y: 200, cell: [380, 120], gap: 18 });
  const ab = [[0, 0], [0, 1], [1, 0], [1, 1]];
  ab.forEach(([a, b], i) => {
    const c = ep05Raw.cells[i];
    ep05s1State.grid.fill(a, b, [`${c.claims} claims`, `${motorNum(c.exposure)} car-years`], "claims");
  });
  ep05s1State.grid.group.style.opacity = "0";
  ep05s1State.line = sceneText(ctx, ctx.root, "", 800, 560, { anchor: "middle", size: 34, tone: "prompt" });
}

export const ep05Scene1 = {
  id: "ep05-s1",
  title: "Choosing the numbers",
  kind: "film",
  setup: ep05s1Setup,
  beats: [
    {
      caption: "Welcome to the Balance Scales. Episode 4 gave a model its shape: frequency = base × age factor × car factor. It never said how to choose the numbers.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep05s1State.scale.group, 600);
        await formulaBuild(ctx, ep05s1State.formula, ep05s1Ids, { each: 280 });
      },
    },
    {
      caption: `The Tiny Motor Book again: four cells, ${ep05Raw.total.claims} claims in ${motorNum(ep05Raw.total.exposure)} car-years. Which base, young factor and sports factor fit it best?`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep05s1State.scale.group, 300);
        await sceneFadeOut(ctx, ep05s1State.formula.group, 300);
        await sceneFadeIn(ctx, ep05s1State.grid.group, 600);
      },
    },
    {
      caption: "Software answers with one principle, maximum likelihood: choose the numbers that make the data you actually saw as probable as possible.",
      more: {
        title: "Maximum likelihood in one sentence",
        text: [
          "Every choice of numbers is a story about how the data could have come about. Some stories make the claims we saw quite probable; others make them very unlikely.",
          "The likelihood of a choice is the probability it gives to the data we actually observed. Maximum likelihood picks the choice with the highest likelihood: the story under which our data looks least surprising.",
          "This episode builds the idea from three drivers up to the whole Tiny Motor Book, then shows two ways to find the best numbers: Bailey's method by pencil, and Newton's method, which software uses.",
        ],
      },
      run: async (ctx) => {
        ep05s1State.line.textContent = "Make the data you saw as probable as possible";
        await sceneFadeIn(ctx, ep05s1State.line, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep05s2State = { cars: [], badges: [], probs: [], product: null };
const ep05s2X = [400, 800, 1200];

function ep05s2Setup(ctx) {
  ctx.el("rect", { x: 160, y: 330, width: 1280, height: 6, rx: 3, style: "fill: rgba(251,241,220,0.25)" });
  ep05s2State.cars = ep05s2X.map((x, i) => motorCar(ctx, ctx.root, x, 330, { body: "sedan", tone: i === 1 ? "claims" : "exposure", scale: 0.9 }));
  ep05s2State.badges = ep05Three.claims.map((n, i) => sceneText(ctx, ctx.root, `${n} claim${n === 1 ? "" : "s"}`, ep05s2X[i], 160, { anchor: "middle", tone: n ? "claims" : "exposure", size: 34 }));
  const lam = motorDec(ep05Three.lam, 1);
  const pow = fSup(fText("e"), fText(`−${lam}`));
  ep05s2State.probs = ep05Three.claims.map((n, i) => formulaDraw(ctx, fRow(n
    ? [fVar("P"), fParen(fNum("1")), fOp("="), fNum(lam), fOp("×"), pow, fOp("="), fNum(motorDec(ep05Three.p1, 4))]
    : [fVar("P"), fParen(fNum("0")), fOp("="), pow, fOp("="), fNum(motorDec(ep05Three.p0, 4))], { tone: "model" }),
  { x: ep05s2X[i], y: 450, size: 34, align: "centre" }).group);
  ep05s2State.product = sceneText(ctx, ctx.root, `${motorDec(ep05Three.p0, 4)} × ${motorDec(ep05Three.p1, 4)} × ${motorDec(ep05Three.p0, 4)} = ${motorDec(ep05Three.product, 4)}`,
    800, 580, { anchor: "middle", tone: "cost", size: 48 });
  for (const n of [...ep05s2State.cars, ...ep05s2State.badges, ...ep05s2State.probs, ep05s2State.product]) n.style.opacity = "0";
}

export const ep05Scene2 = {
  id: "ep05-s2",
  title: "The probability of all the data",
  kind: "film",
  setup: ep05s2Setup,
  beats: [
    {
      caption: "Start small. Three drivers, one car-year each. Two made no claim; the one in the middle made one claim.",
      run: async (ctx) => {
        for (let i = 0; i < 3; i += 1) {
          await sceneFadeIn(ctx, ep05s2State.cars[i], 350);
          await sceneFadeIn(ctx, ep05s2State.badges[i], 250);
        }
      },
    },
    {
      caption: `Guess a frequency: λ = ${motorDec(ep05Three.lam, 1)}. The Poisson formula from episode 3 gives each driver's chance of doing exactly what they did.`,
      more: {
        title: "Each driver's chance, from the Poisson formula",
        text: [
          "Episode 3's Poisson formula: the chance of exactly n claims when the expected number is λ is P(n) = e^−λ × λ^n ÷ n!.",
          `No claim (n = 0): λ^0 = 1 and 0! = 1, so P(0) = e^−λ = e^−${motorDec(ep05Three.lam, 1)} = ${motorDec(ep05Three.p0, 4)}.`,
          `One claim (n = 1): λ^1 = λ and 1! = 1, so P(1) = λ × e^−λ = ${motorDec(ep05Three.lam, 1)} × ${motorDec(ep05Three.p0, 4)} = ${motorDec(ep05Three.p1, 4)}.`,
          "Each driver has one car-year, so the expected number of claims for each is λ × 1 = λ.",
        ],
      },
      run: async (ctx) => {
        for (const p of ep05s2State.probs) await sceneFadeIn(ctx, p, 400);
      },
    },
    {
      caption: `Drivers crash independently, so the chance of all three is the product: ${motorDec(ep05Three.p0, 4)} × ${motorDec(ep05Three.p1, 4)} × ${motorDec(ep05Three.p0, 4)} = ${motorDec(ep05Three.product, 4)}. This is the likelihood of λ = ${motorDec(ep05Three.lam, 1)}.`,
      more: {
        title: "Likelihood: the probability of all the data",
        text: [
          "When events are independent, the chance that they all happen is the product of their chances, like two coins both landing heads: ½ × ½ = ¼.",
          `So the chance of exactly this record (no claim, one claim, no claim) is ${motorDec(ep05Three.p0, 4)} × ${motorDec(ep05Three.p1, 4)} × ${motorDec(ep05Three.p0, 4)} = ${motorDec(ep05Three.product, 4)}.`,
          "Read as a function of λ, this probability is called the likelihood, L(λ). For any λ: L(λ) = e^−λ × λe^−λ × e^−λ = λ × e^−3λ, since the three powers of e add: −λ − λ − λ = −3λ.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep05s2State.product, 600),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep05d1State = { group: null, bars: null, formula: null };
const ep05d1Options = [
  { id: "tenth", label: "λ = 0.1", x: 230, y: 470, width: 340, height: 90 },
  { id: "third", label: "λ = 1/3", x: 630, y: 470, width: 340, height: 90 },
  { id: "half", label: "λ = 0.5", x: 1030, y: 470, width: 340, height: 90 },
];
const ep05d1Hints = {
  tenth: `L(0.1) = 0.1 × ${motorDec(ep05Opt("tenth").e3, 4)} = ${motorDec(ep05Opt("tenth").lik, 4)}. Too few: 0.1 × 3 car-years expects 0.3 claims, but one happened.`,
  half: `L(0.5) = 0.5 × ${motorDec(ep05Opt("half").e3, 4)} = ${motorDec(ep05Opt("half").lik, 4)}. Too many: 0.5 × 3 car-years expects 1.5 claims, but only one happened.`,
};

function ep05d1Setup(ctx) {
  ep05Three.claims.forEach((n, i) => {
    motorCar(ctx, ctx.root, 560 + i * 240, 190, { body: "sedan", tone: n ? "claims" : "exposure", scale: 0.55 });
    sceneText(ctx, ctx.root, String(n), 560 + i * 240, 90, { anchor: "middle", tone: n ? "claims" : "exposure", size: 34 });
  });
  ep05d1State.formula = formulaDraw(ctx, fRow([
    fVar("L"), fParen(fVar("λ")), fOp("="), fVar("λ"), fOp("×"), fSup(fText("e"), fRow([fText("−3"), fVar("λ")])),
  ]), { x: 800, y: 330, size: 50, align: "centre" });
  ep05d1State.group = ctx.el("g", {});
  ep05d1State.bars = null;
}

export const ep05Decision1 = {
  id: "ep05-d1",
  title: "Which frequency fits best?",
  kind: "decision",
  setup: ep05d1Setup,
  beats: [
    { caption: "Your call. One claim in three car-years. Which frequency makes this record most probable, that is, gives it the highest likelihood?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the λ with the highest likelihood. Think about how many claims each λ expects in three car-years.",
      run: async (ctx) => {
        for (;;) {
          ep05d1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep05d1State.group, prompt: "Most likely frequency?", options: ep05d1Options, answer: "third" });
          if (chosen === "third") return;
          ctx.hint(ep05d1Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `λ = 1/3 wins: ${motorDec(ep05Opt("third").lam, 4)} × ${motorDec(ep05Opt("third").e3, 4)} = ${motorDec(ep05Opt("third").lik, 4)}, against ${motorDec(ep05Opt("tenth").lik, 4)} and ${motorDec(ep05Opt("half").lik, 4)}. One claim in three car-years: the obvious answer is the most likely.`,
      more: {
        title: "Three likelihoods, worked out",
        text: [
          `λ = 0.1: e^−0.3 = ${motorDec(ep05Opt("tenth").e3, 4)}, so L = 0.1 × ${motorDec(ep05Opt("tenth").e3, 4)} = ${motorDec(ep05Opt("tenth").lik, 4)}.`,
          `λ = 1/3 ≈ ${motorDec(ep05Opt("third").lam, 4)}: e^−1 = ${motorDec(ep05Opt("third").e3, 4)}, so L = ${motorDec(ep05Opt("third").lam, 4)} × ${motorDec(ep05Opt("third").e3, 4)} = ${motorDec(ep05Opt("third").lik, 4)}.`,
          `λ = 0.5: e^−1.5 = ${motorDec(ep05Opt("half").e3, 4)}, so L = 0.5 × ${motorDec(ep05Opt("half").e3, 4)} = ${motorDec(ep05Opt("half").lik, 4)}.`,
          "A small λ makes the one claim surprising; a big λ makes the two quiet years surprising. The best λ balances the two, and that is 1 claim ÷ 3 car-years. Soon we prove this is no accident.",
        ],
      },
      run: async (ctx) => {
        ep05d1State.group.replaceChildren();
        ep05d1State.bars = motorBars(ctx, ctx.root, {
          x: 560, y: 450, width: 560, step: 72, max: 0.13,
          rows: ["tenth", "third", "half"].map((id) => ({
            label: `L(${id === "third" ? "1/3" : motorDec(ep05Opt(id).lam, 1)})`, value: ep05Opt(id).lik,
            text: motorDec(ep05Opt(id).lik, 4), tone: id === "third" ? "right" : "model",
          })),
        });
        await ep05d1State.bars.grow(900);
      },
    },
  ],
};
