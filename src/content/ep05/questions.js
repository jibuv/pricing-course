/**
 * questions.js — episode 5's finale, questions 1–6: the maximum likelihood
 * frequency, likelihood as a product, which way the top lies, the two
 * derivative rules, a broken derivation, and a Bailey age step.
 * Answers are computed from the rounded figures each question shows.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";

const ep05Q = (n, concept, format, rest) => ({ id: `ep05-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 5, format, ...rest });
const ep05R = (v, places) => {
  const scale = 10 ** places;
  return Math.round(v * scale + 1e-9 * Math.sign(v)) / scale;
};

export function ep05Q01(rng) {
  const e = rng.pick([800, 1200, 1500, 2400, 3200, 4000]);
  const n = rng.int(40, 320);
  const answer = ep05R(n / e, 4);
  return ep05Q(1, "Maximum likelihood frequency", "numeric", {
    prompt: `A group had ${n} claims in ${motorNum(e)} car-years. Assuming a Poisson model with one frequency λ, what is the maximum likelihood estimate of λ? (4 decimals)`,
    answer, tolerance: 0.00005, unit: "",
    picture: { kind: "table", title: "The group", header: ["Claims N", "Car-years E"], rows: [[String(n), motorNum(e)]] },
    explain: `The log-likelihood is ℓ(λ) = N ln λ − λE, with slope N/λ − E. Setting the slope to zero gives the best λ = N/E = ${n} ÷ ${motorNum(e)} = ${motorDec(answer, 4)}.`,
  });
}

export function ep05Q02(rng) {
  const lam = rng.pick([0.1, 0.2, 0.25, 0.3]);
  const record = rng.pick([[0, 1, 0, 0], [1, 0, 1], [0, 0, 1], [0, 1, 1, 0]]);
  const p0 = ep05R(Math.exp(-lam), 4);
  const p1 = ep05R(lam * p0, 4);
  const ones = record.filter((n) => n === 1).length;
  const zeros = record.length - ones;
  const answer = ep05R(p0 ** zeros * p1 ** ones, 4);
  const factors = record.map((n) => motorDec(n ? p1 : p0, 4)).join(" × ");
  return ep05Q(2, "Likelihood as a product", "numeric", {
    prompt: `${record.length} drivers, one car-year each, made ${record.join(", ")} claims. With λ = ${motorDec(lam, 2)}, P(0) = e^−λ = ${motorDec(p0, 4)} and P(1) = λe^−λ = ${motorDec(p1, 4)}. What is the likelihood of this record? (4 decimals)`,
    answer, tolerance: 0.00006, unit: "",
    explain: `The drivers are independent, so multiply their chances: ${factors} = ${motorDec(answer, 4)}.`,
  });
}

export function ep05Q03(rng) {
  const lam = rng.pick([0.06, 0.08, 0.1, 0.12, 0.14]);
  const slope = rng.pick([-640, -210, 380, 950]);
  const answer = slope > 0 ? "right" : "left";
  return ep05Q(3, "Which way is the top?", "choice", {
    prompt: `On a log-likelihood curve, the slope at λ = ${motorDec(lam, 2)} is ${slope > 0 ? "+" : ""}${motorNum(slope)}. Where is the maximum likelihood estimate?`,
    answer,
    picture: { kind: "line", title: "λ", min: 0.04, max: 0.16, ticks: [0.04, 0.08, 0.12, 0.16], marks: [{ value: lam, label: `slope ${slope > 0 ? "+" : ""}${motorNum(slope)}`, tone: "premium" }] },
    options: rng.shuffle([
      { id: "right", text: `At a λ bigger than ${motorDec(lam, 2)}`, why: slope > 0 ? "Right: a positive slope means the curve still climbs as λ grows." : "Wrong: a negative slope means the curve falls as λ grows, so the top lies to the left." },
      { id: "left", text: `At a λ smaller than ${motorDec(lam, 2)}`, why: slope < 0 ? "Right: a negative slope means the curve is falling, so the top lies to the left." : "Wrong: a positive slope means the curve still climbs to the right." },
      { id: "here", text: `At λ = ${motorDec(lam, 2)} itself`, why: "Wrong: at the top the slope is exactly zero, not this value." },
    ]),
    explain: "At the top of the hill the slope is zero. Left of the top it is positive (climbing), right of it negative (falling). So the sign of the slope tells you which way to move.",
  });
}

export function ep05Q04(rng) {
  const a = rng.pick([40, 60, 90, 150]);
  const b = rng.pick([300, 500, 800, 1200]);
  const x = rng.pick([0.05, 0.1, 0.2, 0.25]);
  const answer = ep05R(a / x - b, 1);
  return ep05Q(4, "The two derivative rules", "numeric", {
    prompt: `Using the slope of ln x is 1/x and the slope of c × x is c, find the slope of f(x) = ${a} ln x − ${b}x at x = ${motorDec(x, 2)}.`,
    answer, tolerance: 0.05, unit: "",
    explain: `Slope = ${a} × 1/x − ${b} = ${a}/x − ${b}. At x = ${motorDec(x, 2)}: ${a} ÷ ${motorDec(x, 2)} = ${motorNum(a / x, 1)}, minus ${b} = ${motorNum(answer, 1)}.`,
  });
}

export function ep05Q05(rng) {
  const n = rng.int(80, 400);
  const e = rng.pick([1000, 2000, 2500, 4000]);
  const variant = rng.pick(["slope", "solve"]);
  const lines = [
    { id: "l1", text: `ℓ(λ) = ${n} ln λ − ${motorNum(e)}λ` },
    { id: "l2", text: variant === "slope" ? `Slope: ${n}λ − ${motorNum(e)}` : `Slope: ${n}/λ − ${motorNum(e)}` },
    { id: "l3", text: variant === "slope" ? `Set to zero: ${n}λ = ${motorNum(e)}` : `Set to zero: ${n}/λ = ${motorNum(e)}` },
    { id: "l4", text: variant === "slope" ? `Best λ = ${motorNum(e)} ÷ ${n} = ${motorDec(e / n, 2)}` : `Best λ = ${motorNum(e)} ÷ ${n} = ${motorDec(e / n, 2)}` },
  ];
  return ep05Q(5, "Deriving the best λ", "spotError", {
    prompt: "An analyst derives the maximum likelihood frequency. Select the first line that goes wrong.",
    lines, answer: variant === "slope" ? "l2" : "l4",
    explain: `${variant === "slope" ? `Line b: the slope of ${n} ln λ is ${n} × 1/λ = ${n}/λ, not ${n}λ.` : `Line d: from ${n}/λ = ${motorNum(e)}, multiply both sides by λ (${n} = ${motorNum(e)}λ), then divide by ${motorNum(e)}. The division was turned upside down.`} The right answer is the best λ = ${n} ÷ ${motorNum(e)} = ${motorDec(n / e, 4)}, claims over exposure. A frequency above 1 claim per car-year should look suspicious.`,
  });
}

/** A random four-cell book for the Bailey questions: exposures and claims. */
export function ep05QuizBook(rng) {
  const ex = [rng.pick([1500, 2000, 2500]), rng.pick([400, 500, 600]), rng.pick([500, 600, 800]), rng.pick([300, 400, 500])];
  const base = rng.pick([0.07, 0.08, 0.09]);
  const fy = rng.pick([1.4, 1.6, 1.8]);
  const fs = rng.pick([1.3, 1.5]);
  const cl = ex.map((x, i) => Math.round(x * base * (i >= 2 ? fy : 1) * (i % 2 ? fs : 1) * (1 + rng.pick([-0.06, -0.03, 0, 0.03, 0.06]))));
  return { ex, cl };
}

export function ep05Q06(rng) {
  const { ex, cl } = ep05QuizBook(rng);
  const fsp = rng.pick([1.2, 1.3, 1.4, 1.5]);
  const den = ex[0] * 1 + ex[1] * fsp;
  const answer = ep05R((cl[0] + cl[1]) / den, 4);
  return ep05Q(6, "Bailey: the age step", "numeric", {
    prompt: `Bailey's method, age step. The standard car factor is 1 and the sports factor is ${motorDec(fsp, 1)}. What is the older drivers' frequency that balances their claims? (4 decimals)`,
    answer, tolerance: 0.00006, unit: "",
    picture: { kind: "table", title: "Older drivers", header: ["Car", "Car-years", "Claims"], rows: [["Standard", motorNum(ex[0]), String(cl[0])], ["Sports", motorNum(ex[1]), String(cl[1])]] },
    explain: `Balance: ${cl[0]} + ${cl[1]} = frequency × (${motorNum(ex[0])} × 1 + ${motorNum(ex[1])} × ${motorDec(fsp, 1)}). So frequency = ${cl[0] + cl[1]} ÷ ${motorNum(den, 0)} = ${motorDec(answer, 4)}. Add the claims and the weighted car-years first, then divide.`,
  });
}
