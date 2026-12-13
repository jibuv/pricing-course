/**
 * questions_b.js — episode 7's own questions 7–14: percentiles, capping,
 * the excess loading, the limited expected value, trend before capping, the
 * order of the work, judgement on a cap, and the average a price needs.
 * The list of all of them is at the end.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { ep07Q, ep07Q01, ep07Q02, ep07Q03, ep07Q04, ep07Q05, ep07Q06 } from "./questions.js";

export function ep07Q07(rng) {
  const n = rng.pick([200, 400, 500, 800, 1200]);
  const p = rng.pick([90, 95, 98, 99]);
  const answer = Math.ceil((n * p) / 100);
  return ep07Q(7, "Percentile by nearest rank", "numeric", {
    prompt: `${motorNum(n)} claims are sorted from smallest to largest. By the nearest-rank rule, which position in the list holds the ${p}th percentile?`,
    answer, tolerance: 0, unit: "",
    explain: `Work out ${p}% of the count and round up: ${p}% × ${motorNum(n)} = ${motorNum((n * p) / 100, 2)}, so position ${motorNum(answer)}. ${p}% of the claims are at or below that claim.`,
  });
}

export function ep07Q08(rng) {
  const cap = rng.pick([10000, 15000, 20000]);
  const claims = rng.shuffle([rng.int(10, 60) * 100, rng.int(10, 60) * 100, rng.int(20, 80) * 100, cap + rng.int(2, 20) * 1000, rng.int(5, 30) * 100]);
  const total = claims.reduce((a, b) => a + b, 0);
  const capped = claims.reduce((a, b) => a + Math.min(b, cap), 0);
  const loading = Math.round((total / capped) * 1000) / 1000;
  return ep07Q(8, "Capping five claims", "table", {
    prompt: `Five claims: ${claims.map((c) => motorEur(c)).join(", ")}. The cap is ${motorEur(cap)}. Fill in the capped total (€), the excess loading (3 decimals) and the limited expected value at the cap (€).`,
    rows: [{ id: "capped", label: "Capped total (€)" }, { id: "loading", label: "Excess loading" }, { id: "lev", label: "Limited expected value (€)" }],
    answer: { capped, loading, lev: capped / 5 }, tolerance: 0.001,
    explain: `Cap each claim with min(x, ${motorNum(cap)}): only the claim above the cap changes, so the capped total is ${motorEur(capped)}. Total ${motorEur(total)} ÷ capped ${motorEur(capped)} = ${motorDec(loading, 3)}. Limited expected value = ${motorEur(capped)} ÷ 5 = ${motorEur(capped / 5)}.`,
  });
}

export function ep07Q09(rng) {
  const capped = rng.pick([1800000, 2400000, 3000000, 3600000]);
  const excess = rng.int(4, 30) * 10000;
  const total = capped + excess;
  const answer = Math.round((total / capped) * 10000) / 10000;
  return ep07Q(9, "Excess loading", "numeric", {
    prompt: `A year's injury claims cost ${motorEur(total)}. Capped at €100,000 each, they total ${motorEur(capped)}. What excess loading should multiply the capped severity? (4 decimals)`,
    answer, tolerance: 0.00005, unit: "",
    picture: { kind: "bars", title: "Claims, before and after the cap", rows: [
      { label: "All claims", value: total, text: motorEur(total), tone: "cost" },
      { label: "Capped", value: capped, text: motorEur(capped), tone: "model" },
    ] },
    explain: `Excess loading = total ÷ capped total = ${motorNum(total)} ÷ ${motorNum(capped)} = ${motorDec(answer, 4)}. Multiplying the capped severity by it puts the ${motorEur(excess)} above the cap back into the price, shared by every policy.`,
  });
}

export function ep07Q10(rng) {
  const claim = rng.pick([94000, 95000, 96000, 97000, 98000]);
  const rate = rng.pick([0.04, 0.05, 0.06]);
  const factor = Math.round((1 + rate) ** 2 * 10000) / 10000;
  const trended = Math.round(claim * factor);
  return ep07Q(10, "Trend before capping", "spotError", {
    prompt: `An analyst prepares a ${motorEur(claim)} claim from two years ago for a model with a €100,000 cap. Trend is ${Math.round(rate * 100)}% a year. Select the first line that goes wrong.`,
    lines: [
      { id: "l1", text: `Trend factor for two years: ${motorDec(1 + rate, 2)} × ${motorDec(1 + rate, 2)} = ${motorDec(factor, 4)}` },
      { id: "l2", text: `Cap first: min(${motorNum(claim)}, 100,000) = ${motorNum(claim)}` },
      { id: "l3", text: `Then trend: ${motorNum(claim)} × ${motorDec(factor, 4)} = ${motorNum(trended)}` },
      { id: "l4", text: `Use ${motorEur(trended)} in the capped data` },
    ],
    answer: "l2",
    explain: `The cap is set in today's money, so trend comes first: ${motorNum(claim)} × ${motorDec(factor, 4)} = ${motorNum(trended)}, then min(${motorNum(trended)}, 100,000) = €100,000. Capping first lets the trended claim slip above the cap.`,
  });
}

export function ep07Q11(rng) {
  const items = [
    { id: "trend", text: "Bring every claim to today's money with the trend factor" },
    { id: "cap", text: "Cap each trended claim at the large-loss cap" },
    { id: "fit", text: "Fit a Gamma GLM to the capped averages, weighted by claim counts" },
    { id: "load", text: "Multiply the fitted severities by the excess loading" },
  ];
  return ep07Q(11, "The order of the severity work", "order", {
    prompt: "Put the steps of building a severity model in order (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Trend first, so the cap is compared with today's money; cap, so large losses cannot bend the factors; fit on the capped data; finally load the excess back so the total cost is covered.",
  });
}

export function ep07Q12(rng) {
  const cap = rng.pick([20000, 50000, 100000]);
  return ep07Q(12, "What else you need before choosing a cap", "multiSelect", {
    prompt: `A colleague proposes capping injury claims at ${motorEur(cap)}. Which facts would you want before agreeing? Select all that apply.`,
    options: rng.shuffle([
      { id: "pct", text: "Which percentile of the claims the cap sits at", why: "Needed: a cap near a high percentile cuts only the rare large losses." },
      { id: "count", text: "How many claims are above the cap", why: "Needed: if many claims are cut, the cap is too low and the loading large." },
      { id: "load", text: "The excess loading the cap would need", why: "Needed: a big loading means a lot of cost is being shared out instead of modelled." },
      { id: "trend", text: "Whether the claims were trended before capping", why: "Needed: untrended old claims would be compared with the cap in old money." },
      { id: "colour", text: "The colours of the claimants' cars", why: "Not needed: it says nothing about where a cap should sit." },
    ]),
    answer: ["pct", "count", "load", "trend"],
    explain: "A cap is chosen from the claim distribution (a high percentile), checked by how many claims it cuts and the loading it needs, and applied to trended claims.",
  });
}

export function ep07Q13(rng) {
  const cap = rng.pick([5000, 8000, 10000]);
  const claims = [rng.int(5, 40) * 100, rng.int(5, 40) * 100, cap + rng.int(1, 9) * 1000, rng.int(10, 45) * 100];
  const capped = claims.reduce((a, b) => a + Math.min(b, cap), 0);
  return ep07Q(13, "Limited expected value", "numeric", {
    prompt: `Four claims: ${claims.map((c) => motorEur(c)).join(", ")}. What is the limited expected value at ${motorEur(cap)}, in euros?`,
    answer: capped / 4, tolerance: 0.5, unit: "",
    picture: { kind: "bars", title: "The four claims", max: cap + 10000, rows: claims.map((c, i) => ({ label: `Claim ${i + 1}`, value: c, text: motorEur(c), tone: "cost" })) },
    explain: `Cap every claim at ${motorEur(cap)} and average: (${claims.map((c) => motorNum(Math.min(c, cap))).join(" + ")}) ÷ 4 = ${motorNum(capped)} ÷ 4 = ${motorEur(capped / 4)}. It is the average claim if no claim ever cost more than the cap.`,
  });
}

export function ep07Q14(rng) {
  const median = rng.pick([1800, 2000, 2200]);
  const mean = median + rng.pick([500, 700, 900]);
  const n = rng.pick([1000, 2000, 3000]);
  return ep07Q(14, "Mean or median for a price", "choice", {
    prompt: `A book's ${motorNum(n)} repair claims have a median of ${motorEur(median)} and a mean of ${motorEur(mean)}. Which figure should the severity in the price be based on?`,
    answer: "mean",
    options: rng.shuffle([
      { id: "mean", text: `The mean, ${motorEur(mean)}`, why: `Right: ${motorNum(n)} × ${motorEur(mean)} = ${motorEur(n * mean)}, exactly what the claims cost.` },
      { id: "median", text: `The median, ${motorEur(median)}`, why: `Wrong: ${motorNum(n)} × ${motorEur(median)} = ${motorEur(n * median)} leaves ${motorEur(n * (mean - median))} of claims unpaid.` },
      { id: "between", text: `Halfway between, ${motorEur((mean + median) / 2)}`, why: "Wrong: it still falls short of the total cost of the claims." },
    ]),
    explain: "The mean is total cost ÷ claims, so mean × claims pays every claim. With skewed claims the median sits below the mean and would undercharge.",
  });
}

/** Episode 7's own questions, in the order the sitting asks them. */
export const ep07QuizGenerators = [
  ep07Q01, ep07Q02, ep07Q03, ep07Q04, ep07Q05, ep07Q06, ep07Q07,
  ep07Q08, ep07Q09, ep07Q10, ep07Q11, ep07Q12, ep07Q13, ep07Q14,
];
