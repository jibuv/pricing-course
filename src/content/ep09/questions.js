/**
 * questions.js — episode 9's finale, questions 1–6: a deviance term, the
 * likelihood ratio decision, AIC, BIC, the standard error of a rate and an
 * interval for a relativity. Fresh figures every sitting; answers are
 * computed from the rounded figures shown.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";

export const ep09Q = (n, concept, format, rest) => ({ id: `ep09-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 9, format, ...rest });
export const ep09R = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

/** Chi-square 5% cut-offs by degrees of freedom. */
export const ep09QCuts = { 1: 3.84, 2: 5.99, 3: 7.81 };

export function ep09Q01(rng) {
  const y = rng.int(40, 220);
  const mu = ep09R(y * rng.pick([0.86, 0.9, 0.94, 1.06, 1.1, 1.15]), 1);
  const ylog = y * Math.log(y / mu);
  const term = ylog - (y - mu);
  return ep09Q(1, "A Poisson deviance term", "numeric", {
    prompt: `A cell had ${y} claims; the model expected ${motorDec(mu, 1)}. What is its deviance term y ln(y/μ) − (y − μ), before doubling? (3 decimals)`,
    answer: ep09R(term, 3), tolerance: 0.002, unit: "",
    explain: `y ln(y/μ) = ${y} × ln(${y} ÷ ${motorDec(mu, 1)}) = ${y} × ${motorDec(Math.log(y / mu), 5)} = ${motorDec(ylog, 3)}. Subtract y − μ = ${motorDec(y - mu, 1)}: ${motorDec(term, 3)}. The term is never negative, whichever side of the fit the cell falls; doubled and summed over cells it gives the deviance.`,
  });
}

export function ep09Q02(rng) {
  const levels = rng.pick([3, 4]);
  const df = levels - 1;
  const cut = ep09QCuts[df];
  const drop = ep09R(cut * rng.pick([0.45, 0.7, 0.9, 1.15, 1.6, 2.4]), 2);
  const add = drop > cut;
  return ep09Q(2, "Likelihood ratio test for a factor", "choice", {
    prompt: `Adding a rating factor with ${levels} levels lowers a Poisson model's deviance by ${motorDec(drop, 2)}. What does the likelihood ratio test say at 5%?`,
    picture: { kind: "table", title: "Chi-square 5% cut-offs", header: ["Degrees of freedom", "Cut-off"], rows: [["1", "3.84"], ["2", "5.99"], ["3", "7.81"]] },
    answer: add ? "add" : "keep",
    options: rng.shuffle([
      { id: "add", text: "Add the factor", why: add ? `Right: ${levels} levels add ${df} parameters, so ${df} df and a cut-off of ${motorDec(cut, 2)}; ${motorDec(drop, 2)} is beyond it.` : `Wrong: with ${df} df the cut-off is ${motorDec(cut, 2)}, and ${motorDec(drop, 2)} does not reach it.` },
      { id: "keep", text: "Keep the simpler model", why: add ? `Wrong: ${motorDec(drop, 2)} is beyond the ${df}-df cut-off of ${motorDec(cut, 2)}.` : `Right: ${levels} levels add ${df} parameters; ${motorDec(drop, 2)} is below the cut-off ${motorDec(cut, 2)}, so luck could explain it.` },
      { id: "one-df", text: `Compare with 3.84, since one factor was added`, why: `Wrong: degrees of freedom count parameters, not factors. A factor with ${levels} levels adds ${df}.` },
    ]),
    explain: `Degrees of freedom = parameters added = levels − 1 = ${df}. The 5% cut-off for ${df} df is ${motorDec(cut, 2)}. Drop ${motorDec(drop, 2)} ${add ? "is beyond it: add the factor" : "is below it: keep the simpler model"}.`,
  });
}

export function ep09Q03(rng) {
  const k1 = rng.pick([3, 4, 5]);
  const extra = rng.pick([1, 2]);
  const m2a = ep09R(rng.int(4000, 9000) / 10, 2);
  const m2b = ep09R(m2a - rng.pick([0.8, 1.5, 3.1, 4.6, 7.2]), 2);
  const aicA = ep09R(m2a + 2 * k1, 2);
  const aicB = ep09R(m2b + 2 * (k1 + extra), 2);
  return ep09Q(3, "AIC", "table", {
    prompt: `Model A: −2 ln L = ${motorDec(m2a, 2)} with ${k1} parameters. Model B: −2 ln L = ${motorDec(m2b, 2)} with ${k1 + extra}. Fill in each AIC (2 decimals).`,
    rows: [{ id: "a", label: "AIC of model A" }, { id: "b", label: "AIC of model B" }],
    answer: { a: aicA, b: aicB }, tolerance: 0.01,
    explain: `AIC = −2 ln L + 2k. A: ${motorDec(m2a, 2)} + 2 × ${k1} = ${motorDec(aicA, 2)}. B: ${motorDec(m2b, 2)} + 2 × ${k1 + extra} = ${motorDec(aicB, 2)}. Lower is better, so AIC prefers model ${aicB < aicA ? "B" : "A"}: B's better fit ${aicB < aicA ? "more than pays" : "does not pay"} for its ${extra === 1 ? "extra parameter" : "extra parameters"}.`,
  });
}

export function ep09Q04(rng) {
  const n = rng.pick([20, 50, 100, 400, 1000]);
  const k = rng.pick([3, 4, 6, 8]);
  const m2 = ep09R(rng.int(3000, 9000) / 10, 2);
  const ln = ep09R(Math.log(n), 3);
  const bic = ep09R(m2 + k * ln, 2);
  return ep09Q(4, "BIC", "numeric", {
    prompt: `A model fitted to ${motorNum(n)} rows has ${k} parameters and −2 ln L = ${motorDec(m2, 2)}. What is its BIC? Use ln ${motorNum(n)} = ${motorDec(ln, 3)}. (2 decimals)`,
    answer: bic, tolerance: 0.02, unit: "",
    explain: `BIC = −2 ln L + k ln n = ${motorDec(m2, 2)} + ${k} × ${motorDec(ln, 3)} = ${motorDec(bic, 2)}. Its penalty per parameter, ln n = ${motorDec(ln, 3)}, is ${ln > 2 ? "bigger" : "smaller"} than AIC's 2, so BIC is ${ln > 2 ? "stricter" : "less strict"} here.`,
  });
}

export function ep09Q05(rng) {
  const root = rng.pick([12, 15, 18, 20, 25, 30, 40]);
  const n = root * root;
  const se = ep09R(1 / root, 4);
  return ep09Q(5, "Standard error of a rate", "numeric", {
    prompt: `A group had ${motorNum(n)} claims. What is the standard error of ln λ, the log of its frequency? (4 decimals)`,
    answer: se, tolerance: 0.0001, unit: "",
    explain: `The curvature of the log-likelihood in ln λ is N = ${motorNum(n)}, and SE = 1 ÷ √curvature: 1 ÷ √${motorNum(n)} = 1 ÷ ${root} = ${motorDec(se, 4)}. Four times the claims would halve it, not quarter it.`,
  });
}

export function ep09Q06(rng) {
  const beta = rng.pick([0.18, 0.25, 0.32, 0.41, 0.55]);
  const se = rng.pick([0.06, 0.08, 0.1, 0.12]);
  const half = ep09R(1.96 * se, 3);
  const lo = ep09R(beta - half, 3);
  const hi = ep09R(beta + half, 3);
  const low = ep09R(Math.exp(lo), 2);
  const high = ep09R(Math.exp(hi), 2);
  return ep09Q(6, "Interval for a relativity", "table", {
    prompt: `A factor has β = ${motorDec(beta, 2)} with standard error ${motorDec(se, 2)}. Fill in its 95% interval for the relativity, built on the log scale (2 decimals).`,
    rows: [{ id: "low", label: "Lower end" }, { id: "high", label: "Upper end" }],
    answer: { low, high }, tolerance: 0.01,
    explain: `Half-width 1.96 × ${motorDec(se, 2)} = ${motorDec(half, 3)}. Log scale: ${motorDec(lo, 3)} to ${motorDec(hi, 3)}. Exponentiate: e^${motorDec(lo, 3)} = ${motorDec(low, 2)} and e^${motorDec(hi, 3)} = ${motorDec(high, 2)}. Around the relativity ${motorDec(Math.exp(beta), 3)} the interval is lopsided, longer above.`,
  });
}
