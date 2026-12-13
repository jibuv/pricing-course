/**
 * scenes_e.js — episode 4, scenes 8–9: the Tiny Motor Book's coefficients
 * become a base rate and relativities, and the tariff fills itself in; then a
 * continuous factor on the log scale, a power law from ln(value), the variance
 * function, and the three parts once more.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable, motorGrid, motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { ep04Machine, ep04Spin } from "./ep04_world.js";

const ep04TFit = bibleFigures.tiny.fit;
const ep04Tariff = bibleFigures.ep04.tiny_tariff;
const ep04Cont = bibleFigures.ep04.continuous;
const ep04Var = bibleFigures.ep04.spread;

/* ------------------------------------------------------------ scene 8 */

const ep04s8State = { table: null, rels: [], grid: null, cells: [], eta: null };
const ep04s8Rows = [["Intercept", "base"], ["Young driver", "young"], ["Sports car", "sports"]];

function ep04s8Setup(ctx) {
  const t = motorTable(ctx, ctx.root, {
    x: 300, y: 140, widths: [300, 200, 220, 280], rowHeight: 58, size: 30,
    header: ["Coefficient for", "β", "e^β", "Meaning"],
    rows: ep04s8Rows.map(([label, key]) => [label, motorDec(ep04TFit.beta[key], 3), motorDec(ep04TFit.relativities[key], key === "base" ? 4 : 3), key === "base" ? "base rate" : "relativity"]),
    tones: [null, "model", "premium", "premium"],
  });
  ep04s8State.table = t.group;
  ep04s8State.rels = t.cells.slice(1).map((row) => [row[2], row[3]]);
  for (const pair of ep04s8State.rels) for (const n of pair) n.style.opacity = "0";
  for (const row of t.rows.slice(1)) row.style.opacity = "0";
  ep04s8State.rows = t.rows.slice(1);
  ep04s8State.grid = motorGrid(ctx, ctx.root, { x: 260, y: 400, cell: [300, 110], gap: 14 });
  const R = ep04TFit.relativities;
  const C = ep04Tariff.cells;
  const texts = [
    [0, 0, motorDec(C.older_standard, 4), "base"],
    [0, 1, motorDec(C.older_sports, 4), `${motorDec(R.base, 4)} × ${motorDec(R.sports, 3)}`],
    [1, 0, motorDec(C.young_standard, 4), `${motorDec(R.base, 4)} × ${motorDec(R.young, 3)}`],
    [1, 1, motorDec(C.young_sports, 4), `× ${motorDec(R.young, 3)} × ${motorDec(R.sports, 3)}`],
  ];
  ep04s8State.cells = texts.map(([a, b, v, how]) => {
    const lines = ep04s8State.grid.fill(a, b, [v, how], "premium");
    for (const n of lines) n.style.opacity = "0";
    return lines;
  });
  ep04s8State.grid.group.style.opacity = "0";
  const e = ctx.el("g", {});
  sceneText(ctx, e, "Or from η:", 1240, 450, { cls: "scene-small" });
  sceneText(ctx, e, `${motorDec(ep04TFit.beta.base, 3)} + ${motorDec(ep04TFit.beta.young, 3)}`, 1240, 500, { tone: "model" });
  sceneText(ctx, e, `+ ${motorDec(ep04TFit.beta.sports, 3)} = ${motorDec(ep04Tariff.eta_young_sports, 3)}`, 1240, 545, { tone: "model" });
  sceneText(ctx, e, `e^${motorDec(ep04Tariff.eta_young_sports, 3)} = ${motorDec(ep04Tariff.e_eta, 3)}`, 1240, 600, { tone: "premium" });
  e.style.opacity = "0";
  ep04s8State.eta = e;
}

export const ep04Scene8 = {
  id: "ep04-s8",
  title: "From coefficients to a tariff",
  kind: "film",
  setup: ep04s8Setup,
  beats: [
    {
      caption: `Back to the Tiny Motor Book's model. Its three coefficients: ${motorDec(ep04TFit.beta.base, 3)} for the intercept, ${motorDec(ep04TFit.beta.young, 3)} for young drivers and ${motorDec(ep04TFit.beta.sports, 3)} for sports cars.`,
      run: async (ctx) => {
        for (const r of ep04s8State.rows) await sceneFadeIn(ctx, r, 300);
      },
    },
    {
      caption: `Raise e to each. e^${motorDec(ep04TFit.beta.base, 3)} = ${motorDec(ep04TFit.relativities.base, 4)} claims per car-year: the base rate. e^${motorDec(ep04TFit.beta.young, 3)} = ${motorDec(ep04TFit.relativities.young, 3)} and e^${motorDec(ep04TFit.beta.sports, 3)} = ${motorDec(ep04TFit.relativities.sports, 3)} are relativities.`,
      more: {
        title: "The base rate and the relativities",
        text: [
          `The base rate is the prediction for a policy at the base level of every factor: here an older driver in a standard car. e^${motorDec(ep04TFit.beta.base, 3)} = 1 ÷ e^${motorDec(-ep04TFit.beta.base, 3)} = 1 ÷ ${motorDec(Math.exp(-ep04TFit.beta.base), 2)} = ${motorDec(ep04TFit.relativities.base, 4)} claims per car-year.`,
          `Young drivers: e^${motorDec(ep04TFit.beta.young, 3)} = ${motorDec(ep04TFit.relativities.young, 3)}, so ${motorDec((ep04TFit.relativities.young - 1) * 100, 1)}% more claims than older drivers in the same kind of car. Sports cars: e^${motorDec(ep04TFit.beta.sports, 3)} = ${motorDec(ep04TFit.relativities.sports, 3)}, ${motorDec((ep04TFit.relativities.sports - 1) * 100, 1)}% more than standard cars.`,
          "How the model chose these coefficients is the work of the Balance Scales. Here we only read them.",
        ],
      },
      run: async (ctx) => {
        for (const pair of ep04s8State.rels) for (const n of pair) await sceneFadeIn(ctx, n, 250);
      },
    },
    {
      caption: `The tariff fills itself in. Base ${motorDec(ep04TFit.relativities.base, 4)}; sports ${motorDec(ep04Tariff.cells.older_sports, 4)}; young ${motorDec(ep04Tariff.cells.young_standard, 4)}; both: ${motorDec(ep04TFit.relativities.base, 4)} × ${motorDec(ep04TFit.relativities.young, 3)} × ${motorDec(ep04TFit.relativities.sports, 3)} = ${motorDec(ep04Tariff.cells.young_sports, 4)}.`,
      more: {
        title: "Four cells from three numbers",
        text: (() => {
          const R = ep04TFit.relativities;
          const C = ep04Tariff.cells;
          return [
            `Older, standard: the base, ${motorDec(R.base, 4)}. Older, sports: ${motorDec(R.base, 4)} × ${motorDec(R.sports, 3)} = ${motorDec(C.older_sports, 4)}. Young, standard: ${motorDec(R.base, 4)} × ${motorDec(R.young, 3)} = ${motorDec(C.young_standard, 4)}.`,
            `Young, sports: ${motorDec(R.base, 4)} × ${motorDec(R.young, 3)} = ${motorDec(R.base * R.young, 4)}, then × ${motorDec(R.sports, 3)} = ${motorDec(C.young_sports, 4)} claims per car-year.`,
            `Three numbers price all four cells. With five factors, ${bibleFigures.ep04.dummies.parameters} coefficients price every one of the Small Motor Book's hundreds of combinations.`,
          ];
        })(),
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep04s8State.grid.group, 400);
        for (const lines of ep04s8State.cells) for (const n of lines) await sceneFadeIn(ctx, n, 200);
      },
    },
    {
      caption: `Or add first: η = ${motorDec(ep04Tariff.eta_young_sports, 3)}, and e^${motorDec(ep04Tariff.eta_young_sports, 3)} = ${motorDec(ep04Tariff.e_eta, 3)}. Add the coefficients then take e, or take e then multiply: the log link guarantees the same answer.`,
      run: (ctx) => sceneFadeIn(ctx, ep04s8State.eta, 500),
    },
  ],
};

/* ------------------------------------------------------------ scene 9 */

const ep04s9State = { steps: [], power: null, spread: null, recap: null, machine: null };
const ep04Ages = Array.from({ length: ep04Cont.years + 1 }, (_, k) => Math.round(ep04Cont.per_year ** k * 1000) / 1000);

function ep04s9Setup(ctx) {
  ep04s9State.steps = ep04Ages.map((v, k) => {
    const g = ctx.el("g", {});
    const h = v * 300;
    ctx.el("rect", { x: 130 + k * 120, y: 520 - h, width: 80, height: h, rx: 8, style: "fill: var(--tone-claims)" }, g);
    sceneText(ctx, g, k ? `× ${motorDec(v, 3)}` : "× 1", 170 + k * 120, 505 - h, { anchor: "middle", cls: "scene-small" });
    sceneText(ctx, g, `${k}`, 170 + k * 120, 556, { anchor: "middle", cls: "scene-small" });
    g.style.opacity = "0";
    return g;
  });
  const lab = sceneText(ctx, ctx.root, "Extra years of vehicle age", 410, 600, { anchor: "middle", cls: "scene-small" });
  ep04s9State.steps.push(lab);
  lab.style.opacity = "0";
  const p = ctx.el("g", {});
  const ax = motorAxes(ctx, p, {
    x: 920, y: 540, width: 560, height: 360, xmin: 0, xmax: 60000, ymin: 0, ymax: 2,
    xticks: [20000, 40000, 60000].map((v) => ({ v, t: motorEur(v) })), yticks: [0, 1, 2].map((v) => ({ v, t: `× ${v}` })),
    xlabel: "Car value", ylabel: "Severity relative to €20,000",
  });
  const pts = [];
  for (let v = 2000; v <= 60000; v += 2000) pts.push([ax.sx(v), ax.sy((v / ep04Cont.low) ** ep04Cont.value_beta)]);
  motorPolyline(ctx, p, pts, "cost");
  for (const [v, r] of [[ep04Cont.low, 1], [ep04Cont.high, ep04Cont.power]]) {
    ctx.el("circle", { cx: ax.sx(v), cy: ax.sy(r), r: 10, style: "fill: var(--tone-prompt)" }, p);
    sceneText(ctx, p, `× ${motorDec(r, 3)}`, ax.sx(v) + 14, ax.sy(r) + 34, { cls: "scene-small", tone: "prompt" });
  }
  p.style.opacity = "0";
  ep04s9State.power = p;
  const s = ctx.el("g", {});
  const rows = [
    ["Poisson", "V(μ) = μ", `μ = ${motorDec(ep04Var.poisson[0].mu, 2)} → Var ${motorDec(ep04Var.poisson[0].var, 2)};  μ = ${motorDec(ep04Var.poisson[1].mu, 2)} → Var ${motorDec(ep04Var.poisson[1].var, 2)}`, "claims"],
    ["Gamma", "V(μ) = μ²", `φ = ${motorDec(ep04Var.phi, 2)}: μ = ${motorEur(ep04Var.small_mean)} → spread ${motorEur(ep04Var.small_sd)};  μ = ${motorEur(ep04Var.big_mean)} → ${motorEur(ep04Var.big_sd)}`, "cost"],
  ];
  sceneText(ctx, s, "Var = φ × V(μ)", 800, 170, { anchor: "middle", size: 56, tone: "model" });
  rows.forEach(([name, v, ex, tone], i) => {
    const y = 290 + i * 150;
    sceneText(ctx, s, name, 160, y, { size: 36, tone });
    sceneText(ctx, s, v, 440, y, { size: 36, tone: "model" });
    sceneText(ctx, s, ex, 160, y + 56, { size: 28 });
  });
  s.style.opacity = "0";
  ep04s9State.spread = s;
  const r = ctx.el("g", {});
  ep04s9State.machine = ep04Machine(ctx, r, 625, 330, { label: "A GLM", scale: 1.25 });
  [["1 · Distribution", 260], ["2 · Linear predictor η", 800], ["3 · Link: μ = e^η", 1340]].forEach(([t, x]) => sceneText(ctx, r, t, x, 580, { anchor: "middle", tone: "premium", size: 34 }));
  ep04s9State.sign = sceneText(ctx, r, "Next station: the Balance Scales →", 800, 660, { anchor: "middle", tone: "prompt", size: 30 });
  ep04s9State.sign.style.opacity = "0";
  r.style.opacity = "0";
  ep04s9State.recap = r;
}

export const ep04Scene9 = {
  id: "ep04-s9",
  title: "Numbers, spread, and the three parts again",
  kind: "film",
  setup: ep04s9Setup,
  beats: [
    {
      caption: `A factor can be a number, like vehicle age in years. With β = ${motorNum(ep04Cont.beta, 2)} per year, e^(βx) multiplies the frequency by e^${motorNum(ep04Cont.beta, 2)} = ${motorDec(ep04Cont.per_year, 3)} for each extra year.`,
      more: {
        title: "A continuous factor on the log scale",
        text: [
          `If x is a number, its part of η is βx. Under the log link it contributes e^(βx) to the price. One more year adds β = ${motorNum(ep04Cont.beta, 2)} to η, so it multiplies μ by e^${motorNum(ep04Cont.beta, 2)} = ${motorDec(ep04Cont.per_year, 3)}: about ${motorDec((1 - ep04Cont.per_year) * 100, 1)}% fewer claims per extra year.`,
          `Year by year: ${ep04Ages.map((v) => motorDec(v, 3)).join(", ")}. Each bar is the one before × ${motorDec(ep04Cont.per_year, 3)}.`,
          "The β here is invented for illustration.",
        ],
      },
      run: async (ctx) => {
        for (const g of ep04s9State.steps) await sceneFadeIn(ctx, g, 250);
      },
    },
    {
      caption: `Use ln(value) as x instead, and e^(β ln value) = value^β: a power law. With β = ${motorDec(ep04Cont.value_beta, 1)}, doubling a car's value multiplies severity by ${ep04Cont.ratio}^${motorDec(ep04Cont.value_beta, 1)} = ${motorDec(ep04Cont.power, 3)}.`,
      more: {
        title: "Why ln(value) gives a power law",
        text: [
          "Because e and ln undo each other, e^(ln v) = v. And β ln v = ln(v^β) by the power rule for logarithms. So e^(β ln v) = e^(ln v^β) = v^β.",
          `A car worth ${motorEur(ep04Cont.high)} against one worth ${motorEur(ep04Cont.low)}: (${motorNum(ep04Cont.high)} ÷ ${motorNum(ep04Cont.low)})^${motorDec(ep04Cont.value_beta, 1)} = ${ep04Cont.ratio}^${motorDec(ep04Cont.value_beta, 1)} = ${motorDec(ep04Cont.power, 3)}. Its claims cost about ${motorDec((ep04Cont.power - 1) * 100, 1)}% more, not double. The β is invented for illustration.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep04s9State.power, 600),
    },
    {
      caption: "Last, the variance function V(μ) says how the spread grows with the average: Var = φV(μ). Poisson: V(μ) = μ. Gamma: V(μ) = μ², so double the mean, double the spread.",
      more: {
        title: "The variance function",
        text: [
          `Poisson: Var = μ (φ = 1). A frequency of ${motorDec(ep04Var.poisson[0].mu, 2)} has variance ${motorDec(ep04Var.poisson[0].var, 2)}; ${motorDec(ep04Var.poisson[1].mu, 2)} has ${motorDec(ep04Var.poisson[1].var, 2)}.`,
          `Gamma: Var = φμ², with φ the dispersion parameter. With φ = ${motorDec(ep04Var.phi, 2)}: μ = ${motorEur(ep04Var.small_mean)} gives Var = ${motorDec(ep04Var.phi, 2)} × ${motorNum(ep04Var.small_mean)}² = ${motorNum(ep04Var.small_var)}, a standard deviation of √${motorNum(ep04Var.small_var)} = ${motorEur(ep04Var.small_sd)}. μ = ${motorEur(ep04Var.big_mean)} gives ${motorNum(ep04Var.big_var)}, so ${motorEur(ep04Var.big_sd)}.`,
          "This is how a GLM knows that big claims are naturally noisier, the very thing a straight line by least squares ignored.",
        ],
      },
      run: async (ctx) => {
        for (const g of ep04s9State.steps) await sceneFadeOut(ctx, g, 150);
        await sceneFadeOut(ctx, ep04s9State.power, 300);
        await sceneFadeIn(ctx, ep04s9State.spread, 600);
      },
    },
    {
      caption: "So a GLM is a distribution, a linear predictor and a link. With the log link its coefficients become relativities that multiply into a tariff.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep04s9State.spread, 300);
        await sceneFadeIn(ctx, ep04s9State.recap, 500);
        await ep04Spin(ctx, ep04s9State.machine.gears, 1200);
      },
    },
    {
      caption: "One question is left: how does the model choose its coefficients? The answer waits at the Balance Scales.",
      run: async (ctx) => {
        await ep04Spin(ctx, ep04s9State.machine.gears, 900);
        await sceneFadeIn(ctx, ep04s9State.sign, 500);
      },
    },
  ],
};
