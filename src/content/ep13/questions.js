/**
 * questions.js — episode 13's own quiz, questions 1–6: mixing relativities,
 * adding coefficients, a mixed table, peril by peril, and a compound Poisson's
 * mean and standard deviation. Answers are computed from the rounded figures shown.
 */

import { bibleFigures } from "../bible/figures.js";
import { motorDec, motorEur, motorNum } from "../shared/motor_format.js";

const ep13QComb = bibleFigures.ep13.combine;
export const ep13Q = (n, concept, format, rest) => ({ id: `ep13-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 13, format, ...rest });
export const ep13R = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep13Q01(rng) {
  const f = rng.pick([0.85, 0.92, 1.12, 1.25, 1.38, 1.9]);
  const s = rng.pick([0.8, 0.88, 1.06, 1.15, 1.3, 1.45]);
  const answer = ep13R(f * s, 3);
  return ep13Q(1, "Mixing relativities", "numeric", {
    prompt: `Both models use a log link. A level has frequency relativity ${motorDec(f, 2)} and severity relativity ${motorDec(s, 2)}. What is its pure premium relativity? (3 decimals)`,
    answer, tolerance: 0.0015, unit: "",
    explain: `Pure premium = frequency × severity, and with log links each is a base times relativities, so the relativities multiply: ${motorDec(f, 2)} × ${motorDec(s, 2)} = ${motorDec(answer, 3)}. Adding (${motorDec(f + s, 2)}) or averaging them is wrong.`,
  });
}

export function ep13Q02(rng) {
  const bf = rng.pick([0.18, 0.25, 0.31, 0.42, -0.12]);
  const bs = rng.pick([0.09, 0.16, -0.08, -0.15, 0.22]);
  const sum = ep13R(bf + bs, 2);
  const answer = ep13R(Math.exp(sum), 3);
  return ep13Q(2, "Coefficients add on the log scale", "numeric", {
    prompt: `For one level, the frequency model's coefficient is ${motorDec(bf, 2)} and the severity model's is ${motorDec(bs, 2)} (both log links). What is the level's pure premium relativity? (3 decimals)`,
    answer, tolerance: 0.0015, unit: "",
    explain: `On the log scale the coefficients add: ${motorDec(bf, 2)} + ${motorDec(bs, 2)} = ${motorDec(sum, 2)}. Undo the log: e^${motorDec(sum, 2)} = ${motorDec(answer, 3)}. The same as e^${motorDec(bf, 2)} × e^${motorDec(bs, 2)}.`,
  });
}

export function ep13Q03(rng) {
  const keys = rng.shuffle(["body=hatchback", "body=suv", "vehicle_age=0-2", "vehicle_age=8+", "driver_age=18-24", "value_band=over_40k"]).slice(0, 3);
  const names = { "body=hatchback": "Hatchback", "body=suv": "SUV", "vehicle_age=0-2": "Car 0–2 years", "vehicle_age=8+": "Car 8+ years", "driver_age=18-24": "Driver 18–24", "value_band=over_40k": "Value over €40k" };
  const show = (k, which) => {
    const r = ep13QComb.rows[k];
    const inIt = which === "f" ? r.in_frequency : r.in_severity;
    return inIt ? motorDec(which === "f" ? r.frequency : r.severity, 3) : "not in the model";
  };
  const answer = {};
  keys.forEach((k, i) => { answer[`r${i}`] = ep13QComb.rows[k].pure_premium; });
  return ep13Q(3, "A mixed table", "table", {
    prompt: `The Small Motor Book's own-damage frequency model and partial-repair severity model give: ${keys.map((k) => `${names[k]}: frequency ${show(k, "f")}, severity ${show(k, "s")}`).join("; ")}. Fill in each level's pure premium relativity (3 decimals).`,
    rows: keys.map((k, i) => ({ id: `r${i}`, label: names[k] })),
    answer, tolerance: 0.0015,
    explain: `Multiply frequency × severity relativity; a factor not in a model counts as × 1. ${keys.map((k) => `${names[k]}: ${motorDec(ep13QComb.rows[k].frequency, 3)} × ${motorDec(ep13QComb.rows[k].severity, 3)} = ${motorDec(ep13QComb.rows[k].pure_premium, 3)}`).join("; ")}.`,
  });
}

export function ep13Q04(rng) {
  const perils = [
    ["Own damage", rng.pick([0.055, 0.062, 0.071]), rng.pick([2400, 2700, 3100])],
    ["Third-party property", rng.pick([0.035, 0.042, 0.048]), rng.pick([1900, 2150, 2400])],
    ["Third-party injury", rng.pick([0.003, 0.004, 0.005]), rng.pick([14000, 16000, 18500])],
  ];
  const pps = perils.map(([, f, s]) => ep13R(f * s, 2));
  const answer = ep13R(pps.reduce((a, b) => a + b, 0), 2);
  return ep13Q(4, "Pure premium peril by peril", "numeric", {
    prompt: "Using the table, what is the pure premium per car-year over all three perils? (euros, 2 decimals)",
    answer, tolerance: 0.011, unit: " €",
    picture: { kind: "table", title: "Frequency and severity by peril", header: ["Peril", "Frequency", "Severity"],
      rows: perils.map(([n, f, s]) => [n, motorDec(f, 3), motorEur(s)]) },
    explain: `Multiply within each peril, then add: ${perils.map(([, f, s], i) => `${motorDec(f, 3)} × ${motorNum(s)} = ${motorDec(pps[i], 2)}`).join("; ")}. Total ${motorDec(answer, 2)}. Do not multiply the total frequency by an average severity unless that average is weighted by claim counts.`,
  });
}

export function ep13Q05(rng) {
  const lam = rng.pick([0.08, 0.12, 0.15, 0.2, 0.24]);
  const mu = rng.pick([2500, 3200, 4000, 4600]);
  const answer = ep13R(lam * mu, 2);
  return ep13Q(5, "The mean of a compound Poisson", "numeric", {
    prompt: `A driver's yearly claims N are Poisson with mean ${motorDec(lam, 2)}, and each claim costs ${motorEur(mu)} on average, whatever the count. What is the expected yearly cost E[S]? (euros, 2 decimals)`,
    answer, tolerance: 0.011, unit: " €",
    explain: `With n claims, expect n × ${motorNum(mu)}. Averaging over n gives E[S] = E[N] × E[X] = ${motorDec(lam, 2)} × ${motorNum(mu)} = ${motorDec(answer, 2)}: frequency × severity.`,
  });
}

export function ep13Q06(rng) {
  const lam = rng.pick([0.1, 0.15, 0.2, 0.25]);
  const mu = rng.pick([2000, 3000, 4000]);
  const cv = rng.pick([0.5, 1, 1.5]);
  const sigma = mu * cv;
  const v = lam * (mu * mu + sigma * sigma);
  const answer = Math.round(Math.sqrt(v));
  return ep13Q(6, "The spread of a compound Poisson", "numeric", {
    prompt: `Yearly claims are Poisson with mean ${motorDec(lam, 2)}; each claim has mean ${motorEur(mu)} and coefficient of variation ${motorDec(cv, 1)}. What is the standard deviation of the yearly cost? (whole euros)`,
    answer, tolerance: 1.5, unit: " €",
    explain: `σ = ${motorDec(cv, 1)} × ${motorNum(mu)} = ${motorNum(sigma)}. Var[S] = λ(μ² + σ²) = ${motorDec(lam, 2)} × (${motorNum(mu * mu)} + ${motorNum(sigma * sigma)}) = ${motorNum(v)}. Standard deviation √${motorNum(v)} = ${motorNum(answer)}, several times the mean of ${motorNum(lam * mu)}.`,
  });
}
