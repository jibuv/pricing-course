/**
 * questions_b.js — episode 11's finale, questions 8–12: Bühlmann credibility,
 * territory smoothing, penalties, choosing λ by cross-validation, and a
 * judgement call on overlapping factors. The list of all twelve is at the end.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep11Q01, ep11Q02, ep11Q03, ep11Q04, ep11Q05, ep11Q06, ep11Q07 } from "./questions.js";

const ep11Qb = (n, concept, format, rest) => ({ id: `ep11-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 11, format, ...rest });
const ep11Rb = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep11Q08(rng) {
  const n = rng.pick([50, 120, 200, 300, 450]);
  const k = rng.pick([150, 250, 400, 600]);
  const answer = ep11Rb(n / (n + k), 3);
  return ep11Qb(8, "Bühlmann credibility", "numeric", {
    prompt: `Under Bühlmann credibility with k = ${k}, what weight Z does a group with ${n} claims get? (3 decimals)`,
    answer, tolerance: 0.0005, unit: "",
    explain: `Z = n ÷ (n + k) = ${n} ÷ (${n} + ${k}) = ${n} ÷ ${n + k} = ${motorDec(answer, 3)}. A larger k (groups much alike, or noisy data) means own experience earns weight more slowly.`,
  });
}

export function ep11Q09(rng) {
  const ec = rng.pick([100, 150, 200]);
  const nc = Math.round(ec * rng.pick([0.11, 0.12, 0.14]));
  const eb = rng.pick([1000, 1200, 1400]);
  const ed = rng.pick([900, 1100, 1300]);
  const nb = Math.round(eb * rng.pick([0.05, 0.055, 0.06]));
  const nd = Math.round(ed * rng.pick([0.06, 0.065, 0.07]));
  const top = nc + 0.5 * (nb + nd);
  const bottom = ec + 0.5 * (eb + ed);
  const answer = ep11Rb(top / bottom, 4);
  return ep11Qb(9, "Territory smoothing", "numeric", {
    prompt: `Area C (${ec} car-years, ${nc} claims) lies between B (${motorNum(eb)} car-years, ${nb} claims) and D (${motorNum(ed)} car-years, ${nd} claims). Each neighbour counts half. What is C's smoothed frequency? (4 decimals)`,
    answer, tolerance: 0.00005, unit: "",
    picture: { kind: "bars", title: "Car-years", rows: [
      { label: "Area B", value: eb, text: motorNum(eb), tone: "exposure" },
      { label: "Area C", value: ec, text: motorNum(ec), tone: "exposure" },
      { label: "Area D", value: ed, text: motorNum(ed), tone: "exposure" },
    ] },
    explain: `Claims: ${nc} + ½ × (${nb} + ${nd}) = ${motorDec(top, 1)}. Exposure: ${ec} + ½ × (${motorNum(eb)} + ${motorNum(ed)}) = ${motorNum(bottom)}. Smoothed: ${motorDec(top, 1)} ÷ ${motorNum(bottom)} = ${motorDec(answer, 4)}, against C's own ${motorDec(nc / ec, 4)}.`,
  });
}

export function ep11Q10(rng) {
  return ep11Qb(10, "Ridge, lasso and elastic net", "multiSelect", {
    prompt: "Which statements about penalised (regularised) GLMs are true? Select all that apply.",
    options: rng.shuffle([
      { id: "ridge", text: "Ridge adds λΣβ² and pulls every coefficient towards 0, which is relativity 1", why: "True: a squared penalty makes big coefficients expensive." },
      { id: "lasso", text: "Lasso can set a coefficient exactly to 0 and so drop a factor", why: "True: the |β| penalty has a corner at 0 where small effects stop." },
      { id: "cv", text: "Cross-validation chooses λ by scoring fits on data they were not fitted on", why: "True: held-out deviance rewards only what carries over to new policies." },
      { id: "lambda0", text: "The best λ is the one with the lowest deviance on the data used for fitting", why: "False: on its own data λ = 0 always wins, because the penalty can only make that fit worse." },
      { id: "intercept", text: "The intercept should be penalised as hard as the other coefficients", why: "False: shrinking the intercept would move the overall frequency, not just the differences between levels." },
    ]),
    answer: ["ridge", "lasso", "cv"],
    explain: "A penalty trades a little bias for less noise. Ridge shrinks, lasso shrinks and can drop, elastic net mixes the two, and cross-validation picks how hard to push.",
  });
}

export function ep11Q11(rng) {
  const lams = [0, 5, 20, 80, 320];
  const best = rng.int(1, 3);
  const base = rng.pick([140, 180, 220]);
  const dev = lams.map((_, i) => ep11Rb(base + Math.abs(i - best) * rng.pick([2.5, 3.5, 4.5]) + (i === 0 ? 1 : 0), 1));
  const opts = [0, best, 4];
  return ep11Qb(11, "Choosing λ by cross-validation", "choice", {
    prompt: "A ridge-penalised frequency model was scored by 5-fold cross-validation. The chart shows each λ's total held-out deviance. Which λ should the model use?",
    picture: { kind: "bars", title: "Held-out deviance", rows: lams.map((l, i) => ({ label: `λ = ${l}`, value: dev[i], text: motorDec(dev[i], 1), tone: "model" })) },
    answer: `l${best}`,
    options: opts.map((i) => ({
      id: `l${i}`, text: `λ = ${lams[i]}`,
      why: i === best ? `Right: ${motorDec(dev[i], 1)} is the lowest held-out deviance.`
        : i === 0 ? "No penalty fits the training parts best but does worse on the parts held out." : "So strong a penalty flattens real effects too; its held-out score is worse.",
    })),
    explain: `Pick the λ whose held-out deviance is lowest: λ = ${lams[best]} at ${motorDec(dev[best], 1)}. Lower is better because it measures how well the model predicts policies it never saw.`,
  });
}

export function ep11Q12(rng) {
  const corr = rng.pick([0.93, 0.96, 0.98]);
  return ep11Qb(12, "Overlapping factors", "choice", {
    prompt: `In a new book, the dummy for "vehicle over €40k" and the dummy for "luxury brand" have a correlation of ${motorDec(corr, 2)}. With both in the model, their relativities have very wide intervals and swing when one is removed. What is the best next step?`,
    answer: "one",
    options: rng.shuffle([
      { id: "one", text: "Keep one of the two, or combine them into a single factor", why: "Right: they carry nearly the same information, so the fit cannot split the effect. One factor gives a steady relativity." },
      { id: "more", text: "Add an interaction between them to capture the overlap", why: "An interaction adds parameters on the same overlapping cars and makes the estimates even less stable." },
      { id: "ignore", text: "Keep both and publish both relativities as fitted", why: "The combined price for a car in both groups is usually fine; it is the split between the two relativities that is unstable, and that matters when one is used alone." },
    ]),
    explain: "This is multicollinearity: two columns that move together almost perfectly. At correlation 1 the columns would be aliased and the software would drop one. The practical fix is to keep one factor or merge them.",
  });
}

/** Episode 11's own questions, in the order the sitting asks them. */
export const ep11QuizGenerators = [
  ep11Q01, ep11Q02, ep11Q03, ep11Q04, ep11Q05, ep11Q06,
  ep11Q07, ep11Q08, ep11Q09, ep11Q10, ep11Q11, ep11Q12,
];
