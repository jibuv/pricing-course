/**
 * questions_b.js — episode 1's finale, questions 10–15: the pricing road in
 * order, rating factors, judgement with incomplete information, and the
 * effect of a change in frequency. The list of all fifteen is at the end.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { ep01Q01, ep01Q02, ep01Q03, ep01Q04, ep01Q05, ep01Q06, ep01Q07, ep01Q08, ep01Q09 } from "./questions.js";

const ep01Qb = (n, concept, format, rest) => ({ id: `ep01-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 1, format, ...rest });

export function ep01Q10(rng) {
  const items = [
    { id: "data", text: "Get the data right" }, { id: "freq", text: "Model frequency and severity" },
    { id: "check", text: "Check the models" }, { id: "price", text: "Build the price" }, { id: "impact", text: "Test the impact" },
  ];
  return ep01Qb(10, "The pricing road", "order", {
    prompt: "Put the steps of pricing in the order an actuary does them (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Data first, then models, then checks, then the price, and finally its impact on customers.",
  });
}

export function ep01Q11(rng) {
  return ep01Qb(11, "Rating factors", "multiSelect", {
    prompt: "Which of these could be rating factors in a car insurance tariff? Select all that apply.",
    options: rng.shuffle([
      { id: "age", text: "The driver's age", why: "A rating factor: known when the price is quoted." },
      { id: "body", text: "The car's body type", why: "A rating factor: known when the price is quoted." },
      { id: "place", text: "Where the car is kept", why: "A rating factor: known when the price is quoted." },
      { id: "cost", text: "The cost of next year's claims", why: "Not known when the price is quoted: it is what the price must cover." },
      { id: "lr", text: "The insurer's loss ratio", why: "A result for the whole insurer, not a fact about one driver." },
    ]),
    answer: ["age", "body", "place"],
    explain: "A rating factor is a fact about the driver or the car, known at the time of the quote, that changes the price.",
  });
}

export function ep01Q12(rng) {
  const up = rng.pick([10, 20, 25]);
  const pp = rng.pick([200, 300, 400]);
  const answer = Math.round(pp * (1 + up / 100) * 100) / 100;
  return ep01Qb(12, "A change in frequency", "numeric", {
    prompt: `A group's pure premium is ${motorEur(pp)}. Next year its frequency rises by ${up}% and its severity stays the same. What is its new pure premium, in euros?`,
    answer, tolerance: 0.5, unit: "",
    explain: `Pure premium = frequency × severity. If frequency is ${up}% higher, so is the product: ${motorEur(pp)} × ${motorDec(1 + up / 100, 2)} = ${motorEur(answer)}.`,
  });
}

export function ep01Q13(rng) {
  const drivers = rng.pick([500, 1000, 2000, 4000]);
  const claims = Math.round(drivers * rng.pick([0.05, 0.06, 0.08, 0.1]));
  const avg = rng.pick([2000, 2400, 3000]);
  const each = Math.round((claims * avg) / drivers * 100) / 100;
  return ep01Qb(13, "Expected cost per driver", "numeric", {
    prompt: `${motorNum(drivers)} drivers are each insured for a year. ${claims} of them claim, at ${motorEur(avg)} per claim on average. What is the expected cost of one driver, in euros?`,
    answer: each, tolerance: 0.01, unit: "",
    explain: `Total claims: ${claims} × ${motorEur(avg)} = ${motorEur(claims * avg)}. Shared over ${motorNum(drivers)} drivers: ${motorEur(each, 2)} each.`,
  });
}

export function ep01Q14(rng) {
  const a = rng.pick([12, 15, 18]);
  const b = rng.pick([30, 36, 45]);
  return ep01Qb(14, "What else would you need to know?", "choice", {
    prompt: `Region North had ${a} claims last year; Region South had ${b}. A manager says South is riskier. What do you need before you agree?`,
    answer: "exposure",
    options: rng.shuffle([
      { id: "exposure", text: "Each region's exposure in car-years", why: "Right: claims mean little until divided by the time at risk. South may simply insure more cars." },
      { id: "severity", text: "The severity of each region's claims", why: "Useful later, but the manager's claim is about how often, so you first need claims per car-year." },
      { id: "premium", text: "The premium each region paid", why: "Premium tells you what was charged, not how risky the drivers are." },
    ]),
    explain: "Counts of claims must be compared per car-year. Frequency = claims ÷ exposure.",
  });
}

export function ep01Q15(rng) {
  const f = rng.pick([0.08, 0.1, 0.12]);
  return ep01Qb(15, "Units of frequency and pure premium", "choice", {
    prompt: `A report says: frequency ${motorDec(f, 2)}. In what unit is that?`,
    answer: "per-car-year",
    options: rng.shuffle([
      { id: "per-car-year", text: "Claims per car-year", why: "Right: frequency = claims ÷ exposure." },
      { id: "euros", text: "Euros per car-year", why: "Wrong: euros per car-year is the unit of the pure premium." },
      { id: "per-claim", text: "Euros per claim", why: "Wrong: euros per claim is the unit of severity." },
    ]),
    explain: "Frequency: claims per car-year. Severity: euros per claim. Pure premium: euros per car-year.",
  });
}

/** Episode 1's finale, in the order the sitting asks it. */
export const ep01QuizGenerators = [
  ep01Q01, ep01Q02, ep01Q03, ep01Q04, ep01Q05, ep01Q06, ep01Q07, ep01Q08,
  ep01Q09, ep01Q10, ep01Q11, ep01Q12, ep01Q13, ep01Q14, ep01Q15,
];
