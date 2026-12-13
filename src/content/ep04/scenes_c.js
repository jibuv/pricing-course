/**
 * scenes_c.js — episode 4, scene 5, decision 2 and scene 6: dummy variables
 * and the base level for body type; the learner counts the Small Motor
 * Book's coefficients; the design matrix for the Tiny Motor Book and three
 * Small Motor Book policies, Rohan's among them.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut, sceneWord } from "../shared/scene_draw.js";
import { motorCar } from "../shared/motor_objects.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fNum, fOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const ep04Dum = bibleFigures.ep04.dummies;
const ep04Body = ep04Dum.factors.find((f) => f.factor === "body");
const ep04Design = bibleFigures.ep04.design;
const ep04TinyBeta = bibleFigures.tiny.fit.beta;
const ep04FactorNames = { driver_age: "Driver age", body: "Body type", location: "Location", vehicle_age: "Vehicle age", value_band: "Vehicle value" };
const ep04LevelName = (lv) => ({ suv: "SUV", other_urban: "other urban", under_15k: "under €15k", "15k-40k": "€15k–40k", over_40k: "over €40k" }[lv] || lv);

/* ------------------------------------------------------------ scene 5 */

const ep04s5State = { cars: [], bars: [], rows: [], base: null };
const ep04BodyX = [420, 740, 1060, 1380];

function ep04s5Setup(ctx) {
  const maxE = Math.max(...Object.values(ep04Body.exposure));
  ep04s5State.cars = ep04Body.levels.map((lv, i) => {
    const g = ctx.el("g", {});
    motorCar(ctx, g, ep04BodyX[i], 220, { body: lv, tone: lv === ep04Body.base ? "premium" : "sky", scale: 1 });
    sceneText(ctx, g, ep04LevelName(lv), ep04BodyX[i], 262, { anchor: "middle" });
    g.style.opacity = "0";
    return g;
  });
  ep04s5State.bars = ep04Body.levels.map((lv, i) => {
    const g = ctx.el("g", {});
    const w = (ep04Body.exposure[lv] / maxE) * 240;
    ctx.el("rect", { x: ep04BodyX[i] - 120, y: 290, width: w, height: 30, rx: 6, style: "fill: var(--tone-exposure)" }, g);
    sceneText(ctx, g, `${motorNum(ep04Body.exposure[lv])} car-years`, ep04BodyX[i], 350, { anchor: "middle", cls: "scene-small", tone: "exposure" });
    g.style.opacity = "0";
    return g;
  });
  const others = ep04Body.levels.filter((lv) => lv !== ep04Body.base);
  ep04s5State.rows = others.map((d, r) => {
    const g = ctx.el("g", {});
    const y = 440 + r * 66;
    sceneText(ctx, g, `${ep04LevelName(d)}?`, 70, y, { tone: "model", size: 30 });
    ep04Body.levels.forEach((lv, i) => {
      sceneText(ctx, g, lv === d ? "1" : "0", ep04BodyX[i], y, { anchor: "middle", size: 40, tone: lv === d ? "model" : lv === ep04Body.base ? "premium" : "muted" });
    });
    g.style.opacity = "0";
    return g;
  });
  ep04s5State.base = ctx.el("rect", { x: ep04BodyX[1] - 150, y: 390, width: 300, height: 220, rx: 18, style: "fill: none; stroke: var(--tone-premium); stroke-width: 4; stroke-dasharray: 10 8" });
  ep04s5State.base.style.opacity = "0";
}

export const ep04Scene5 = {
  id: "ep04-s5",
  title: "Dummy variables and the base level",
  kind: "film",
  setup: ep04s5Setup,
  beats: [
    {
      caption: `Rating factors like body type are words, not numbers. The Small Motor Book has ${sceneWord(ep04Body.k)} body types: hatchback, sedan, SUV and sports.`,
      run: async (ctx) => {
        for (const c of ep04s5State.cars) await sceneFadeIn(ctx, c, 300);
      },
    },
    {
      caption: `First choose a base level: the level with the most exposure. Sedans have ${motorNum(ep04Body.exposure.sedan)} car-years, more than any other body type, so sedan is the base.`,
      more: {
        title: "Why the level with the most exposure?",
        text: [
          `Every other level will be measured against the base, so the base should be the level we know best. The more car-years, the more claims, and the steadier its frequency.`,
          `Body type exposures: ${ep04Body.levels.map((lv) => `${ep04LevelName(lv)} ${motorNum(ep04Body.exposure[lv])}`).join(", ")}. Sedan is the largest.`,
          "The choice does not change any customer's predicted price; it only changes what the coefficients are measured from.",
        ],
      },
      run: async (ctx) => {
        for (const b of ep04s5State.bars) await sceneFadeIn(ctx, b, 250);
      },
    },
    {
      caption: `Each other level gets a dummy variable: a column that is 1 if the policy has that level and 0 if not. ${sceneWord(ep04Body.k, true)} levels need only ${sceneWord(ep04Body.dummies)} dummies.`,
      run: async (ctx) => {
        for (const r of ep04s5State.rows) await sceneFadeIn(ctx, r, 350);
      },
    },
    {
      caption: "A sedan has 0 in every dummy, so it gets the base. Each dummy's coefficient measures how far its body type sits from the sedan.",
      more: {
        title: "Why not a fourth dummy for sedans?",
        text: [
          "Every car is exactly one of the four body types, so the four columns hatchback + sedan + SUV + sports would always add up to 1. That is the same as the intercept column, which is 1 for everyone.",
          "The model could then shift any amount between the intercept and the four dummies without changing a single prediction, so there would be no one best answer.",
          `Dropping the base level's column removes the tie. The rule: a factor with k levels gets k − 1 dummies. Body type: ${ep04Body.k} − 1 = ${ep04Body.dummies}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s5State.base, 500),
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep04d2State = { group: null, sum: null };
const ep04Params = ep04Dum.parameters;
const ep04AllLevels = ep04Dum.all_levels;
const ep04d2Options = [
  { id: "low", label: String(ep04Params - 1), x: 300, y: 500, width: 300, height: 90 },
  { id: "right", label: String(ep04Params), x: 650, y: 500, width: 300, height: 90 },
  { id: "all", label: String(ep04AllLevels), x: 1000, y: 500, width: 300, height: 90 },
];
const ep04d2Hints = {
  low: `${ep04Params - 1} counts the dummies but forgets the intercept, β0, which carries the base itself.`,
  all: `${ep04AllLevels} gives every level its own column. Base levels need none: each factor gives levels − 1.`,
};
const ep04SumIds = ["one", ...ep04Dum.factors.flatMap((f, i) => [`p${i}`, `d${i}`]), "eq", "total"];

function ep04d2Setup(ctx) {
  motorTable(ctx, ctx.root, {
    x: 360, y: 150, widths: [360, 160, 360], rowHeight: 54, size: 28,
    header: ["Factor", "Levels", "Base level"],
    rows: ep04Dum.factors.map((f) => [ep04FactorNames[f.factor], String(f.k), ep04LevelName(f.base)]),
    tones: [null, "model", "premium"],
  });
  ep04d2State.group = ctx.el("g", {});
  ep04d2State.sum = formulaDraw(ctx, fRow([
    fNum("1", { id: "one", tone: "premium" }),
    ...ep04Dum.factors.flatMap((f, i) => [fOp("+", { id: `p${i}` }), fNum(String(f.dummies), { id: `d${i}`, tone: "model" })]),
    fOp("=", { id: "eq" }), fNum(String(ep04Params), { id: "total", tone: "right" }),
  ]), { x: 800, y: 580, size: 60, align: "centre" });
  formulaHide(ep04d2State.sum, ep04SumIds);
}

export const ep04Decision2 = {
  id: "ep04-d2",
  title: "Count the coefficients",
  kind: "decision",
  setup: ep04d2Setup,
  beats: [
    { caption: "Your call. A frequency model for the Small Motor Book uses all five factors. With an intercept and dummies, how many coefficients must it find?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the number of coefficients, the intercept included.",
      run: async (ctx) => {
        for (;;) {
          ep04d2State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep04d2State.group, prompt: "How many coefficients?", options: ep04d2Options, answer: "right" });
          if (chosen === "right") return;
          ctx.hint(ep04d2Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `1 + ${ep04Dum.factors.map((f) => f.dummies).join(" + ")} = ${ep04Params}: the intercept, plus one fewer than the number of levels for each factor.`,
      run: async (ctx) => {
        ep04d2State.group.replaceChildren();
        await formulaBuild(ctx, ep04d2State.sum, ep04SumIds, { each: 220 });
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 6 */

const ep04s6State = { tiny: null, etas: [], grid: null };
const ep04TinyRows = [["older, standard", 0, 0], ["older, sports", 0, 1], ["young, standard", 1, 0], ["young, sports", 1, 1]];
const ep04Eta = (a, b) => Math.round((ep04TinyBeta.base + a * ep04TinyBeta.young + b * ep04TinyBeta.sports) * 1000) / 1000;
const ep04Short = { intercept: "1", "driver_age=18-24": "18-24", "driver_age=40-59": "40-59", "driver_age=60+": "60+", "body=hatchback": "hatch", "body=suv": "SUV", "body=sports": "sports", "location=metro": "metro", "location=rural": "rural", "vehicle_age=0-2": "0-2", "vehicle_age=8+": "8+", "value_band=under_15k": "<€15k", "value_band=over_40k": ">€40k" };

function ep04s6Setup(ctx) {
  const t = motorTable(ctx, ctx.root, {
    x: 300, y: 170, widths: [340, 170, 170, 170, 200], rowHeight: 64, size: 32,
    header: ["Cell", "1", "young", "sports", "η"],
    rows: ep04TinyRows.map(([name, a, b]) => [name, "1", String(a), String(b), motorDec(ep04Eta(a, b), 3)]),
    tones: [null, "premium", "model", "model", "model"],
  });
  ep04s6State.tiny = t.group;
  ep04s6State.etas = t.cells.slice(1).map((row) => row[4]);
  for (const n of ep04s6State.etas) n.style.opacity = "0";
  const g = ctx.el("g", {});
  const x0 = 300;
  const w = 88;
  const groups = [["", 0, 1], ["age", 1, 3], ["body", 4, 3], ["location", 7, 2], ["vehicle age", 9, 2], ["value", 11, 2]];
  for (const [label, from, n] of groups) {
    if (label) {
      ctx.el("line", { x1: x0 + from * w + 6, y1: 236, x2: x0 + (from + n) * w - 6, y2: 236, style: "stroke: rgba(251,241,220,0.5); stroke-width: 2" }, g);
      sceneText(ctx, g, label, x0 + (from + n / 2) * w, 224, { anchor: "middle", cls: "scene-small" });
    }
  }
  ep04Design.columns.forEach((c, j) => sceneText(ctx, g, ep04Short[c] || c, x0 + j * w + w / 2, 274, { anchor: "middle", cls: "scene-small", tone: j ? "model" : "premium" }));
  ep04Design.rows.forEach((row, r) => {
    const y = 320 + r * 80;
    sceneText(ctx, g, row.name, x0 - 20, y + 10, { anchor: "end", tone: r === 0 ? "claims" : undefined });
    row.x.forEach((v, j) => {
      ctx.el("rect", { x: x0 + j * w + 6, y: y - 28, width: w - 12, height: 56, rx: 8, style: v ? `fill: var(--tone-${j ? "model" : "premium"}); fill-opacity: 0.85` : "fill: rgba(255,255,255,0.06)" }, g);
      const digit = sceneText(ctx, g, String(v), x0 + j * w + w / 2, y + 10, { anchor: "middle", tone: v ? undefined : "muted" });
      if (v) digit.style.fill = "#0F4A3C";
    });
  });
  g.style.opacity = "0";
  ep04s6State.grid = g;
}

export const ep04Scene6 = {
  id: "ep04-s6",
  title: "The design matrix",
  kind: "film",
  setup: ep04s6Setup,
  beats: [
    {
      caption: "Write each row of data as its dummies, 0s and 1s, after a column of 1s for the intercept. Stack the rows and you have the design matrix.",
      more: {
        title: "The Tiny Motor Book as a design matrix",
        text: [
          "The Tiny Motor Book has two factors with two levels each. The base levels are older drivers and standard cars (the levels with the most exposure), so each factor needs one dummy: young? and sports?.",
          "Each of the four cells becomes a row: 1 for the intercept, then 1 or 0 for young, then 1 or 0 for sports. Older drivers in standard cars are all base, so their row is 1, 0, 0.",
          "A matrix is just a table of numbers. The design matrix is the table the model works from: one row per cell or policy, one column per coefficient.",
        ],
      },
      run: (ctx) => ctx.animate(ep04s6State.tiny, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 }),
    },
    {
      caption: `A row's η adds the coefficients wherever it has a 1. Young drivers in sports cars: ${motorDec(ep04TinyBeta.base, 3)} + ${motorDec(ep04TinyBeta.young, 3)} + ${motorDec(ep04TinyBeta.sports, 3)} = ${motorDec(ep04Eta(1, 1), 3)}.`,
      more: {
        title: "Each row's η, step by step",
        text: [
          `The Tiny Motor Book's fitted coefficients are β0 = ${motorDec(ep04TinyBeta.base, 3)} (intercept), ${motorDec(ep04TinyBeta.young, 3)} (young) and ${motorDec(ep04TinyBeta.sports, 3)} (sports). How they were found comes at the Balance Scales.`,
          `η = 1 × β0 + (young) × ${motorDec(ep04TinyBeta.young, 3)} + (sports) × ${motorDec(ep04TinyBeta.sports, 3)}.`,
          `Older, standard: ${motorDec(ep04Eta(0, 0), 3)}. Older, sports: ${motorDec(ep04TinyBeta.base, 3)} + ${motorDec(ep04TinyBeta.sports, 3)} = ${motorDec(ep04Eta(0, 1), 3)}. Young, standard: ${motorDec(ep04TinyBeta.base, 3)} + ${motorDec(ep04TinyBeta.young, 3)} = ${motorDec(ep04Eta(1, 0), 3)}. Young, sports: all three, ${motorDec(ep04Eta(1, 1), 3)}.`,
        ],
      },
      run: async (ctx) => {
        for (const n of ep04s6State.etas) await sceneFadeIn(ctx, n, 300);
      },
    },
    {
      caption: `In the Small Motor Book each row has ${ep04Design.columns.length} columns. Rohan's row has a 1 for the intercept, for age 18-24, for sports and for metro; everything else is 0.`,
      more: {
        title: "Reading Rohan's row",
        text: [
          "Rohan is 22 (age band 18-24), drives a sports car, lives in a metro area, and his car is four years old (3-7) and worth €24,000 (€15k–40k).",
          "His vehicle age and value are base levels, so those columns are all 0. Only the intercept, 18-24, sports and metro are 1.",
          "So his η will be β0 plus three coefficients: the young-driver one, the sports one and the metro one. The two other rows show policies with different levels lit up.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep04s6State.tiny, 400);
        await sceneFadeIn(ctx, ep04s6State.grid, 700);
      },
    },
  ],
};
