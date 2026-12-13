/**
 * scenes_f.js — episode 11, scene 7, scene 8 and decision 4: territory
 * smoothing (an area blended with its neighbours), regularisation (ridge with
 * a slider for λ, lasso dropping a factor, elastic net), and the learner picks
 * λ by cross-validation on the bodily-injury model.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorArrow } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fVar, fBigOp, fSup, fSub } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep11Fig, ep11F4, ep11RelBars, ep11Legend } from "./ep11_world.js";

const ep11Ter = ep11Fig.territory;
const ep11Reg = ep11Fig.regularisation;
const ep11RegNames = [["driver_age=18-24", "Driver 18-24"], ["driver_age=60+", "Driver 60+"], ["location=metro", "Metro"], ["location=rural", "Rural"]];

/* ------------------------------------------------------------ scene 7 */

const ep11s7State = { tiles: [], arrows: null, sym: null, nums: null };
const ep11SymIds = ["t-l", "t-eq", "t-f"];

function ep11s7Setup(ctx) {
  ep11s7State.tiles = ep11Ter.areas.map((a, i) => {
    const x = 190 + i * 250;
    const g = ctx.el("g", {});
    const shade = 0.2 + Math.min(0.75, (a.frequency - 0.04) / 0.1);
    const rect = ctx.el("rect", { x, y: 130, width: 220, height: 200, rx: 18, style: `fill: rgba(255,122,89,${shade.toFixed(2)}); stroke: ${a.area === "C" ? "var(--tone-paper)" : "rgba(251,241,220,0.35)"}; stroke-width: ${a.area === "C" ? 4 : 2}` }, g);
    sceneText(ctx, g, `Area ${a.area}`, x + 110, 180, { anchor: "middle", size: 34 });
    const freq = sceneText(ctx, g, ep11F4(a.frequency), x + 110, 245, { anchor: "middle", size: 40 });
    sceneText(ctx, g, `${motorNum(a.exposure)} car-years`, x + 110, 300, { anchor: "middle", cls: "scene-small", tone: "exposure" });
    g.style.opacity = "0";
    return { g, rect, freq, a };
  });
  ep11s7State.arrows = ctx.el("g", {});
  motorArrow(ctx, ep11s7State.arrows, 520, 380, 640, 380, "model");
  motorArrow(ctx, ep11s7State.arrows, 1020, 380, 900, 380, "model");
  sceneText(ctx, ep11s7State.arrows, "each neighbour counts ½", 770, 420, { anchor: "middle", cls: "scene-small", tone: "model" });
  ep11s7State.arrows.style.opacity = "0";
  ep11s7State.sym = formulaDraw(ctx, fRow([
    fSub(fText("smoothed"), fText("C"), { id: "t-l", tone: "model" }), fOp("=", { id: "t-eq" }),
    fFrac(fRow([fSub(fVar("N"), fText("C")), fOp("+"), fText("½"), fText("("), fSub(fVar("N"), fText("B")), fOp("+"), fSub(fVar("N"), fText("D")), fText(")")]),
      fRow([fSub(fVar("E"), fText("C")), fOp("+"), fText("½"), fText("("), fSub(fVar("E"), fText("B")), fOp("+"), fSub(fVar("E"), fText("D")), fText(")")]), { id: "t-f" }),
  ]), { x: 800, y: 560, size: 40, align: "centre" });
  formulaHide(ep11s7State.sym, ep11SymIds);
  const [b, c, d] = ep11Ter.areas.slice(1, 4);
  ep11s7State.nums = sceneText(ctx, ctx.root, `(${c.claims} + ½ × (${b.claims} + ${d.claims})) ÷ (${c.exposure} + ½ × (${motorNum(b.exposure)} + ${motorNum(d.exposure)})) = ${motorDec(c.top, 1)} ÷ ${motorNum(c.bottom)} = ${ep11F4(c.smoothed)}`, 800, 580, { anchor: "middle", size: 32, tone: "model" });
  ep11s7State.nums.style.opacity = "0";
}

export const ep11Scene7 = {
  id: "ep11-s7",
  title: "Territory smoothing",
  kind: "film",
  setup: ep11s7Setup,
  beats: [
    {
      caption: (() => {
        const c = ep11Ter.areas[2];
        return `Places need the same care. Five invented neighbouring areas: C is small, ${c.exposure} car-years, and its ${ep11F4(c.frequency)} stands out.`;
      })(),
      run: async (ctx) => {
        for (const t of ep11s7State.tiles) await sceneFadeIn(ctx, t.g, 220);
      },
    },
    {
      caption: "Territory smoothing replaces each area's frequency with a weighted average of itself and its neighbours. Here each neighbour counts half as much as the area itself.",
      more: {
        title: "Why neighbours help",
        text: [
          "Areas next to each other share roads, traffic, weather and kinds of drivers, so their true frequencies are usually close. A small area's own figure is noisy; its neighbours carry real information about it.",
          "The weighted average keeps the rule from the Quote Desk: add claims and add exposure, then divide. Each neighbour's claims and exposure are counted at half weight, so the area itself still counts most.",
          "Real territory work weights areas by distance or by shared borders, and decides the weights with credibility: a big area keeps its own figure, a small one leans on its neighbours.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s7State.arrows, 400);
        await formulaBuild(ctx, ep11s7State.sym, ep11SymIds, { each: 400 });
      },
    },
    {
      caption: (() => {
        const c = ep11Ter.areas[2];
        return `For C: ${motorDec(c.top, 1)} ÷ ${motorNum(c.bottom)} = ${ep11F4(c.smoothed)}, down from ${ep11F4(c.frequency)}. The big areas barely move: their own claims outweigh their neighbours'.`;
      })(),
      more: {
        title: "Every area, smoothed",
        text: ep11Ter.areas.map((a) => `Area ${a.area}: ${ep11F4(a.frequency)} becomes ${motorDec(a.top, 1)} ÷ ${motorNum(a.bottom)} = ${ep11F4(a.smoothed)}.`).join(" ") + " Areas A and E sit at the ends of the row, so they have only one neighbour each.",
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s7State.sym.group, 300);
        await sceneFadeIn(ctx, ep11s7State.nums, 400);
        for (const t of ep11s7State.tiles) await ctx.countTo(t.freq, t.a.frequency, t.a.smoothed, 400, (v) => ep11F4(v));
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 8 */

const ep11s8State = { bars: null, legend: null, ridge: null, lasso: null, slider: null, lamText: null };
const ep11RidgeIds = ["r-min", "r-dev", "r-plus", "r-pen"];
const ep11LassoIds = ["l-min", "l-dev", "l-plus", "l-pen"];
const ep11RegRows = (rel) => ep11RegNames.map(([k, label]) => ({ label, value: rel[k], truth: ep11Reg.true[k] }));

function ep11Penalty(prefix, body) {
  return fRow([
    fText("minimise", { id: `${prefix}-min`, tone: "muted" }), fText(" deviance", { id: `${prefix}-dev` }), fOp("+", { id: `${prefix}-plus` }),
    fRow([fVar("λ", { tone: "model" }), fBigOp("Σ", null, null, body)], { id: `${prefix}-pen` }),
  ]);
}

function ep11s8Setup(ctx) {
  ep11s8State.bars = ep11RelBars(ctx, ctx.root, { x: 520, y: 250, width: 520, max: 2.4, step: 75, rows: ep11RegRows(ep11Reg.ridge[0].rel) });
  ep11s8State.legend = ep11Legend(ctx, ctx.root, 360, 560, "Fitted relativity");
  ep11s8State.ridge = formulaDraw(ctx, ep11Penalty("r", fSup(fVar("β"), fText("2"))), { x: 800, y: 120, size: 42, align: "centre" });
  ep11s8State.lasso = formulaDraw(ctx, ep11Penalty("l", fRow([fText("|"), fVar("β"), fText("|")])), { x: 800, y: 120, size: 42, align: "centre" });
  formulaHide(ep11s8State.ridge, ep11RidgeIds);
  formulaHide(ep11s8State.lasso, ep11LassoIds);
  ep11s8State.lamText = sceneText(ctx, ctx.root, "λ = 0: the plain fit", 1400, 200, { anchor: "end", tone: "model" });
  for (const n of [ep11s8State.bars.group, ep11s8State.legend]) n.style.opacity = "0";
  ep11s8State.slider = null;
}

/** Redraw the bars for the ridge fit at stop i. */
function ep11s8Ridge(i) {
  const r = ep11Reg.ridge[i];
  ep11s8State.bars.set(ep11RegRows(r.rel));
  ep11s8State.lamText.textContent = `ridge, λ = ${r.lam}`;
}

export const ep11Scene8 = {
  id: "ep11-s8",
  title: "Regularisation",
  kind: "film",
  setup: ep11s8Setup,
  beats: [
    {
      caption: `The bodily-injury model has only ${ep11Reg.claims} claims, and its relativities wander: 60+ came out at ${motorDec(ep11Reg.ridge[0].rel["driver_age=60+"], 3)} against a true ${motorDec(ep11Reg.true["driver_age=60+"], 2)}.`,
      more: `These are Poisson frequency relativities for third-party injury claims in the Small Motor Book, by driver age and location, fitted the ordinary way. With ${ep11Reg.claims} claims spread over twelve age-and-location cells, each relativity rests on a few claims, and their 95% intervals are wide. The white ticks show the true values built into the book.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s8State.bars.group, 600);
        await sceneFadeIn(ctx, ep11s8State.legend, 400);
      },
    },
    {
      caption: "Regularisation adds a penalty to the fit. Ridge minimises deviance + λΣβ²: large coefficients cost extra, so each is pulled towards 0, which is relativity 1.",
      more: {
        title: "What the penalty does",
        text: [
          "An ordinary fit chooses the β that make the deviance as small as possible. Ridge adds λ × (β₁² + β₂² + …), leaving out the intercept. Now a coefficient only grows if the deviance it saves is worth more than its penalty.",
          `Example at λ = 10: the 18-24 coefficient is ${motorDec(ep11Reg.ridge[2].beta_young, 3)}, so its share of the penalty is 10 × ${motorDec(ep11Reg.ridge[2].beta_young, 3)}² = ${motorDec(10 * ep11Reg.ridge[2].beta_young ** 2, 2)}.`,
          "β = 0 means e⁰ = 1: the level is priced like the base. So shrinking β towards 0 shrinks a relativity towards 1. λ sets the strength: 0 is the plain fit; a huge λ flattens every factor.",
          "The fit uses the same IRLS steps as before, with λ added to the diagonal of the matrix being solved.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep11s8State.ridge, ep11RidgeIds, { each: 350 }),
    },
    {
      caption: "Turn λ up. Every relativity slides towards 1, the shaky ones furthest. Somewhere between no penalty and too much lies a better balance.",
      run: async (ctx) => {
        ep11s8State.slider = ctx.el("g", {});
        await ctx.ask({
          type: "slider", root: ep11s8State.slider, x1: 300, x2: 1300, y: 640, min: 0, max: ep11Reg.lams.length - 1, step: 1, value: 0,
          stops: ep11Reg.lams.map((lam, i) => ({ value: i })), format: (i) => `λ = ${ep11Reg.lams[i]}`,
          onChange: ep11s8Ridge, until: (v, visited) => visited.has(ep11Reg.lams.length - 1), prompt: "Penalty strength λ",
        });
      },
    },
    {
      caption: (() => {
        const l = ep11Reg.lasso.find((x) => x.lam === 20);
        return `Lasso uses λΣ|β| instead, and can push a coefficient exactly to 0. At λ = ${l.lam}, both location relativities are 1: the factor drops out. Elastic net mixes both penalties.`;
      })(),
      more: {
        title: "Lasso and elastic net",
        text: (() => {
          const l = ep11Reg.lasso;
          return [
            "With |β| the penalty grows in a straight line, not a curve, so even a tiny coefficient pays the full price per unit. When a factor saves less deviance than that price, its best value is exactly 0, and the factor leaves the model.",
            `On the bodily-injury model: at λ = ${l[1].lam} rural is already ${motorDec(l[1].rel["location=rural"], 3)} and metro ${motorDec(l[1].rel["location=metro"], 3)}; at λ = ${l[2].lam} location and 60+ are all 1, and only 18-24 remains, at ${motorDec(l[2].rel["driver_age=18-24"], 3)}.`,
            "Elastic net uses a share of each penalty, λ × (a mix of Σ|β| and Σβ²). It can drop factors like lasso but behaves more steadily, like ridge, when factors overlap.",
          ];
        })(),
      },
      run: async (ctx) => {
        if (ep11s8State.slider) await sceneFadeOut(ctx, ep11s8State.slider, 300);
        await sceneFadeOut(ctx, ep11s8State.ridge.group, 300);
        await formulaBuild(ctx, ep11s8State.lasso, ep11LassoIds, { each: 250 });
        const l = ep11Reg.lasso.find((x) => x.lam === 20);
        ep11s8State.bars.set(ep11RegRows(l.rel));
        ep11s8State.lamText.textContent = `lasso, λ = ${l.lam}`;
      },
    },
  ],
};

/* --------------------------------------------------------- decision 4 */

const ep11d4State = { group: null };
const ep11Cv = ep11Reg.cv;
const ep11Best = ep11Cv.find((c) => c.lam === ep11Reg.best_lam);
const ep11Last = ep11Cv[ep11Cv.length - 1];
const ep11d4Options = [
  { id: "zero", label: "λ = 0", x: 260, y: 580, width: 340, height: 86 },
  { id: "best", label: `λ = ${ep11Best.lam}`, x: 630, y: 580, width: 340, height: 86 },
  { id: "big", label: `λ = ${ep11Last.lam}`, x: 1000, y: 580, width: 340, height: 86 },
];
const ep11d4Hints = {
  zero: `λ = 0 fits the training parts best, but on held-out policies its deviance is ${motorDec(ep11Cv[0].deviance, 1)}, higher than the lowest point.`,
  big: `λ = ${ep11Last.lam} squashes every relativity to nearly 1; its held-out deviance, ${motorDec(ep11Last.deviance, 1)}, is the worst on the chart.`,
};

function ep11d4Setup(ctx) {
  const ax = motorAxes(ctx, ctx.root, {
    x: 300, y: 470, width: 1000, height: 300, xmin: -0.5, xmax: ep11Cv.length - 0.5, ymin: 63, ymax: 77,
    xticks: ep11Cv.map((c, i) => ({ v: i, t: String(c.lam) })), yticks: [65, 70, 75].map((v) => ({ v, t: String(v) })),
    xlabel: "λ", ylabel: "Held-out deviance (lower is better)",
  });
  motorPolyline(ctx, ctx.root, ep11Cv.map((c, i) => [ax.sx(i), ax.sy(c.deviance)]), "model", 4);
  ep11Cv.forEach((c, i) => {
    ctx.el("circle", { cx: ax.sx(i), cy: ax.sy(c.deviance), r: 10, style: "fill: var(--tone-model)" });
    sceneText(ctx, ctx.root, motorDec(c.deviance, 1), ax.sx(i), ax.sy(c.deviance) - 20, { anchor: "middle", cls: "scene-small" });
  });
  ep11d4State.group = ctx.el("g", {});
}

export const ep11Decision4 = {
  id: "ep11-d4",
  title: "Choose λ by cross-validation",
  kind: "decision",
  setup: ep11d4Setup,
  beats: [
    {
      caption: `Your call. Cross-validation: split the policies into ${ep11Reg.folds} parts, fit on ${ep11Reg.folds - 1}, score the one left out, and repeat for each part. Which λ should the model use?`,
      more: {
        title: "Cross-validation",
        text: [
          `The policies are split into ${ep11Reg.folds} parts by policy number. For each λ, the model is fitted ${ep11Reg.folds} times, each time leaving one part out, and its deviance is measured on the part it never saw. Adding the ${ep11Reg.folds} held-out deviances gives one score per λ.`,
          "A model that chases noise looks good on its own data but scores badly on new policies. Held-out deviance rewards only what carries over, so the λ with the lowest score is the one to use.",
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose the λ the chart supports.",
      run: async (ctx) => {
        for (;;) {
          ep11d4State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep11d4State.group, prompt: "Which λ?", options: ep11d4Options, answer: "best" });
          if (chosen === "best") return;
          ctx.hint(ep11d4Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: (() => {
        const r = ep11Reg.ridge.find((x) => x.lam === ep11Best.lam).rel;
        return `λ = ${ep11Best.lam}, held-out deviance ${motorDec(ep11Best.deviance, 1)}. 18-24 moves from ${motorDec(ep11Reg.ridge[0].rel["driver_age=18-24"], 3)} to ${motorDec(r["driver_age=18-24"], 3)}, nearer the true ${motorDec(ep11Reg.true["driver_age=18-24"], 2)}. A few claims no longer fool the model.`;
      })(),
      more: {
        title: "What the chosen penalty changed",
        text: (() => {
          const r0 = ep11Reg.ridge[0].rel;
          const r = ep11Reg.ridge.find((x) => x.lam === ep11Best.lam).rel;
          return [
            `At λ = ${ep11Best.lam}: ${ep11RegNames.map(([k, label]) => `${label} ${motorDec(r0[k], 3)} → ${motorDec(r[k], 3)} (true ${motorDec(ep11Reg.true[k], 2)})`).join("; ")}.`,
            "Three of the four move towards the truth; rural moves away. Shrinkage is not magic: it trades a little bias for a lot less noise, and on average that wins on new data.",
            `λ = ${ep11Cv[2].lam} scores almost the same (${motorDec(ep11Cv[2].deviance, 1)}). When scores are this close, actuaries often take the larger λ for a steadier tariff.`,
          ];
        })(),
      },
      run: (ctx) => ctx.wait(800),
    },
  ],
};
