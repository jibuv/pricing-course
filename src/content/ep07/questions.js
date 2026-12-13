/**
 * questions.js — episode 7's own questions 1–6: the severity response and
 * its weight, the spread of an average, which policies go into the model,
 * a claim-weighted average, a Gamma GLM prediction and a median.
 * Answers are computed from the rounded figures shown.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";

export const ep07Q = (n, concept, format, rest) => ({ id: `ep07-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 7, format, ...rest });

export function ep07Q01(rng) {
  const n = rng.pick([2, 3, 4]);
  const costs = Array.from({ length: n }, () => rng.int(4, 60) * 100);
  const total = costs.reduce((a, b) => a + b, 0);
  const avg = Math.round(total / n);
  return ep07Q(1, "Severity response and weight", "table", {
    prompt: `A policy had ${n} repair claims: ${costs.map((c) => motorEur(c)).join(", ")}. Fill in the row it adds to a severity model: the response (€, nearest euro) and the weight.`,
    rows: [{ id: "response", label: "Response: average claim (€)" }, { id: "weight", label: "Weight" }],
    answer: { response: avg, weight: n }, tolerance: 0.5,
    explain: `The response is the average claim: ${motorEur(total)} ÷ ${n} = ${motorEur(avg)}. The weight is the number of claims behind that average, ${n}, because an average of ${n} claims has variance σ² ÷ ${n}.`,
  });
}

export function ep07Q02(rng) {
  const sd = rng.pick([1800, 2400, 3000, 3600]);
  const n = rng.pick([4, 9, 16, 25, 36]);
  const answer = Math.round(sd / Math.sqrt(n));
  return ep07Q(2, "Spread of an average of n claims", "numeric", {
    prompt: `Single repair claims have a standard deviation of ${motorEur(sd)}. What is the standard deviation of the average of ${n} independent claims, in euros?`,
    answer, tolerance: 1, unit: "",
    explain: `The variance of an average of n claims is σ² ÷ n, so its standard deviation is σ ÷ √n = ${motorEur(sd)} ÷ √${n} = ${motorEur(sd)} ÷ ${Math.sqrt(n)} = ${motorEur(answer)}.`,
  });
}

export function ep07Q03(rng) {
  return ep07Q(3, "Which policies the severity model uses", "multiSelect", {
    prompt: "Which of these policies give a row to a severity model of repair claims? Select all that apply.",
    options: rng.shuffle([
      { id: "one", text: `One repair claim of ${motorEur(rng.int(8, 40) * 100)}`, why: "In: one claim gives an average with weight 1." },
      { id: "three", text: "Three repair claims", why: "In: one row, the average of the three, with weight 3." },
      { id: "none", text: "A full year with no claim", why: "Out: with no claim there is no claim size; it tells us about frequency only." },
      { id: "half", text: "Six months of cover and one repair claim", why: "In: severity is per claim, so the length of cover does not matter here." },
      { id: "zero", text: "No claims, but the highest premium in the book", why: "Out: premium is not a claim size. No claim, no row." },
    ]),
    answer: ["one", "three", "half"],
    explain: "A severity model is fitted only on policies with at least one claim. Exposure matters for frequency, not for the size of a claim.",
  });
}

export function ep07Q04(rng) {
  const n1 = rng.pick([1, 2, 3]);
  const a1 = rng.pick([5000, 6000, 7000, 8000]);
  const n2 = rng.pick([10, 12, 15, 20]);
  const a2 = rng.pick([2000, 2400, 2800]);
  const answer = Math.round((n1 * a1 + n2 * a2) / (n1 + n2));
  return ep07Q(4, "Claim-count weighted average", "numeric", {
    prompt: `Group A: ${n1} claim${n1 > 1 ? "s" : ""} averaging ${motorEur(a1)}. Group B: ${n2} claims averaging ${motorEur(a2)}. What is the severity of the two groups together, in euros (nearest euro)?`,
    answer, tolerance: 1, unit: "",
    picture: { kind: "bars", title: "Claims behind each average", rows: [
      { label: "Group A", value: n1, text: `${n1}`, tone: "claims" },
      { label: "Group B", value: n2, text: `${n2}`, tone: "claims" },
    ] },
    explain: `Weight each average by its claims: (${n1} × ${motorNum(a1)} + ${n2} × ${motorNum(a2)}) ÷ (${n1} + ${n2}) = ${motorNum(n1 * a1 + n2 * a2)} ÷ ${n1 + n2} = ${motorEur(answer)}. That is total cost ÷ total claims; the plain average ${motorEur((a1 + a2) / 2)} would let A's few claims count as much as B's many.`,
  });
}

export function ep07Q05(rng) {
  const base = rng.pick([2200, 2400, 2600]);
  const body = rng.pick([["sports", 1.48], ["SUV", 1.11], ["hatchback", 0.85]]);
  const value = rng.pick([["under €15k", 0.79], ["over €40k", 1.29]]);
  const age = rng.pick([["0–2 years", 1.03], ["8+ years", 0.87]]);
  const answer = Math.round(base * body[1] * value[1] * age[1]);
  return ep07Q(5, "Prediction from a Gamma GLM", "numeric", {
    prompt: `A Gamma GLM with a log link has a base severity of ${motorEur(base)}. What severity does it predict for a ${body[0]} worth ${value[0]}, aged ${age[0]} (nearest euro)?`,
    answer, tolerance: 1, unit: "",
    picture: { kind: "table", title: "Fitted relativities", header: ["Factor", "Level", "Relativity"], rows: [
      ["Body", body[0], motorDec(body[1], 2)], ["Value band", value[0], motorDec(value[1], 2)], ["Vehicle age", age[0], motorDec(age[1], 2)],
    ] },
    explain: `With a log link the relativities multiply: ${motorEur(base)} × ${motorDec(body[1], 2)} × ${motorDec(value[1], 2)} × ${motorDec(age[1], 2)} = ${motorEur(answer)}.`,
  });
}

export function ep07Q06(rng) {
  const n = rng.pick([7, 8]);
  const small = Array.from({ length: n - 1 }, () => rng.int(5, 45) * 100);
  const claims = rng.shuffle([...small, rng.int(30, 90) * 1000]);
  const sorted = [...claims].sort((a, b) => a - b);
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  return ep07Q(6, "Median of skewed claims", "numeric", {
    prompt: `Claims: ${claims.map((c) => motorEur(c)).join(", ")}. What is their median, in euros?`,
    answer: median, tolerance: 0.5, unit: "",
    explain: `Sort them: ${sorted.map((c) => motorNum(c)).join(", ")}. ${n % 2 ? `With ${n} claims the middle one is number ${(n + 1) / 2}: ${motorEur(median)}.` : `With ${n} claims there are two middle ones, numbers ${n / 2} and ${n / 2 + 1}: (${motorNum(sorted[n / 2 - 1])} + ${motorNum(sorted[n / 2])}) ÷ 2 = ${motorEur(median)}.`} The one large claim pulls the mean up to ${motorEur(claims.reduce((a, b) => a + b, 0) / n)} but leaves the median alone.`,
  });
}
