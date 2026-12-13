/**
 * scenes_f.js — episode 12, decision 4 and scene 8: the learner slides the
 * cap to find the highest one with at least 10 claims above it (the total
 * never moves); then the Pareto tail, its mean excess, and why one claim can
 * dominate the large-loss load.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorEur } from "../shared/motor_format.js";
import { fRow, fText, fOp, fSup, fParen, fFrac, fVar } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep12Large, ep12Pareto } from "./ep12_world.js";
import { ep12ClaimBars } from "./scenes_e.js";

/* --------------------------------------------------------- decision 4 */

const ep12d4State = { bars: null, read: null, group: null };
const ep12Caps = ep12Large.caps;
const ep12Steady = ep12Caps.findIndex((c) => c.cap === ep12Large.steady_cap);
const ep12Start = ep12Caps.findIndex((c) => c.cap === ep12Large.cap);

function ep12d4Show(i) {
  const c = ep12Caps[i];
  ep12d4State.bars.set(c.cap);
  ep12d4State.read.textContent = `${c.over} claims above · load ${motorEur(c.load, 2)} + attritional ${motorEur(c.attritional, 2)} = ${motorEur(c.sum, 2)} per car-year`;
  ep12d4State.read.style.fill = `var(--tone-${c.over >= ep12Large.steady_claims ? "right" : "prompt"})`;
}

function ep12d4Setup(ctx) {
  ep12d4State.bars = ep12ClaimBars(ctx, ctx.root, ep12Large.cap);
  ep12d4State.read = sceneText(ctx, ctx.root, "", 800, 70, { anchor: "middle", size: 30 });
  ep12d4State.group = ctx.el("g", {});
  ep12d4Show(ep12Start);
}

export const ep12Decision4 = {
  id: "ep12-d4",
  title: "Slide the cap",
  kind: "decision",
  setup: ep12d4Setup,
  beats: [
    {
      caption: `Your call. A load resting on ${ep12Large.over.length} claims is thin data inside thin data. Suppose the load should rest on at least ${ep12Large.steady_claims} claims above the cap.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: `Slide the cap and watch the count. Find the highest cap that leaves at least ${ep12Large.steady_claims} claims above it.`,
      run: async (ctx) => {
        ep12d4State.group.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep12d4State.group, prompt: "Cap", x1: 260, x2: 1340, y: 630,
          min: 0, max: ep12Caps.length - 1, step: 1, value: ep12Start,
          stops: ep12Caps.map((c, i) => ({ value: i, label: `${c.cap / 1000}k` })),
          format: (i) => motorEur(ep12Caps[i].cap),
          onChange: (i) => {
            ep12d4Show(i);
            if (i === ep12Steady || ctx.reducedMotion) return;
            ctx.hint(i > ep12Steady ? `Only ${ep12Caps[i].over} claims above: too few to measure a load.`
              : `Lower than needed: ${motorEur(ep12Caps[i + 1].cap)} still leaves ${ep12Caps[i + 1].over} above.`, 2200);
          },
          until: (i) => i === ep12Steady, answer: ep12Steady,
        });
        ep12d4State.group.replaceChildren();
        ep12d4Show(ep12Steady);
      },
    },
    {
      caption: `${motorEur(ep12Large.steady_cap)}: ${ep12Caps[ep12Steady].over} claims above, load ${motorEur(ep12Caps[ep12Steady].load, 2)}. Yet the total stays ${motorEur(ep12Caps[ep12Steady].sum, 2)} per car-year: a cap only moves cost between the two parts.`,
      more: {
        title: "The cap is a split, not a saving",
        text: [
          `At ${motorEur(ep12Large.cap)}: attritional ${motorEur(ep12Caps[ep12Start].attritional, 2)} + load ${motorEur(ep12Caps[ep12Start].load, 2)} = ${motorEur(ep12Caps[ep12Start].sum, 2)}. At ${motorEur(ep12Large.steady_cap)}: ${motorEur(ep12Caps[ep12Steady].attritional, 2)} + ${motorEur(ep12Caps[ep12Steady].load, 2)} = ${motorEur(ep12Caps[ep12Steady].sum, 2)}. Each claim is counted once, partly below the cap and partly above.`,
          `A lower cap rests the load on more claims, so it wobbles less from year to year. The price: more of the cost is shared equally by every car instead of following driver age and location through the severity model.`,
          `Rohan's quote keeps the ${motorEur(ep12Large.cap)} cap set at the Severity Garage. Choosing a cap is judgement: high enough that the attritional part keeps its shape, low enough that the large part has something to measure.`,
        ],
      },
      run: async (ctx) => {
        ep12d4State.group.replaceChildren();
        ep12d4Show(ep12Steady);
        await ctx.animate(ep12d4State.read, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 600 });
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 8 */

const ep12P = ep12Pareto;
const ep12s8State = { axes: null, curve: null, marks: [], f1: null, f2: null, big: null };
const ep12s8Ids1 = ["p-lhs", "p-eq", "p-rhs"];
const ep12s8Ids2 = ["m-lhs", "m-eq", "m-frac", "m-eq2", "m-num"];
const ep12Surv = (x) => ep12P.survival.find((s) => s.x === x);

function ep12s8Setup(ctx) {
  ep12s8State.f1 = formulaDraw(ctx, fRow([
    fText("P(X > x)", { id: "p-lhs", tone: "claims" }), fOp("=", { id: "p-eq" }),
    fSup(fParen(fRow([fVar("θ"), fOp("÷"), fVar("x")])), fVar("α"), { id: "p-rhs", tone: "model" }),
  ]), { x: 800, y: 80, size: 44, align: "centre" });
  ep12s8State.f2 = formulaDraw(ctx, fRow([
    fText("mean excess over θ", { id: "m-lhs", tone: "rose" }), fOp("=", { id: "m-eq" }),
    fFrac(fVar("θ"), fRow([fVar("α"), fOp("−"), fText("1")]), { id: "m-frac", tone: "model" }), fOp("=", { id: "m-eq2" }),
    fText(`${motorNum(ep12P.theta)} ÷ ${motorDec(ep12P.alpha_minus_one, 1)} = ${motorEur(ep12P.mean_excess)}`, { id: "m-num", tone: "rose" }),
  ]), { x: 800, y: 200, size: 38, align: "centre" });
  formulaHide(ep12s8State.f1, ep12s8Ids1);
  formulaHide(ep12s8State.f2, ep12s8Ids2);
  ep12s8State.axes = motorAxes(ctx, ctx.root, {
    x: 300, y: 610, width: 1000, height: 300, xmin: 100000, xmax: 1000000, ymin: 0, ymax: 1,
    xticks: [100000, 250000, 500000, 750000, 1000000].map((v) => ({ v, t: motorEur(v) })),
    yticks: [0, 0.5, 1].map((v) => ({ v, t: motorDec(v, 1) })), ylabel: "chance a large claim costs more than x",
  });
  const pts = ep12P.curve.map((c) => [ep12s8State.axes.sx(c.x), ep12s8State.axes.sy(c.p)]);
  ep12s8State.curve = motorPolyline(ctx, ctx.root, pts, "claims", 6);
  ep12s8State.axes.group.style.opacity = "0";
  ep12s8State.curve.style.opacity = "0";
  ep12s8State.marks = [200000, 1000000].map((x) => {
    const s = ep12Surv(x);
    const g = ctx.el("g", {});
    const px = ep12s8State.axes.sx(x);
    const py = ep12s8State.axes.sy(s.p);
    ctx.el("circle", { cx: px, cy: py, r: 12, style: "fill: var(--tone-sun)" }, g);
    sceneText(ctx, g, `${motorEur(x)}: ${motorDec(s.p, x === 1000000 ? 4 : 3)}`, px + (x === 1000000 ? -20 : 24), py - 24, { anchor: x === 1000000 ? "end" : "start", cls: "scene-small", tone: "sun" });
    g.style.opacity = "0";
    return g;
  });
}

const ep12S2 = ep12Surv(200000);
const ep12S10 = ep12Surv(1000000);
const ep12One = ep12P.one_claim;

export const ep12Scene8 = {
  id: "ep12-s8",
  title: "The Pareto tail",
  kind: "film",
  setup: ep12s8Setup,
  beats: [
    {
      caption: "The large part needs a curve for its tail. The Pareto: the chance a large claim costs more than x is (θ ÷ x)^α, for any x from θ upwards.",
      more: {
        title: "The Pareto distribution",
        text: [
          "The Pareto describes claims that start at a threshold θ and can run on almost without end. P(X > x) = (θ ÷ x)^α: at x = θ the chance is 1 (every large claim is at least θ), and it falls as x grows, but slowly.",
          "α measures how quickly the tail thins: a big α means giant claims are very rare; a small α means they keep turning up. Compare a Gamma distribution, whose tail dies away far faster.",
          `The simulator behind the Small Motor Book makes ${Math.round(ep12P.large_share * 100)}% of injury claims large, drawn from a Pareto with θ = ${motorEur(ep12P.theta)} and α = ${motorDec(ep12P.alpha, 1)}. Other claims come from a gentler curve.`,
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep12s8State.f1, ep12s8Ids1, { each: 350 });
        await sceneFadeIn(ctx, ep12s8State.axes.group, 400);
        await sceneFadeIn(ctx, ep12s8State.curve, 800);
      },
    },
    {
      caption: `With θ = €100,000 and α = ${motorDec(ep12P.alpha, 1)}: P(X > €200,000) = 0.5^${motorDec(ep12P.alpha, 1)} = ${motorDec(ep12S2.p, 3)}. P(X > €1,000,000) = 0.1^${motorDec(ep12P.alpha, 1)} = ${motorDec(ep12S10.p, 4)}: one large claim in ${Math.round(1 / ep12S10.p)}.`,
      more: {
        title: "A power, worked with logs",
        text: [
          `For x = €200,000: θ ÷ x = ${motorNum(ep12P.theta)} ÷ ${motorNum(200000)} = ${motorDec(ep12S2.ratio, 1)}. To raise ${motorDec(ep12S2.ratio, 1)} to the power ${motorDec(ep12P.alpha, 1)}, use the log rule a^b = e^(b × ln a): ln ${motorDec(ep12S2.ratio, 1)} = ${motorDec(ep12S2.ln, 3)}; × ${motorDec(ep12P.alpha, 1)} = ${motorDec(ep12S2.power, 3)}; e^(${motorDec(ep12S2.power, 3)}) = ${motorDec(ep12S2.p, 4)}.`,
          `For x = €1,000,000: θ ÷ x = ${motorDec(ep12S10.ratio, 1)}; ln ${motorDec(ep12S10.ratio, 1)} = ${motorDec(ep12S10.ln, 3)}; × ${motorDec(ep12P.alpha, 1)} = ${motorDec(ep12S10.power, 3)}; e^(${motorDec(ep12S10.power, 3)}) = ${motorDec(ep12S10.p, 4)}. 1 ÷ ${motorDec(ep12S10.p, 4)} ≈ ${Math.round(1 / ep12S10.p)}.`,
          `Ten times the threshold, and still more than 1 large claim in ${Math.round(1 / ep12S10.p)} gets there. That slow fall is what "heavy-tailed" means.`,
        ],
      },
      run: async (ctx) => {
        for (const m of ep12s8State.marks) await sceneFadeIn(ctx, m, 400);
      },
    },
    {
      caption: `Mean excess: the average amount by which claims above a threshold go past it. For the Pareto over θ it is θ ÷ (α − 1) = ${motorEur(ep12P.mean_excess)}.`,
      more: {
        title: "Where θ ÷ (α − 1) comes from",
        text: [
          `First, a Pareto looks the same at every scale. For any d at least θ, the chance a claim above d is more than t times d is (θ ÷ td)^α ÷ (θ ÷ d)^α = (1 ÷ t)^α, whatever d is. So the claims above €200,000 are the claims above €100,000, stretched to twice the size: the mean excess grows in step with the threshold.`,
          `Second, its value at θ. The mean excess is the area under the curve P(X > x) to the right of θ (the average of a quantity that is never negative equals the area under its chance-of-exceeding curve). For (θ ÷ x)^α that area is θ ÷ (α − 1), a standard calculus result: ${motorNum(ep12P.theta)} ÷ ${motorDec(ep12P.alpha_minus_one, 1)} = ${motorNum(ep12P.mean_excess)}.`,
          `So over €200,000 the mean excess is ${motorEur(ep12P.mean_excess_at[1].e)}; over €500,000, ${motorEur(ep12P.mean_excess_at[2].e)}. With α at 1 or below the area never ends: the average claim is infinite.`,
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep12s8State.f2, ep12s8Ids2, { each: 300 }),
    },
    {
      caption: `One claim can dominate. A single ${motorEur(ep12One.cost)} claim adds ${motorEur(ep12One.excess)} of excess, ${motorDec(ep12One.times_book_excess, 1)} times the book's whole ${motorEur(ep12Large.excess)}, and lifts the load from ${motorEur(ep12Large.load, 2)} to ${motorEur(ep12One.new_load, 2)}.`,
      more: {
        title: "The tail is thin data too",
        text: [
          `${motorEur(ep12One.cost)} − ${motorEur(ep12P.theta)} = ${motorEur(ep12One.excess)} above the cap. ${motorNum(ep12One.excess)} ÷ ${motorNum(ep12Large.exposure, 1)} = ${motorEur(ep12One.per_car_year, 2)} per car-year on its own. New load: (${motorNum(ep12Large.excess)} + ${motorNum(ep12One.excess)}) ÷ ${motorNum(ep12Large.exposure, 1)} = ${motorEur(ep12One.new_load, 2)}.`,
          `The book's ${ep12Large.over.length} large claims went past the cap by ${motorEur(ep12P.book_mean_excess)} on average, far below the Pareto's ${motorEur(ep12P.mean_excess)}. Illustration from the simulator: ${ep12Large.claims} claims × ${Math.round(ep12P.large_share * 100)}% = ${motorDec(ep12P.expected_large, 1)} Pareto claims a year; × ${motorEur(ep12P.mean_excess)} = ${motorEur(ep12P.long_run_excess)}; ÷ ${motorNum(ep12Large.exposure, 1)} = ${motorEur(ep12P.long_run_load, 2)} per car-year.`,
          `So the measured ${motorEur(ep12Large.load, 2)} is probably low: three claims cannot measure a tail. That is why large-loss loads are set on pooled years, industry or reinsurance data, with a fitted Pareto, and reviewed every year.`,
        ],
      },
      run: (ctx) => ctx.animate(ep12s8State.curve, [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 900 }),
    },
    {
      caption: "In India, third-party liability for death and bodily injury has no limit (as of 2026-12). With no ceiling on awards, the Pareto's endless tail is the honest picture.",
      more: {
        title: "Unlimited liability and the tail",
        text: [
          "Under the Indian motor policy, the insurer's liability to third parties for death and bodily injury has no upper limit. A court award for a young person disabled for life can run far beyond any car's value.",
          "So an Indian insurer cannot cap its own exposure the way the €100,000 cap does in this model: the cap is only a modelling device that splits the cost. The large part must still be paid, and priced, through the load.",
          "Reinsurance, which takes the part of each claim above an agreed amount, is how insurers protect themselves from the single claim that could dominate a year.",
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
  ],
};
