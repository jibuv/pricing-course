/**
 * questions.js — episode 6's own quiz, questions 1–6: exposure in a
 * prediction, pricing a car from the Small Motor Book's model, rebasing a
 * factor, the offset's fixed coefficient, and undoing the log by hand.
 * Answers are computed from the rounded figures shown.
 */

import { bibleFigures } from "../bible/figures.js";
import { motorDec } from "../shared/motor_format.js";

const ep06QModel = bibleFigures.small.od_frequency.model;
const ep06Q = (n, concept, format, rest) => ({ id: `ep06-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 6, format, ...rest });
const ep06R3 = (v) => Math.round(v * 1000) / 1000;
const ep06R4 = (v) => Math.round(v * 10000) / 10000;

/** Each factor's levels, with the relativity shown for each (base level = 1). */
export const ep06QLevels = {
  driver_age: [["18–24", "driver_age=18-24"], ["25–39", null], ["40–59", "driver_age=40-59"], ["60+", "driver_age=60+"]],
  body: [["hatchback", "body=hatchback"], ["sedan", null], ["SUV", "body=suv"], ["sports", "body=sports"]],
  location: [["metro", "location=metro"], ["other urban", null], ["rural", "location=rural"]],
  vehicle_age: [["0–2 years", "vehicle_age=0-2"], ["3–7 years", null], ["8+ years", "vehicle_age=8+"]],
};
export const ep06QFactorNames = { driver_age: "Driver age", body: "Body type", location: "Location", vehicle_age: "Vehicle age" };

/** The relativity shown for a level key (1 for a base level). */
export const ep06QRel = (key) => (key ? ep06QModel.relativities[key].fitted : 1);

export function ep06Q01(rng) {
  const months = rng.pick([3, 4, 6, 8, 9]);
  const rate = rng.pick([0.06, 0.08, 0.12, 0.15, 0.2]);
  const answer = ep06R4((months / 12) * rate);
  return ep06Q(1, "Exposure in a prediction", "numeric", {
    prompt: `A car's model rate is ${motorDec(rate, 2)} own-damage claims per car-year. It is insured for ${months} months. How many claims should it expect? (4 decimals)`,
    answer, tolerance: 0.00006, unit: " claims",
    explain: `Expected claims = exposure × rate. Exposure = ${months} ÷ 12 car-years, so ${months} ÷ 12 × ${motorDec(rate, 2)} = ${motorDec(answer, 4)}. Claims grow in proportion to time at risk, which is why ln(exposure) enters as an offset.`,
  });
}

export function ep06Q02(rng) {
  const picks = Object.keys(ep06QLevels).map((f) => [f, rng.pick(ep06QLevels[f])]);
  const exposure = rng.pick([0.5, 0.75, 1]);
  const rels = picks.map(([, [, key]]) => ep06QRel(key));
  const rate = rels.reduce((p, r) => p * r, ep06QModel.base_frequency);
  const answer = ep06R4(exposure * rate);
  return ep06Q(2, "Pricing one car", "numeric", {
    prompt: `Using the relativities in the picture, how many own-damage claims should this car expect if insured for ${motorDec(exposure, 2)} of a year? (4 decimals)`,
    answer, tolerance: 0.00011, unit: " claims",
    picture: { kind: "table", title: "The car and the model", header: ["Factor", "Level", "Relativity"],
      rows: [["Base frequency", "", motorDec(ep06QModel.base_frequency, 4)],
        ...picks.map(([f, [label]], i) => [ep06QFactorNames[f], label, motorDec(rels[i], 3)])] },
    explain: `Expected claims = exposure × base × relativities = ${motorDec(exposure, 2)} × ${motorDec(ep06QModel.base_frequency, 4)} × ${rels.map((r) => motorDec(r, 3)).join(" × ")} = ${motorDec(answer, 4)}. A base level counts as × 1.`,
  });
}

/** A factor with at least two non-base levels, a new base, and a level to restate. */
function ep06QRebase(rng) {
  const factor = rng.pick(["driver_age", "body"]);
  const others = ep06QLevels[factor].filter(([, key]) => key);
  const [newLabel, newKey] = rng.pick(others);
  const [targetLabel, targetKey] = rng.pick(ep06QLevels[factor].filter(([, key]) => key !== newKey));
  return { factor, newLabel, k: ep06QRel(newKey), targetLabel, target: ep06QRel(targetKey) };
}

export function ep06Q03(rng) {
  const r = ep06QRebase(rng);
  const answer = ep06R3(r.target / r.k);
  return ep06Q(3, "Rebasing a factor", "numeric", {
    prompt: `In the model, ${ep06QFactorNames[r.factor].toLowerCase()} "${r.newLabel}" has relativity ${motorDec(r.k, 3)} and "${r.targetLabel}" has ${motorDec(r.target, 3)}. Rebase so "${r.newLabel}" is the base. What is the new relativity of "${r.targetLabel}"? (3 decimals)`,
    answer, tolerance: 0.0015, unit: "",
    explain: `Rebasing divides every relativity of the factor by the new base level's: ${motorDec(r.target, 3)} ÷ ${motorDec(r.k, 3)} = ${motorDec(answer, 3)}. The base frequency is multiplied by ${motorDec(r.k, 3)}, so predictions do not change.`,
  });
}

export function ep06Q04(rng) {
  const r = ep06QRebase(rng);
  const base = ep06QModel.base_frequency;
  const answer = Math.round(base * r.k * 100000) / 100000;
  return ep06Q(4, "The base frequency after rebasing", "numeric", {
    prompt: `The base frequency is ${motorDec(base, 4)}. ${ep06QFactorNames[r.factor]} is rebased so that "${r.newLabel}" (relativity ${motorDec(r.k, 3)}) becomes the base level. What is the new base frequency? (5 decimals)`,
    answer, tolerance: 0.000006, unit: "",
    explain: `The new base car is a "${r.newLabel}" car, which used to cost base × ${motorDec(r.k, 3)}. So the new base frequency = ${motorDec(base, 4)} × ${motorDec(r.k, 3)} = ${motorDec(answer, 5)}, while every relativity of the factor is divided by ${motorDec(r.k, 3)}.`,
  });
}

export function ep06Q05(rng) {
  return ep06Q(5, "Why the offset's coefficient is 1", "choice", {
    prompt: "A colleague suggests letting the model estimate the coefficient of ln(exposure) instead of fixing it at 1. What is the best reply?",
    answer: "proportion",
    options: rng.shuffle([
      { id: "proportion", text: "Claims grow in exact proportion to time at risk, so the coefficient must be 1", why: "Right: a half-year is two quarter-years, and adding Poisson counts adds their means. Expected claims = exposure × rate, so ln(exposure) has coefficient 1." },
      { id: "fit", text: "Estimating it would always fit the data better, so do it", why: "A slightly better fit to this year's noise would break a fact we know: double the time at risk, double the expected claims." },
      { id: "zero", text: "Set it to 0 so short policies are not penalised", why: "With 0, exposure drops out: a one-week policy would expect as many claims as a full-year one." },
      { id: "same", text: "It does not matter: the relativities come out the same", why: "It matters: a coefficient other than 1 changes what the other βs must explain, and every prediction for a part-year car." },
    ]),
    explain: "The offset ln(exposure) carries each car's time at risk with its coefficient fixed at 1, so expected claims = exposure × base × relativities.",
  });
}

export function ep06Q06(rng) {
  const b0 = rng.pick([-2.9, -2.8, -2.7]);
  const b1 = rng.pick([0.3, 0.5, 0.64]);
  const exposure = rng.pick([0.25, 0.5, 0.75]);
  const rate = ep06R4(Math.exp(b0 + b1));
  const answer = ep06R4(exposure * rate);
  return ep06Q(6, "Undoing the log", "numeric", {
    prompt: `A frequency model has β0 = ${motorDec(b0, 1)} and, for metro cars, β1 = ${motorDec(b1, 2)}. A metro car (x1 = 1, all else base) is insured for ${motorDec(exposure, 2)} of a year. Its linear predictor includes the offset ln(${motorDec(exposure, 2)}). What are its expected claims? (4 decimals)`,
    answer, tolerance: 0.00011, unit: " claims",
    explain: `ln(expected claims) = ln(${motorDec(exposure, 2)}) + ${motorDec(b0, 1)} + ${motorDec(b1, 2)}. Undo the log: expected claims = ${motorDec(exposure, 2)} × e^(${motorDec(b0 + b1, 2)}) = ${motorDec(exposure, 2)} × ${motorDec(rate, 4)} = ${motorDec(answer, 4)}.`,
  });
}
