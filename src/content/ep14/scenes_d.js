/**
 * scenes_d.js — episode 14, scene 5: the loading formula derived by algebra,
 * G = PP + F + vG + pG to G = (PP + F) ÷ (1 − v − p); the permissible loss
 * ratio as a split of one premium euro; and a slider for variable expense that
 * shows percentage points against percentages.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fNum, fVar, fFrac, fParen } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep14G, ep14Eur, ep14Pc } from "./ep14_world.js";

const ep14s5State = { unders: [], algebra: null, rows: [], euro: null, segs: [], labels: [], gText: null, slider: null, points: null };
const ep14s5Ids = [
  ["a-g", "a-eq", "a-pp", "a-p1", "a-f", "a-p2", "a-vg", "a-p3", "a-pg"],
  ["b-num"],
  ["c-lhs", "c-eq", "c-rhs"],
  ["d-lhs", "d-eq", "d-rhs"],
  ["e-g", "e-eq", "e-frac", "e-eq2", "e-num", "e-eq3", "e-q", "e-eq4", "e-ans"],
];
const ep14V = motorDec(ep14G.variable, 2);
const ep14P = motorDec(ep14G.profit, 2);
const ep14dPlr = motorDec(ep14G.plr, 2);
const ep14OneMinus = () => fParen(fRow([fNum("1"), fOp("−"), fVar("v"), fOp("−"), fVar("p")]));

function ep14s5Formulas(ctx) {
  const g = ctx.el("g", {});
  const at = (y, tree) => formulaDraw(ctx, tree, { x: 800, y, size: 40, align: "centre", parent: g });
  const rows = [
    at(100, fRow([fVar("G", { id: "a-g", tone: "premium" }), fOp("=", { id: "a-eq" }), fText("PP", { id: "a-pp", tone: "cost" }), fOp("+", { id: "a-p1" }),
      fVar("F", { id: "a-f", tone: "sky" }), fOp("+", { id: "a-p2" }), fRow([fVar("v"), fVar("G")], { id: "a-vg", tone: "rose" }), fOp("+", { id: "a-p3" }),
      fRow([fVar("p"), fVar("G")], { id: "a-pg", tone: "sun" })])),
    at(170, fText(`G = ${motorDec(ep14G.pure, 0)} + ${motorDec(ep14G.fixed, 0)} + ${ep14V}G + ${ep14P}G`, { id: "b-num", tone: "muted" })),
    at(260, fRow([fText("G − vG − pG", { id: "c-lhs", tone: "premium" }), fOp("=", { id: "c-eq" }), fText("PP + F", { id: "c-rhs", tone: "cost" })])),
    at(350, fRow([fRow([fVar("G"), ep14OneMinus()], { id: "d-lhs", tone: "premium" }), fOp("=", { id: "d-eq" }), fText("PP + F", { id: "d-rhs", tone: "cost" })])),
    at(500, fRow([fVar("G", { id: "e-g", tone: "premium" }), fOp("=", { id: "e-eq" }),
      fFrac(fText("PP + F"), fRow([fNum("1"), fOp("−"), fVar("v"), fOp("−"), fVar("p")]), { id: "e-frac" }), fOp("=", { id: "e-eq2" }),
      fFrac(fText(`${motorDec(ep14G.pure, 0)} + ${motorDec(ep14G.fixed, 0)}`), fText(`1 − ${ep14V} − ${ep14P}`), { id: "e-num" }), fOp("=", { id: "e-eq3" }),
      fFrac(fNum(motorDec(ep14G.top, 0)), fNum(ep14dPlr), { id: "e-q" }), fOp("=", { id: "e-eq4" }),
      fNum(ep14Eur(ep14G.gross), { id: "e-ans", tone: "right" })])),
  ];
  rows.forEach((r, i) => formulaHide(r, ep14s5Ids[i]));
  return { g, rows };
}

/** Draw the premium euro split for a variable expense of k per cent. */
function ep14s5Draw(k) {
  const s = ep14G.slider.find((row) => Math.abs(row.v * 100 - k) < 1e-6);
  const shares = [s.plr, s.v, ep14G.profit];
  let x = 200;
  shares.forEach((share, i) => {
    const w = share * 1200;
    ep14s5State.segs[i].setAttribute("x", String(x));
    ep14s5State.segs[i].setAttribute("width", String(Math.max(2, w - 4)));
    ep14s5State.labels[i].setAttribute("x", String(x + w / 2));
    ep14s5State.unders[i].setAttribute("x", String(x + w / 2));
    ep14s5State.labels[i].textContent = i === 0 ? `claims + fixed: ${motorDec(share, 2)}` : `${motorDec(share, 2)}`;
    x += w;
  });
  ep14s5State.gText.textContent = `G = €${motorDec(ep14G.top, 0)} ÷ ${motorDec(s.plr, 2)} = ${ep14Eur(s.gross)}`;
}

function ep14s5Setup(ctx) {
  const f = ep14s5Formulas(ctx);
  ep14s5State.algebra = f.g;
  ep14s5State.rows = f.rows;
  ep14s5State.euro = ctx.el("g", {});
  sceneText(ctx, ep14s5State.euro, "One euro of gross premium", 200, 110, { size: 30 });
  ep14s5State.segs = ["cost", "rose", "sun"].map((tone) => ctx.el("rect", { x: 200, y: 140, width: 10, height: 100, rx: 8, style: `fill: var(--tone-${tone})` }, ep14s5State.euro));
  ep14s5State.labels = [0, 1, 2].map(() => {
    const t = sceneText(ctx, ep14s5State.euro, "", 0, 202, { anchor: "middle", size: 28 });
    t.style.fill = "#14232B";
    return t;
  });
  ep14s5State.unders = [["", "cost"], ["variable", "rose"], ["profit", "sun"]].map(([t, tone]) => sceneText(ctx, ep14s5State.euro, t, 0, 280, { anchor: "middle", cls: "scene-small", tone }));
  ep14s5State.gText = sceneText(ctx, ep14s5State.euro, "", 800, 380, { anchor: "middle", size: 46, tone: "premium" });
  ep14s5State.points = sceneText(ctx, ep14s5State.euro, "", 800, 460, { anchor: "middle", size: 32, tone: "prompt" });
  ep14s5State.slider = ctx.el("g", {}, ep14s5State.euro);
  ep14s5Draw(ep14G.variable * 100);
  ep14s5State.euro.style.opacity = "0";
}

const ep14UpK = Math.round(ep14G.up_v * 100);

export const ep14Scene5 = {
  id: "ep14-s5",
  title: "The loading formula",
  kind: "film",
  setup: ep14s5Setup,
  beats: [
    {
      caption: "Write it as an equation. The gross premium G must pay the pure premium PP, the fixed expense F, and the shares v and p of itself.",
      more: {
        title: "Naming the parts",
        text: [
          `G is the gross premium we want. PP is the pure premium, ${ep14Eur(ep14G.pure)}. F is the fixed expense, ${ep14Eur(ep14G.fixed)}. v is the variable expense as a decimal, ${ep14Pc(ep14G.variable)} = ${ep14V}. p is the profit loading as a decimal, ${ep14Pc(ep14G.profit)} = ${ep14P}.`,
          "Commission is v of the premium, so it costs v × G, written vG. Profit is p × G, written pG.",
          `Everything the premium must pay, added up, must equal the premium: G = PP + F + vG + pG. With our numbers, G = ${motorDec(ep14G.pure, 0)} + ${motorDec(ep14G.fixed, 0)} + ${ep14V}G + ${ep14P}G.`,
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep14s5State.rows[0], ep14s5Ids[0], { each: 220 });
        await formulaBuild(ctx, ep14s5State.rows[1], ep14s5Ids[1], { each: 400 });
      },
    },
    {
      caption: "G is on both sides, so gather the G terms on the left: G − vG − pG = PP + F. Then take G out as a common factor: G(1 − v − p) = PP + F.",
      more: {
        title: "Gathering and factorising",
        text: [
          "Subtract vG from both sides, then subtract pG from both sides. The right-hand side keeps only PP + F; the left becomes G − vG − pG.",
          "Every term on the left has a G in it. Taking out the common factor is the distributive law run backwards: G − vG − pG = G × 1 − G × v − G × p = G(1 − v − p).",
          `With numbers: G − ${ep14V}G − ${ep14P}G = ${motorDec(ep14G.top, 0)}, so G × (1 − ${ep14V} − ${ep14P}) = ${motorDec(ep14G.top, 0)}, that is, ${ep14dPlr}G = ${motorDec(ep14G.top, 0)}.`,
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep14s5State.rows[2], ep14s5Ids[2], { each: 300 });
        await formulaBuild(ctx, ep14s5State.rows[3], ep14s5Ids[3], { each: 300 });
      },
    },
    {
      caption: `Divide both sides by (1 − v − p): G = (PP + F) ÷ (1 − v − p). Here (${motorDec(ep14G.pure, 0)} + ${motorDec(ep14G.fixed, 0)}) ÷ (1 − ${ep14V} − ${ep14P}) = ${motorDec(ep14G.top, 0)} ÷ ${ep14dPlr} = ${ep14Eur(ep14G.gross)}.`,
      more: {
        title: "The last step",
        text: [
          "If G × (1 − v − p) = PP + F, dividing both sides by the same number keeps them equal: G = (PP + F) ÷ (1 − v − p).",
          `${motorDec(ep14G.pure, 0)} + ${motorDec(ep14G.fixed, 0)} = ${motorDec(ep14G.top, 0)} on top. 1 − ${ep14V} − ${ep14P} = ${ep14dPlr} below. ${motorDec(ep14G.top, 0)} ÷ ${ep14dPlr} = ${ep14Eur(ep14G.gross)}, the answer the check confirmed.`,
          "Note what is divided: the fixed expense sits on top with the claims, so it is grossed up too. Commission is paid on every euro of the price, including the part that covers fixed costs.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep14s5State.rows[4], ep14s5Ids[4], { each: 250 }),
    },
    {
      caption: `The bottom, 1 − v − p = ${ep14dPlr}, is the permissible loss ratio: the share of each premium euro allowed for claims and fixed costs. Divide by it; never multiply by ${motorDec(1 + ep14G.variable + ep14G.profit, 2)}.`,
      more: {
        title: "The permissible loss ratio",
        text: [
          `Of every euro of gross premium, ${ep14V} goes on variable expense and ${ep14P} on profit. What is left, 1 − ${ep14V} − ${ep14P} = ${ep14dPlr}, is all the price may spend on claims and fixed costs. That is the permissible loss ratio: the loss ratio the price is built to run at.`,
          `Dividing by ${ep14dPlr} is the same as multiplying by 1 ÷ ${ep14dPlr} = ${motorDec(1 / ep14G.plr, 4)}, not by 1 + ${ep14V} + ${ep14P} = ${motorDec(1 + ep14G.variable + ep14G.profit, 2)}. That gap is why adding the percentages on top falls short.`,
          "Some insurers also turn the fixed expense into a percentage; then the permissible loss ratio is the share left for claims alone. Either way, gross premium = what must be covered ÷ the share left to cover it.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep14s5State.algebra, 400);
        await sceneFadeIn(ctx, ep14s5State.euro, 600);
      },
    },
    {
      caption: `Commission rises: the variable expense goes from ${ep14Pc(ep14G.variable)} to ${ep14Pc(ep14G.up_v)}. Slide it there and watch the share left for claims shrink and the premium grow.`,
      run: async (ctx) => {
        ep14s5State.slider.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep14s5State.slider, prompt: "Variable expense", x1: 300, x2: 1300, y: 560,
          min: 10, max: 30, step: 2, value: Math.round(ep14G.variable * 100),
          stops: ep14G.slider.map((r) => ({ value: Math.round(r.v * 100), label: `${Math.round(r.v * 100)}%` })),
          format: (k) => `v = ${k}%`, onChange: (k) => ep14s5Draw(k),
          until: (k) => k === ep14UpK, answer: ep14UpK,
        });
        ep14s5State.slider.replaceChildren();
        ep14s5Draw(ep14UpK);
      },
    },
    {
      caption: `${ep14Pc(ep14G.variable)} to ${ep14Pc(ep14G.up_v)} is ${ep14G.up_points} percentage points, but ${ep14Pc(ep14G.up_variable_pct)} more commission. The premium rises from ${ep14Eur(ep14G.gross)} to ${ep14Eur(ep14G.up_gross)}, ${ep14Pc(ep14G.up_gross_pct, 2)}. Say which you mean.`,
      more: {
        title: "Percentages and percentage points",
        text: [
          `A percentage point is the plain difference between two percentages: ${ep14Pc(ep14G.up_v)} − ${ep14Pc(ep14G.variable)} = ${ep14G.up_points} percentage points.`,
          `A percentage change compares the new with the old: ${motorDec(ep14G.up_v, 2)} ÷ ${ep14V} − 1 = ${motorDec(ep14G.up_variable_pct, 2)}, a ${ep14Pc(ep14G.up_variable_pct)} rise in the commission rate.`,
          `The permissible loss ratio falls ${ep14G.up_points} points, from ${ep14dPlr} to ${motorDec(ep14G.up_plr, 2)}. The premium: ${motorDec(ep14G.top, 0)} ÷ ${motorDec(ep14G.up_plr, 2)} = ${ep14Eur(ep14G.up_gross)}, and ${ep14Eur(ep14G.up_gross)} ÷ ${ep14Eur(ep14G.gross)} − 1 = ${ep14Pc(ep14G.up_gross_pct, 2)}.`,
          `"Variable expense rose ${ep14G.up_points}%" could mean ${ep14Pc(ep14G.variable)} to ${ep14Pc(ep14G.up_v)} or ${ep14Pc(ep14G.variable)} to ${ep14Pc(ep14G.variable * (1 + ep14G.up_points / 100), 1)}. Always say points or per cent.`,
        ],
      },
      run: async (ctx) => {
        ep14s5Draw(ep14UpK);
        ep14s5State.points.textContent = `${ep14G.up_points} percentage points · ${ep14Pc(ep14G.up_variable_pct)} more commission · premium +${ep14Pc(ep14G.up_gross_pct, 2)}`;
        await sceneFadeIn(ctx, ep14s5State.points, 500);
      },
    },
  ],
};
