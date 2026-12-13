/**
 * questions.js — episode 10's finale, questions 1–6: Pearson and deviance
 * residuals, judging misses by spread, A/E, which A/E tables can catch a
 * problem, and the dispersion ratio. Fresh figures each sitting; answers are
 * computed from the rounded figures the question shows.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";

const ep10Q = (n, concept, format, rest) => ({ id: `ep10-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 10, format, ...rest });
const ep10R = (v, places) => Math.round(v * 10 ** places) / 10 ** places;
const ep10Sg = (v, places) => `${v > 0 ? "+" : ""}${motorDec(v, places)}`;

export function ep10Q01(rng) {
  const mu = rng.pick([16, 25, 36, 49, 64, 81, 100, 121, 144]);
  const root = Math.sqrt(mu);
  const miss = rng.pick([-1, 1]) * rng.int(3, 18);
  const y = mu + miss;
  const answer = ep10R(miss / root, 2);
  return ep10Q(1, "Pearson residual", "numeric", {
    prompt: `A rating cell expected ${mu} claims (Poisson) and had ${y}. What is its Pearson residual? (2 decimals; include a minus sign if negative)`,
    answer, tolerance: 0.006, unit: "",
    explain: `Pearson residual = (y − μ) ÷ √μ = (${y} − ${mu}) ÷ √${mu} = ${ep10Sg(miss, 0)} ÷ ${root} = ${ep10Sg(answer, 2)}. For Poisson the variance is μ, so √μ is the typical spread.`,
  });
}

export function ep10Q02(rng) {
  const mus = rng.shuffle([196, 81, 25]);
  const d = rng.int(3, 6);
  const signs = rng.shuffle([1, -1, 1]);
  const names = ["Cell A", "Cell B", "Cell C"];
  const rows = names.map((name, i) => ({ id: name.slice(-1).toLowerCase(), name, mu: mus[i], y: mus[i] + signs[i] * d }));
  const worst = rows.reduce((a, b) => (b.mu < a.mu ? b : a));
  return ep10Q(2, "Judging a miss by its spread", "choice", {
    prompt: `Three cells each miss their fitted claims by ${d}, as the table shows. Which does the Poisson model fit worst?`,
    picture: { kind: "table", title: "Actual and fitted claims", header: ["Cell", "Actual", "Fitted"], rows: rows.map((r) => [r.name, String(r.y), String(r.mu)]) },
    answer: worst.id,
    options: [
      ...rows.map((r) => ({
        id: r.id, text: r.name,
        why: r === worst
          ? `Right: ${d} ÷ √${r.mu} = ${d} ÷ ${Math.sqrt(r.mu)} = ${motorDec(d / Math.sqrt(r.mu), 2)} standard deviations, the largest.`
          : `${d} ÷ √${r.mu} = ${d} ÷ ${Math.sqrt(r.mu)} = ${motorDec(d / Math.sqrt(r.mu), 2)}: a smaller miss in standard deviations.`,
      })),
      { id: "same", text: "All three equally", why: "The raw misses are equal, but the spreads (√fitted) differ, so the Pearson residuals differ." },
    ],
    explain: "Divide each miss by √fitted: the same raw miss counts for more where fewer claims are expected.",
  });
}

export function ep10Q03(rng) {
  const mu = rng.pick([20, 30, 40, 50, 60, 80]);
  const y = mu + rng.pick([-1, 1]) * rng.int(4, 12);
  const ln = ep10R(Math.log(y / mu), 5);
  const yln = ep10R(y * ln, 3);
  const inside = ep10R(2 * (yln - (y - mu)), 3);
  const answer = ep10R(Math.sign(y - mu) * Math.sqrt(inside), 2);
  return ep10Q(3, "Deviance residual", "numeric", {
    prompt: `A cell expected μ = ${mu} claims and had y = ${y}. What is its Poisson deviance residual, sign(y − μ) × √(2[y ln(y/μ) − (y − μ)])? Use ln(${y}/${mu}) = ${motorDec(ln, 5)}. (2 decimals)`,
    answer, tolerance: 0.011, unit: "",
    explain: `y × ln(y/μ) = ${y} × ${motorDec(ln, 5)} = ${motorDec(yln, 3)}. Subtract y − μ = ${ep10Sg(y - mu, 0)}: ${motorDec(yln - (y - mu), 3)}. Double it: ${motorDec(inside, 3)}. Square root: ${motorDec(Math.sqrt(inside), 2)}, with the sign of y − μ: ${ep10Sg(answer, 2)}.`,
  });
}

export function ep10Q04(rng) {
  const expected = rng.int(180, 420) + rng.pick([0, 0.5]);
  const actual = Math.round(expected * rng.pick([0.78, 0.85, 0.92, 1.08, 1.15, 1.24]));
  const answer = ep10R(actual / expected, 2);
  return ep10Q(4, "Actual versus expected", "numeric", {
    prompt: `Rural drivers had ${actual} claims; the model expected ${motorNum(expected, 1)}. What is their A/E? (2 decimals)`,
    answer, tolerance: 0.006, unit: "",
    picture: { kind: "bars", title: "Rural drivers", rows: [
      { label: "Actual", value: actual, text: String(actual), tone: "claims" },
      { label: "Expected", value: expected, text: motorNum(expected, 1), tone: "model" },
    ] },
    explain: `A/E = actual ÷ expected = ${actual} ÷ ${motorNum(expected, 1)} = ${motorDec(answer, 2)}. ${answer > 1 ? "Above 1: the model undercharges this group." : "Below 1: the model overcharges this group."}`,
  });
}

export function ep10Q05(rng) {
  const all = [["age", "driver age"], ["body", "body type"], ["location", "location"], ["vage", "vehicle age"], ["value", "value band"]];
  const inModel = rng.shuffle(all).slice(0, 2);
  const inIds = inModel.map((f) => f[0]);
  const options = all.map(([id, name]) => ({
    id, text: `A/E by ${name}`,
    why: inIds.includes(id) ? `${name} is in the model, so the balance property makes every level's A/E 1.00.` : `${name} is not in the model, so its A/E is free to show a problem.`,
  }));
  options.push({ id: "book", text: "A/E for the whole book", why: "The base rate makes total expected equal total actual: always 1.00." });
  return ep10Q(5, "Where A/E can find a problem", "multiSelect", {
    prompt: `A Poisson frequency model uses ${inModel[0][1]} and ${inModel[1][1]} only. Which A/E tables could reveal that it is wrong? Select all that apply.`,
    options: rng.shuffle(options),
    answer: all.filter(([id]) => !inIds.includes(id)).map(([id]) => id),
    explain: "Fitting forces A/E = 1.00 for every level of every factor in the model, and for the whole book. Only groups outside the model can show a miss.",
  });
}

export function ep10Q06(rng) {
  const cells = rng.pick([96, 120, 144, 180, 216]);
  const params = rng.pick([8, 10, 11, 13]);
  const df = cells - params;
  const chi = ep10R(df * rng.pick([0.96, 1.02, 1.1, 1.35, 1.6, 1.9]) + rng.int(0, 9) / 10, 1);
  const answer = ep10R(chi / df, 2);
  return ep10Q(6, "Dispersion: Pearson chi-square over degrees of freedom", "numeric", {
    prompt: `A Poisson model with ${params} parameters is fitted to ${cells} cells. Its squared Pearson residuals add up to ${motorNum(chi, 1)}. What is the estimated dispersion? (2 decimals)`,
    answer, tolerance: 0.006, unit: "",
    explain: `Degrees of freedom = cells − parameters = ${cells} − ${params} = ${df}. Dispersion = Pearson χ² ÷ df = ${motorNum(chi, 1)} ÷ ${df} = ${motorDec(answer, 2)}. Near 1 the Poisson assumption holds; well above 1 means overdispersion.`,
  });
}
