/**
 * questions_b.js — episode 5's finale, questions 7–12: a Bailey car step, a
 * hidden cell found from the balance property, what a fitted model does and
 * does not match, the steps of maximum likelihood in order, a Newton step, and
 * a judgement call. The list of all twelve is at the end.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep05Q01, ep05Q02, ep05Q03, ep05Q04, ep05Q05, ep05Q06, ep05QuizBook } from "./questions.js";

const ep05Qb = (n, concept, format, rest) => ({ id: `ep05-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 5, format, ...rest });
const ep05Rb = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

/** Bailey's iteration to convergence on a four-cell book; returns predicted claims per cell. */
function ep05Fit4(ex, cl) {
  let fb = [1, 1];
  let fa = [1, 1];
  for (let k = 0; k < 200; k += 1) {
    fa = [0, 1].map((i) => (cl[2 * i] + cl[2 * i + 1]) / (ex[2 * i] * fb[0] + ex[2 * i + 1] * fb[1]));
    fb = [0, 1].map((j) => (cl[j] + cl[j + 2]) / (ex[j] * fa[0] + ex[j + 2] * fa[1]));
  }
  return ex.map((x, i) => x * fa[Math.floor(i / 2)] * fb[i % 2]);
}

export function ep05Q07(rng) {
  const { ex, cl } = ep05QuizBook(rng);
  const fo = rng.pick([0.075, 0.08, 0.085]);
  const fy = rng.pick([0.12, 0.13, 0.14]);
  const den = ex[1] * fo + ex[3] * fy;
  const answer = ep05Rb((cl[1] + cl[3]) / den, 3);
  return ep05Qb(7, "Bailey: the car step", "numeric", {
    prompt: `Bailey's method, car step. The older frequency is ${motorDec(fo, 3)} and the young frequency is ${motorDec(fy, 2)}. Sports cars: older drivers ${motorNum(ex[1])} car-years and ${cl[1]} claims; young drivers ${motorNum(ex[3])} car-years and ${cl[3]} claims. What sports factor balances the sports cars? (3 decimals)`,
    answer, tolerance: 0.0006, unit: "",
    explain: `Balance: ${cl[1]} + ${cl[3]} = sports factor × (${motorNum(ex[1])} × ${motorDec(fo, 3)} + ${motorNum(ex[3])} × ${motorDec(fy, 2)}) = sports factor × ${motorNum(den, 1)}. So the factor is ${cl[1] + cl[3]} ÷ ${motorNum(den, 1)} = ${motorDec(answer, 3)}.`,
  });
}

export function ep05Q08(rng) {
  const { ex, cl } = ep05QuizBook(rng);
  const pred = ep05Fit4(ex, cl).map((v) => ep05Rb(v, 1));
  const answer = ep05Rb(cl[2] + cl[3] - pred[2], 1);
  return ep05Qb(8, "Using the balance property", "numeric", {
    prompt: "A Poisson model with an age factor and a car factor has been fitted by maximum likelihood. One predicted value is missing. Use the balance property to find the predicted claims for young drivers in sports cars. (1 decimal)",
    answer, tolerance: 0.15, unit: "",
    picture: { kind: "table", title: "Actual and predicted claims", header: ["Cell", "Actual", "Predicted"], rows: [
      ["Older, standard", String(cl[0]), motorNum(pred[0], 1)], ["Older, sports", String(cl[1]), motorNum(pred[1], 1)],
      ["Young, standard", String(cl[2]), motorNum(pred[2], 1)], ["Young, sports", String(cl[3]), "?"],
    ] },
    explain: `Young drivers' predicted claims must add up to their actual claims: ${cl[2]} + ${cl[3]} = ${cl[2] + cl[3]}. So the missing cell is ${cl[2] + cl[3]} − ${motorNum(pred[2], 1)} = ${motorNum(answer, 1)}. The sports cars check it: ${motorNum(pred[1], 1)} + ${motorNum(answer, 1)} ≈ ${cl[1]} + ${cl[3]} = ${cl[1] + cl[3]}.`,
  });
}

export function ep05Q09(rng) {
  return ep05Qb(9, "What a fitted model matches", "multiSelect", {
    prompt: "A Poisson model, base × age factor × car factor, is fitted by maximum likelihood to a book like the Tiny Motor Book. Which statements are true? Select all that apply.",
    options: rng.shuffle([
      { id: "total", text: "Total predicted claims equal total actual claims", why: "True: the slope for the base gives exactly this balance." },
      { id: "young", text: "Young drivers' predicted claims add up to their actual claims", why: "True: the slope for the young factor, set to zero, is this balance equation." },
      { id: "cells", text: "Every cell's predicted claims equal its actual claims", why: "False: three numbers cannot fit four cells; only the totals for each level balance." },
      { id: "bailey", text: "Bailey's method and IRLS reach the same factors", why: "True: both solve the same balance equations, by different routes." },
      { id: "average", text: "The base is the average of the four cells' frequencies", why: "False: averaging ratios ignores exposure. The base comes from the balance equations." },
    ]),
    answer: ["total", "young", "bailey"],
    explain: "Maximum likelihood for a Poisson model with a log link makes actual = predicted for every level of every factor (the balance property). Individual cells need not match.",
  });
}

export function ep05Q10(rng) {
  const items = [
    { id: "product", text: "Write the probability of all the data as a product" },
    { id: "logs", text: "Take logs to turn the product into a sum" },
    { id: "slope", text: "Find the slope (derivative) for each number" },
    { id: "zero", text: "Set each slope to zero" },
    { id: "solve", text: "Solve the equations, by algebra or by iteration" },
  ];
  return ep05Qb(10, "The steps of maximum likelihood", "order", {
    prompt: "Put the steps of fitting by maximum likelihood in order (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Likelihood (a product) → log-likelihood (a sum) → slopes → slopes = 0 at the top → solve. For one frequency the algebra gives the best λ = N/E; for factors, Bailey or IRLS solve the balance equations.",
  });
}

export function ep05Q11(rng) {
  const n = rng.pick([200, 250, 300, 400]);
  const e = rng.pick([2500, 3000, 4000]);
  const lam = rng.pick([0.05, 0.06, 0.07, 0.15]);
  const ratio = ep05Rb(e / n, 4);
  const answer = ep05Rb(lam * (2 - lam * ratio), 4);
  return ep05Qb(11, "A Newton step", "numeric", {
    prompt: `Newton's method for the best λ with N = ${n} claims and E = ${motorNum(e)} car-years uses λ new = λ × (2 − λ × E/N), with E/N = ${motorDec(ratio, 4)}. Starting from λ = ${motorDec(lam, 2)}, what is the next guess? (4 decimals)`,
    answer, tolerance: 0.00006, unit: "",
    explain: `${motorDec(lam, 2)} × ${motorDec(ratio, 4)} = ${motorDec(lam * ratio, 4)}; 2 − ${motorDec(lam * ratio, 4)} = ${motorDec(2 - lam * ratio, 4)}; × ${motorDec(lam, 2)} = ${motorDec(answer, 4)}. The target is N/E = ${motorDec(n / e, 4)}; each step moves closer.`,
  });
}

export function ep05Q12(rng) {
  const actual = rng.int(140, 220);
  const pred = actual - rng.pick([6, 9, 12, 15]);
  return ep05Qb(12, "A margin that does not balance", "choice", {
    prompt: `After fitting base × age factor × car factor by maximum likelihood, a colleague's report shows young drivers with ${actual} actual claims but ${pred} predicted. What do you conclude?`,
    answer: "unfinished",
    options: rng.shuffle([
      { id: "unfinished", text: "Something is wrong: the fit has not finished, or the age factor is not really in it", why: "Right: a finished Poisson fit with an age factor balances each age level exactly." },
      { id: "chance", text: "Nothing: random variation always leaves such gaps", why: "Wrong: chance makes cells differ from predictions, but the age totals balance exactly by construction." },
      { id: "cheap", text: "Young drivers are under-priced and need a higher factor than the model gives", why: "Wrong: a correctly fitted model would already have raised the young factor until the totals matched." },
    ]),
    explain: "The balance property is an exact check: for every level of every factor in a Poisson model fitted by maximum likelihood, predicted total = actual total. A gap means the fit is incomplete or set up differently.",
  });
}

/** Episode 5's finale, in the order the sitting asks it. */
export const ep05QuizGenerators = [
  ep05Q01, ep05Q02, ep05Q03, ep05Q04, ep05Q05, ep05Q06,
  ep05Q07, ep05Q08, ep05Q09, ep05Q10, ep05Q11, ep05Q12,
];
