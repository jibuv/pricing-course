/**
 * questions_b.js — episode 9's finale, questions 7–12: the Wald z, a
 * symmetric-interval mistake, what p-values and 95% intervals mean, the
 * likelihood ratio test in order, scaled deviance, and a judgement call on a
 * small book. The list of all twelve is at the end.
 */

import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { ep09Q, ep09R, ep09Q01, ep09Q02, ep09Q03, ep09Q04, ep09Q05, ep09Q06 } from "./questions.js";

export function ep09Q07(rng) {
  const beta = rng.pick([0.09, 0.14, 0.21, 0.28, 0.36, 0.47]);
  const se = rng.pick([0.05, 0.07, 0.09, 0.12, 0.15]);
  const z = ep09R(beta / se, 2);
  return ep09Q(7, "Wald z", "numeric", {
    prompt: `A rating factor's coefficient is β = ${motorDec(beta, 2)} with standard error ${motorDec(se, 2)}. What is its Wald z? (2 decimals)`,
    answer: z, tolerance: 0.01, unit: "",
    picture: { kind: "line", title: "Where chance usually leaves z", min: -4, max: 4, ticks: [-4, -2, 0, 2, 4], places: 0,
      marks: [{ value: -1.96, label: "−1.96", tone: "wrong" }, { value: 1.96, label: "+1.96", tone: "wrong" }] },
    explain: `z = β ÷ SE = ${motorDec(beta, 2)} ÷ ${motorDec(se, 2)} = ${motorDec(z, 2)}. ${Math.abs(z) > 1.96 ? `Beyond 1.96, so the factor's effect is unlikely to be luck: keep it.` : `Inside ±1.96, so luck could explain it: no evidence yet that the factor matters.`}`,
  });
}

export function ep09Q08(rng) {
  const beta = rng.pick([0.3, 0.4, 0.5, 0.6]);
  const se = rng.pick([0.1, 0.12, 0.15]);
  const rel = ep09R(Math.exp(beta), 3);
  const half = ep09R(1.96 * se, 3);
  return ep09Q(8, "Intervals belong on the log scale", "spotError", {
    prompt: "An analyst builds a 95% interval for a relativity. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `β = ${motorDec(beta, 2)}, standard error ${motorDec(se, 2)}` },
      { id: "l2", text: `Relativity e^${motorDec(beta, 2)} = ${motorDec(rel, 3)}` },
      { id: "l3", text: `Interval ${motorDec(rel, 3)} ± 1.96 × ${motorDec(se, 2)} = ${motorDec(rel - half, 3)} to ${motorDec(rel + half, 3)}` },
      { id: "l4", text: "So the relativity's interval is symmetric around its estimate" },
    ],
    answer: "l3",
    explain: `The standard error belongs to β, on the log scale. Build ${motorDec(beta, 2)} ± ${motorDec(half, 3)} = ${motorDec(beta - half, 3)} to ${motorDec(beta + half, 3)}, then exponentiate: ${motorDec(Math.exp(beta - half), 2)} to ${motorDec(Math.exp(beta + half), 2)}, a lopsided interval, longer above the estimate.`,
  });
}

export function ep09Q09(rng) {
  const p = rng.pick([0.02, 0.04, 0.12, 0.31]);
  return ep09Q(9, "What p-values and 95% intervals mean", "multiSelect", {
    prompt: `A likelihood ratio test gives p = ${motorDec(p, 2)}. Which statements are right? Select all that apply.`,
    options: rng.shuffle([
      { id: "chance", text: `If the extra parameters were worth nothing, chance alone would give a drop this big about ${motorPct(p, 0)} of the time`, why: "Right: that is exactly what a p-value measures." },
      { id: "twenty", text: "About 1 in 20 of all 95% intervals built this way miss the true value", why: "Right: 95% describes the recipe over many repeats; re-simulating the Small Motor Book showed it." },
      { id: "prob", text: `There is a ${motorPct(p, 0)} chance the factor has no effect`, why: "Wrong: the p-value assumes no effect and asks how surprising the data are; it is not the probability of no effect." },
      { id: "none", text: p < 0.05 ? "The effect must be large" : "The factor has no effect", why: p < 0.05 ? "Wrong: a small p-value says the effect is probably real, not that it is big. Huge books make tiny effects significant." : "Wrong: not significant means not yet shown. The Tiny Book's young-sports factor was not significant at 1× but was at 10× the data." },
    ]),
    answer: ["chance", "twenty"],
    explain: "A p-value is how often chance alone would give a result at least this extreme. A 95% interval catches the truth in 95% of repeats, so about 1 in 20 miss. Neither tells you the probability that an effect exists, nor how big it is.",
  });
}

export function ep09Q10(rng) {
  const items = [
    { id: "fit", text: "Fit the simpler model and the bigger model that contains it" },
    { id: "drop", text: "Work out the drop in deviance between them" },
    { id: "df", text: "Count the parameters added: the degrees of freedom" },
    { id: "cut", text: "Compare the drop with the chi-square cut-off for those degrees of freedom" },
    { id: "decide", text: "Add the variable only if the drop is beyond the cut-off" },
  ];
  return ep09Q(10, "The likelihood ratio test in order", "order", {
    prompt: "Put the steps of a likelihood ratio test in order (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Fit both models, take the drop in deviance (twice the log-likelihood gap), count the added parameters as degrees of freedom, compare with the chi-square cut-off (3.84 for 1 df at 5%), then decide.",
  });
}

export function ep09Q11(rng) {
  const phi = rng.pick([1.3, 1.6, 1.8, 2.2, 2.5]);
  const drop = ep09R(rng.int(50, 160) / 10, 1);
  const scaled = ep09R(drop / phi, 2);
  return ep09Q(11, "Scaled deviance", "numeric", {
    prompt: `Claims in a book are overdispersed, with dispersion parameter φ = ${motorDec(phi, 1)}. Adding a parameter lowers the deviance by ${motorDec(drop, 1)}. What is the drop in scaled deviance? (2 decimals)`,
    answer: scaled, tolerance: 0.01, unit: "",
    explain: `Scaled deviance = deviance ÷ φ, so the drop is ${motorDec(drop, 1)} ÷ ${motorDec(phi, 1)} = ${motorDec(scaled, 2)}. Compared with 3.84 for 1 df, it ${scaled > 3.84 ? "still passes" : "no longer passes"}. Testing the raw ${motorDec(drop, 1)} would overstate the evidence, because overdispersed claims give bigger drops by chance alone.`,
  });
}

export function ep09Q12(rng) {
  const drop = rng.pick([1.6, 2.1, 2.7, 3.2]);
  const claims = rng.pick([180, 240, 320]);
  return ep09Q(12, "Not significant is not the same as no effect", "choice", {
    prompt: `On a small book with ${motorNum(claims)} claims, a new factor lowers the deviance by ${motorDec(drop, 1)} on 1 degree of freedom, and its fitted relativity is 1.25. The underwriters swear the effect is real. What is the best next step?`,
    picture: { kind: "bars", title: "Drop in deviance against the cut-off", rows: [
      { label: "Drop", value: drop, text: motorDec(drop, 1), tone: "sun" }, { label: "Cut-off, 1 df", value: 3.84, text: "3.84", tone: "wrong" },
    ] },
    answer: "more",
    options: rng.shuffle([
      { id: "more", text: "Leave it out for now, and test again with more data (more years, or pooled books)", why: "Right: the pattern may be real, but this much data cannot tell it from luck. With ten times the data the same pattern would give ten times the drop." },
      { id: "add", text: "Add it: the relativity of 1.25 is clearly above 1", why: `Wrong: a relativity above 1 can come from luck. The drop of ${motorDec(drop, 1)} is below 3.84.` },
      { id: "never", text: "Drop the idea for good: the test proved there is no effect", why: "Wrong: a test that fails to find an effect has not proved there is none; it has only not shown it yet." },
    ]),
    explain: "A likelihood ratio test below its cut-off means \"not yet shown\", not \"no effect\". The honest move is to keep the simpler model and gather more evidence, as the Tiny Book showed at 1× and 10× the data.",
  });
}

/** Episode 9's own questions, in the order the sitting asks them. */
export const ep09QuizGenerators = [
  ep09Q01, ep09Q02, ep09Q03, ep09Q04, ep09Q05, ep09Q06,
  ep09Q07, ep09Q08, ep09Q09, ep09Q10, ep09Q11, ep09Q12,
];
