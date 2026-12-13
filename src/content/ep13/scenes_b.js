/**
 * scenes_b.js — episode 13, decision 1 and scene 3: the learner mixes the
 * sports car's two relativities; then the whole table of mixed relativities,
 * a factor whose two effects nearly cancel, factors in only one model, and
 * the same table drawn as coefficients laid end to end on the log scale.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorEur, motorDec } from "../shared/motor_format.js";
import { motorCar } from "../shared/motor_objects.js";
import { ep13Comb, ep13Names, ep13Rel, ep13Choose } from "./ep13_world.js";

const ep13Sp = ep13Comb.rows["body=sports"];
const ep13Old = ep13Comb.rows["vehicle_age=8+"];
const ep13Yg = ep13Comb.rows["driver_age=18-24"];
const ep13Val = ep13Comb.rows["value_band=over_40k"];

/* --------------------------------------------------------- decision 1 */

const ep13d1State = { group: null, answer: null };
const ep13d1Options = [
  { id: "add", label: `Add them: ${ep13Rel(ep13Comb.wrong_add)}`, x: 100, y: 520, width: 450, height: 100 },
  { id: "mult", label: `Multiply: ${ep13Rel(ep13Sp.pure_premium)}`, x: 575, y: 520, width: 450, height: 100 },
  { id: "mean", label: `Average them: ${ep13Rel(ep13Comb.wrong_mean)}`, x: 1050, y: 520, width: 450, height: 100 },
];
const ep13d1Hints = {
  add: `Adding relativities counts the base twice: a base car would get 1 + 1 = 2. It is the coefficients (the logs) that add, not the relativities.`,
  mean: "An average would say a sports car costs less than its frequency alone suggests. More claims and dearer claims compound: each one scales the other.",
};

function ep13d1Setup(ctx) {
  motorCar(ctx, ctx.root, 800, 200, { body: "sports", tone: "claims", scale: 0.9 });
  sceneText(ctx, ctx.root, `Claims ${ep13Rel(ep13Sp.frequency)} times as often as a sedan`, 400, 300, { anchor: "middle", tone: "claims" });
  sceneText(ctx, ctx.root, `Each repair costs ${ep13Rel(ep13Sp.severity)} times as much`, 1200, 300, { anchor: "middle", tone: "cost" });
  ep13d1State.answer = ctx.el("g", {});
  sceneText(ctx, ep13d1State.answer, `${ep13Rel(ep13Sp.frequency)} × ${ep13Rel(ep13Sp.severity)} = ${ep13Rel(ep13Sp.pure_premium)}`, 800, 400, { anchor: "middle", size: 50, tone: "premium" });
  sceneText(ctx, ep13d1State.answer, `logs: ${motorDec(ep13Sp.ln_f, 4)} + ${motorDec(ep13Sp.ln_s, 4)} = ${motorDec(ep13Sp.ln_sum, 4)}, and e^${motorDec(ep13Sp.ln_sum, 4)} = ${ep13Rel(ep13Sp.exp_sum)}`, 800, 460, { anchor: "middle", tone: "model" });
  ep13d1State.answer.style.opacity = "0";
  ep13d1State.group = ctx.el("g", {});
}

export const ep13Decision1 = {
  id: "ep13-d1",
  title: "Mix the sports car",
  kind: "decision",
  setup: ep13d1Setup,
  beats: [
    {
      caption: `Your call. A sports car claims ${ep13Rel(ep13Sp.frequency)} times as often as the base sedan, and each repair costs ${ep13Rel(ep13Sp.severity)} times as much. What is its pure premium relativity?`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose how the two relativities mix.",
      run: (ctx) => ep13Choose(ctx, ep13d1State.group, { prompt: "Sports car pure premium relativity", options: ep13d1Options, answer: "mult", hints: ep13d1Hints, ms: 7000 }),
    },
    {
      caption: `Multiply: ${ep13Rel(ep13Sp.pure_premium)}. Or add the logs and undo: same answer. A sports car with base values otherwise costs ${motorEur(ep13Comb.base_pp, 2)} × ${ep13Rel(ep13Sp.pure_premium)} = ${motorEur(ep13Comb.sports_pp, 2)} a year.`,
      more: {
        title: "Why multiply, in plain numbers",
        text: [
          `Picture 1,000 sedans and 1,000 sports cars, both base in every other way. The sedans make 1,000 × ${motorDec(ep13Comb.base_frequency, 4)} claims a year. The sports cars make ${ep13Rel(ep13Sp.frequency)} times as many claims, and every one of them costs ${ep13Rel(ep13Sp.severity)} times as much.`,
          `So their total cost is ${ep13Rel(ep13Sp.frequency)} × ${ep13Rel(ep13Sp.severity)} = ${ep13Rel(ep13Sp.pure_premium)} times the sedans': each factor scales the other.`,
          `On the log scale: ln(${ep13Rel(ep13Sp.frequency)}) = ${motorDec(ep13Sp.ln_f, 4)}, ln(${ep13Rel(ep13Sp.severity)}) = ${motorDec(ep13Sp.ln_s, 4)}; the sum ${motorDec(ep13Sp.ln_sum, 4)} undoes to e^${motorDec(ep13Sp.ln_sum, 4)} = ${ep13Rel(ep13Sp.exp_sum)}.`,
          `In euros: ${motorDec(ep13Comb.base_pp, 2)} × ${ep13Rel(ep13Sp.pure_premium)} = ${motorDec(ep13Comb.sports_pp, 2)}.`,
        ],
      },
      run: async (ctx) => {
        ep13d1State.group.replaceChildren();
        await sceneFadeIn(ctx, ep13d1State.answer, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 3 */

const ep13s3Both = ["body=hatchback", "body=suv", "body=sports", "vehicle_age=0-2", "vehicle_age=8+"];
const ep13s3One = ["driver_age=18-24", "location=metro", "value_band=over_40k"];
const ep13s3State = { table: null, flag: null, logs: null };
const ep13s3RowH = 54;
const ep13s3Show = (key, which) => (which === "f" ? ep13Comb.rows[key].in_frequency : ep13Comb.rows[key].in_severity);

function ep13s3LogBars(ctx, parent, keys) {
  const zero = 1290;
  const scale = 300;
  sceneText(ctx, parent, "Log scale: β from frequency, then β from severity", zero, 84, { anchor: "middle", cls: "scene-small" });
  ctx.el("line", { x1: zero, y1: 100, x2: zero, y2: 110 + keys.length * ep13s3RowH, style: "stroke: rgba(251,241,220,0.5); stroke-width: 3" }, parent);
  keys.forEach((key, i) => {
    const r = ep13Comb.rows[key];
    const y = 136 + i * ep13s3RowH;
    const fx = zero + r.ln_f * scale;
    ctx.el("rect", { x: Math.min(zero, fx), y: y, width: Math.max(2, Math.abs(r.ln_f) * scale), height: 14, rx: 4, style: "fill: var(--tone-claims)" }, parent);
    const sx = fx + r.ln_s * scale;
    ctx.el("rect", { x: Math.min(fx, sx), y: y + 16, width: Math.max(2, Math.abs(r.ln_s) * scale), height: 14, rx: 4, style: "fill: var(--tone-cost)" }, parent);
    ctx.el("circle", { cx: sx, cy: y + 15, r: 9, style: "fill: var(--tone-premium)" }, parent);
  });
}

function ep13s3Setup(ctx) {
  const keys = [...ep13s3Both, ...ep13s3One];
  const dash = "× 1 (not in it)";
  ep13s3State.table = motorTable(ctx, ctx.root, {
    x: 70, y: 110, widths: [250, 230, 230, 230], rowHeight: ep13s3RowH, size: 26,
    header: ["Level", "Frequency", "Severity", "Pure premium"],
    rows: keys.map((k) => [ep13Names[k], ep13s3Show(k, "f") ? ep13Rel(ep13Comb.rows[k].frequency) : dash,
      ep13s3Show(k, "s") ? ep13Rel(ep13Comb.rows[k].severity) : dash, ep13Rel(ep13Comb.rows[k].pure_premium)]),
    tones: [null, "claims", "cost", "premium"],
  });
  ep13s3State.table.rows.slice(1).forEach((row) => { row.style.opacity = "0"; });
  ep13s3State.flag = ctx.el("rect", { x: 52, y: 110 + 5 * ep13s3RowH - ep13s3RowH + 14, width: 976, height: ep13s3RowH, rx: 10, style: "fill: none; stroke: var(--tone-sun); stroke-width: 4" });
  ep13s3State.flag.style.opacity = "0";
  ep13s3State.logs = ctx.el("g", {});
  ep13s3LogBars(ctx, ep13s3State.logs, keys);
  ep13s3State.logs.style.opacity = "0";
}

const ep13s3Flag = (ctx, row) => {
  ep13s3State.flag.setAttribute("y", String(110 + row * ep13s3RowH - ep13s3RowH + 14));
  return sceneFadeIn(ctx, ep13s3State.flag, 400);
};

export const ep13Scene3 = {
  id: "ep13-s3",
  title: "The mixed table",
  kind: "film",
  setup: ep13s3Setup,
  beats: [
    {
      caption: "Every level in both models, mixed the same way: frequency relativity × severity relativity. A hatchback claims less and costs less, so its pure premium falls twice.",
      more: `Hatchback: ${ep13Rel(ep13Comb.rows["body=hatchback"].frequency)} × ${ep13Rel(ep13Comb.rows["body=hatchback"].severity)} = ${ep13Rel(ep13Comb.rows["body=hatchback"].pure_premium)}. SUV: ${ep13Rel(ep13Comb.rows["body=suv"].frequency)} × ${ep13Rel(ep13Comb.rows["body=suv"].severity)} = ${ep13Rel(ep13Comb.rows["body=suv"].pure_premium)}. Sports car: ${ep13Rel(ep13Sp.frequency)} × ${ep13Rel(ep13Sp.severity)} = ${ep13Rel(ep13Sp.pure_premium)}. Car 0–2 years: ${ep13Rel(ep13Comb.rows["vehicle_age=0-2"].frequency)} × ${ep13Rel(ep13Comb.rows["vehicle_age=0-2"].severity)} = ${ep13Rel(ep13Comb.rows["vehicle_age=0-2"].pure_premium)}. Each product is worked from the rounded relativities shown.`,
      run: async (ctx) => {
        for (const row of ep13s3State.table.rows.slice(1, 6)) await sceneFadeIn(ctx, row, 200);
      },
    },
    {
      caption: `Look at cars 8+ years old: they claim more often (${ep13Rel(ep13Old.frequency)}) but repairs are cheaper (${ep13Rel(ep13Old.severity)}). Mixed, the pure premium is ${ep13Rel(ep13Old.pure_premium)}: below the base.`,
      more: {
        title: "Two effects pulling opposite ways",
        text: [
          `${ep13Rel(ep13Old.frequency)} × ${ep13Rel(ep13Old.severity)} = ${ep13Rel(ep13Old.pure_premium)}. The extra ${Math.round((ep13Old.frequency - 1) * 1000) / 10}% in claims is outweighed by repairs that are ${Math.round((1 - ep13Old.severity) * 1000) / 10}% cheaper.`,
          "A pure premium model alone would show only the net figure, close to 1, and you might think vehicle age hardly matters. The two separate models show it matters twice, in opposite directions: older cars crash a little more, and are cheaper to fix.",
        ],
      },
      run: (ctx) => ep13s3Flag(ctx, 5),
    },
    {
      caption: `A factor missing from one model counts as × 1 there. Drivers 18–24 claim ${ep13Rel(ep13Yg.frequency)} times as often, with ordinary repair costs: ${ep13Rel(ep13Yg.pure_premium)}. Value over €40k works the other way.`,
      more: {
        title: "Why × 1",
        text: [
          "The severity model has no driver-age factor: in this book, who drives does not change what a repair costs, so every age gets the base repair cost. A base level is × 1.",
          `So drivers 18–24: ${ep13Rel(ep13Yg.frequency)} × 1 = ${ep13Rel(ep13Yg.pure_premium)}. Metro: ${ep13Rel(ep13Comb.rows["location=metro"].frequency)} × 1 = ${ep13Rel(ep13Comb.rows["location=metro"].pure_premium)}.`,
          `Value band is the reverse: dearer cars do not crash more often, but cost more to fix. Over €40k: 1 × ${ep13Rel(ep13Val.severity)} = ${ep13Rel(ep13Val.pure_premium)}. On the log scale a missing factor adds 0.`,
        ],
      },
      run: async (ctx) => {
        ep13s3State.flag.style.opacity = "0";
        for (const row of ep13s3State.table.rows.slice(6)) await sceneFadeIn(ctx, row, 200);
      },
    },
    {
      caption: "The same table on the log scale: each frequency coefficient (red), then the severity one added on (yellow), lands on the pure premium coefficient (green dot).",
      more: `Cars 8+ years: +${motorDec(ep13Old.ln_f, 4)} from frequency, then ${motorDec(ep13Old.ln_s, 4)} from severity, landing at ${motorDec(ep13Old.ln_sum, 4)}; e^${motorDec(ep13Old.ln_sum, 4)} = ${ep13Rel(ep13Old.exp_sum)}. Sports cars: ${motorDec(ep13Sp.ln_f, 4)} + ${motorDec(ep13Sp.ln_s, 4)} = ${motorDec(ep13Sp.ln_sum, 4)}, the longest bar. Bars to the right of the line raise the cost; bars to the left lower it.`,
      run: (ctx) => sceneFadeIn(ctx, ep13s3State.logs, 600),
    },
  ],
};
