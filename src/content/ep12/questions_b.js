/**
 * questions_b.js — episode 12's own quiz, questions 7–12: the signs of thin
 * data, the order of the borrowing method, an attritional and large split by
 * hand, a slip in an injury line, what else to know before trusting a thin
 * relativity, and what the model is for when the premium is set centrally.
 * The list of all twelve is at the end.
 */

import { motorNum, motorDec, motorEur } from "../shared/motor_format.js";
import { ep12Q, ep12QR, ep12Q01, ep12Q02, ep12Q03, ep12Q04, ep12Q05, ep12Q06 } from "./questions.js";

export function ep12Q07(rng) {
  return ep12Q(7, "Spotting thin data", "multiSelect", {
    prompt: "A bodily-injury model on 150 claims gives the relativities below. Which are signs that the data are too thin to trust the relativities as they stand? Select all that apply.",
    options: rng.shuffle([
      { id: "range", text: "Metro's range runs from 0.89 to 1.88, though its estimate is 1.29", why: "A sign: the range is several times wider than the 0.29 effect it measures." },
      { id: "few", text: "Drivers 60+ have 15 claims", why: "A sign: a few dozen claims cannot pin down a relativity (full credibility needs about 1,082)." },
      { id: "one", text: "Four of the five ranges include 1", why: "A sign: the data cannot even say which way those levels go." },
      { id: "policies", text: "The book has 50,000 policies", why: "Not a sign: thin data is about claims, not policies. A rare peril can be thin in a huge book." },
      { id: "young", text: "Drivers 18–24 come out above 1", why: "Not a sign: young drivers causing more injuries is expected. The width of the range matters, not the direction." },
    ]),
    answer: ["range", "few", "one"],
    explain: "Look at claims per level and at the width of each range compared with the effect. Many policies do not help if few of them claim.",
  });
}

export function ep12Q08(rng) {
  const steps = [
    { id: "a", text: "Fit a property-damage frequency model with driver age and location" },
    { id: "b", text: "Work out each cell's property-damage prediction and take its natural log" },
    { id: "c", text: "Fit the injury model with that log as its offset, estimating only an intercept" },
    { id: "d", text: "Compare each level's actual and expected injury claims and blend by credibility" },
  ];
  return ep12Q(8, "Borrowing strength, in order", "order", {
    prompt: "Put the steps of borrowing strength from property damage into the order an analyst does them.",
    items: rng.shuffle(steps), answer: ["a", "b", "c", "d"],
    explain: "The plentiful peril is modelled first; its predictions become the thin model's offset; the thin data then set one number (the injury-to-property ratio); finally each level's own experience may nudge its relativity, weighted by credibility.",
  });
}

export function ep12Q09(rng) {
  const cap = rng.pick([50000, 100000]);
  const n = rng.pick([40, 50, 80]);
  const smallTotal = rng.int(30, 60) * 10000;
  const big = [cap + rng.int(5, 60) * 1000, cap + rng.int(1, 30) * 1000];
  const capped = smallTotal + 2 * cap;
  const excess = big[0] + big[1] - 2 * cap;
  const answer = { capped, excess, severity: ep12QR(capped / n, 0) };
  return ep12Q(9, "Attritional and large, by hand", "table", {
    prompt: `A book has ${n} injury claims. ${n - 2} of them, all under the ${motorEur(cap)} cap, total ${motorEur(smallTotal)}; the other two cost ${motorEur(big[0])} and ${motorEur(big[1])}. Fill in the capped total, the excess above the cap, and the capped severity (all in whole euros).`,
    rows: [{ id: "capped", label: "Capped total (€)" }, { id: "excess", label: "Excess above the cap (€)" }, { id: "severity", label: "Capped severity (€)" }],
    answer, tolerance: 0.6,
    explain: `Cap each big claim at ${motorEur(cap)}: capped total = ${motorNum(smallTotal)} + 2 × ${motorNum(cap)} = ${motorEur(capped)}. Excess = ${motorNum(big[0] - cap)} + ${motorNum(big[1] - cap)} = ${motorEur(excess)}, which becomes the large-loss load once divided by exposure. Capped severity = ${motorNum(capped)} ÷ ${n} = ${motorEur(answer.severity)}.`,
  });
}

export function ep12Q10(rng) {
  const pd = rng.pick([0.045, 0.0525, 0.0705, 0.08]);
  const ratio = rng.pick([0.07, 0.0824, 0.09]);
  const sev = rng.pick([14000, 15980, 18000]);
  const load = rng.pick([1.13, 2.5, 4]);
  const bi = ep12QR(pd * ratio, 5);
  const line = ep12QR(bi * sev, 2);
  const wrong = rng.pick(["l2", "l3", "l4"]);
  const lines = [
    { id: "l1", text: `Property-damage frequency for this driver: ${motorDec(pd, 4)}` },
    wrong === "l2" ? { id: "l2", text: `Injury frequency: ${motorDec(pd, 4)} ÷ ${motorDec(ratio, 4)} = ${motorDec(pd / ratio, 4)}` }
      : { id: "l2", text: `Injury frequency: ${motorDec(pd, 4)} × ${motorDec(ratio, 4)} = ${motorDec(bi, 5)}` },
    wrong === "l3" ? { id: "l3", text: `Attritional cost: ${motorDec(bi, 5)} × ${motorNum(sev)} = ${motorEur(ep12QR(bi * sev * 10, 2), 2)}` }
      : { id: "l3", text: `Attritional cost: ${motorDec(bi, 5)} × ${motorNum(sev)} = ${motorEur(line, 2)}` },
    wrong === "l4" ? { id: "l4", text: `Injury line: ${motorEur(line, 2)} × ${motorDec(load, 2)} = ${motorEur(line * load, 2)}` }
      : { id: "l4", text: `Injury line: ${motorEur(line, 2)} + load ${motorEur(load, 2)} = ${motorEur(line + load, 2)}` },
  ];
  const why = { l2: "Line b divides by the ratio; injury claims are the ratio times property-damage claims.",
    l3: "Line c slips a decimal place: the product is ten times too large.",
    l4: "Line d multiplies by the load; the load is euros per car-year, added on top." };
  return ep12Q(10, "An injury line, checked", "spotError", {
    prompt: "An analyst builds one driver's bodily-injury cost from a borrowed model. Select the first line that goes wrong.",
    lines, answer: wrong,
    explain: `Injury frequency = property-damage frequency × ratio; attritional cost = injury frequency × capped severity; then add the large-loss load in euros. ${why[wrong]}`,
  });
}

export function ep12Q11(rng) {
  const fitted = rng.pick([1.75, 1.9, 2.1]);
  const low = rng.pick([0.82, 0.9, 0.95]);
  const high = ep12QR(fitted * fitted / low, 2);
  const n = rng.pick([11, 14, 18]);
  return ep12Q(11, "What else would you need to know?", "choice", {
    prompt: `A direct injury model puts a new area at ${motorDec(fitted, 2)}, from ${n} claims (range ${motorDec(low, 2)} to ${motorDec(high, 2)}). Before using any relativity for it, what would help most?`,
    picture: { kind: "bars", title: "Injury relativity: estimate and range ends", rows: [
      { label: "Range low", value: low, text: motorDec(low, 2), tone: "claims" },
      { label: "Estimate", value: fitted, text: motorDec(fitted, 2), tone: "model" },
      { label: "Range high", value: high, text: motorDec(high, 2), tone: "claims" },
    ] },
    answer: "pd",
    options: rng.shuffle([
      { id: "pd", text: "The area's property-damage relativity, from many more claims", why: "Right: borrow its shape from the plentiful peril, then let the area's own claims nudge it by credibility." },
      { id: "decimals", text: "The estimate to more decimal places", why: "More decimals do not make a noisy estimate any surer; the range is the problem." },
      { id: "policies", text: "How many policies the area has", why: "Claims, not policies, decide how sure an estimate is." },
    ]),
    explain: `From ${n} claims the range is several times wider than the effect, and it includes 1. A related peril with many claims (property damage) gives a far steadier shape; credibility then decides how far the area's own claims may move it.`,
  });
}

export function ep12Q12(rng) {
  return ep12Q(12, "The model when the price is set centrally", "choice", {
    prompt: "In India, third-party premiums are set centrally. An Indian insurer still builds a bodily-injury model. What is it mainly for?",
    answer: "monitor",
    options: rng.shuffle([
      { id: "monitor", text: "Monitoring the book and setting reserves for injury claims", why: "Right: comparing actual with expected claims shows where the book drifts, and reserving needs to know how many claims, of what size, are still to come." },
      { id: "price", text: "Charging each customer its own third-party injury price", why: "The insurer cannot: the third-party premium is set centrally, not by each company." },
      { id: "none", text: "Nothing: with a set premium the model is wasted effort", why: "Injury claims are slow to settle and potentially unlimited, so the insurer must still estimate them for monitoring and reserves." },
    ]),
    explain: "Where the regulator sets the third-party premium, the injury model's job moves from pricing to monitoring (actual against expected) and reserving (money for claims not yet settled), and pooled data can inform the central price.",
  });
}

/** Episode 12's own questions, in the order the sitting asks them. */
export const ep12QuizGenerators = [
  ep12Q01, ep12Q02, ep12Q03, ep12Q04, ep12Q05, ep12Q06,
  ep12Q07, ep12Q08, ep12Q09, ep12Q10, ep12Q11, ep12Q12,
];
