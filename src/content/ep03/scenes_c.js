/**
 * scenes_c.js — episode 3, scene 4 (the showpiece), decision 2 and scene 5:
 * claims rain onto a car park of 1,000 cars, the learner turns a dial for λ
 * and watches the bars, then finds the λ at which half the cars claim; a year
 * split into halves shows why λ grows with exposure.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTimeline } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { fRow, fOp, fNum, fVar, fSup } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep03CarPark, ep03LiveBars, ep03Probs, ep03Pois } from "./ep03_world.js";

const ep03Pc = bibleFigures.ep03.poisson;
const ep03Hf = bibleFigures.ep03.half;
const ep03Goal = bibleFigures.ep03.half_target;
const ep03Lam = (v) => `λ = ${motorDec(v, 2)}`;

/** The car park, its bars, a legend and a readout: shared by scene 4 and decision 2. */
function ep03ParkScene(ctx, state) {
  state.park = ep03CarPark(ctx, ctx.root, 80, 120, 17);
  sceneText(ctx, ctx.root, "1,000 insured cars", 420, 92, { anchor: "middle", cls: "scene-small" });
  const legend = [["No claim", "rgba(251,241,220,0.22)"], ["1 claim", "var(--tone-claims)"], ["2 claims", "var(--tone-sun)"], ["3 or more", "var(--tone-rose)"]];
  legend.forEach(([label, fill], i) => {
    ctx.el("rect", { x: 90 + i * 175, y: 584, width: 22, height: 16, rx: 3, style: `fill: ${fill}` });
    sceneText(ctx, ctx.root, label, 120 + i * 175, 600, { cls: "scene-small" });
  });
  state.bars = ep03LiveBars(ctx, ctx.root, {
    x: 1170, y: 160, width: 270, step: 58, labels: ["0 claims", "1", "2", "3", "4", "5 or more"],
    tones: ["muted", "claims", "sun", "rose", "rose", "rose"],
  });
  sceneText(ctx, state.bars.group, "Share of cars", 1300, 112, { anchor: "middle", cls: "scene-small" });
  state.readout = sceneText(ctx, state.bars.group, "", 1300, 560, { anchor: "middle", size: 30, tone: "claims" });
  state.dialGroup = ctx.el("g", {});
}

/** Show a λ everywhere at once: cars, bars and readout. */
function ep03ParkShow(state, lam) {
  state.park.show(lam);
  state.bars.set(ep03Probs(lam));
  state.readout.textContent = `At least one claim: ${motorPct(1 - ep03Pois(lam, 0), 1)}`;
}

/* ------------------------------------------------------------ scene 4 */

const ep03s4State = { park: null, bars: null, readout: null, dialGroup: null, tally: null };

function ep03s4Setup(ctx) {
  ep03ParkScene(ctx, ep03s4State);
  ep03s4State.bars.group.style.opacity = "0";
  ep03s4State.tally = ctx.el("g", {});
  [["No claim", 0, "paper"], ["One claim", 1, "claims"], ["Two claims", 2, "sun"]].forEach(([label, k, tone], i) => {
    sceneText(ctx, ep03s4State.tally, `${label}: 1,000 × ${motorDec(ep03Pc.p_show[k], k < 2 ? 3 : 4)} ≈ ${ep03Pc.per_1000[k]}`, 1200, 260 + i * 80, { anchor: "middle", size: 34, tone });
  });
  ep03s4State.tally.style.opacity = "0";
}

async function ep03s4Rain(ctx) {
  const { park } = ep03s4State;
  const hit = park.order.slice(park.cars.length - Math.round(park.cars.length * ep03Pc.at_least_one));
  const drops = hit.map((i, j) => {
    const [x, y] = park.spot(i);
    const drop = ctx.el("ellipse", { cx: x, cy: y, rx: 4, ry: 9, style: "fill: var(--tone-sky)" });
    drop.style.opacity = "0";
    return { drop, y, delay: (j * 37) % 900 };
  });
  await Promise.all(drops.map(({ drop, y, delay }) => ctx.animate(drop,
    [{ opacity: 1, transform: `translateY(${80 - y}px)` }, { opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(0)" }],
    { duration: 900, delay, easing: "ease-in" })));
  for (const { drop } of drops) drop.remove();
  ep03ParkShow(ep03s4State, ep03Pc.lam);
  await sceneFadeIn(ctx, ep03s4State.tally, 500);
}

export const ep03Scene4 = {
  id: "ep03-s4",
  title: "Rain on the car park",
  kind: "film",
  setup: ep03s4Setup,
  beats: [
    {
      caption: `Picture 1,000 insured cars, each with λ = ${ep03Pc.lam}. A year of claims rains down: about ${ep03Pc.per_1000[0]} stay dry, ${ep03Pc.per_1000[1]} are hit once and ${ep03Pc.per_1000[2]} twice.`,
      more: {
        title: "From chances to counts",
        text: [
          `If each of 1,000 cars follows a Poisson with λ = ${ep03Pc.lam}, the expected number with each count is 1,000 × its chance.`,
          `No claim: 1,000 × ${motorDec(ep03Pc.p_show[0], 3)} = ${ep03Pc.per_1000[0]}. One claim: 1,000 × ${motorDec(ep03Pc.p_show[1], 3)} = ${ep03Pc.per_1000[1]}. Two claims: 1,000 × ${motorDec(ep03Pc.p_show[2], 4)} = ${motorDec(1000 * ep03Pc.p_show[2], 1)}, about ${ep03Pc.per_1000[2]}.`,
          `Claims in all: ${ep03Pc.per_1000[1]} × 1 + ${ep03Pc.per_1000[2]} × 2 = ${ep03Pc.per_1000[1] + 2 * ep03Pc.per_1000[2]}, which is 1,000 × λ = ${motorNum(1000 * ep03Pc.lam)}. A real year would wobble around these numbers; the park shows the expected picture.`,
        ],
      },
      run: (ctx) => ep03s4Rain(ctx),
    },
    {
      caption: "Now you hold the dial. Turn λ up to 1 or more, and watch the rain and the bars change. Let go to carry on.",
      more: {
        title: "What to look for",
        text: [
          "Small λ: almost every car stays dry and the bars are a tall 0 and a short 1.",
          `At λ = 1 a car is as likely to have one claim as none: e^(−1) = ${motorDec(Math.exp(-1), 3)} for both, since P(1) = 1 × e^(−1) ÷ 1!.`,
          "As λ grows the bars shift to the right and spread out. That spreading is the variance growing with the mean, since for a Poisson both equal λ.",
          "A real motor book has λ near 0.1 per car-year, so the left end of the dial is where insurers live; a taxi fleet sits further round.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep03s4State.tally, 300);
        await sceneFadeIn(ctx, ep03s4State.bars.group, 400);
        ep03s4State.dialGroup.replaceChildren();
        await ctx.ask({
          type: "dial", root: ep03s4State.dialGroup, prompt: "Turn λ", cx: 930, cy: 330, r: 110, min: 0, max: 3, step: 0.05,
          value: ep03Pc.lam, format: ep03Lam, onChange: (v) => ep03ParkShow(ep03s4State, v), until: (v) => v >= 1,
        });
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const ep03d2State = { park: null, bars: null, readout: null, dialGroup: null, answer: null };

function ep03d2Setup(ctx) {
  ep03ParkScene(ctx, ep03d2State);
  ep03ParkShow(ep03d2State, ep03Pc.lam);
  ep03d2State.answer = sceneText(ctx, ctx.root, "", 800, 660, { anchor: "middle", size: 36, tone: "right" });
}

export const ep03Decision2 = {
  id: "ep03-d2",
  title: "Half the cars claim",
  kind: "decision",
  setup: ep03d2Setup,
  beats: [
    { caption: "Your call. A busy taxi fleet claims far more often. At what λ would half of all its cars claim at least once in a year?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Turn the dial until the share with at least one claim is as close to 50% as you can get, then let go.",
      run: async (ctx) => {
        let start = ep03Pc.lam;
        for (;;) {
          ep03d2State.dialGroup.replaceChildren();
          const lam = await ctx.ask({
            type: "dial", root: ep03d2State.dialGroup, prompt: "Find λ", cx: 930, cy: 330, r: 110, min: 0, max: 3, step: 0.05,
            value: start, format: ep03Lam, onChange: (v) => ep03ParkShow(ep03d2State, v), target: 0.7, tolerance: 0.051,
          });
          ep03ParkShow(ep03d2State, lam);
          start = lam;
          if (lam >= ep03Goal.lo - 1e-9 && lam <= ep03Goal.hi + 1e-9) return;
          const share = motorPct(1 - ep03Pois(lam, 0), 1);
          ctx.hint(`At ${ep03Lam(lam)}, ${share} of cars claim at least once. ${lam < ep03Goal.lo ? "Turn it further up." : "That is past half: turn it back."}`, 5000);
          await ctx.wait(5000);
        }
      },
    },
    {
      caption: `Half claim when 1 − e^(−λ) = 0.5, so e^(−λ) = 0.5 and λ = ln 2 = ${motorDec(ep03Goal.lam, 3)}. The natural logarithm finds it exactly.`,
      more: {
        title: "Solving with ln",
        text: [
          "The share of cars with at least one claim is 1 − e^(−λ). We want it to equal 0.5.",
          "Step 1: 1 − e^(−λ) = 0.5, so e^(−λ) = 1 − 0.5 = 0.5.",
          "Step 2: e^(−λ) = 1 ÷ e^λ, so 1 ÷ e^λ = 0.5, which means e^λ = 2.",
          `Step 3: ln undoes exp, so λ = ln 2 = ${motorDec(ep03Goal.lam, 3)}. The dial moves in steps of 0.05, so the nearest you could reach was 0.70, where ${motorPct(1 - ep03Pois(0.7, 0), 1)} claim.`,
          "Notice that the expected count at λ = 0.693 is 0.693 claims per car, yet only half the cars claim: the other cars' claims are piled onto the cars that claim twice or more.",
        ],
      },
      run: async (ctx) => {
        ep03d2State.answer.textContent = `λ = ln 2 = ${motorDec(ep03Goal.lam, 3)}`;
        await sceneFadeIn(ctx, ep03d2State.answer, 500);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep03s5State = { axis: null, halves: [], labels: [], formula: null, whole: null };
const ep03s5Ids = ["h-a", "h-x", "h-b", "h-eq", "h-c", "h-eq2", "h-d"];

function ep03s5Setup(ctx) {
  ep03s5State.axis = motorTimeline(ctx, ctx.root, { x: 320, y: 330, width: 960, label: "One car, one year" });
  ep03s5State.halves = [[0, 6], [6, 12]].map(([a, b]) => ctx.el("rect", {
    x: ep03s5State.axis.monthX(a) + 3, y: 200, width: ep03s5State.axis.monthX(b) - ep03s5State.axis.monthX(a) - 6, height: 70, rx: 12,
    style: "fill: var(--tone-exposure)",
  }));
  ep03s5State.labels = [3, 9].map((m) => sceneText(ctx, ctx.root, `λ ÷ 2 = ${motorDec(ep03Hf.half, 2)}`, ep03s5State.axis.monthX(m), 248, { anchor: "middle", size: 32 }));
  for (const l of ep03s5State.labels) l.style.fill = "#2A1236";
  for (const n of [...ep03s5State.halves, ...ep03s5State.labels]) n.style.opacity = "0";
  ep03s5State.formula = formulaDraw(ctx, fRow([
    fSup(fVar("e"), fNum(motorDec(-ep03Hf.half, 2)), { id: "h-a" }), fOp("×", { id: "h-x" }), fSup(fVar("e"), fNum(motorDec(-ep03Hf.half, 2)), { id: "h-b" }),
    fOp("=", { id: "h-eq" }), fRow([fNum(motorDec(ep03Hf.e_half, 4)), fOp("×"), fNum(motorDec(ep03Hf.e_half, 4))], { id: "h-c" }),
    fOp("=", { id: "h-eq2" }), fRow([fNum(motorDec(ep03Hf.product, 4), { tone: "claims" }), fOp("="), fSup(fVar("e"), fNum(motorDec(-ep03Hf.lam, 1)))], { id: "h-d" }),
  ]), { x: 800, y: 500, size: 46, align: "centre" });
  formulaHide(ep03s5State.formula, ep03s5Ids);
  ep03s5State.whole = sceneText(ctx, ctx.root, `Half a year: λ = ${ep03Hf.lam} × 0.5 = ${motorDec(ep03Hf.half, 2)}`, 800, 630, { anchor: "middle", size: 40, tone: "exposure" });
  ep03s5State.whole.style.opacity = "0";
}

export const ep03Scene5 = {
  id: "ep03-s5",
  title: "Half a year, half the λ",
  kind: "film",
  setup: ep03s5Setup,
  beats: [
    {
      caption: `Why does λ grow with exposure? Split one car's year into two halves. Claims in each half are independent, each Poisson with λ ÷ 2 = ${motorDec(ep03Hf.half, 2)}.`,
      run: async (ctx) => {
        for (let i = 0; i < 2; i += 1) {
          await sceneFadeIn(ctx, ep03s5State.halves[i], 400);
          await sceneFadeIn(ctx, ep03s5State.labels[i], 300);
        }
      },
    },
    {
      caption: `No claim all year means none in either half: e^(−${motorDec(ep03Hf.half, 2)}) × e^(−${motorDec(ep03Hf.half, 2)}) = ${motorDec(ep03Hf.product, 4)} = e^(−${ep03Hf.lam}), exactly the full-year Poisson.`,
      more: {
        title: "Adding Poissons",
        text: [
          `For independent events, chances multiply. The chance of no claim in January to June is e^(−${motorDec(ep03Hf.half, 2)}) = ${motorDec(ep03Hf.e_half, 4)}, and the same for July to December. No claim in both: ${motorDec(ep03Hf.e_half, 4)} × ${motorDec(ep03Hf.e_half, 4)} = ${motorDec(ep03Hf.product, 4)}.`,
          `By the power rule, e^(−${motorDec(ep03Hf.half, 2)}) × e^(−${motorDec(ep03Hf.half, 2)}) = e^(−${ep03Hf.lam}), the full-year P(0) = ${motorDec(ep03Hf.e_full, 4)}.`,
          "The same works for every count, not only zero: the total of two independent Poisson counts with means λ₁ and λ₂ is itself Poisson with mean λ₁ + λ₂. Claims from two halves, two cars or a thousand cars simply add up.",
        ],
      },
      run: (ctx) => formulaBuild(ctx, ep03s5State.formula, ep03s5Ids, { each: 300 }),
    },
    {
      caption: `So λ scales with exposure: a car insured for half a year has λ = ${motorDec(ep03Hf.half, 2)}. The expected count is always frequency × exposure.`,
      more: {
        title: "Exposure in the Poisson",
        text: [
          `At the Quote Desk, frequency was claims per car-year. The Poisson's λ is the expected count for the time actually insured: λ = frequency × exposure.`,
          `A frequency of ${ep03Hf.lam} per car-year gives λ = ${ep03Hf.lam} × 1 = ${ep03Hf.lam} for a full year, ${ep03Hf.lam} × 0.5 = ${motorDec(ep03Hf.half, 2)} for six months, and ${ep03Hf.lam} × 0.25 = ${motorDec(ep03Hf.lam * 0.25, 3)} for three months.`,
          "This is why the Records Room worked so hard on earned exposure: every car's expected claims are scaled by its time at risk.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep03s5State.whole, 500),
    },
  ],
};
