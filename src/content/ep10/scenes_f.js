/**
 * scenes_f.js — episode 10, decision 3 and scene 9: a model padded with a
 * meaningless factor wins on training data and loses on test data; the
 * learner picks the model to put into the tariff. Then out-of-time
 * validation, and the full inspection checklist ticked off.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorDec, motorNum } from "../shared/motor_format.js";
import { ep10Sm } from "./ep10_world.js";

const ep10f9M = ep10Sm.models;
const ep10f9Rows = [["current", "Current tariff (driver age)"], ["new", "Frequency Street model"], ["overfit", "Model + policy-number digit"]];

/* --------------------------------------------------------- decision 3 */

const ep10d3State = { table: null, group: null, ring: null };
const ep10d3Options = [
  { id: "current", label: "Current tariff", x: 170, y: 540, width: 400, height: 90 },
  { id: "new", label: "Frequency Street model", x: 600, y: 540, width: 400, height: 90 },
  { id: "overfit", label: "Model + digit", x: 1030, y: 540, width: 400, height: 90 },
];
const ep10d3Hints = {
  current: `Its test deviance, ${motorNum(ep10f9M.current.test_deviance, 1)}, is the worst of the three, and its test Gini only ${motorDec(ep10f9M.current.test_gini, 3)}: it misses location, body and vehicle age.`,
  overfit: `It wins only on the data it was fitted to. On unseen policies its deviance is ${motorDec(ep10f9M.overfit.test_deviance_change, 1)} worse and its Gini lower: it learned noise.`,
};

function ep10d3Setup(ctx) {
  ep10d3State.table = motorTable(ctx, ctx.root, {
    x: 150, y: 170, widths: [470, 180, 280, 250, 160], rowHeight: 70, size: 28,
    header: ["Model", "Parameters", "Training deviance", "Test deviance", "Test Gini"],
    rows: ep10f9Rows.map(([key, label]) => {
      const m = ep10f9M[key];
      return [label, String(m.params), motorNum(m.train_deviance, 1), motorNum(m.test_deviance, 1), motorDec(m.test_gini, 3)];
    }),
    tones: [null, null, "exposure", "cost", "model"],
  });
  for (const row of ep10d3State.table.cells.slice(1)) for (const c of row.slice(3)) c.style.opacity = "0";
  for (const c of ep10d3State.table.cells[0].slice(3)) c.style.opacity = "0";
  ep10d3State.table.rows[3].style.opacity = "0";
  ep10d3State.group = ctx.el("g", {});
  ep10d3State.ring = ctx.el("rect", { x: 130, y: 256, width: 1380, height: 66, rx: 14, style: "fill: none; stroke: var(--tone-right); stroke-width: 4; opacity: 0" });
}

export const ep10Decision3 = {
  id: "ep10-d3",
  title: "Which model goes into the tariff?",
  kind: "decision",
  setup: ep10d3Setup,
  beats: [
    {
      caption: `A colleague adds a factor: the second-last digit of the policy number. It means nothing, but brings ${ep10f9M.overfit.params - ep10f9M.new.params} more parameters, and training deviance falls by ${motorDec(-ep10f9M.overfit.train_deviance_change, 1)}.`,
      more: {
        title: "Why training deviance always falls",
        text: [
          "Adding a parameter can never make the fit to the training data worse: at worst the fitting sets it to zero (a relativity of 1). Any chance pattern in the training data, however meaningless, gets used.",
          `Policy numbers are handed out in order, so their digits carry no information about risk. Yet the ${ep10f9M.overfit.params - ep10f9M.new.params} digit relativities lowered the training deviance from ${motorNum(ep10f9M.new.train_deviance, 1)} to ${motorNum(ep10f9M.overfit.train_deviance, 1)}, a fall of ${motorDec(-ep10f9M.overfit.train_deviance_change, 1)}, by fitting the training set's accidents.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep10d3State.table.rows[3], 600);
      },
    },
    {
      caption: `Now score all three on the ${motorNum(ep10Sm.split.test_policies)} test policies. Lower deviance is better; higher Gini is better.`,
      run: async (ctx) => {
        for (const c of ep10d3State.table.cells[0].slice(3)) await sceneFadeIn(ctx, c, 200);
        for (const row of ep10d3State.table.cells.slice(1)) for (const c of row.slice(3)) await sceneFadeIn(ctx, c, 200);
      },
    },
    {
      caption: "Your call. Which model would you put into the tariff?",
      run: async (ctx) => {
        for (;;) {
          ep10d3State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep10d3State.group, prompt: "Which model?", options: ep10d3Options, answer: "new" });
          if (chosen === "new") return;
          ctx.hint(ep10d3Hints[chosen], 6500);
          await ctx.wait(6500);
        }
      },
    },
    {
      caption: `The Frequency Street model: best on unseen data, test deviance ${motorNum(ep10f9M.new.test_deviance, 1)}. The digit model shows overfitting: fitting the training set's noise and paying for it on new drivers.`,
      more: {
        title: "Overfitting",
        text: [
          "Overfitting means a model has learned the accidents of its training data as if they were patterns. It looks better on the data it has seen and worse on data it has not.",
          `Here: the digit model's training deviance is ${motorDec(-ep10f9M.overfit.train_deviance_change, 1)} lower than the Frequency Street model's, but its test deviance is ${motorDec(ep10f9M.overfit.test_deviance_change, 1)} higher (${motorNum(ep10f9M.overfit.test_deviance, 1)} against ${motorNum(ep10f9M.new.test_deviance, 1)}), and its Gini falls from ${motorDec(ep10f9M.overfit.train_gini, 3)} on training data to ${motorDec(ep10f9M.overfit.test_gini, 3)} on test data.`,
          "The cure is the habit of this bay: judge every extra factor on data it was not fitted to, and keep only factors that pay their way there, or that make sense and pass the Test Track's tests.",
        ],
      },
      run: async (ctx) => {
        ep10d3State.group.replaceChildren();
        await ctx.animate(ep10d3State.ring, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
        ep10d3State.ring.style.opacity = "1";
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 9 */

const ep10s9State = { time: null, card: null, ticks: [] };
const ep10s9Lines = ["Residuals: a shapeless cloud, no corner patterns", "A/E near 1 on groups outside the model", "Pearson χ² ÷ degrees of freedom near 1", "Lift chart climbs; Gini on unseen data", "Validated out-of-sample and out-of-time"];

function ep10s9Setup(ctx) {
  const g = ctx.el("g", {});
  const years = ["Year 1", "Year 2", "Year 3", "Year 4"];
  years.forEach((y, i) => {
    const test = i === 3;
    ctx.el("rect", { x: 220 + i * 300, y: 250, width: 280, height: 110, rx: 14, style: `fill: var(--tone-${test ? "cost" : "exposure"}); opacity: ${test ? 0.85 : 0.55}` }, g);
    sceneText(ctx, g, y, 360 + i * 300, 318, { anchor: "middle", size: 34 }).style.fill = "#2a1414";
  });
  sceneText(ctx, g, "fit the model on these years", 650, 410, { anchor: "middle", tone: "exposure" });
  sceneText(ctx, g, "test on the latest", 1260, 410, { anchor: "middle", tone: "cost" });
  ctx.el("line", { x1: 220, y1: 210, x2: 1400, y2: 210, style: "stroke: rgba(251,241,220,0.5); stroke-width: 3" }, g);
  sceneText(ctx, g, "time →", 1400, 190, { anchor: "end", cls: "scene-small" });
  g.style.opacity = "0";
  ep10s9State.time = g;
  ep10s9State.card = motorCard(ctx, ctx.root, 330, 110, { width: 940, title: "The inspection, passed", tone: "right", size: 30, lines: ep10s9Lines });
  ep10s9State.card.group.style.opacity = "0";
  ep10s9State.ticks = ep10s9State.card.texts.map((t, i) => {
    const tick = sceneText(ctx, ep10s9State.card.group, "✓", 900, 42 + (i + 1) * 44, { anchor: "middle", tone: "right", size: 34 });
    tick.style.opacity = "0";
    return tick;
  });
}

export const ep10Scene9 = {
  id: "ep10-s9",
  title: "Out of time, and the checklist",
  kind: "film",
  setup: ep10s9Setup,
  beats: [
    {
      caption: "Out-of-time validation goes further: fit on earlier years, test on a later one. It checks that the model survives trend, new cars and changing customers.",
      more: {
        title: "Out-of-sample and out-of-time",
        text: [
          "An out-of-sample test set is drawn from the same years as the training data. It catches overfitting, but the test drivers lived through the same weather, the same repair prices and the same roads as the training drivers.",
          "An out-of-time test holds back the most recent period instead: fit on, say, three years, then score the model on the fourth. That also tests whether the patterns last: claims inflation and trend, new car models, a shift in who buys the policy.",
          "A model is used to price the future, so out-of-time is the more honest test. Teams often do both.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep10s9State.time, 700),
    },
    {
      caption: "The Small Motor Book covers a single year, so it cannot be split by time. Real books can, and pricing teams usually keep the latest year back.",
      run: (ctx) => ctx.animate(ep10s9State.time.querySelectorAll("rect")[3], [{ opacity: 0.85 }, { opacity: 0.3 }, { opacity: 0.85 }], { duration: 1200 }),
    },
    {
      caption: "The full inspection: residuals, A/E on groups outside the model, dispersion near 1, lift and Gini, all judged on data the model has never seen.",
      more: {
        title: "What the Inspection Bay found",
        text: [
          `Residuals and A/E both point at young drivers in sports cars (A/E ${motorDec(ep10Sm.ae.young_sports.a_over_e, 2)}). Dispersion is ${motorDec(ep10Sm.dispersion.ratio, 2)}, so Poisson holds.`,
          `On the test set the Frequency Street model sorts risks better than the driver-age-only tariff (Gini ${motorDec(ep10f9M.new.test_gini, 3)} against ${motorDec(ep10f9M.current.test_gini, 3)}), its lift chart climbs ${ep10Sm.lift_ratio}-fold, and a padded model that looked better on training data lost on unseen data.`,
          "One repair is still due: the missing young-sports factor. That is work for the Tuning Shop.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep10s9State.time, 300);
        await sceneFadeIn(ctx, ep10s9State.card.group, 400);
        for (const t of ep10s9State.ticks) await sceneFadeIn(ctx, t, 260);
      },
    },
  ],
};
