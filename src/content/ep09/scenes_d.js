/**
 * scenes_d.js — episode 9, decision 2 and scene 6: the showpiece toggle
 * between the Tiny Book at 1× and 10× the data (same rates, different
 * verdict), then standard errors read from the curvature of the
 * log-likelihood, and a confidence interval for one rate.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fVar, fSqrt, fNum, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep09F, ep09Cells, ep09Panel, ep09CellName, ep09Choose } from "./ep09_world.js";

const ep09dX = { 1: ep09F.x1, 10: ep09F.x10 };
const ep09dCut = ep09F.cuts.df1;
const ep09dOne = ep09F.single.x1;
const ep09dTen = ep09F.single.x10;

/* --------------------------------------------------------- decision 2 */

const ep09d2State = { panel: null, claims: [], group: null, title: null, moral: null };
const ep09d2Options = [
  { id: "add", label: "Add the factor", x: 110, y: 560, width: 420, height: 90 },
  { id: "keep", label: "Keep the simpler model", x: 590, y: 560, width: 420, height: 90 },
  { id: "same", label: "Can't tell: same rates", x: 1070, y: 560, width: 420, height: 90 },
];
const ep09d2Hints = {
  keep: `${motorDec(ep09F.x10.drop, 2)} is more than twice ${motorDec(ep09dCut, 2)}: luck gives a drop that big only ${motorPct(ep09F.x10.p_value, 2)} of the time. And AIC is lower for the bigger model.`,
  same: "The rates are the same, but there are ten times the claims. More data leaves less room for luck, so the same gap now counts.",
};

function ep09d2Verdict(s) {
  return s.drop > ep09dCut ? "add the factor" : "keep the simpler model";
}

function ep09d2Show(scale) {
  const s = ep09dX[scale];
  const v = ep09d2State.panel.values;
  ep09d2State.title.textContent = `${scale}× the data: ${motorNum(s.claims)} claims, ${motorNum(s.exposure)} car-years`;
  v[0].textContent = motorDec(s.drop, 2);
  v[1].textContent = motorDec(s.p_value, 4);
  v[2].textContent = motorDec(s.aic_simple, 2);
  v[3].textContent = motorDec(s.aic_bigger, 2);
  v[4].textContent = ep09d2Verdict(s);
  v[4].style.fill = s.drop > ep09dCut ? "var(--tone-right)" : "var(--tone-prompt)";
  ep09Cells.forEach((c, i) => {
    ep09d2State.claims[i].textContent = `${motorNum(c.claims * scale)} claims in ${motorNum(c.exposure * scale)} car-years`;
  });
}

function ep09d2Setup(ctx) {
  ep09d2State.title = sceneText(ctx, ctx.root, "", 800, 110, { anchor: "middle", tone: "prompt", size: 34 });
  ep09d2State.claims = ep09Cells.map((c, i) => {
    const y = 180 + i * 84;
    sceneText(ctx, ctx.root, ep09CellName(c.cell), 330, y + 9, { anchor: "end" });
    ctx.el("rect", { x: 350, y: y - 18, width: c.frequency * 2000, height: 36, rx: 8, style: "fill: var(--tone-claims)" });
    sceneText(ctx, ctx.root, motorDec(c.frequency, 4), 360 + c.frequency * 2000, y + 9, { tone: "claims" });
    return sceneText(ctx, ctx.root, "", 350, y + 46, { cls: "scene-small" });
  });
  ep09d2State.panel = ep09Panel(ctx, ctx.root, 900, 150, 600, [
    [`Drop in deviance (cut-off ${motorDec(ep09dCut, 2)})`, "", "sun"], ["p-value", "", "sun"], ["AIC, simpler model", "", "model"],
    ["AIC, bigger model", "", "sky"], ["Verdict", "", "prompt"],
  ], "The test");
  ep09d2State.group = ctx.el("g", {});
  ep09d2State.moral = sceneText(ctx, ctx.root, "The pattern is the same; only more data can prove it is real.", 800, 610, { anchor: "middle", tone: "right", size: 38 });
  ep09d2State.moral.style.opacity = "0";
  ep09d2Show(1);
}

export const ep09Decision2 = {
  id: "ep09-d2",
  title: "Ten times the data",
  kind: "decision",
  setup: ep09d2Setup,
  beats: [
    {
      caption: "Now imagine ten times as many drivers, with exactly the same claim frequency in every cell. Same pattern, ten times the evidence.",
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: "Move the handle between 1× and 10× the data. Watch the frequencies, the drop in deviance, the p-value and both AIC scores. Visit both ends.",
      run: async (ctx) => {
        ep09d2State.group.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep09d2State.group, prompt: "Size of the book", x1: 560, x2: 1040, y: 610, min: 0, max: 1, step: 1, value: 0,
          stops: [{ value: 0, label: "1× data" }, { value: 1, label: "10× data" }],
          format: (v) => (v ? "10×" : "1×"), onChange: (v) => ep09d2Show(v ? 10 : 1),
          until: (v, visited) => visited.has(0) && visited.has(1),
        });
      },
    },
    {
      caption: `At 10× the drop is ${motorDec(ep09F.x10.drop, 2)}, far past ${motorDec(ep09dCut, 2)} (p = ${motorDec(ep09F.x10.p_value, 4)}), and AIC is ${motorDec(ep09F.x10.aic_bigger, 2)} against ${motorDec(ep09F.x10.aic_simple, 2)}. Your call: add the young-sports factor?`,
      run: async (ctx) => {
        ep09d2State.group.replaceChildren();
        ep09d2Show(10);
        await ep09Choose(ctx, ep09d2State.group, "At 10× the data?", ep09d2Options, "add", ep09d2Hints);
      },
    },
    {
      caption: "Add it. The pattern is the same; only more data can prove it is real. \"Not significant\" never meant \"no effect\": it meant \"not yet shown\".",
      more: {
        title: "Why ten times the data gives ten times the drop",
        text: [
          "Every deviance term is y ln(y/μ) − (y − μ). Multiply y and μ by 10: y ÷ μ is unchanged, so the term becomes 10y ln(y/μ) − 10(y − μ), exactly ten times as big.",
          `So the drop grows from ${motorDec(ep09F.x1.drop, 2)} to ${motorDec(ep09F.x10.drop, 2)}, while the cut-off stays at ${motorDec(ep09dCut, 2)}, because the bigger model still adds 1 parameter. The p-value falls from ${motorDec(ep09F.x1.p_value, 4)} to ${motorDec(ep09F.x10.p_value, 4)}.`,
          `AIC: simpler ${motorDec(ep09F.x10.minus2_simple, 2)} + 6 = ${motorDec(ep09F.x10.aic_simple, 2)}; bigger ${motorDec(ep09F.x10.minus2_bigger, 2)} + 8 = ${motorDec(ep09F.x10.aic_bigger, 2)}. BIC agrees: ${motorDec(ep09F.x10.bic_simple, 2)} against ${motorDec(ep09F.x10.bic_bigger, 2)}.`,
        ],
      },
      run: async (ctx) => {
        ep09d2State.group.replaceChildren();
        await sceneFadeIn(ctx, ep09d2State.moral, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 6 */

const ep09s6State = { axes: null, one: null, ten: null, se: null, ci: null };
const ep09s6SeIds = ["e-name", "e-eq", "e-frac", "e-eq2", "e-num", "e-eq3", "e-val"];

function ep09s6Curve(ctx, n, e, tone) {
  const { sx, sy } = ep09s6State.axes;
  const hat = n / e;
  const pts = [];
  for (let lam = 0.085; lam <= 0.1221; lam += 0.0002) {
    const v = n * Math.log(lam / hat) - e * (lam - hat);
    if (v >= -6) pts.push([sx(lam), sy(v)]);
  }
  return motorPolyline(ctx, ctx.root, pts, tone, 6);
}

function ep09s6Setup(ctx) {
  ep09s6State.axes = motorAxes(ctx, ctx.root, {
    x: 220, y: 580, width: 1100, height: 380, xmin: 0.085, xmax: 0.122, ymin: -6, ymax: 0,
    xticks: [0.09, 0.1, 0.11, 0.12].map((v) => ({ v, t: motorDec(v, 2) })),
    yticks: [0, -2, -4, -6].map((v) => ({ v, t: motorNum(v) })),
    xlabel: "claim frequency λ", ylabel: "log-likelihood below its peak",
  });
  const { sx, sy } = ep09s6State.axes;
  ctx.el("line", { x1: sx(ep09dOne.rate), y1: sy(-6), x2: sx(ep09dOne.rate), y2: sy(0), style: "stroke: rgba(251,241,220,0.5); stroke-width: 2; stroke-dasharray: 6 6" });
  sceneText(ctx, ctx.root, `peak ${motorDec(ep09dOne.rate, 4)}`, sx(ep09dOne.rate), sy(0) - 12, { anchor: "middle", cls: "scene-small" });
  ep09s6State.one = ctx.el("g", {});
  ep09s6State.one.appendChild(ep09s6Curve(ctx, ep09dOne.claims, ep09dOne.exposure, "claims"));
  sceneText(ctx, ep09s6State.one, `${motorNum(ep09dOne.claims)} claims`, sx(0.0862), sy(-0.5), { tone: "claims" });
  ep09s6State.ten = ctx.el("g", {});
  ep09s6State.ten.appendChild(ep09s6Curve(ctx, ep09dTen.claims, ep09dTen.exposure, "sky"));
  sceneText(ctx, ep09s6State.ten, `${motorNum(ep09dTen.claims)} claims`, sx(0.0862), sy(-1.1), { tone: "sky" });
  ep09s6State.ci = ctx.el("g", {});
  const y = sy(-1.92);
  ctx.el("line", { x1: sx(ep09dOne.low), y1: y, x2: sx(ep09dOne.high), y2: y, style: "stroke: var(--tone-sun); stroke-width: 8; stroke-linecap: round" }, ep09s6State.ci);
  sceneText(ctx, ep09s6State.ci, `95%: ${motorDec(ep09dOne.low, 4)} to ${motorDec(ep09dOne.high, 4)}`, sx(ep09dOne.high) + 16, y + 9, { tone: "sun" });
  for (const g of [ep09s6State.one, ep09s6State.ten, ep09s6State.ci]) g.style.opacity = "0";
  ep09s6State.se = formulaDraw(ctx, fRow([
    fRow([fText("SE"), fParen(fRow([fText("ln "), fVar("λ")]))], { id: "e-name", tone: "sun" }), fOp("=", { id: "e-eq" }),
    fFrac(fNum("1"), fSqrt(fVar("N", { tone: "claims" })), { id: "e-frac" }), fOp("=", { id: "e-eq2" }),
    fFrac(fNum("1"), fSqrt(fNum(String(ep09dOne.claims), { tone: "claims" })), { id: "e-num" }), fOp("=", { id: "e-eq3" }),
    fNum(`1/${motorNum(ep09dOne.root_n, 0)} = ${motorDec(ep09dOne.se, 4)}`, { id: "e-val", tone: "sun" }),
  ]), { x: 800, y: 110, size: 40, align: "centre" });
  formulaHide(ep09s6State.se, ep09s6SeIds);
}

export const ep09Scene6 = {
  id: "ep09-s6",
  title: "How sure is a rate?",
  kind: "film",
  setup: ep09s6Setup,
  beats: [
    {
      caption: `Estimates are never exact. Plot the log-likelihood of every possible frequency: it peaks at ${ep09dOne.claims} ÷ ${motorNum(ep09dOne.exposure)} = ${motorDec(ep09dOne.rate, 4)}, the best estimate, and falls away either side.`,
      run: (ctx) => sceneFadeIn(ctx, ep09s6State.one, 700),
    },
    {
      caption: "With ten times the claims, the hill is far sharper: values near the peak are ruled out quickly. That sharpness, called curvature, measures how sure the estimate is.",
      more: {
        title: "Curvature, with a little calculus",
        text: [
          `Write θ = ln λ. With N claims in E car-years the log-likelihood is, apart from a constant, N θ − E e^θ. Its slope (first derivative) is N − E e^θ, which is zero when e^θ = N ÷ E: the peak at ${motorDec(ep09dOne.rate, 4)}.`,
          "The curvature is how fast the slope itself changes: the second derivative, here −E e^θ. At the peak e^θ = N ÷ E, so the curvature is −E × N ÷ E = −N. Its size is simply N, the number of claims.",
          `More claims, sharper hill: ${motorNum(ep09dOne.claims)} claims give curvature ${motorNum(ep09dOne.claims)}; ${motorNum(ep09dTen.claims)} claims give ${motorNum(ep09dTen.claims)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s6State.ten, 700),
    },
    {
      caption: `The standard error, the typical size of an estimate's error, is 1 ÷ √curvature. For ln λ the curvature is N, so SE = 1/√${ep09dOne.claims} = 1/${motorNum(ep09dOne.root_n, 0)} = ${motorDec(ep09dOne.se, 4)}.`,
      more: `A sharp hill (big curvature) means a small standard error. The rule SE = 1 ÷ √curvature comes from the bell-shaped approximation to the likelihood near its peak. With ten times the claims: SE = 1/√${motorNum(ep09dTen.claims)} = 1/${motorDec(ep09dTen.root_n, 2)} = ${motorDec(ep09dTen.se, 4)}. Ten times the data shrinks the error by √10, about 3.16, not by 10.`,
      run: (ctx) => formulaBuild(ctx, ep09s6State.se, ep09s6SeIds, { each: 350 }),
    },
    {
      caption: `A 95% confidence interval runs 1.96 standard errors either side: ${motorDec(ep09dOne.ln_rate, 4)} ± ${motorDec(ep09dOne.half, 4)} on the log scale, which is ${motorDec(ep09dOne.low, 4)} to ${motorDec(ep09dOne.high, 4)} as a frequency.`,
      more: {
        title: "The interval, step by step",
        text: [
          `ln ${motorDec(ep09dOne.rate, 4)} = ${motorDec(ep09dOne.ln_rate, 4)}. Half-width 1.96 × ${motorDec(ep09dOne.se, 4)} = ${motorDec(ep09dOne.half, 4)} (it happens to equal the rate's digits; a coincidence). Ends: ${motorDec(ep09dOne.ln_low, 4)} and ${motorDec(ep09dOne.ln_high, 4)}. Back from the log scale: e^${motorDec(ep09dOne.ln_low, 4)} = ${motorDec(ep09dOne.low, 4)} and e^${motorDec(ep09dOne.ln_high, 4)} = ${motorDec(ep09dOne.high, 4)}.`,
          "A confidence interval is a range built by a recipe that catches the true value in 95% of repeats. The 1.96 comes from the bell curve: 95% of it lies within 1.96 standard deviations of the middle. The interval's ends sit where the hill has fallen about 1.92 (that is 1.96² ÷ 2) below its peak.",
          `With ten times the data: ${motorDec(ep09dTen.low, 4)} to ${motorDec(ep09dTen.high, 4)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep09s6State.ci, 600),
    },
  ],
};
