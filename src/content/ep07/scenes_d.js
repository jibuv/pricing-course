/**
 * scenes_d.js — episode 7, scene 5 and decision 3: ten repair claims are
 * capped, the excess loading puts the cut part back, the limited expected
 * value is read off, and the learner slides the cap to meet a loading limit.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorEur, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep07ClaimBars, ep07Readout } from "./ep07_world.js";

const ep07Ten = bibleFigures.ep07.ten;
const ep07Big = Math.max(...ep07Ten.claims);
const ep07Cap10 = ep07Ten.caps.find((c) => c.cap === 10000);
const ep07Last = ep07Ten.first + ep07Ten.claims.length - 1;
const ep07Chart = { x: 120, y: 500, width: 950, height: 360, max: 16000, labels: true, bar: 64, size: 19 };
const ep07Rows = [{ label: "Total of the ten claims", tone: "cost" }, { label: "Capped total", tone: "cost" },
  { label: `Excess loading (limit ${motorDec(ep07Ten.limit, 2)})`, tone: "prompt" }, { label: "Limited expected value", tone: "model" }];

/* ------------------------------------------------------------ scene 5 */

const ep07s5State = { chart: null, read: null, formula: null };
const ep07s5Ids = ["e-name", "e-eq", "e-top", "e-div", "e-bot", "e-eq2", "e-res"];

function ep07s5Setup(ctx) {
  ep07s5State.chart = ep07ClaimBars(ctx, ctx.root, { ...ep07Chart, claims: ep07Ten.claims });
  ep07s5State.chart.group.style.opacity = "0";
  ep07s5State.read = ep07Readout(ctx, ctx.root, 1270, 150, ep07Rows, 92);
  ep07s5State.formula = formulaDraw(ctx, fRow([
    fText("excess loading", { id: "e-name", tone: "prompt" }), fOp("=", { id: "e-eq" }), fNum(motorEur(ep07Ten.total), { id: "e-top", tone: "cost" }),
    fOp("÷", { id: "e-div" }), fNum(motorEur(ep07Cap10.capped_total), { id: "e-bot", tone: "cost" }), fOp("=", { id: "e-eq2" }),
    fNum(motorDec(ep07Cap10.loading, 3), { id: "e-res", tone: "prompt" }),
  ]), { x: 595, y: 610, size: 40, align: "centre" });
  formulaHide(ep07s5State.formula, ep07s5Ids);
}

export const ep07Scene5 = {
  id: "ep07-s5",
  title: "Capping, and putting the cut back",
  kind: "film",
  setup: ep07s5Setup,
  beats: [
    {
      caption: `Ten repair claims in a row from the book, numbers ${ep07Ten.first} to ${ep07Last}. Together they cost ${motorEur(ep07Ten.total)}, and one of them, ${motorEur(ep07Big)}, towers over the rest.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep07s5State.chart.group, 700);
        ep07s5State.read.values[0].textContent = motorEur(ep07Ten.total);
      },
    },
    {
      caption: `A large loss can swing a model on its own. Capping keeps the smaller of each claim and the cap: min(x, cap). At €10,000, only ${motorEur(ep07Big)} is cut.`,
      more: {
        title: "Large losses and capping",
        text: [
          "A large loss is a claim so big, and so rare, that one of them can swing an average or a fitted factor on its own. Whether it lands in one group of cars or another is mostly luck.",
          `Capping, met in the Records Room, replaces each claim x by min(x, cap). With a cap of €10,000: min(${motorEur(ep07Big)}, €10,000) = €10,000, and every claim under €10,000 is unchanged. The ${motorEur(ep07Big - 10000)} above the cap is the excess.`,
          "The model is then fitted on capped claims, so its factors describe ordinary claims and are not pushed around by one unlucky group.",
        ],
      },
      run: async (ctx) => {
        ep07s5State.chart.setCap(10000);
        await sceneFadeIn(ctx, ep07s5State.chart.capLine, 400);
        ep07s5State.read.values[1].textContent = motorEur(ep07Cap10.capped_total);
      },
    },
    {
      caption: `Capped, the ten cost ${motorEur(ep07Cap10.capped_total)}. The excess loading puts the cut part back: total ÷ capped total = ${motorDec(ep07Cap10.loading, 3)}.`,
      more: {
        title: "The excess loading",
        text: [
          `Excess loading = total of the claims ÷ total of the capped claims = ${motorEur(ep07Ten.total)} ÷ ${motorEur(ep07Cap10.capped_total)} = ${motorDec(ep07Cap10.loading, 3)}.`,
          `Prices built on capped claims would collect only ${motorEur(ep07Cap10.capped_total)}, but the insurer still pays ${motorEur(ep07Ten.total)}. Multiplying every capped severity by ${motorDec(ep07Cap10.loading, 3)} collects the full amount.`,
          "This is a fair loading: the cost of large losses is shared by every policy in proportion to its ordinary claims, instead of landing on whichever group happened to have the big claim.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep07s5State.formula, ep07s5Ids, { each: 250 });
        ep07s5State.read.values[2].textContent = motorDec(ep07Cap10.loading, 3);
      },
    },
    {
      caption: `The limited expected value at €10,000 is the average claim if every claim were capped there: ${motorEur(ep07Cap10.capped_total)} ÷ 10 = ${motorEur(ep07Cap10.lev)}.`,
      more: {
        title: "Limited expected value, in plain words",
        text: [
          "Pick a cap c. Cap every claim at c and take the average: that is the limited expected value at c. It answers: how much does an average claim cost if we never pay more than c on any one claim?",
          `Here: ${motorEur(ep07Cap10.capped_total)} ÷ 10 = ${motorEur(ep07Cap10.lev)}. The plain average is ${motorEur(ep07Ten.total)} ÷ 10 = ${motorEur(ep07Ten.total / 10)}.`,
          `As the cap rises the limited expected value climbs towards the plain average, and the excess loading is the ratio of the two: ${motorEur(ep07Ten.total / 10)} ÷ ${motorEur(ep07Cap10.lev)} = ${motorDec((ep07Ten.total / 10) / ep07Cap10.lev, 3)}.`,
        ],
      },
      run: async (ctx) => {
        ep07s5State.read.values[3].textContent = motorEur(ep07Cap10.lev);
        await ctx.wait(500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep07d3State = { chart: null, read: null, group: null };
const ep07Best = ep07Ten.caps.findIndex((c) => c.cap === ep07Ten.best_cap);
const ep07Below = ep07Ten.caps[ep07Best - 1];

function ep07d3Show(i) {
  const c = ep07Ten.caps[i];
  ep07d3State.chart.setCap(c.cap);
  ep07d3State.read.values[0].textContent = motorEur(ep07Ten.total);
  ep07d3State.read.values[1].textContent = motorEur(c.capped_total);
  ep07d3State.read.values[2].textContent = `${motorDec(c.loading, 3)} ${c.loading < ep07Ten.limit ? "✓ under" : "✗ over"}`;
  ep07d3State.read.values[2].style.fill = `var(--tone-${c.loading < ep07Ten.limit ? "right" : "wrong"})`;
  ep07d3State.read.values[3].textContent = motorEur(c.lev);
}

function ep07d3Setup(ctx) {
  ep07d3State.chart = ep07ClaimBars(ctx, ctx.root, { ...ep07Chart, claims: ep07Ten.claims });
  ep07d3State.read = ep07Readout(ctx, ctx.root, 1270, 150, ep07Rows, 92);
  ep07d3State.group = ctx.el("g", {});
  ep07d3Show(ep07Ten.caps.length - 1);
}

export const ep07Decision3 = {
  id: "ep07-d3",
  title: "Move the cap",
  kind: "decision",
  setup: ep07d3Setup,
  beats: [
    {
      caption: `Your call. The pricing team wants an excess loading under ${motorDec(ep07Ten.limit, 2)}. A lower cap steadies the model more, but loads more back on top.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: `Move the cap and watch the loading. Find the lowest cap that keeps it under ${motorDec(ep07Ten.limit, 2)}.`,
      run: async (ctx) => {
        ep07d3State.group.replaceChildren();
        const last = ep07Ten.caps.length - 1;
        const v = await ctx.ask({
          type: "slider", root: ep07d3State.group, x1: 220, x2: 1000, y: 640, min: 0, max: last, step: 1, value: last,
          stops: ep07Ten.caps.map((_, i) => i), prompt: "Cap",
          format: (i) => motorEur(ep07Ten.caps[i].cap), onChange: (i) => ep07d3Show(i),
          until: (i) => i === ep07Best, answer: ep07Best,
        });
        ep07d3Show(v);
      },
    },
    {
      caption: `${motorEur(ep07Ten.best_cap)} gives ${motorDec(ep07Ten.caps[ep07Best].loading, 3)}. One step lower, ${motorEur(ep07Below.cap)} gives ${motorDec(ep07Below.loading, 3)}: just over the limit.`,
      more: {
        title: "The two caps either side of the limit",
        text: [
          `Cap ${motorEur(ep07Ten.best_cap)}: only the ${motorEur(ep07Big)} claim is cut, to ${motorEur(ep07Ten.best_cap)}. Capped total ${motorEur(ep07Ten.caps[ep07Best].capped_total)}; loading ${motorEur(ep07Ten.total)} ÷ ${motorEur(ep07Ten.caps[ep07Best].capped_total)} = ${motorDec(ep07Ten.caps[ep07Best].loading, 3)}, under ${motorDec(ep07Ten.limit, 2)}.`,
          `Cap ${motorEur(ep07Below.cap)}: capped total ${motorEur(ep07Below.capped_total)}; loading ${motorEur(ep07Ten.total)} ÷ ${motorEur(ep07Below.capped_total)} = ${motorDec(ep07Below.loading, 3)}, just over.`,
          "With ten claims this is a toy; in practice the cap is set on thousands of claims, near a high percentile, so the loading is small and stable from year to year.",
        ],
      },
      run: async (ctx) => {
        ep07d3State.group.replaceChildren();
        ep07d3Show(ep07Best);
        await ctx.wait(500);
      },
    },
  ],
};
