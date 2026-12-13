/**
 * scenes_e.js — episode 12, scenes 6–7: pooling more data (years, companies,
 * the industry through India's IIB) and regularisation; then cost: the 150
 * injury claims split at the €100,000 cap into an attritional part and a
 * large part, and the large-loss load = excess cost ÷ exposure.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorNum, motorDec, motorEur } from "../shared/motor_format.js";
import { fRow, fText, fOp, fFrac, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep12Pool, ep12Large, ep12Borrow, ep12Rel } from "./ep12_world.js";

const ep12Reg = bibleFigures.ep11.regularisation;
const ep12Ridge = ep12Reg.ridge.find((r) => r.lam === ep12Reg.best_lam);
const ep12Claims = bibleFigures.ep07.injury.costs;

/* ------------------------------------------------------------ scene 6 */

const ep12s6State = { years: null, circles: null, line: null };

function ep12s6Setup(ctx) {
  ep12s6State.years = ctx.el("g", {});
  sceneText(ctx, ep12s6State.years, "Rural injury claims, years pooled", 800, 70, { anchor: "middle", size: 30 });
  ep12Pool.rural.forEach((p, i) => {
    const y = 150 + i * 120;
    sceneText(ctx, ep12s6State.years, `${p.years} year${p.years > 1 ? "s" : ""}`, 300, y + 10, { anchor: "end" });
    ctx.el("rect", { x: 330, y: y - 22, width: p.claims * 1.6, height: 40, rx: 8, style: "fill: var(--tone-claims)" }, ep12s6State.years);
    sceneText(ctx, ep12s6State.years, `${p.claims} claims`, 350 + p.claims * 1.6, y + 10, { cls: "scene-small", tone: "claims" });
    sceneText(ctx, ep12s6State.years, `Z = ${motorDec(p.z, 2)}`, 1440, y + 10, { anchor: "end", tone: "prompt" });
  });
  ep12s6State.years.style.opacity = "0";
  ep12s6State.circles = ctx.el("g", {});
  [["This insurer", 0.25, 300, "claims"], ["Group or reinsurer", 0.5, 760, "model"], ["The whole market (IIB)", 1, 1260, "sky"]].forEach(([label, k, x, tone]) => {
    const g = ctx.el("g", {}, ep12s6State.circles);
    ctx.el("circle", { cx: x, cy: 340, r: 60 + 160 * k, style: `fill: var(--tone-${tone}); fill-opacity: 0.35; stroke: var(--tone-${tone}); stroke-width: 4` }, g);
    sceneText(ctx, g, label, x, 640, { anchor: "middle", cls: "scene-small" });
    g.style.opacity = "0";
  });
  ep12s6State.line = ctx.el("g", {});
  const sx = (v) => 300 + ((v - 0.6) / 0.7) * 1000;
  ctx.el("line", { x1: sx(0.6), y1: 330, x2: sx(1.3), y2: 330, style: "stroke: rgba(251,241,220,0.5); stroke-width: 4" }, ep12s6State.line);
  const marks = [[1, "1 (base)", "muted", -40], [ep12Reg.ridge[0].rel["driver_age=60+"], "direct", "claims", 60], [ep12Ridge.rel["driver_age=60+"], `ridge λ = ${ep12Ridge.lam}`, "prompt", -40],
    [ep12Borrow.pd_relativities["driver_age=60+"], "borrowed", "model", 60], [ep12Reg.true["driver_age=60+"], "true", "sun", -40]];
  for (const [v, label, tone, dy] of marks) {
    ctx.el("circle", { cx: sx(v), cy: 330, r: 12, style: `fill: var(--tone-${tone})` }, ep12s6State.line);
    sceneText(ctx, ep12s6State.line, `${label} ${motorDec(v, 3)}`, sx(v), 330 + dy, { anchor: "middle", cls: "scene-small", tone });
  }
  sceneText(ctx, ep12s6State.line, "Drivers 60+, injury relativity", 800, 200, { anchor: "middle", size: 30 });
  ep12s6State.line.style.opacity = "0";
}

const ep12Five = ep12Pool.rural.find((p) => p.years === 5);

export const ep12Scene6 = {
  id: "ep12-s6",
  title: "Pooling",
  kind: "film",
  setup: ep12s6Setup,
  beats: [
    {
      caption: `Thin data is cured by more claims: pooling. Pool years: five years of rural claims, each brought to today's level with trend, give ${ep12Five.claims} claims and Z = ${motorDec(ep12Five.z, 2)}.`,
      more: {
        title: "Pooling years",
        text: [
          "Pooling means putting together claims from several sources so that each estimate rests on more of them. The simplest source is your own past.",
          `Illustration: if each year brought the same ${ep12Pool.rural[0].claims} rural injury claims, ${ep12Pool.rural.map((p) => `${p.years} year${p.years > 1 ? "s" : ""} give ${p.claims} claims and Z = √(${p.claims} ÷ ${motorNum(ep12Pool.full)}) = ${motorDec(p.z, 2)}`).join("; ")}.`,
          "Older years must first be made comparable: claims inflation and trend (from the Records Room) bring their costs and frequencies to today's level, and changes in cover or law must be allowed for. Pool too far back and the world you are measuring has changed.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep12s6State.years, 600),
    },
    {
      caption: "Pool companies: sister insurers in a group, or a reinsurer's wider book. Pool the market: India's Insurance Information Bureau (IIB) collects industry data, including motor, used for third-party pricing.",
      more: {
        title: "Industry data",
        text: [
          "The Insurance Information Bureau of India was set up under IRDA in 2009. It collects data from insurers across the industry, motor included, and that data is used for third-party pricing (as of 2026-12).",
          "Pooled industry data gives thousands of injury claims where one insurer has a few hundred. Its shape is steady; its level may not fit your own customers exactly, so a company blends the two, just as credibility blends a level with the borrowed model.",
          "Reinsurers see large injury claims from many insurers, so they are a natural source for the tail of the cost, the part we price next.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s6State.years, 300);
        for (const g of ep12s6State.circles.children) await sceneFadeIn(ctx, g, 400);
      },
    },
    {
      caption: `Or shrink, as at the Tuning Shop. Ridge at λ = ${ep12Ridge.lam} only nudges the 60+ relativity from ${ep12Rel(ep12Reg.ridge[0].rel["driver_age=60+"])} to ${ep12Rel(ep12Ridge.rel["driver_age=60+"])}. Shrinking towards property damage's ${ep12Rel(ep12Borrow.pd_relativities["driver_age=60+"])} does better.`,
      more: {
        title: "Shrink towards what?",
        text: [
          `Regularisation pulls each coefficient towards 0, which is relativity 1. At the Tuning Shop, cross-validation chose λ = ${ep12Ridge.lam} for this injury model. Drivers 18–24 moved from ${ep12Rel(ep12Reg.ridge[0].rel["driver_age=18-24"])} to ${ep12Rel(ep12Ridge.rel["driver_age=18-24"])}; drivers 60+ from ${ep12Rel(ep12Reg.ridge[0].rel["driver_age=60+"])} to ${ep12Rel(ep12Ridge.rel["driver_age=60+"])}.`,
          `For 60+ the truth is ${motorDec(ep12Reg.true["driver_age=60+"], 2)}, above 1, so shrinking towards 1 can only go part of the way. Borrowing amounts to shrinking towards a better target: the property-damage relativity, ${ep12Rel(ep12Borrow.pd_relativities["driver_age=60+"])}, measured on many claims.`,
          "Both ideas answer the same worry: a coefficient estimated from few claims should not be allowed to wander far without strong evidence.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s6State.circles, 300);
        await sceneFadeIn(ctx, ep12s6State.line, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 7 */

const ep12s7State = { bars: [], cap: null, read: null, f: null };
const ep12s7Ids = ["g-lhs", "g-eq", "g-frac", "g-eq2", "g-ans"];
const ep12Sorted = [...ep12Claims].sort((a, b) => a - b);
const ep12BarY = 560;
const ep12BarSy = (v) => ep12BarY - (v / 135000) * 400;

/** Draw the sorted claims as thin bars, cut at `cap` (or uncut). */
export function ep12ClaimBars(ctx, parent, cap) {
  const g = ctx.el("g", {}, parent);
  const slot = 1300 / ep12Sorted.length;
  ctx.el("line", { x1: 140, y1: ep12BarY, x2: 1460, y2: ep12BarY, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, g);
  const bars = ep12Sorted.map((c, i) => {
    const x = 150 + i * slot;
    const top = cap ? Math.min(c, cap) : c;
    const kept = ctx.el("rect", { x, y: ep12BarSy(top), width: slot * 0.75, height: ep12BarY - ep12BarSy(top), style: "fill: var(--tone-cost)" }, g);
    const cut = ctx.el("rect", { x, y: ep12BarSy(c), width: slot * 0.75, height: Math.max(0, ep12BarSy(top) - ep12BarSy(c)), style: "fill: var(--tone-rose)" }, g);
    return { kept, cut, c };
  });
  const line = ctx.el("line", { x1: 140, y1: 0, x2: 1460, y2: 0, style: "stroke: var(--tone-prompt); stroke-width: 4; stroke-dasharray: 14 10" }, g);
  const label = sceneText(ctx, g, "", 160, 0, { tone: "prompt", size: 26 });
  const set = (c) => {
    for (const b of bars) {
      const top = c ? Math.min(b.c, c) : b.c;
      b.kept.setAttribute("y", ep12BarSy(top));
      b.kept.setAttribute("height", ep12BarY - ep12BarSy(top));
      b.cut.setAttribute("y", ep12BarSy(b.c));
      b.cut.setAttribute("height", Math.max(0, ep12BarSy(top) - ep12BarSy(b.c)));
    }
    line.style.opacity = c ? "1" : "0";
    label.style.opacity = c ? "1" : "0";
    if (c) {
      line.setAttribute("y1", ep12BarSy(c));
      line.setAttribute("y2", ep12BarSy(c));
      label.setAttribute("y", ep12BarSy(c) - 14);
      label.textContent = `cap ${motorEur(c)}`;
    }
  };
  set(cap);
  return { group: g, set };
}

function ep12s7Setup(ctx) {
  ep12s7State.bars = ep12ClaimBars(ctx, ctx.root, null);
  ep12s7State.read = sceneText(ctx, ctx.root, "", 800, 70, { anchor: "middle", size: 32 });
  ep12s7State.f = formulaDraw(ctx, fRow([
    fText("large-loss load", { id: "g-lhs", tone: "rose" }), fOp("=", { id: "g-eq" }),
    fFrac(fText(`excess ${motorEur(ep12Large.excess)}`), fText(`exposure ${motorNum(ep12Large.exposure, 1)}`), { id: "g-frac" }),
    fOp("=", { id: "g-eq2" }), fNum(`${motorEur(ep12Large.load, 2)}`, { id: "g-ans", tone: "rose" }),
  ]), { x: 800, y: 70, size: 36, align: "centre" });
  formulaHide(ep12s7State.f, ep12s7Ids);
}

const ep12Over = ep12Large.over_excess_cents.map((v) => motorEur(v, 2)).join(" + ");

export const ep12Scene7 = {
  id: "ep12-s7",
  title: "Attritional and large",
  kind: "film",
  setup: ep12s7Setup,
  beats: [
    {
      caption: `Now cost. Here are the ${ep12Large.claims} injury claims, smallest to largest. Most cost a few thousand euros; a handful tower over the rest.`,
      run: (ctx) => ctx.animate(ep12s7State.bars.group, [{ opacity: 0 }, { opacity: 1 }], { duration: 900 }),
    },
    {
      caption: `Split them at the ${motorEur(ep12Large.cap)} cap from the Severity Garage. Below it lies the attritional part; above it, the large part. ${ep12Large.over.length} claims cross the line.`,
      more: {
        title: "Attritional and large",
        text: [
          `Attritional claims are the everyday ones: frequent, moderate, and steady from year to year. Here the attritional part is every claim cut at ${motorEur(ep12Large.cap)}: a ${motorEur(ep12Large.over[0])} claim counts as ${motorEur(ep12Large.cap)}, a ${motorEur(ep12Sorted[0])} claim stays as it is.`,
          `The large part is whatever lies above the cap. The ${ep12Large.over.length} claims above it cost ${ep12Large.over_cents.map((v) => motorEur(v, 2)).join(", ")}; their parts above ${motorEur(ep12Large.cap)} are ${ep12Over} = ${motorEur(ep12Large.excess_cents, 2)}, about ${motorEur(ep12Large.excess)}.`,
          "Modelling the two parts separately keeps a few giant claims from swinging every relativity of the severity model.",
        ],
      },
      run: async (ctx) => {
        ep12s7State.bars.set(ep12Large.cap);
        await ctx.animate(ep12s7State.bars.group, [{ opacity: 0.4 }, { opacity: 1 }], { duration: 600 });
      },
    },
    {
      caption: `The attritional part gives a steady capped severity: ${motorEur(ep12Large.capped_total)} ÷ ${ep12Large.claims} = ${motorEur(ep12Large.capped_severity)}. The ${ep12Large.over.length} tops above the cap, ${motorEur(ep12Large.excess)} in all, are set aside.`,
      run: async (ctx) => {
        ep12s7State.read.textContent = `capped severity ${motorEur(ep12Large.capped_severity)} · excess ${motorEur(ep12Large.excess)}`;
        await sceneFadeIn(ctx, ep12s7State.read, 500);
      },
    },
    {
      caption: `Large-loss load = excess cost ÷ exposure = ${motorEur(ep12Large.excess)} ÷ ${motorNum(ep12Large.exposure, 1)} car-years = ${motorEur(ep12Large.load, 2)}. Every car pays a little towards the rare giant claim.`,
      more: {
        title: "The load, step by step",
        text: [
          `The large-loss load is the cost above the cap, shared over every car-year insured. Excess = ${ep12Over} = ${motorEur(ep12Large.excess_cents, 2)}, about ${motorEur(ep12Large.excess)}. Exposure = ${motorNum(ep12Large.exposure, 1)} car-years.`,
          `${motorNum(ep12Large.excess)} ÷ ${motorNum(ep12Large.exposure, 1)} = ${motorDec(ep12Large.load_exact, 4)}, about ${motorEur(ep12Large.load, 2)} per car-year.`,
          `Nothing is lost. All claims cost ${motorEur(ep12Large.total)} = ${motorEur(ep12Large.capped_total)} capped + ${motorEur(ep12Large.excess)} excess. Per car-year: ${motorEur(ep12Large.pure_premium, 2)} = ${motorEur(ep12Large.caps.find((c) => c.cap === ep12Large.cap).attritional, 2)} attritional + ${motorEur(ep12Large.load, 2)} load.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep12s7State.read, 300);
        await formulaBuild(ctx, ep12s7State.f, ep12s7Ids, { each: 300 });
      },
    },
  ],
};
