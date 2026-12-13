/**
 * questions_b.js — episode 16's own quiz, questions 7–12: an error in a
 * Shapley calculation, a table of fair shares, boosting against a filed GLM,
 * pay-as-you-drive expected claims, which curve a penalty chooses, and one
 * boosting step. The list of all twelve is at the end.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep16Q01, ep16Q02, ep16Q03, ep16Q04, ep16Q05, ep16Q06 } from "./questions.js";

const ep16Qb = (n, concept, format, rest) => ({ id: `ep16-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 16, format, ...rest });
const ep16Rb = (v, p) => Math.round(v * 10 ** p) / 10 ** p;
const ep16Half = (v) => motorDec(v, Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? 1 : 2);

/** A random set of predictions for two variables, per 1,000 car-years (one decimal). */
function ep16QGame(rng) {
  const none = rng.pick([95.2, 101.4, 108.6]);
  const a = ep16Rb(none + rng.pick([31.2, 38.6, 44.8]), 1);
  const b = ep16Rb(none + rng.pick([18.4, 24.2, 29.6]), 1);
  const both = ep16Rb(Math.max(a, b) + rng.pick([22.4, 27.8, 33.6]), 1);
  const aFirst = ep16Rb(a - none, 1);
  const aSecond = ep16Rb(both - b, 1);
  const bFirst = ep16Rb(b - none, 1);
  const bSecond = ep16Rb(both - a, 1);
  return { none, a, b, both, aFirst, aSecond, bFirst, bSecond, sa: ep16Rb((aFirst + aSecond) / 2, 2), sb: ep16Rb((bFirst + bSecond) / 2, 2) };
}

export function ep16Q07(rng) {
  const g = ep16QGame(rng);
  return ep16Qb(7, "Checking a Shapley calculation", "spotError", {
    prompt: `Predictions per 1,000 car-years: nothing known ${motorDec(g.none, 1)}, age only ${motorDec(g.a, 1)}, body only ${motorDec(g.b, 1)}, both ${motorDec(g.both, 1)}. An analyst works out age's Shapley value. Select the first line that goes wrong.`,
    lines: [
      { id: "l1", text: `Age added first: ${motorDec(g.a, 1)} − ${motorDec(g.none, 1)} = ${motorDec(g.aFirst, 1)}` },
      { id: "l2", text: `Age added second: ${motorDec(g.both, 1)} − ${motorDec(g.a, 1)} = ${motorDec(g.bSecond, 1)}` },
      { id: "l3", text: `Average: (${motorDec(g.aFirst, 1)} + ${motorDec(g.bSecond, 1)}) ÷ 2 = ${ep16Half(ep16Rb((g.aFirst + g.bSecond) / 2, 2))}` },
      { id: "l4", text: "So age's share of this prediction is that average" },
    ],
    answer: "l2",
    explain: `Age added second means body is already known: ${motorDec(g.both, 1)} − ${motorDec(g.b, 1)} = ${motorDec(g.aSecond, 1)}. Line b subtracts the age-only prediction, which is body's contribution. Age's share is (${motorDec(g.aFirst, 1)} + ${motorDec(g.aSecond, 1)}) ÷ 2 = ${ep16Half(g.sa)}.`,
  });
}

export function ep16Q08(rng) {
  const g = ep16QGame(rng);
  return ep16Qb(8, "Fair shares that add up", "table", {
    prompt: `Predictions per 1,000 car-years: nothing known ${motorDec(g.none, 1)}, age only ${motorDec(g.a, 1)}, body only ${motorDec(g.b, 1)}, both ${motorDec(g.both, 1)}. Fill in each Shapley value (2 decimals) and their total.`,
    rows: [{ id: "age", label: "Age's share" }, { id: "body", label: "Body's share" }, { id: "total", label: "Total" }],
    answer: { age: g.sa, body: g.sb, total: ep16Rb(g.sa + g.sb, 2) }, tolerance: 0.011,
    explain: `Age: (${motorDec(g.aFirst, 1)} + ${motorDec(g.aSecond, 1)}) ÷ 2 = ${ep16Half(g.sa)}. Body: (${motorDec(g.bFirst, 1)} + ${motorDec(g.bSecond, 1)}) ÷ 2 = ${ep16Half(g.sb)}. Total ${ep16Half(ep16Rb(g.sa + g.sb, 2))} = ${motorDec(g.both, 1)} − ${motorDec(g.none, 1)}: Shapley shares always add up to prediction − average.`,
  });
}

export function ep16Q09(rng) {
  const glm = rng.pick([0.24, 0.26, 0.27, 0.29]);
  const boost = ep16Rb(glm + rng.pick([0.03, 0.04, 0.05]), 2);
  return ep16Qb(9, "Boosting beside a filed GLM", "choice", {
    prompt: `On test data, gradient boosting reaches a Gini of ${motorDec(boost, 2)} against your filed GLM tariff's ${motorDec(glm, 2)}. A manager wants to replace the tariff with the boosting model tomorrow. What do you advise?`,
    answer: "scout",
    picture: { kind: "bars", title: "Test Gini", rows: [
      { label: "GLM", value: glm, text: motorDec(glm, 2), tone: "model" }, { label: "Boosting", value: boost, text: motorDec(boost, 2), tone: "sun" }] },
    options: rng.shuffle([
      { id: "scout", text: "Keep the GLM as the tariff; use boosting to find what it misses, test it, and add it", why: "Right: the GLM stays explainable and fileable, and gains most of boosting's edge from the interactions it finds." },
      { id: "swap", text: "Replace it: a higher Gini always means a better tariff", why: "A tariff must also be explained, filed and checked by a regulator; hundreds of trees cannot be read as a table." },
      { id: "ignore", text: "Ignore boosting: the GLM is already filed", why: "That throws away real information: the gap shows the GLM is missing something worth finding." },
    ]),
    explain: "Boosting usually ranks better, but a tariff is a factor table that people must check and file. The common use is to let boosting find missed interactions, then test them and add them to the GLM.",
  });
}

export function ep16Q10(rng) {
  const per = rng.pick([0.04, 0.05, 0.06, 0.08]);
  const km = rng.pick([3000, 6000, 9000, 15000, 22000]);
  const answer = ep16Rb((km / 10000) * per, 4);
  return ep16Qb(10, "Pay as you drive", "numeric", {
    prompt: `Under a pay-as-you-drive cover, an insurer's illustrative rate is ${motorDec(per, 2)} claims per 10,000 km. A driver covers ${motorNum(km)} km in a year. How many claims should the driver expect? (4 decimals)`,
    answer, tolerance: 0.00006, unit: " claims",
    explain: `Exposure is now distance: ${motorNum(km)} km = ${motorDec(km / 10000, 1)} × 10,000 km. Expected claims = ${motorDec(km / 10000, 1)} × ${motorDec(per, 2)} = ${motorDec(answer, 4)}.`,
  });
}

export function ep16Q11(rng) {
  const lam = rng.pick([10, 50, 200]);
  const curves = [
    { id: "wiggly", name: "Curve A (wiggly)", dev: rng.pick([20, 25, 30]), wig: rng.pick([1.2, 1.5, 2]) },
    { id: "middle", name: "Curve B (gently curved)", dev: rng.pick([42, 46, 50]), wig: rng.pick([0.02, 0.04, 0.05]) },
    { id: "straight", name: "Curve C (straight)", dev: rng.pick([150, 170, 190]), wig: 0 },
  ];
  const score = (c) => ep16Rb(c.dev + lam * c.wig, 2);
  const best = curves.reduce((m, c) => (score(c) < score(m) ? c : m), curves[0]);
  return ep16Qb(11, "Which curve the penalty chooses", "choice", {
    prompt: `A GAM minimises deviance + λ × wiggliness, with λ = ${lam}. Curve A: deviance ${curves[0].dev}, wiggliness ${curves[0].wig}. Curve B: deviance ${curves[1].dev}, wiggliness ${curves[1].wig}. Curve C: deviance ${curves[2].dev}, wiggliness 0. Which does the fit choose?`,
    answer: best.id,
    options: curves.map((c) => ({ id: c.id, text: c.name, why: `${c.dev} + ${lam} × ${c.wig} = ${motorDec(score(c), 2)}${c.id === best.id ? ": the smallest total." : `, more than ${motorDec(score(best), 2)}.`}` })),
    explain: `Work out each total: ${curves.map((c) => `${c.name.slice(0, 7)} ${motorDec(score(c), 2)}`).join(", ")}. The fit takes the smallest. A larger λ makes wiggles dearer and favours stiffer curves.`,
  });
}

export function ep16Q12(rng) {
  const expected = rng.pick([60, 80, 100, 120]);
  const actual = Math.round(expected * rng.pick([0.8, 1.15, 1.25, 1.4]));
  const rate = rng.pick([0.1, 0.2, 0.3]);
  const factor = ep16Rb(Math.exp(rate * Math.log(actual / expected)), 3);
  return ep16Qb(12, "One boosting step on a leaf", "numeric", {
    prompt: `A boosting tree's leaf holds drivers with ${actual} actual claims against ${expected} expected from the trees so far. The leaf moves their log-frequency by learning rate × ln(actual ÷ expected), with learning rate ${motorDec(rate, 1)}. By what factor does their predicted frequency change? (3 decimals)`,
    answer: factor, tolerance: 0.0015, unit: "",
    explain: `ln(${actual} ÷ ${expected}) = ${motorDec(Math.log(actual / expected), 4)}. × ${motorDec(rate, 1)} = ${motorDec(rate * Math.log(actual / expected), 4)}. Undo the log: e^${motorDec(rate * Math.log(actual / expected), 4)} = ${motorDec(factor, 3)}. The leaf moves only part of the way to ${motorDec(actual / expected, 3)}; later trees take the rest if it is real.`,
  });
}

/** Episode 16's own questions, in the order the sitting asks them. */
export const ep16QuizGenerators = [
  ep16Q01, ep16Q02, ep16Q03, ep16Q04, ep16Q05, ep16Q06,
  ep16Q07, ep16Q08, ep16Q09, ep16Q10, ep16Q11, ep16Q12,
];
