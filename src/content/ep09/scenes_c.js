/**
 * scenes_c.js — episode 9, decision 1 and scene 5: the learner runs the
 * likelihood ratio test on the young-sports factor at the Tiny Book's real
 * size, then AIC and BIC score the same two models, penalty and all.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fVar, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep09F, ep09Choose } from "./ep09_world.js";

const ep09c1 = ep09F.x1;
const ep09cCut = ep09F.cuts.df1;

/** A horizontal gauge from 0 to 10 with the cut-off zone, and a needle. */
export function ep09Gauge(ctx, parent, y, value, cut) {
  const g = ctx.el("g", { class: "ep09-gauge" }, parent);
  const sx = (v) => 300 + (v / 10) * 1000;
  ctx.el("rect", { x: sx(0), y: y - 18, width: sx(cut) - sx(0), height: 36, rx: 8, style: "fill: rgba(127,200,255,0.25)" }, g);
  ctx.el("rect", { x: sx(cut), y: y - 18, width: sx(10) - sx(cut), height: 36, rx: 8, style: "fill: rgba(255,79,109,0.35)" }, g);
  for (let v = 0; v <= 10; v += 2) sceneText(ctx, g, String(v), sx(v), y + 52, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, g, "chance zone", (sx(0) + sx(cut)) / 2, y + 7, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, g, `beyond ${motorDec(cut, 2)}: luck rarely gets here`, (sx(cut) + sx(10)) / 2, y + 7, { anchor: "middle", cls: "scene-small" });
  const needle = ctx.el("g", { transform: `translate(${sx(value)} 0)` }, g);
  ctx.el("polygon", { points: `0,${y - 22} -16,${y - 54} 16,${y - 54}`, style: "fill: var(--tone-claims)" }, needle);
  const label = sceneText(ctx, needle, motorDec(value, 2), 0, y - 66, { anchor: "middle", tone: "claims", size: 34 });
  return { group: g, needle, label, sx };
}

/* --------------------------------------------------------- decision 1 */

const ep09d1State = { group: null, verdict: null };
const ep09d1Options = [
  { id: "keep", label: "Keep the simpler model", x: 70, y: 520, width: 460, height: 90 },
  { id: "add", label: "Add the young-sports factor", x: 570, y: 520, width: 460, height: 90 },
  { id: "zero", label: "Bigger model: its D is 0", x: 1070, y: 520, width: 460, height: 90 },
];
const ep09d1Hints = {
  add: `${motorDec(ep09c1.drop, 2)} sits inside the chance zone, below ${motorDec(ep09cCut, 2)}. Luck alone gives a drop this big about ${Math.round(ep09c1.p_value * 100)}% of the time.`,
  zero: "Four parameters for four cells always give D = 0. A lower deviance alone proves nothing: compare the drop with the cut-off.",
};

function ep09d1Setup(ctx) {
  sceneText(ctx, ctx.root, `Drop in deviance ${motorDec(ep09c1.drop, 2)} · 1 degree of freedom · p-value ${motorDec(ep09c1.p_value, 4)}`, 800, 150, { anchor: "middle", size: 34, tone: "prompt" });
  ep09Gauge(ctx, ctx.root, 330, ep09c1.drop, ep09cCut);
  ep09d1State.group = ctx.el("g", {});
  ep09d1State.verdict = sceneText(ctx, ctx.root, `${motorDec(ep09c1.drop, 2)} < ${motorDec(ep09cCut, 2)}: keep the simpler model`, 800, 470, { anchor: "middle", tone: "right", size: 40 });
  ep09d1State.verdict.style.opacity = "0";
}

export const ep09Decision1 = {
  id: "ep09-d1",
  title: "Keep it simple, or add?",
  kind: "decision",
  setup: ep09d1Setup,
  beats: [
    {
      caption: `Your call. The fourth parameter lowered the deviance by ${motorDec(ep09c1.drop, 2)} on 1 degree of freedom. The 5% cut-off is ${motorDec(ep09cCut, 2)}.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Should the Tiny Book's model get a young-sports factor? Choose.",
      run: (ctx) => ep09Choose(ctx, ep09d1State.group, "Keep or add?", ep09d1Options, "keep", ep09d1Hints),
    },
    {
      caption: `That was a likelihood ratio test. ${motorDec(ep09c1.drop, 2)} is below ${motorDec(ep09cCut, 2)} (p = ${motorDec(ep09c1.p_value, 4)}), so keep the simpler model: this much data cannot tell the effect from luck.`,
      more: {
        title: "The likelihood ratio test, step by step",
        text: [
          "1. Fit the simpler model and the bigger model, which contains it plus some extra parameters.",
          `2. The drop in deviance is D(simpler) − D(bigger) = ${motorDec(ep09c1.drop, 2)} − 0 = ${motorDec(ep09c1.drop, 2)}. It is also twice the gap in log-likelihoods, hence the test's name: it compares the two likelihoods.`,
          "3. Degrees of freedom = parameters added = 4 − 3 = 1.",
          `4. Compare the drop with the chi-square cut-off (${motorDec(ep09cCut, 2)} for 1 df at 5%), or read off its p-value (${motorDec(ep09c1.p_value, 4)}). Drop above the cut-off, p below 0.05: add. Otherwise keep the simpler model.`,
        ],
      },
      run: async (ctx) => {
        ep09d1State.group.replaceChildren();
        await sceneFadeIn(ctx, ep09d1State.verdict, 500);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep09s5State = { aic: null, bic: null, table: null };
const ep09s5AicIds = ["a-name", "a-eq", "a-fit", "a-plus", "a-pen"];
const ep09s5BicIds = ["b-name", "b-eq", "b-fit", "b-plus", "b-pen"];

function ep09s5Setup(ctx) {
  const fit = (id) => fRow([fOp("−"), fNum("2"), fText(" ln "), fVar("L")], { id, tone: "model" });
  ep09s5State.aic = formulaDraw(ctx, fRow([
    fText("AIC", { id: "a-name", tone: "sun" }), fOp("=", { id: "a-eq" }), fit("a-fit"), fOp("+", { id: "a-plus" }),
    fRow([fNum("2"), fVar("k")], { id: "a-pen", tone: "wrong" }),
  ]), { x: 800, y: 140, size: 46, align: "centre" });
  ep09s5State.bic = formulaDraw(ctx, fRow([
    fText("BIC", { id: "b-name", tone: "sun" }), fOp("=", { id: "b-eq" }), fit("b-fit"), fOp("+", { id: "b-plus" }),
    fRow([fVar("k"), fText(" ln "), fVar("n")], { id: "b-pen", tone: "wrong" }),
  ]), { x: 800, y: 230, size: 46, align: "centre" });
  formulaHide(ep09s5State.aic, ep09s5AicIds);
  formulaHide(ep09s5State.bic, ep09s5BicIds);
  const c = ep09c1;
  ep09s5State.table = motorTable(ctx, ctx.root, {
    x: 270, y: 380, widths: [360, 180, 100, 260, 260], rowHeight: 70, size: 30,
    header: ["Model", "−2 ln L", "k", "AIC", "BIC"],
    rows: [
      ["Simpler (3 parameters)", motorDec(c.minus2_simple, 2), String(c.k_simple), `${motorDec(c.aic_simple, 2)}`, `${motorDec(c.bic_simple, 2)}`],
      ["Bigger (4 parameters)", motorDec(c.minus2_bigger, 2), String(c.k_bigger), `${motorDec(c.aic_bigger, 2)}`, `${motorDec(c.bic_bigger, 2)}`],
    ],
    tones: [null, "model", null, "sun", "sun"],
  });
  for (const row of ep09s5State.table.rows) row.style.opacity = "0";
  for (const r of [1, 2]) ep09s5State.table.cells[r][4].style.opacity = "0";
  ep09s5State.table.cells[1][3].style.fill = "var(--tone-right)";
}

export const ep09Scene5 = {
  id: "ep09-s5",
  title: "AIC and BIC",
  kind: "film",
  setup: ep09s5Setup,
  beats: [
    {
      caption: "Another way to choose: give each model a score, with a penalty for every parameter. AIC is minus twice the log-likelihood, plus 2 for each parameter k.",
      more: {
        title: "AIC: fit plus a penalty",
        text: [
          "The first part, −2 ln L, measures misfit: the better a model fits, the higher its log-likelihood and the lower this number.",
          "Extra parameters always lower −2 ln L, even useless ones. So AIC adds a penalty of 2 for each parameter. A new parameter must improve −2 ln L by more than 2 to lower the score.",
          "Lower AIC is better. The name stands for Akaike's information criterion, after the statistician who proposed it.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep09s5State.aic, ep09s5AicIds, { each: 380 });
        await sceneFadeIn(ctx, ep09s5State.table.rows[0], 400);
      },
    },
    {
      caption: `Simpler: ${motorDec(ep09c1.minus2_simple, 2)} + 2 × 3 = ${motorDec(ep09c1.aic_simple, 2)}. Bigger: ${motorDec(ep09c1.minus2_bigger, 2)} + 2 × 4 = ${motorDec(ep09c1.aic_bigger, 2)}. Lower is better, so AIC keeps the simpler model too.`,
      more: `−2 ln L for the simpler model: −2 × (${motorDec(ep09c1.loglik_simple, 4)}) = ${motorDec(ep09c1.minus2_simple, 2)}. For the bigger one: −2 × (${motorDec(ep09c1.loglik_bigger, 4)}) = ${motorDec(ep09c1.minus2_bigger, 2)}. The fourth parameter improved the fit by ${motorDec(ep09c1.drop, 2)}, the same drop as before, but paid a penalty of 2: not worth it.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep09s5State.table.rows[1], 400);
        await sceneFadeIn(ctx, ep09s5State.table.rows[2], 400);
      },
    },
    {
      caption: `BIC charges ln n per parameter instead of 2, where n is the number of rows the model was fitted to. Here n = ${ep09c1.n_rows} cells, and ln ${ep09c1.n_rows} = ${motorDec(ep09c1.ln_n, 3)}.`,
      more: "BIC, the Bayesian information criterion, grows its penalty with the size of the data. With n rows the penalty per parameter is ln n. Once n is more than about 7 (where ln n passes 2), BIC is stricter than AIC. On a real book with thousands of rows, ln n is 8 or more, so BIC asks much more of every new parameter.",
      run: (ctx) => formulaBuild(ctx, ep09s5State.bic, ep09s5BicIds, { each: 380 }),
    },
    {
      caption: `BIC: ${motorDec(ep09c1.minus2_simple, 2)} + 3 × ${motorDec(ep09c1.ln_n, 3)} = ${motorDec(ep09c1.bic_simple, 2)} against ${motorDec(ep09c1.bic_bigger, 2)}. The penalties stop a bigger model winning by size alone.`,
      more: `Bigger model: ${motorDec(ep09c1.minus2_bigger, 2)} + 4 × ${motorDec(ep09c1.ln_n, 3)} = ${motorDec(ep09c1.bic_bigger, 2)}. All three tools agree here: the likelihood ratio test, AIC and BIC all keep the simpler model. They do not always agree. For one added parameter, the test asks for a drop above ${motorDec(ep09cCut, 2)}, AIC for a drop above 2, and BIC for a drop above ln n.`,
      run: async (ctx) => {
        for (const r of [1, 2]) await sceneFadeIn(ctx, ep09s5State.table.cells[r][4], 400);
        ep09s5State.table.cells[1][4].style.fill = "var(--tone-right)";
      },
    },
  ],
};
