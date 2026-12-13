/**
 * questions_b.js — episode 10's finale, questions 7–12: acting on
 * overdispersion, Gini from an area, the trapezium rule, building a lift
 * chart, overfitting, and reading a double lift. The list of all twelve is at the end.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep10Q01, ep10Q02, ep10Q03, ep10Q04, ep10Q05, ep10Q06 } from "./questions.js";

const ep10Qb = (n, concept, format, rest) => ({ id: `ep10-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 10, format, ...rest });
const ep10Rb = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep10Q07(rng) {
  const r = rng.pick([1.44, 1.69, 1.96, 2.25, 2.56]);
  const f = Math.sqrt(r);
  return ep10Qb(7, "Acting on overdispersion", "choice", {
    prompt: `A frequency model's Pearson χ² ÷ degrees of freedom comes out at ${motorDec(r, 2)}. What follows?`,
    answer: "se",
    options: rng.shuffle([
      { id: "se", text: `Standard errors are too small: multiply them by √${motorDec(r, 2)} = ${motorDec(f, 1)}`, why: "Right: the fitted relativities stand, but the Poisson standard errors understate the spread; quasi-Poisson scales them up (or fit a negative binomial)." },
      { id: "biased", text: "The relativities are biased and must be thrown away", why: "No: overdispersion leaves the fitted relativities sensible; it is their uncertainty that is understated." },
      { id: "fine", text: "Nothing: a Poisson model always has this ratio", why: "No: for a true Poisson the ratio is near 1. This is well above 1." },
    ]),
    explain: `A ratio well above 1 means the counts vary more than Poisson allows. Keep the fit, widen the uncertainty: standard errors × √${motorDec(r, 2)} = × ${motorDec(f, 1)}.`,
  });
}

export function ep10Q08(rng) {
  const area = ep10Rb(0.36 + rng.int(0, 1100) / 10000, 4);
  const answer = ep10Rb(1 - 2 * area, 3);
  return ep10Qb(8, "Gini from the Lorenz curve's area", "numeric", {
    prompt: `The area under a model's Lorenz curve is ${motorDec(area, 4)}. What is its Gini coefficient? (3 decimals)`,
    answer, tolerance: 0.0006, unit: "",
    explain: `Gini = 1 − 2 × area = 1 − 2 × ${motorDec(area, 4)} = 1 − ${motorDec(2 * area, 4)} = ${motorDec(answer, 3)}. The diagonal (no sorting) has area 0.5 and Gini 0.`,
  });
}

export function ep10Q09(rng) {
  const x = rng.pick([0.5, 0.6, 0.7, 0.75, 0.8]);
  const y = ep10Rb(x - rng.pick([0.1, 0.12, 0.15, 0.18, 0.2]), 2);
  const s1 = ep10Rb((x * (0 + y)) / 2, 4);
  const s2 = ep10Rb(((1 - x) * (y + 1)) / 2, 4);
  return ep10Qb(9, "Lorenz area by the trapezium rule", "table", {
    prompt: `A Lorenz curve runs through (0, 0), (${motorDec(x, 2)}, ${motorDec(y, 2)}) and (1, 1). Fill in the area of each strip, the total area and the Gini (4 decimals; Gini 3).`,
    rows: [{ id: "s1", label: "Strip 1 area" }, { id: "s2", label: "Strip 2 area" }, { id: "area", label: "Total area" }, { id: "gini", label: "Gini" }],
    answer: { s1, s2, area: ep10Rb(s1 + s2, 4), gini: ep10Rb(1 - 2 * ep10Rb(s1 + s2, 4), 3) }, tolerance: 0.0006,
    explain: `Strip 1: ${motorDec(x, 2)} × (0 + ${motorDec(y, 2)}) ÷ 2 = ${motorDec(s1, 4)}. Strip 2: ${motorDec(1 - x, 2)} × (${motorDec(y, 2)} + 1) ÷ 2 = ${motorDec(s2, 4)}. Area ${motorDec(s1 + s2, 4)}; Gini = 1 − 2 × ${motorDec(s1 + s2, 4)} = ${motorDec(1 - 2 * ep10Rb(s1 + s2, 4), 3)}.`,
  });
}

export function ep10Q10(rng) {
  const items = [
    { id: "split", text: "Hold back a test set the model is not fitted on" },
    { id: "sort", text: "Sort the test policies by predicted frequency" },
    { id: "cut", text: "Cut them into ten deciles of equal exposure" },
    { id: "sum", text: "In each decile, add up actual and predicted claims and divide by exposure" },
    { id: "plot", text: "Plot actual against predicted, decile by decile" },
  ];
  return ep10Qb(10, "Building a lift chart", "order", {
    prompt: "Put the steps of building a lift chart in order (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Hold data back, sort by the model's prediction, cut into equal-exposure deciles, total actual and predicted in each, then plot. A good model's bars climb steeply and its dots sit on them.",
  });
}

export function ep10Q11(rng) {
  const extra = rng.pick([6, 9, 14, 20]);
  const fall = ep10Rb(extra * rng.pick([1.5, 2, 2.4]) + rng.int(0, 9) / 10, 1);
  return ep10Qb(11, "Overfitting", "spotError", {
    prompt: "An analyst argues for a bigger model. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `Added a factor with ${extra + 1} levels: ${extra} more parameters` },
      { id: "l2", text: `Training deviance fell by ${motorNum(fall, 1)}` },
      { id: "l3", text: "So the bigger model will predict next year's claims better" },
      { id: "l4", text: "So it should replace the current model in the tariff" },
    ],
    answer: "l3",
    explain: "Training deviance always falls when parameters are added, even for a meaningless factor. Only a test set the model was not fitted on, or a later year, shows whether it predicts better. Without that, the gain may be overfitting.",
  });
}

export function ep10Q12(rng) {
  const newWins = rng.next() < 0.5;
  const lowA = rng.pick([0.68, 0.72, 0.76]);
  const highA = rng.pick([1.38, 1.45, 1.52]);
  const lowN = ep10Rb(lowA - 0.05, 2);
  const highN = ep10Rb(highA - 0.06, 2);
  const rows = newWins
    ? [["First", motorDec(lowA, 2), motorDec(lowN, 2), "0.98"], ["Last", motorDec(highA, 2), motorDec(highN, 2), "1.04"]]
    : [["First", "1.01", motorDec(lowN, 2), "0.97"], ["Last", "0.99", motorDec(highN, 2), "1.03"]];
  return ep10Qb(12, "Reading a double lift chart", "choice", {
    prompt: "Test policies were sorted by new ÷ current prediction and cut into deciles. The table shows the end deciles, each figure divided by its own average. Which model should you trust?",
    picture: { kind: "table", title: "Double lift: the end deciles", header: ["Decile", "Actual", "New", "Current"], rows },
    answer: newWins ? "new" : "current",
    options: [
      { id: "new", text: "The new model", why: newWins ? "Right: where the models disagree most, actual follows the new model." : "No: actual stays near 1 at both ends, like the current tariff; the new model's differences are not borne out." },
      { id: "current", text: "The current tariff", why: newWins ? "No: actual moves well away from 1 at both ends, as the new model says; the current tariff stays flat." : "Right: actual stays flat like the current tariff; the new model's extra spread is not real." },
      { id: "neither", text: "Neither: a double lift cannot compare models", why: "It is built to compare two models: sort by their ratio and see which one the actual line follows." },
    ],
    explain: "In a double lift chart, look at the ends, where the two models disagree most, and see which prediction the actual experience follows.",
  });
}

/** Episode 10's finale, in the order the sitting asks it. */
export const ep10QuizGenerators = [
  ep10Q01, ep10Q02, ep10Q03, ep10Q04, ep10Q05, ep10Q06,
  ep10Q07, ep10Q08, ep10Q09, ep10Q10, ep10Q11, ep10Q12,
];
