/**
 * questions_b.js — episode 13's own quiz, questions 7–12: the lump at zero,
 * the variance power, choosing p from a profile likelihood, a mixing slip,
 * one model or two, and what to check when a Tweedie and a frequency
 * relativity disagree. The list of all twelve is at the end.
 */

import { motorDec, motorNum, motorPct } from "../shared/motor_format.js";
import { ep13Q, ep13R, ep13Q01, ep13Q02, ep13Q03, ep13Q04, ep13Q05, ep13Q06 } from "./questions.js";

export function ep13Q07(rng) {
  const lam = rng.pick([0.06, 0.09, 0.12, 0.18, 0.25]);
  const n = rng.pick([2000, 5000, 10000]);
  const p0 = ep13R(Math.exp(-lam), 4);
  const answer = Math.round(n * p0);
  return ep13Q(7, "The lump at zero", "numeric", {
    prompt: `A book has ${motorNum(n)} policies, each insured a full year, with Poisson claim counts averaging ${motorDec(lam, 2)} per car-year. About how many policies should have a yearly cost of exactly €0? (Use P(N = 0) to 4 decimals.)`,
    answer, tolerance: 1.5, unit: " policies",
    explain: `A policy costs €0 when it makes no claim: P(N = 0) = e^(−${motorDec(lam, 2)}) = ${motorDec(p0, 4)}. ${motorNum(n)} × ${motorDec(p0, 4)} = ${motorNum(answer)}. Not ${motorNum(n)} × ${motorDec(1 - lam, 2)}: some policies claim twice.`,
  });
}

export function ep13Q08(rng) {
  const p = rng.pick([1.2, 1.4, 1.5, 1.6, 1.7, 1.8]);
  const k = rng.pick([2, 3]);
  const answer = ep13R(k ** p, 2);
  return ep13Q(8, "The variance power", "numeric", {
    prompt: `A Tweedie model has variance power p = ${motorDec(p, 1)}. Policy B's expected cost is ${k} times policy A's. How many times A's variance is B's? (2 decimals)`,
    answer, tolerance: 0.011, unit: "",
    explain: `Variance = φμ^p, and φ is the same for both. So the ratio is ${k}^${motorDec(p, 1)} = ${motorDec(answer, 2)}. For a Poisson (p = 1) it would be ${k}; for a Gamma (p = 2), ${k * k}.`,
  });
}

export function ep13Q09(rng) {
  const best = rng.pick([1.4, 1.5, 1.6, 1.7]);
  const grid = [1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9];
  const top = -rng.int(20000, 60000);
  const rows = grid.map((p) => {
    const d = Math.round((p - best) * 10);
    return { p, ll: top - 120 * d * d - (d > 0 ? 40 * d : 0) };
  });
  const offset = Math.min(...rows.map((r) => r.ll)) - 200;
  const near = [ep13R(best - 0.1, 1), ep13R(best + 0.1, 1)];
  return ep13Q(9, "Choosing p by profile likelihood", "choice", {
    prompt: "A Tweedie model was fitted at each value of p, each with its best φ. The chart shows each fit's log-likelihood (height above the lowest, so taller is better). Which p would you use?",
    picture: { kind: "bars", title: "Log-likelihood above the lowest fit", rows: rows.map((r) => ({ label: `p = ${motorDec(r.p, 1)}`, value: r.ll - offset, text: motorNum(r.ll), tone: "model" })) },
    answer: "best",
    options: rng.shuffle([
      { id: "best", text: `p = ${motorDec(best, 1)}`, why: "Right: the highest log-likelihood. Profile likelihood fits at each p and keeps the best." },
      { id: "lo", text: `p = ${motorDec(near[0], 1)}`, why: `A neighbour of the best, but its log-likelihood is lower than at p = ${motorDec(best, 1)}.` },
      { id: "hi", text: `p = ${motorDec(near[1], 1)}`, why: `Close, but lower than p = ${motorDec(best, 1)}. Read the tallest bar.` },
      { id: "two", text: "p = 2, the Gamma", why: "p = 2 has no lump at zero, and it was not the best fit here; the chart decides." },
    ]),
    explain: `Profile likelihood: fit the Tweedie at each p, note the best log-likelihood, keep the p with the highest, here p = ${motorDec(best, 1)}. Log-likelihoods are large negative numbers; only differences matter.`,
  });
}

export function ep13Q10(rng) {
  const f = rng.pick([1.22, 1.31, 1.45]);
  const s = rng.pick([1.12, 1.26, 1.4]);
  const kind = rng.pick(["add", "missing"]);
  const g = rng.pick([1.18, 1.35]);
  const lines = kind === "add"
    ? [
      { id: "l1", text: `Sports car: frequency relativity ${motorDec(f, 2)}, severity relativity ${motorDec(s, 2)}` },
      { id: "l2", text: `Pure premium relativity = ${motorDec(f, 2)} + ${motorDec(s, 2)} = ${motorDec(f + s, 2)}` },
      { id: "l3", text: "Driver age is not in the severity model, so it counts as × 1 there" },
      { id: "l4", text: `Young driver in a sports car: base × ${motorDec(f + s, 2)} × young relativity` },
    ]
    : [
      { id: "l1", text: `Sports car: frequency relativity ${motorDec(f, 2)}, severity relativity ${motorDec(s, 2)}` },
      { id: "l2", text: `Pure premium relativity = ${motorDec(f, 2)} × ${motorDec(s, 2)} = ${motorDec(f * s, 3)}` },
      { id: "l3", text: `Value band over €40k: severity ${motorDec(g, 2)}, and it is not in the frequency model, so its frequency counts as 0` },
      { id: "l4", text: `Pure premium relativity = 0 × ${motorDec(g, 2)} = 0` },
    ];
  return ep13Q(10, "A mixing slip", "spotError", {
    prompt: "An analyst mixes a frequency and a severity model (both log links). Select the first line that goes wrong.",
    lines, answer: kind === "add" ? "l2" : "l3",
    explain: kind === "add"
      ? `Relativities multiply: ${motorDec(f, 2)} × ${motorDec(s, 2)} = ${motorDec(f * s, 3)}. Only the coefficients (their logs) add.`
      : `A factor missing from a model is × 1 there (its coefficient adds 0), not × 0. Value over €40k: 1 × ${motorDec(g, 2)} = ${motorDec(g, 2)}.`,
  });
}

export function ep13Q11(rng) {
  return ep13Q(11, "One model or two", "multiSelect", {
    prompt: "A team is choosing between one Tweedie pure premium model and separate frequency and severity models. Which statements are true? Select all that apply.",
    options: rng.shuffle([
      { id: "simple", text: "The Tweedie is one model, so there is less to build and maintain", why: "True: one fit, one set of relativities." },
      { id: "why", text: "Two models show whether a group is expensive because it claims often or because its claims are costly", why: "True: a Tweedie gives only the net effect." },
      { id: "zero", text: "A Tweedie with 1 < p < 2 allows a lump of policies at exactly €0", why: "True: it is a compound Poisson, with e^(−λ) at zero." },
      { id: "both", text: "Building both and comparing them is a useful check", why: "True: where they disagree, the two models say where to look." },
      { id: "gamma", text: "A Gamma GLM fitted to yearly cost per policy handles the zeros well", why: "False: a Gamma can never be exactly zero, yet most policies cost nothing." },
      { id: "same", text: "The Tweedie and the product of the two models always give identical relativities", why: "False: they are fitted differently and usually differ a little." },
    ]),
    answer: ["simple", "why", "zero", "both"],
    explain: "Tweedie: simpler, one model, fits the lump at zero. Frequency × severity: explains, each part checked on its own data. Many teams build both and compare.",
  });
}

export function ep13Q12(rng) {
  const fr = rng.pick([1.22, 1.3, 1.38]);
  const tw = rng.pick([1.02, 1.05, 1.08]);
  return ep13Q(12, "What else would you need to know?", "choice", {
    prompt: `For one area, the frequency model gives ${motorDec(fr, 2)} but a Tweedie pure premium model gives only ${motorDec(tw, 2)}. Both look well fitted. What would you check first?`,
    picture: { kind: "bars", title: "Relativities for the area", rows: [
      { label: "Frequency", value: fr, text: motorDec(fr, 2), tone: "claims" },
      { label: "Tweedie", value: tw, text: motorDec(tw, 2), tone: "premium" },
    ] },
    answer: "severity",
    options: rng.shuffle([
      { id: "severity", text: "The area's average claim cost in a severity model", why: `Right: ${motorDec(tw, 2)} ÷ ${motorDec(fr, 2)} ≈ ${motorDec(tw / fr, 2)}, so its claims look cheaper. A severity model would confirm it.` },
      { id: "drop", text: "Whether to drop the Tweedie because it disagrees", why: "Disagreement is a clue, not a failure. Find out what the frequency model leaves out." },
      { id: "count", text: "How many claims the area had last month", why: "One month's count tells you little; the question is what each claim costs." },
    ]),
    explain: `Pure premium relativity ≈ frequency × severity, so severity ≈ ${motorDec(tw, 2)} ÷ ${motorDec(fr, 2)} ≈ ${motorDec(tw / fr, 2)}: the area's claims are probably cheaper (${motorPct(1 - tw / fr, 0)} or so). Check it with a severity model.`,
  });
}

/** Episode 13's own questions, in the order the sitting asks them. */
export const ep13QuizGenerators = [
  ep13Q01, ep13Q02, ep13Q03, ep13Q04, ep13Q05, ep13Q06,
  ep13Q07, ep13Q08, ep13Q09, ep13Q10, ep13Q11, ep13Q12,
];
