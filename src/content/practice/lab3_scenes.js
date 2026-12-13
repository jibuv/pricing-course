/**
 * lab3_scenes.js — Exercise 3, "Test the young-sports factor": the deviance of
 * the two-factor model cell by cell, the likelihood ratio test at 1×, and the
 * learner slides the book's size to find where the factor starts to count.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fVar, fFrac, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";

const lab3Dev = bibleFigures.ep09.deviance;
const lab3Rows = lab3Dev.rows;
const lab3Lr = bibleFigures.tiny.lr_test;
const lab3Cut = lab3Lr.x1.critical_5pct;
const lab3Names = ["Older, standard", "Older, sports", "Young, standard", "Young, sports"];
const lab3Twice = Math.round(2 * lab3Dev.sum_terms * 1000) / 1000;
const lab3D = lab3Lr.x1.deviance_drop;
const lab3Small = Math.ceil(lab3Cut / lab3D + 1e-9);
const lab3Os = lab3Rows[1];

/** The cells table: actual, fitted, and the deviance term once worked out. */
function lab3Table(ctx, withTerms) {
  const t = motorTable(ctx, ctx.root, {
    x: 290, y: 110, widths: [300, 170, 200, 350], rowHeight: 66, size: 28,
    header: ["Cell", "Actual y", "Fitted μ", "y ln(y/μ) − (y − μ)"],
    rows: lab3Rows.map((r, i) => [lab3Names[i], String(r.actual), motorNum(r.fitted, 2), withTerms ? motorDec(r.term, 3) : ""]),
    tones: [null, "claims", "model", "prompt"],
  });
  return t;
}

/* ------------------------------------------------------------ scene 1 */

const lab3s1State = { table: null, formula: null };
const lab3s1Ids = ["d", "eq", "two", "sum", "t1", "minus", "t2"];

function lab3s1Setup(ctx) {
  lab3s1State.table = lab3Table(ctx, false);
  lab3s1State.table.group.style.opacity = "0";
  lab3s1State.formula = formulaDraw(ctx, fRow([
    fText("deviance", { id: "d", tone: "prompt" }), fOp("=", { id: "eq" }), fNum("2", { id: "two" }), fOp("× Σ", { id: "sum" }),
    fRow([fVar("y", { tone: "claims" }), fText(" ln"), fParen(fFrac(fVar("y", { tone: "claims" }), fVar("μ", { tone: "model" })))], { id: "t1" }),
    fOp("−", { id: "minus" }), fParen(fRow([fVar("y", { tone: "claims" }), fOp("−"), fVar("μ", { tone: "model" })]), "(", { id: "t2" }),
  ]), { x: 800, y: 560, size: 40, align: "centre" });
  formulaHide(lab3s1State.formula, lab3s1Ids);
}

export const lab3Scene1 = {
  id: "lab3-s1",
  title: "Does young-sports earn a factor?",
  kind: "film",
  setup: lab3s1Setup,
  beats: [
    {
      caption: `Exercise 3. The two-factor model fits the Tiny Motor Book well, but young drivers in sports cars had ${lab3Rows[3].actual} claims against ${motorNum(lab3Rows[3].fitted, 2)} fitted.`,
      run: (ctx) => sceneFadeIn(ctx, lab3s1State.table.group, 600),
    },
    {
      caption: "Should that cell get a factor of its own? Measure the misfit first: the deviance adds up one term per cell.",
      more: {
        title: "Deviance, in plain words",
        text: [
          "The deviance measures how far a model's fitted claims μ sit from the actual claims y. For a Poisson model each cell adds y ln(y/μ) − (y − μ), and the total is doubled.",
          "Each term is zero when y = μ and grows as they drift apart, in either direction. The doubling puts the deviance on the chi-square scale used by the test.",
          "Deviance compares a model with the saturated model, the one with a separate number for every cell, which fits perfectly.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, lab3s1State.formula, lab3s1Ids, { each: 300 }),
    },
    {
      caption: "Give young-sports its own factor and the model has four numbers for four cells. It fits every cell exactly, so its deviance is 0.",
      more: "With base, young, sports and a young-sports factor, the model is saturated: every fitted value equals the actual count, so every term is zero. The drop in deviance from adding the factor is therefore the two-factor model's whole deviance.",
      run: (ctx) => ctx.wait(600),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const lab3d1State = { table: null, group: null, total: null };
const lab3d1Wrong = Math.round((lab3Os.y_ln + lab3Os.y_minus_mu) * 1000) / 1000;
const lab3d1Options = [
  { id: "sign", label: motorDec(lab3d1Wrong, 3), x: 260, y: 560, width: 340, height: 90 },
  { id: "half", label: motorDec(lab3Os.y_ln, 3), x: 630, y: 560, width: 340, height: 90 },
  { id: "right", label: motorDec(lab3Os.term, 3), x: 1000, y: 560, width: 340, height: 90 },
];
const lab3d1Hints = {
  sign: `y − μ = ${lab3Os.actual} − ${motorNum(lab3Os.fitted, 2)} = ${motorDec(lab3Os.y_minus_mu, 2)}, a negative number. Taking it away adds ${motorDec(-lab3Os.y_minus_mu, 2)}.`,
  half: "That is only y ln(y/μ). The term also takes away (y − μ).",
};

function lab3d1Setup(ctx) {
  lab3d1State.table = lab3Table(ctx, false);
  lab3d1State.group = ctx.el("g", {});
  lab3d1State.total = sceneText(ctx, ctx.root, "", 800, 470, { anchor: "middle", size: 36, tone: "prompt" });
}

export const lab3Decision1 = {
  id: "lab3-d1",
  title: "One cell by hand",
  kind: "decision",
  setup: lab3d1Setup,
  beats: [
    {
      caption: `Your call. Older drivers in sports cars: y = ${lab3Os.actual}, μ = ${motorNum(lab3Os.fitted, 2)}, and ${lab3Os.actual} × ln(${lab3Os.actual} ÷ ${motorNum(lab3Os.fitted, 2)}) = ${motorDec(lab3Os.y_ln, 3)}. What is this cell's term?`,
      run: async (ctx) => {
        for (;;) {
          lab3d1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: lab3d1State.group, prompt: "y ln(y/μ) − (y − μ)", options: lab3d1Options, answer: "right" });
          if (chosen === "right") return;
          ctx.hint(lab3d1Hints[chosen], 7000);
          await ctx.wait(7000);
        }
      },
    },
    {
      caption: `${motorDec(lab3Os.y_ln, 3)} − (${motorDec(lab3Os.y_minus_mu, 2)}) = ${motorDec(lab3Os.term, 3)}. The other cells work the same way. Add the four terms and double.`,
      more: {
        title: "All four terms",
        text: lab3Rows.map((r, i) => `${lab3Names[i]}: ${r.actual} × ln(${r.actual} ÷ ${motorNum(r.fitted, 2)}) = ${r.actual} × ${motorDec(r.ln, 5)} = ${motorDec(r.y_ln, 3)}; minus (${motorDec(r.y_minus_mu, 2)}) gives ${motorDec(r.term, 3)}.`).concat([
          `Sum: ${lab3Rows.map((r) => motorDec(r.term, 3)).join(" + ")} = ${motorDec(lab3Dev.sum_terms, 3)}. Deviance = 2 × ${motorDec(lab3Dev.sum_terms, 3)} = ${motorDec(lab3Twice, 3)}, about ${motorDec(lab3D, 2)}.`,
        ]),
      },
      run: async (ctx) => {
        lab3d1State.group.replaceChildren();
        lab3Rows.forEach((r, i) => { lab3d1State.table.cells[i + 1][3].textContent = motorDec(r.term, 3); });
        lab3d1State.total.textContent = `2 × (${lab3Rows.map((r) => motorDec(r.term, 3)).join(" + ")}) = 2 × ${motorDec(lab3Dev.sum_terms, 3)} = ${motorDec(lab3Twice, 3)}`;
        await sceneFadeIn(ctx, lab3d1State.total, 500);
      },
    },
  ],
};

/* ------------------------------------------------- the chi-square ruler */

const lab3Ax = { x0: 180, x1: 1420, max: 10, y: 400 };
const lab3At = (v) => lab3Ax.x0 + (Math.min(v, lab3Ax.max) / lab3Ax.max) * (lab3Ax.x1 - lab3Ax.x0);

/** A ruler from 0 to 10 with the 5% cut-off and a bar for the drop. */
function lab3Ruler(ctx) {
  const g = ctx.el("g", {});
  ctx.el("rect", { x: lab3At(lab3Cut), y: lab3Ax.y - 150, width: lab3At(lab3Ax.max) - lab3At(lab3Cut), height: 150, style: "fill: var(--tone-wrong); fill-opacity: 0.12" }, g);
  ctx.el("line", { x1: lab3Ax.x0, y1: lab3Ax.y, x2: lab3Ax.x1, y2: lab3Ax.y, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, g);
  for (let v = 0; v <= lab3Ax.max; v += 1) {
    ctx.el("line", { x1: lab3At(v), y1: lab3Ax.y - 8, x2: lab3At(v), y2: lab3Ax.y + 8, style: "stroke: rgba(251,241,220,0.6); stroke-width: 2" }, g);
    sceneText(ctx, g, String(v), lab3At(v), lab3Ax.y + 38, { anchor: "middle", cls: "scene-small" });
  }
  ctx.el("line", { x1: lab3At(lab3Cut), y1: lab3Ax.y - 160, x2: lab3At(lab3Cut), y2: lab3Ax.y, style: "stroke: var(--tone-wrong); stroke-width: 4; stroke-dasharray: 10 8" }, g);
  sceneText(ctx, g, `5% cut-off ${motorDec(lab3Cut, 2)}`, lab3At(lab3Cut) + 14, lab3Ax.y - 128, { tone: "wrong", size: 26 });
  sceneText(ctx, g, "Drop in deviance (chi-square, 1 degree of freedom)", lab3Ax.x0, lab3Ax.y + 84, { cls: "scene-small" });
  const bar = ctx.el("rect", { x: lab3Ax.x0, y: lab3Ax.y - 70, width: 4, height: 50, rx: 8, style: "fill: var(--tone-prompt)" }, g);
  const label = sceneText(ctx, g, "", lab3Ax.x0, lab3Ax.y - 86, { size: 28, tone: "prompt" });
  const set = (v, text) => {
    bar.setAttribute("width", Math.max(4, lab3At(v) - lab3Ax.x0));
    bar.style.fill = v > lab3Cut ? "var(--tone-right)" : "var(--tone-prompt)";
    label.textContent = text;
    label.setAttribute("x", lab3Ax.x0);
  };
  return { g, set };
}

/* ------------------------------------------------------------ scene 2 */

const lab3s2State = { ruler: null, note: null };

function lab3s2Setup(ctx) {
  lab3s2State.ruler = lab3Ruler(ctx);
  lab3s2State.ruler.set(0, "");
  lab3s2State.note = sceneText(ctx, ctx.root, "", 800, 600, { anchor: "middle", size: 32, tone: "prompt" });
}

export const lab3Scene2 = {
  id: "lab3-s2",
  title: "The test at 1×",
  kind: "film",
  setup: lab3s2Setup,
  beats: [
    {
      caption: `The likelihood ratio test: the drop in deviance is ${motorDec(lab3D, 2)}, and the bigger model adds 1 parameter, so 1 degree of freedom.`,
      run: async (ctx) => {
        lab3s2State.ruler.set(lab3D, `drop ${motorDec(lab3D, 2)}`);
        await ctx.wait(500);
      },
    },
    {
      caption: `Luck alone beats the chi-square cut-off ${motorDec(lab3Cut, 2)} only 5% of the time. ${motorDec(lab3D, 2)} is far below it: p = ${motorDec(lab3Lr.x1.p_value, 4)}.`,
      more: {
        title: "Reading the test",
        text: [
          `If young drivers in sports cars had no extra risk, the drop from adding their factor would follow a chi-square distribution with 1 degree of freedom. Such a drop exceeds ${motorDec(lab3Cut, 2)} only 5% of the time.`,
          `Our drop, ${motorDec(lab3D, 2)}, is well inside the range luck produces. The p-value, ${motorDec(lab3Lr.x1.p_value, 4)}, says a drop at least this big happens by chance about ${motorPct(lab3Lr.x1.p_value, 0)} of the time.`,
          "So at this size the Tiny Motor Book cannot tell a real young-sports effect from luck. Not shown is not the same as no effect.",
        ],
      },
      run: async (ctx) => {
        lab3s2State.note.textContent = `${motorDec(lab3D, 2)} < ${motorDec(lab3Cut, 2)}: keep the simpler model`;
        await sceneFadeIn(ctx, lab3s2State.note, 500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const lab3d2State = { ruler: null, group: null };
const lab3d2Text = (k) => `${k}× the data: ${k} × ${motorDec(lab3D, 2)} = ${motorDec(k * lab3D, 2)}`;

function lab3d2Setup(ctx) {
  lab3d2State.ruler = lab3Ruler(ctx);
  lab3d2State.ruler.set(lab3D, lab3d2Text(1));
  lab3d2State.group = ctx.el("g", {});
}

async function lab3d2Ask(ctx) {
  let value = 1;
  for (;;) {
    lab3d2State.group.replaceChildren();
    value = await ctx.ask({
      type: "slider", root: lab3d2State.group, prompt: "Size of the book", x1: 300, x2: 1300, y: 600,
      min: 1, max: 10, step: 1, value, target: lab3Small, tolerance: 0.1, stops: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      format: (v) => `${v}×`, onChange: (v) => lab3d2State.ruler.set(v * lab3D, lab3d2Text(v)),
    });
    lab3d2State.ruler.set(value * lab3D, lab3d2Text(value));
    if (Math.abs(value - lab3Small) < 0.1) return;
    ctx.hint(value * lab3D > lab3Cut ? `${motorDec(value * lab3D, 2)} passes, but a smaller book may pass too. Try one size down.` : `${motorDec(value * lab3D, 2)} is still below ${motorDec(lab3Cut, 2)}. Make the book bigger.`, 3000);
  }
}

export const lab3Decision2 = {
  id: "lab3-d2",
  title: "Ten times the data",
  kind: "decision",
  setup: lab3d2Setup,
  beats: [
    {
      caption: "Keep every cell's frequency, but multiply the drivers. Each deviance term grows in step with the book, so the drop does too.",
      more: "Every deviance term is y ln(y/μ) − (y − μ). Multiply y and μ by k: y ÷ μ does not change, so the term becomes k × y ln(y/μ) − k × (y − μ), exactly k times as big. The whole deviance, and so the drop, grows k times.",
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `Your turn. Slide to the smallest book in which the young-sports factor passes the test, beating ${motorDec(lab3Cut, 2)}.`,
      run: (ctx) => lab3d2Ask(ctx),
    },
    {
      caption: `${lab3Small}× is enough: ${motorDec(lab3Small * lab3D, 2)} beats ${motorDec(lab3Cut, 2)}. Fitted at 10× the data, the drop is ${motorDec(lab3Lr.x10.deviance_drop, 2)}, p = ${motorDec(lab3Lr.x10.p_value, 4)}: add the factor.`,
      more: {
        title: "Same pattern, more evidence",
        text: [
          `At ${lab3Small - 1}× the drop is ${lab3Small - 1} × ${motorDec(lab3D, 2)} = ${motorDec((lab3Small - 1) * lab3D, 2)}, still below ${motorDec(lab3Cut, 2)}. At ${lab3Small}× it is ${motorDec(lab3Small * lab3D, 2)}, just past it.`,
          `Refitting both models on ten times the data gives a drop of ${motorDec(lab3Lr.x10.deviance_drop, 2)} (close to 10 × ${motorDec(lab3D, 2)}; the refit keeps every decimal) and p = ${motorDec(lab3Lr.x10.p_value, 4)}: luck would produce it well under 1% of the time.`,
          "The frequencies never changed. Only the amount of evidence did. A small book can hide a real effect; a big book can show a tiny one.",
        ],
      },
      run: async (ctx) => {
        lab3d2State.group.replaceChildren();
        lab3d2State.ruler.set(lab3Lr.x10.deviance_drop, `10× the data, refitted: ${motorDec(lab3Lr.x10.deviance_drop, 2)}`);
        await ctx.wait(500);
      },
    },
  ],
};
