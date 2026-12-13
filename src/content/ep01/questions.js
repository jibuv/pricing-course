/**
 * questions.js — episode 1's finale: generators `(rng) => Question`, fresh
 * figures each sitting. Episode 1 has no earlier episodes to review, so all
 * fifteen are its own. Answers are computed from the rounded figures shown.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";

const ep01Q = (n, concept, format, rest) => ({ id: `ep01-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 1, format, ...rest });
const r2 = (v) => Math.round(v * 100) / 100;
const r4 = (v) => Math.round(v * 10000) / 10000;

export function ep01Q01(rng) {
  const months = rng.pick([2, 3, 4, 5, 7, 8, 9, 10]);
  return ep01Q(1, "Exposure in car-years", "numeric", {
    prompt: `A car is insured for ${months} months of a year. How much exposure is that, in car-years? (2 decimals)`,
    answer: r2(months / 12), tolerance: 0.005, unit: " car-years",
    explain: `Exposure = months insured ÷ 12 = ${months} ÷ 12 = ${motorDec(months / 12, 2)} car-years.`,
  });
}

export function ep01Q02(rng) {
  const e = rng.pick([800, 1200, 1500, 2400, 3000]);
  const n = rng.int(40, 260);
  return ep01Q(2, "Frequency", "numeric", {
    prompt: `A group of drivers has ${motorNum(e)} car-years of exposure and ${n} claims. What is its frequency? (4 decimals)`,
    answer: r4(n / e), tolerance: 0.00005, unit: " claims per car-year",
    picture: { kind: "table", title: "The group", header: ["Measure", "Value"], rows: [["Exposure", motorNum(e)], ["Claims", String(n)]] },
    explain: `Frequency = claims ÷ exposure = ${n} ÷ ${motorNum(e)} = ${motorDec(n / e, 4)} claims per car-year.`,
  });
}

export function ep01Q03(rng) {
  const n = rng.int(20, 90);
  const avg = rng.pick([1800, 2200, 2600, 3100, 3500]);
  const cost = n * avg;
  return ep01Q(3, "Severity", "numeric", {
    prompt: `${n} claims cost ${motorEur(cost)} in total. What is the severity, in euros?`,
    answer: avg, tolerance: 0.5, unit: "",
    explain: `Severity = total cost ÷ number of claims = ${motorEur(cost)} ÷ ${n} = ${motorEur(avg)}.`,
  });
}

export function ep01Q04(rng) {
  const e = rng.pick([400, 500, 800, 1000, 1250]);
  const cost = rng.int(30, 160) * 1000;
  return ep01Q(4, "Pure premium as cost per car-year", "numeric", {
    prompt: `A portfolio has ${motorNum(e)} car-years and ${motorEur(cost)} of claims. What is its pure premium per car-year? (2 decimals)`,
    answer: r2(cost / e), tolerance: 0.005, unit: "",
    explain: `Pure premium = cost ÷ exposure = ${motorEur(cost)} ÷ ${motorNum(e)} = ${motorEur(cost / e, 2)}. You get the same from frequency × severity, because the claims cancel.`,
  });
}

export function ep01Q05(rng) {
  const f = rng.pick([0.05, 0.06, 0.08, 0.1, 0.12]);
  const s = rng.pick([2000, 2500, 3000, 4000]);
  const right = r2(f * s);
  return ep01Q(5, "Pure premium as frequency × severity", "choice", {
    prompt: `Frequency is ${motorDec(f, 2)} claims per car-year and severity is ${motorEur(s)}. What is the pure premium?`,
    answer: "product",
    options: rng.shuffle([
      { id: "product", text: motorEur(right, 2), why: `Right: ${motorDec(f, 2)} × ${motorEur(s)} = ${motorEur(right, 2)}.` },
      { id: "sum", text: motorEur(s + f, 2), why: "Wrong: frequency and severity are multiplied, not added." },
      { id: "ratio", text: motorEur(s / f, 0), why: "Wrong: that divides severity by frequency." },
    ]),
    explain: "Pure premium = frequency × severity = cost per car-year.",
  });
}

export function ep01Q06(rng) {
  const e1 = rng.pick([1500, 2000, 3000]);
  const e2 = rng.pick([300, 400, 500]);
  const f1 = rng.pick([0.06, 0.07, 0.08]);
  const f2 = rng.pick([0.15, 0.2, 0.25]);
  const n1 = Math.round(f1 * e1);
  const n2 = Math.round(f2 * e2);
  const answer = r4((n1 + n2) / (e1 + e2));
  return ep01Q(6, "Exposure-weighted average", "numeric", {
    prompt: `Cell A: ${motorNum(e1)} car-years, ${n1} claims. Cell B: ${motorNum(e2)} car-years, ${n2} claims. What is the frequency of the two cells together? (4 decimals)`,
    answer, tolerance: 0.00005, unit: "",
    picture: { kind: "bars", title: "Exposure, car-years", rows: [
      { label: "Cell A", value: e1, text: motorNum(e1), tone: "exposure" },
      { label: "Cell B", value: e2, text: motorNum(e2), tone: "exposure" },
    ] },
    explain: `Add the tops and the bottoms first: (${n1} + ${n2}) ÷ (${motorNum(e1)} + ${motorNum(e2)}) = ${n1 + n2} ÷ ${motorNum(e1 + e2)} = ${motorDec(answer, 4)}. Averaging ${motorDec(n1 / e1, 4)} and ${motorDec(n2 / e2, 4)} would give ${motorDec((n1 / e1 + n2 / e2) / 2, 4)}, which ignores that A is much bigger.`,
  });
}

export function ep01Q07(rng) {
  const e1 = rng.pick([2000, 2500]);
  const e2 = rng.pick([400, 500]);
  const n1 = rng.pick([140, 160, 180]);
  const n2 = rng.pick([80, 90, 100]);
  const f1 = r4(n1 / e1);
  const f2 = r4(n2 / e2);
  return ep01Q(7, "Averaging ratios is a mistake", "spotError", {
    prompt: "An analyst works out the frequency of two cells together. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `Cell A: ${n1} claims ÷ ${motorNum(e1)} car-years = ${motorDec(f1, 4)}` },
      { id: "l2", text: `Cell B: ${n2} claims ÷ ${motorNum(e2)} car-years = ${motorDec(f2, 4)}` },
      { id: "l3", text: `Together: (${motorDec(f1, 4)} + ${motorDec(f2, 4)}) ÷ 2 = ${motorDec((f1 + f2) / 2, 4)}` },
      { id: "l4", text: "So the portfolio frequency is that average" },
    ],
    answer: "l3",
    explain: `Line c averages two ratios, giving the small cell as much weight as the big one. The right figure is (${n1} + ${n2}) ÷ (${motorNum(e1)} + ${motorNum(e2)}) = ${motorDec((n1 + n2) / (e1 + e2), 4)}.`,
  });
}

export function ep01Q08(rng) {
  const e = rng.pick([500, 600, 800]);
  const n = rng.pick([40, 48, 60, 72]);
  const avg = rng.pick([2500, 3000, 3500]);
  const f = r4(n / e);
  return ep01Q(8, "Filling in a cell", "table", {
    prompt: `A cell has ${motorNum(e)} car-years, ${n} claims and ${motorEur(n * avg)} of claim cost. Fill in its frequency (4 decimals), severity and pure premium.`,
    rows: [
      { id: "freq", label: "Frequency" }, { id: "sev", label: "Severity (€)" }, { id: "pp", label: "Pure premium (€)" },
    ],
    answer: { freq: f, sev: avg, pp: r2((n * avg) / e) }, tolerance: 0.01,
    explain: `Frequency = ${n} ÷ ${motorNum(e)} = ${motorDec(f, 4)}. Severity = ${motorEur(n * avg)} ÷ ${n} = ${motorEur(avg)}. Pure premium = ${motorEur(n * avg)} ÷ ${motorNum(e)} = ${motorEur((n * avg) / e, 2)}.`,
  });
}

export function ep01Q09(rng) {
  const premium = rng.pick([2, 2.5, 3, 4]) * 1000000;
  const claims = Math.round(premium * rng.pick([0.55, 0.62, 0.7, 0.78, 0.85]));
  const ratio = Math.round((claims / premium) * 1000) / 10;
  return ep01Q(9, "Loss ratio", "numeric", {
    prompt: `An insurer collected ${motorEur(premium)} of premium and paid ${motorEur(claims)} in claims. What is its loss ratio, in %? (1 decimal)`,
    answer: ratio, tolerance: 0.05, unit: "%",
    picture: { kind: "bars", title: "Premium and claims", rows: [
      { label: "Premium", value: premium, text: motorEur(premium), tone: "premium" },
      { label: "Claims", value: claims, text: motorEur(claims), tone: "claims" },
    ] },
    explain: `Loss ratio = claims ÷ premium = ${motorNum(claims)} ÷ ${motorNum(premium)} = ${motorDec(ratio, 1)}%.`,
  });
}
