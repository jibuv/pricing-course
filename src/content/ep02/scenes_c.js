/**
 * scenes_c.js — episode 2, scene 4 and decision 3: claims inflation as
 * compound growth, the trend factor (1 + i)^t with a fractional power, the
 * trend period from midpoint to midpoint, and the learner sets the marker
 * on the trend period for policies written in 2026.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorEur, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fSup, fParen, fVar, fSqrt } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep02YearAxis, ep02Tent, ep02Block } from "./ep02_world.js";

const ep02Tr = bibleFigures.ep02.trend;
const ep02Ex = ep02Tr.example;
const ep02Dc = ep02Tr.decision;
const ep02F = (v) => motorDec(v, 4);

/* ------------------------------------------------------------ scene 4 */

const ep02s4State = { bars: [], general: null, numbers: null, half: null, time: null };
const ep02s4Ids = { general: ["g-name", "g-eq", "g-pow"], numbers: ["n-pow", "n-eq", "n-val"], half: ["h-pow", "h-eq", "h-a", "h-x", "h-root", "h-eq2", "h-val"] };

function ep02s4Setup(ctx) {
  const max = ep02Tr.base_grown[3];
  ep02s4State.bars = ep02Tr.base_grown.map((v, i) => {
    const g = ctx.el("g", {});
    const h = (v / max) * 330;
    const x = 160 + i * 130;
    ctx.el("rect", { x, y: 540 - h, width: 90, height: h, rx: 8, style: "fill: var(--tone-cost)" }, g);
    sceneText(ctx, g, motorEur(v, 2), x + 45, 520 - h, { anchor: "middle", cls: "scene-small", tone: "cost" });
    sceneText(ctx, g, i === 0 ? "then" : `+${i} yr`, x + 45, 580, { anchor: "middle", cls: "scene-small" });
    g.style.opacity = "0";
    return g;
  });
  const p = (base, script, id) => fSup(base, script, { id });
  ep02s4State.general = formulaDraw(ctx, fRow([
    fText("Trend factor", { id: "g-name", tone: "cost" }), fOp("=", { id: "g-eq" }),
    p(fParen(fRow([fNum("1"), fOp("+"), fVar("i")])), fVar("t"), "g-pow"),
  ]), { x: 1110, y: 200, size: 46, align: "centre" });
  ep02s4State.numbers = formulaDraw(ctx, fRow([
    p(fParen(fRow([fNum("1"), fOp("+"), fNum(motorDec(ep02Tr.rate, 2))])), fNum("3"), "n-pow"), fOp("=", { id: "n-eq" }),
    fNum(ep02F(ep02Tr.powers[3]), { id: "n-val", tone: "cost" }),
  ]), { x: 1110, y: 320, size: 46, align: "centre" });
  ep02s4State.half = formulaDraw(ctx, fRow([
    p(fNum("1.06"), fNum("1.5"), "h-pow"), fOp("=", { id: "h-eq" }), fNum("1.06", { id: "h-a" }), fOp("×", { id: "h-x" }),
    fSqrt(fNum("1.06"), { id: "h-root" }), fOp("=", { id: "h-eq2" }), fNum(ep02F(ep02Tr.p15), { id: "h-val", tone: "cost" }),
  ]), { x: 1110, y: 470, size: 46, align: "centre" });
  for (const [k, ids] of Object.entries(ep02s4Ids)) formulaHide(ep02s4State[k], ids);
  const time = ctx.el("g", {});
  const axis = ep02YearAxis(ctx, time, { x: 160, y: 470, width: 1280, from: 2022, years: 6 });
  ep02Block(ctx, time, axis.dateX(2022, 1, 1), axis.dateX(2024, 1, 1), 470, `Data: accidents in ${ep02Ex.data}`);
  const tent = ep02Tent(ctx, time, { x1: axis.dateX(2025, 1, 1), x2: axis.dateX(2027, 1, 1), base: 470, height: 170, label: "Accidents of policies sold in 2025" });
  tent.setAttribute("class", "ep02-tent");
  const bracket = ctx.el("g", { class: "ep02-bracket" }, time);
  const x1 = axis.dateX(2023, 1, 1);
  const x2 = axis.dateX(2026, 1, 1);
  ctx.el("line", { x1, y1: 580, x2, y2: 580, style: "stroke: var(--tone-prompt); stroke-width: 5" }, bracket);
  for (const x of [x1, x2]) ctx.el("line", { x1: x, y1: 560, x2: x, y2: 600, style: "stroke: var(--tone-prompt); stroke-width: 5" }, bracket);
  sceneText(ctx, bracket, `t = ${ep02Ex.years} years: factor ${ep02F(ep02Ex.factor)}`, (x1 + x2) / 2, 640, { anchor: "middle", tone: "prompt", size: 30 });
  time.style.opacity = "0";
  tent.style.opacity = "0";
  bracket.style.opacity = "0";
  ep02s4State.time = { group: time, tent, bracket };
}

export const ep02Scene4 = {
  id: "ep02-s4",
  title: "Claims inflation",
  kind: "film",
  setup: ep02s4Setup,
  beats: [
    {
      caption: `Claims inflation: repairs, parts and medical bills cost more each year. A claim that cost ${motorEur(ep02Tr.base_claim)} a few years ago would cost more today.`,
      run: (ctx) => sceneFadeIn(ctx, ep02s4State.bars[0], 500),
    },
    {
      caption: `At ${motorPct(ep02Tr.rate, 0)} a year, each year multiplies by ${motorDec(ep02Tr.growth, 2)}: ${motorEur(ep02Tr.base_grown[0])} becomes ${motorEur(ep02Tr.base_grown[1], 2)}, then ${motorEur(ep02Tr.base_grown[2], 2)}, then ${motorEur(ep02Tr.base_grown[3], 2)}.`,
      run: async (ctx) => {
        for (const g of ep02s4State.bars.slice(1)) await sceneFadeIn(ctx, g, 350);
      },
    },
    {
      caption: `After t years the claim is multiplied by ${motorDec(ep02Tr.growth, 2)} to the power t: the trend factor. Growth compounds, because each year's rise builds on the last.`,
      more: {
        title: "Why multiply, not add",
        text: [
          `Each year's ${motorPct(ep02Tr.rate, 0)} applies to the amount at the start of that year, which already includes earlier rises. So after three years the factor is ${motorDec(ep02Tr.growth, 2)} × ${motorDec(ep02Tr.growth, 2)} × ${motorDec(ep02Tr.growth, 2)} = ${motorDec(ep02Tr.growth, 2)}³ = ${ep02F(ep02Tr.powers[3])}.`,
          `Adding instead (3 × ${motorPct(ep02Tr.rate, 0)} = 18%) gives 1.18, too little: it forgets the rise on the rise.`,
          "In general, with yearly inflation i (as a decimal) over t years: trend factor = (1 + i) to the power t. A past claim is restated in future money by multiplying it by this factor. The yearly rate i itself is estimated from the insurer's own claims history or from price indices for repairs and medical costs.",
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep02s4State.general, ep02s4Ids.general, { each: 350 });
        await formulaBuild(ctx, ep02s4State.numbers, ep02s4Ids.numbers, { each: 350 });
      },
    },
    {
      caption: `The power need not be whole. ${motorDec(ep02Tr.growth, 2)} to the power 1.5 = ${motorDec(ep02Tr.growth, 2)} × √${motorDec(ep02Tr.growth, 2)} = ${motorDec(ep02Tr.growth, 2)} × ${motorDec(ep02Tr.root, 5)} = ${ep02F(ep02Tr.p15)}: one year, then half a year.`,
      more: {
        title: "Fractional powers",
        text: [
          "Powers add when you multiply: a² × a³ = a⁵. So 1.06 to the power 1.5 = 1.06¹ × 1.06 to the power 0.5.",
          `What is 1.06 to the power 0.5? Two half-years make one year, so (half-year factor) × (half-year factor) = ${motorDec(ep02Tr.growth, 2)}. The number that times itself gives ${motorDec(ep02Tr.growth, 2)} is its square root: √${motorDec(ep02Tr.growth, 2)} = ${motorDec(ep02Tr.root, 5)}. Check: ${motorDec(ep02Tr.root, 5)} × ${motorDec(ep02Tr.root, 5)} ≈ 1.06.`,
          `So 1.06 to the power 1.5 = ${motorDec(ep02Tr.growth, 2)} × ${motorDec(ep02Tr.root, 5)} = ${ep02F(ep02Tr.p15)}. A ${motorEur(ep02Tr.base_claim)} claim from eighteen months ago is worth ${motorEur(ep02Tr.base_p15, 2)} today. On a calculator, type 1.06 ^ 1.5.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep02s4State.half, ep02s4Ids.half, { each: 300 }),
    },
    {
      caption: "How many years of trend? Measure from the middle of the accidents in the data to the middle of the accidents the new prices will pay for.",
      run: async (ctx) => {
        await Promise.all(ep02s4State.bars.map((g) => sceneFadeOut(ctx, g, 250)));
        for (const k of ["general", "numbers", "half"]) await sceneFadeOut(ctx, ep02s4State[k].group, 200);
        await sceneFadeIn(ctx, ep02s4State.time.group, 600);
      },
    },
    {
      caption: `Policies sold through ${ep02Ex.writing}, each for a year, have accidents from 2025 to the end of 2026, on average on ${ep02Ex.accident_mid}. So t = ${ep02Ex.years} years.`,
      more: {
        title: "The average accident date",
        text: [
          `The data are accidents in ${ep02Ex.data}, spread evenly, so their middle is ${ep02Ex.data_mid}.`,
          `The new prices apply to policies sold from 1 January to 31 December ${ep02Ex.writing}. A policy sold on 1 January covers 2025; one sold on 31 December covers almost all of 2026. Each policy's own middle is six months after its sale date, so the middles run from 1 July 2025 to 1 July 2026, and their average is ${ep02Ex.accident_mid}.`,
          `That is why the accidents form a tent: few early in 2025 (few policies in force yet), most around ${ep02Ex.accident_mid}, few late in 2026. Trend period: ${ep02Ex.data_mid} to ${ep02Ex.accident_mid} = ${ep02Ex.years} years, factor ${motorDec(ep02Tr.growth, 2)}³ = ${ep02F(ep02Ex.factor)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02s4State.time.tent, 600);
        await sceneFadeIn(ctx, ep02s4State.time.bracket, 500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep02d3State = { group: null, axis: null, bar: null, readout: null, result: null };
const ep02d3Hints = {
  1.5: "1.5 years reaches 1 January 2026, the day the first policies start. Accidents happen all through each year of cover.",
  2: "2 years reaches 1 July 2026, the middle of the selling year. Each policy then runs on, so accidents average six months later.",
  3: "3 years would start from 1 January 2024. Measure from the middle of the data, 1 July 2024.",
};
const ep02d3Other = "Start at 1 July 2024, the middle of the data, and stop at the peak of the tent: the average accident date.";

function ep02d3Factor(t) {
  return ep02Tr.by_half.find((h) => Math.abs(h.t - t) < 1e-9).factor;
}

function ep02d3Draw(t) {
  const x1 = ep02d3State.axis.yearX(2024.5);
  ep02d3State.bar.setAttribute("width", String(Math.max(2, ep02d3State.axis.yearWidth * t)));
  ep02d3State.bar.setAttribute("x", String(x1));
  ep02d3State.readout.textContent = `t = ${t} years: 1.06 to the power ${t} = ${ep02F(ep02d3Factor(t))}`;
}

function ep02d3Setup(ctx) {
  const axis = ep02YearAxis(ctx, ctx.root, { x: 170, y: 330, width: 1260, from: 2023, years: 6 });
  ep02d3State.axis = axis;
  ep02Block(ctx, ctx.root, axis.dateX(2024, 1, 1), axis.dateX(2025, 1, 1), 330, `Data: accidents in ${ep02Dc.data}`);
  ep02Tent(ctx, ctx.root, { x1: axis.dateX(2026, 1, 1), x2: axis.dateX(2028, 1, 1), base: 330, height: 150, label: `Accidents of policies sold in ${ep02Dc.writing}` });
  ep02d3State.bar = ctx.el("rect", { x: axis.yearX(2024.5), y: 400, width: 2, height: 14, rx: 7, style: "fill: var(--tone-prompt)" });
  ep02d3State.readout = sceneText(ctx, ctx.root, "", 800, 110, { anchor: "middle", tone: "cost", size: 38 });
  ep02d3State.group = ctx.el("g", {});
  ep02d3Draw(0.5);
}

export const ep02Decision3 = {
  id: "ep02-d3",
  title: "How many years of trend?",
  kind: "decision",
  setup: ep02d3Setup,
  beats: [
    { caption: `Your call. The data are accidents during ${ep02Dc.data}. The new prices are for one-year policies sold during ${ep02Dc.writing}. How long is the trend period?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Drag the marker to the trend period, from the middle of the data to the average accident date, then press Set.",
      run: async (ctx) => {
        const stops = ep02Tr.by_half.filter((h) => h.t > 0 && h.t <= 3.5).map((h) => ({ id: String(h.t), x: ep02d3State.axis.yearX(2024.5 + h.t), label: `${h.t}` }));
        for (;;) {
          ep02d3State.group.replaceChildren();
          ep02d3Draw(0.5);
          const chosen = await ctx.ask({
            type: "marker", root: ep02d3State.group, y: 580, stops, value: "0.5", answer: String(ep02Dc.years),
            prompt: "Trend period in years", onChange: (id) => ep02d3Draw(Number(id)),
          });
          ep02d3Draw(Number(chosen));
          if (Number(chosen) === ep02Dc.years) return;
          ctx.hint(ep02d3Hints[Number(chosen)] || ep02d3Other, 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `${ep02Dc.data_mid} to ${ep02Dc.accident_mid} is ${ep02Dc.years} years. ${motorDec(ep02Tr.growth, 2)} to the power ${ep02Dc.years} = ${ep02F(ep02Dc.squared)} × ${motorDec(ep02Tr.root, 5)} = ${ep02F(ep02Dc.factor)}: past claims rise by ${motorPct(ep02Dc.factor - 1, 2)}.`,
      more: {
        title: "Working the trend factor",
        text: [
          `Middle of the data: accidents during ${ep02Dc.data}, so ${ep02Dc.data_mid}. Average accident date of the new policies: they are sold through ${ep02Dc.writing} and each runs a year, so accidents run from ${ep02Dc.first_accident} to ${ep02Dc.last_accident}, peaking at ${ep02Dc.accident_mid}.`,
          `Trend period: from ${ep02Dc.data_mid} to ${ep02Dc.accident_mid} is 2 years and 6 months, t = ${ep02Dc.years}.`,
          `Trend factor: 1.06 to the power 2.5 = 1.06² × 1.06 to the power 0.5 = ${ep02F(ep02Dc.squared)} × ${motorDec(ep02Tr.root, 5)} = ${ep02F(ep02Dc.factor)}. Every claim cost from ${ep02Dc.data} is multiplied by ${ep02F(ep02Dc.factor)} before it is used to price the new policies.`,
        ],
      },
      run: (ctx) => ctx.animate(ep02d3State.readout, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 600 }),
    },
  ],
};
