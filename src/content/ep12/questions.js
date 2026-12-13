/**
 * questions.js — episode 12's own quiz, questions 1–6: credibility weight and
 * blend, the borrowed model's intercept, the large-loss load, the Pareto's
 * chance of exceeding, and its mean excess. Answers use the rounded figures shown.
 */

import { bibleFigures } from "../bible/figures.js";
import { motorNum, motorDec, motorEur } from "../shared/motor_format.js";

const ep12QFull = bibleFigures.ep12.credibility.full;
export const ep12Q = (n, concept, format, rest) => ({ id: `ep12-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 12, format, ...rest });
export const ep12QR = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep12Q01(rng) {
  const n = rng.pick([12, 20, 36, 41, 60, 90, 150, 271]);
  const answer = ep12QR(Math.sqrt(n / ep12QFull), 2);
  return ep12Q(1, "Credibility of a thin level", "numeric", {
    prompt: `A level has ${n} bodily-injury claims. Full credibility needs ${motorNum(ep12QFull)} claims. What credibility Z does it earn? (2 decimals)`,
    answer, tolerance: 0.006, unit: "",
    explain: `Z = √(n ÷ ${motorNum(ep12QFull)}) = √(${n} ÷ ${motorNum(ep12QFull)}) = √${motorDec(n / ep12QFull, 4)} = ${motorDec(answer, 2)}. The square root matters: a quarter of the standard earns half the trust, not a quarter.`,
  });
}

export function ep12Q02(rng) {
  const n = rng.pick([9, 16, 25, 36, 49]);
  const e = rng.pick([5, 6, 8, 10, 12, 14]);
  const ae = ep12QR(n / e, 2);
  const z = ep12QR(Math.sqrt(n / ep12QFull), 2);
  const answer = ep12QR(z * ae + (1 - z), 2);
  return ep12Q(2, "Credibility-blending towards a borrowed relativity", "numeric", {
    prompt: `A level has ${n} injury claims where the borrowed model expected ${e}. Using Z = √(n ÷ ${motorNum(ep12QFull)}) rounded to 2 decimals, what adjustment multiplies its borrowed relativity? (2 decimals)`,
    answer, tolerance: 0.006, unit: "",
    explain: `A/E = ${n} ÷ ${e} = ${motorDec(ae, 2)}. Z = √(${n} ÷ ${motorNum(ep12QFull)}) = ${motorDec(z, 2)}. Adjustment = Z × A/E + (1 − Z) × 1 = ${motorDec(z, 2)} × ${motorDec(ae, 2)} + ${motorDec(1 - z, 2)} = ${motorDec(answer, 2)}. Few claims, so the adjustment stays close to 1.`,
  });
}

export function ep12Q03(rng) {
  const pd = rng.pick([1200, 1500, 1821, 2400, 3000]);
  const bi = Math.round(pd * rng.pick([0.06, 0.07, 0.08, 0.09, 0.1]));
  const answer = ep12QR(bi / pd, 4);
  return ep12Q(3, "The borrowed model's intercept", "numeric", {
    prompt: `A book has ${bi} injury claims. Its property-damage model's predictions add up to ${motorNum(pd)} claims. An injury model uses ln(property-damage prediction) as its offset and fits only an intercept β0. What is e^β0? (4 decimals)`,
    answer, tolerance: 0.00006, unit: "",
    explain: `With only an intercept, the balance property makes fitted total = actual total: e^β0 × ${motorNum(pd)} = ${bi}, so e^β0 = ${bi} ÷ ${motorNum(pd)} = ${motorDec(answer, 4)}. It is the number of injury claims per property-damage claim.`,
  });
}

export function ep12Q04(rng) {
  const cap = 100000;
  const big = [cap + rng.int(5, 90) * 1000, cap + rng.int(2, 40) * 1000, cap + rng.int(1, 20) * 1000];
  const small = [rng.int(20, 90) * 1000, rng.int(5, 40) * 1000];
  const exposure = rng.pick([20000, 25000, 40000, 50000]);
  const excess = big.reduce((s, c) => s + c - cap, 0);
  const answer = ep12QR(excess / exposure, 2);
  const claims = rng.shuffle([...big, ...small]);
  return ep12Q(4, "The large-loss load", "numeric", {
    prompt: `The cap is ${motorEur(cap)}. A book of ${motorNum(exposure)} car-years has the five largest injury claims shown (all others are below the cap). What is the large-loss load per car-year? (2 decimals)`,
    answer, tolerance: 0.006, unit: " €",
    picture: { kind: "bars", title: "The five largest injury claims (€)", rows: claims.map((c, i) => ({ label: `Claim ${i + 1}`, value: c, text: motorNum(c), tone: c > cap ? "rose" : "cost" })) },
    explain: `Only the parts above the cap count: ${big.map((c) => motorNum(c - cap)).join(" + ")} = ${motorEur(excess)}. Load = excess ÷ exposure = ${motorNum(excess)} ÷ ${motorNum(exposure)} = ${motorEur(answer, 2)} per car-year, shared by every car.`,
  });
}

export function ep12Q05(rng) {
  const theta = rng.pick([50000, 100000, 200000]);
  const mult = rng.pick([2, 4, 5, 10]);
  const alpha = rng.pick([1.5, 1.8, 2, 2.5]);
  const answer = ep12QR((1 / mult) ** alpha, 4);
  return ep12Q(5, "The Pareto tail", "numeric", {
    prompt: `Large injury claims follow a Pareto with θ = ${motorEur(theta)} and α = ${motorDec(alpha, 1)}. What is the chance a large claim costs more than ${motorEur(theta * mult)}? (4 decimals)`,
    answer, tolerance: 0.0006, unit: "",
    explain: `P(X > x) = (θ ÷ x)^α = (${motorNum(theta)} ÷ ${motorNum(theta * mult)})^${motorDec(alpha, 1)} = ${motorDec(1 / mult, 2)}^${motorDec(alpha, 1)}. With logs: ln ${motorDec(1 / mult, 2)} = ${motorDec(Math.log(1 / mult), 3)}; × ${motorDec(alpha, 1)} = ${motorDec(alpha * Math.log(1 / mult), 3)}; e to that power = ${motorDec(answer, 4)}.`,
  });
}

export function ep12Q06(rng) {
  const theta = rng.pick([50000, 100000, 250000]);
  const alpha = rng.pick([1.25, 1.5, 2, 2.5, 3]);
  const answer = Math.round(theta / (alpha - 1));
  return ep12Q(6, "Mean excess of a Pareto", "numeric", {
    prompt: `A Pareto tail has θ = ${motorEur(theta)} and α = ${motorDec(alpha, 2)}. Among claims above θ, by how much do they exceed θ on average (the mean excess)? (€, whole euros)`,
    answer, tolerance: 1, unit: " €",
    explain: `For a Pareto, mean excess over θ = θ ÷ (α − 1) = ${motorNum(theta)} ÷ ${motorDec(alpha - 1, 2)} = ${motorEur(answer)}. The smaller α, the heavier the tail and the larger the mean excess; at α = 1 or below it is infinite.`,
  });
}
