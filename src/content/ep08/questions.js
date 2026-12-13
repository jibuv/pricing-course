/**
 * questions.js — episode 8's finale, questions 1–7: pure premium over perils,
 * IDV, the constructive-total-loss line, salvage, odds, the logistic function
 * and the odds-ratio trap. Fresh figures every sitting; answers are computed
 * from the rounded figures shown.
 */

import { motorEur, motorDec, motorPct } from "../shared/motor_format.js";

const ep08Q = (n, concept, format, rest) => ({ id: `ep08-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 8, format, ...rest });
const ep08R = (v, places) => Math.round(v * 10 ** places) / 10 ** places;
/** India's IDV schedule (design/market-facts.md, fact 2). */
export const ep08IdvBands = [
  ["up to 6 months old", 0.05], ["6 months to 1 year old", 0.15], ["1 to 2 years old", 0.2],
  ["2 to 3 years old", 0.3], ["3 to 4 years old", 0.4], ["4 to 5 years old", 0.5],
];

export function ep08Q01(rng) {
  const perils = [
    ["Repair to own car", ep08R(rng.int(50, 75) / 1000, 3), rng.int(22, 32) * 100],
    ["Own car written off", ep08R(rng.int(3, 7) / 1000, 3), rng.int(18, 28) * 1000],
    ["Other people's property", ep08R(rng.int(30, 50) / 1000, 3), rng.int(18, 26) * 100],
    ["Injury to people", ep08R(rng.int(2, 5) / 1000, 3), rng.int(12, 20) * 1000],
  ];
  const parts = perils.map(([, f, s]) => ep08R(f * s, 2));
  const total = ep08R(parts.reduce((a, b) => a + b, 0), 2);
  return ep08Q(1, "Pure premium over perils", "numeric", {
    prompt: "A book's four perils have the frequencies and severities in the table. What is its total pure premium per car-year, in euros? (2 decimals)",
    answer: total, tolerance: 0.02, unit: "",
    picture: { kind: "table", title: "Perils", header: ["Peril", "Frequency", "Severity"], rows: perils.map(([n, f, s]) => [n, motorDec(f, 3), motorEur(s)]) },
    explain: `Pure premium = Σ over perils of frequency × severity: ${perils.map(([, f, s], i) => `${motorDec(f, 3)} × ${motorEur(s)} = ${motorEur(parts[i], 2)}`).join("; ")}. Total ${motorEur(total, 2)}.`,
  });
}

export function ep08Q02(rng) {
  const price = rng.pick([12000, 16000, 18000, 24000, 30000]);
  const [a, b] = rng.shuffle([0, 1, 2, 3, 4, 5]).slice(0, 2).sort((x, y) => x - y);
  const idv = (i) => Math.round(price * (1 - ep08IdvBands[i][1]));
  return ep08Q(2, "IDV from listed price and age", "table", {
    prompt: `In India a car's IDV is its listed price minus depreciation by age (${ep08IdvBands.map(([l, d]) => `${l.replace(" old", "")}: ${motorPct(d, 0)}`).join("; ")}). A car lists at ${motorEur(price)}. Fill in its IDV at two ages, in euros.`,
    rows: [{ id: "a", label: `${ep08IdvBands[a][0]}` }, { id: "b", label: `${ep08IdvBands[b][0]}` }],
    answer: { a: idv(a), b: idv(b) }, tolerance: 0.5,
    explain: `IDV = listed price × (1 − depreciation). ${motorEur(price)} × ${motorDec(1 - ep08IdvBands[a][1], 2)} = ${motorEur(idv(a))}; ${motorEur(price)} × ${motorDec(1 - ep08IdvBands[b][1], 2)} = ${motorEur(idv(b))}.`,
  });
}

export function ep08Q03(rng) {
  const price = rng.pick([10000, 14000, 20000, 26000, 32000]);
  const i = rng.int(0, 5);
  const idv = Math.round(price * (1 - ep08IdvBands[i][1]));
  const line = Math.round(0.75 * idv);
  return ep08Q(3, "Constructive total loss line", "numeric", {
    prompt: `A car listed at ${motorEur(price)} is ${ep08IdvBands[i][0]} (depreciation ${motorPct(ep08IdvBands[i][1], 0)}). Under India's rule, above what repair bill, in euros, is it a constructive total loss?`,
    answer: line, tolerance: 0.5, unit: "",
    picture: { kind: "bars", title: "Value", rows: [
      { label: "Listed price", value: price, text: motorEur(price), tone: "cost" },
      { label: "Depreciation", value: price * ep08IdvBands[i][1], text: motorPct(ep08IdvBands[i][1], 0), tone: "wrong" },
    ] },
    explain: `IDV = ${motorEur(price)} × ${motorDec(1 - ep08IdvBands[i][1], 2)} = ${motorEur(idv)}. A repair (with retrieval) costing more than 75% of the IDV makes it a constructive total loss: 0.75 × ${motorEur(idv)} = ${motorEur(line)}.`,
  });
}

export function ep08Q04(rng) {
  const value = rng.pick([6000, 9000, 12000, 15000, 22000, 28000]);
  const net = Math.round(value * 0.8);
  return ep08Q(4, "Write-off cost net of salvage", "numeric", {
    prompt: `A car worth ${motorEur(value)} is written off. The insurer pays its value and sells the wreck for salvage worth 20% of value. What does the write-off cost the insurer, in euros?`,
    answer: net, tolerance: 0.5, unit: "",
    explain: `Salvage = 0.20 × ${motorEur(value)} = ${motorEur(value * 0.2)}. Net cost = ${motorEur(value)} − ${motorEur(value * 0.2)} = ${motorEur(net)}, which is 80% of the value.`,
  });
}

export function ep08Q05(rng) {
  const p = rng.pick([0.04, 0.05, 0.08, 0.1, 0.2, 0.25, 0.4]);
  const odds = ep08R(p / (1 - p), 4);
  return ep08Q(5, "Odds from a probability", "numeric", {
    prompt: `A claim has a probability of ${motorDec(p, 2)} of ending in a write-off. What are the odds of a write-off? (4 decimals)`,
    answer: odds, tolerance: 0.00015, unit: "",
    explain: `Odds = p ÷ (1 − p) = ${motorDec(p, 2)} ÷ ${motorDec(1 - p, 2)} = ${motorDec(odds, 4)}. Odds compare yes with no; they are not the same as the probability, though close when p is small.`,
  });
}

export function ep08Q06(rng) {
  const eta = rng.pick([-3.5, -3, -2.5, -2, -1.5, -1, -0.5, 0.5, 1]);
  const e = ep08R(Math.exp(-eta), 3);
  const p = ep08R(1 / (1 + e), 3);
  return ep08Q(6, "The logistic function", "numeric", {
    prompt: `A logistic regression gives a claim the linear predictor η = ${motorDec(eta, 1)}. Using e^${motorDec(-eta, 1)} = ${motorDec(e, 3)}, what is its write-off probability? (3 decimals)`,
    answer: p, tolerance: 0.0015, unit: "",
    explain: `p = 1 ÷ (1 + e^−η) = 1 ÷ (1 + ${motorDec(e, 3)}) = 1 ÷ ${motorDec(1 + e, 3)} = ${motorDec(p, 3)}. However large or small η is, p stays between 0 and 1.`,
  });
}

export function ep08Q07(rng) {
  const p0 = rng.pick([0.05, 0.1, 0.2, 0.3, 0.5]);
  const or = rng.pick([1.5, 2, 2.5, 3]);
  const odds0 = ep08R(p0 / (1 - p0), 4);
  const odds1 = ep08R(odds0 * or, 4);
  const p1 = ep08R(odds1 / (1 + odds1), 3);
  return ep08Q(7, "Odds ratio is not a relativity", "numeric", {
    prompt: `A claim's write-off probability is ${motorDec(p0, 2)}. A factor with odds ratio ${motorDec(or, 1)} applies. What is the new probability? (3 decimals)`,
    answer: p1, tolerance: 0.0015, unit: "",
    picture: { kind: "line", title: "Probability", min: 0, max: 1, ticks: [0, 0.5, 1], marks: [{ value: p0, label: "now", tone: "model" }], places: 2 },
    explain: `Work through the odds. Odds now = ${motorDec(p0, 2)} ÷ ${motorDec(1 - p0, 2)} = ${motorDec(odds0, 4)}. New odds = ${motorDec(odds0, 4)} × ${motorDec(or, 1)} = ${motorDec(odds1, 4)}. New p = ${motorDec(odds1, 4)} ÷ ${motorDec(1 + odds1, 4)} = ${motorDec(p1, 3)}, which is ${motorDec(p1 / p0, 2)} times the old p, not ${motorDec(or, 1)} times.`,
  });
}
