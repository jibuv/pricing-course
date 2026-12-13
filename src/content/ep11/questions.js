/**
 * questions.js — episode 11's finale, questions 1–7: interaction relativities
 * and their parameter count, merging bands, a hinge spline, and credibility.
 * Fresh figures every sitting; answers are computed from the rounded figures shown.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";
import { bibleFigures } from "../bible/figures.js";

const ep11Q = (n, concept, format, rest) => ({ id: `ep11-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 11, format, ...rest });
const ep11Full = bibleFigures.ep11.credibility.full;
const ep11R = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep11Q01(rng) {
  const a = rng.pick([1.62, 1.75, 1.81, 1.9, 2.05]);
  const b = rng.pick([1.12, 1.2, 1.26, 1.35]);
  const c = rng.pick([1.15, 1.24, 1.32, 1.42]);
  const answer = ep11R(a * b * c, 3);
  return ep11Q(1, "Combined relativity with an interaction", "numeric", {
    prompt: `A frequency model has a young-driver relativity of ${motorDec(a, 2)}, a sports-car relativity of ${motorDec(b, 2)} and a young × sports interaction factor of ${motorDec(c, 2)}. What is the combined relativity for a young driver in a sports car? (3 decimals)`,
    answer, tolerance: 0.0015, unit: "",
    explain: `All three factors apply to that driver, so multiply: ${motorDec(a, 2)} × ${motorDec(b, 2)} = ${motorDec(a * b, 4)}, then × ${motorDec(c, 2)} = ${motorDec(answer, 3)}. A young driver in a standard car gets only ${motorDec(a, 2)}; an older driver in a sports car only ${motorDec(b, 2)}.`,
  });
}

export function ep11Q02(rng) {
  const a = rng.int(3, 7);
  const b = rng.int(2, 5);
  const answer = (a - 1) * (b - 1);
  return ep11Q(2, "Parameters in a full interaction", "numeric", {
    prompt: `Vehicle age has ${a} levels and location has ${b}. How many extra parameters does a full vehicle age × location interaction add to a model that already has both main effects?`,
    answer, tolerance: 0, unit: " parameters",
    explain: `Each factor keeps a base level, so it has ${a} − 1 = ${a - 1} and ${b} − 1 = ${b - 1} dummies. A full interaction multiplies every pair: (${a} − 1)(${b} − 1) = ${answer}. Each one costs a degree of freedom and spreads the claims thinner.`,
  });
}

export function ep11Q03(rng) {
  const e1 = rng.pick([80, 120, 150, 200]);
  const e2 = rng.pick([900, 1200, 1500, 1800]);
  const n1 = Math.round(e1 * rng.pick([0.12, 0.15, 0.18]));
  const n2 = Math.round(e2 * rng.pick([0.07, 0.08, 0.09, 0.1]));
  const answer = ep11R((n1 + n2) / (e1 + e2), 4);
  return ep11Q(3, "Merging two bands", "numeric", {
    prompt: `A thin band has ${e1} car-years and ${n1} claims. Its neighbour has ${motorNum(e2)} car-years and ${n2} claims. What is the frequency of the merged band? (4 decimals)`,
    answer, tolerance: 0.00005, unit: " claims per car-year",
    picture: { kind: "table", title: "The two bands", header: ["Band", "Car-years", "Claims"], rows: [["Thin", String(e1), String(n1)], ["Neighbour", motorNum(e2), String(n2)]] },
    explain: `Add the tops and the bottoms first: (${n1} + ${n2}) ÷ (${e1} + ${motorNum(e2)}) = ${n1 + n2} ÷ ${motorNum(e1 + e2)} = ${motorDec(answer, 4)}. Averaging the two frequencies would give the thin band as much weight as one ${Math.round(e2 / e1)} times its size.`,
  });
}

export function ep11Q04(rng) {
  const e1 = rng.pick([60, 90, 120]);
  const e2 = rng.pick([1500, 1800, 2400]);
  const n1 = Math.round(e1 * rng.pick([0.15, 0.2]));
  const n2 = Math.round(e2 * rng.pick([0.06, 0.07]));
  const f1 = ep11R(n1 / e1, 4);
  const f2 = ep11R(n2 / e2, 4);
  return ep11Q(4, "Merging bands the wrong way", "spotError", {
    prompt: "An analyst merges the 75+ age band into 60-74. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `75+: ${n1} claims ÷ ${e1} car-years = ${motorDec(f1, 4)}` },
      { id: "l2", text: `60-74: ${n2} claims ÷ ${motorNum(e2)} car-years = ${motorDec(f2, 4)}` },
      { id: "l3", text: `Merged: (${motorDec(f1, 4)} + ${motorDec(f2, 4)}) ÷ 2 = ${motorDec((f1 + f2) / 2, 4)}` },
      { id: "l4", text: "So the new 60+ band gets that frequency" },
    ],
    answer: "l3",
    explain: `Line c averages two frequencies, giving ${e1} car-years the same say as ${motorNum(e2)}. The merged frequency is (${n1} + ${n2}) ÷ (${e1} + ${motorNum(e2)}) = ${motorDec((n1 + n2) / (e1 + e2), 4)}.`,
  });
}

export function ep11Q05(rng) {
  const k = rng.pick([35, 40, 45]);
  const age = k + rng.pick([10, 15, 20, 25]);
  const a = rng.pick([-1.1, -1.2, -1.3]);
  const b = rng.pick([-0.045, -0.05, -0.055]);
  const c = rng.pick([0.06, 0.065, 0.07]);
  const eta = ep11R(a + b * age + c * (age - k), 3);
  const answer = ep11R(Math.exp(eta), 4);
  return ep11Q(5, "Reading a hinge spline", "numeric", {
    prompt: `A frequency model uses ln f = ${motorDec(a, 1)} + (${motorDec(b, 3)}) × age + ${motorDec(c, 3)} × max(0, age − ${k}). What frequency does it give at age ${age}? (4 decimals)`,
    answer, tolerance: 0.0002, unit: "",
    explain: `max(0, ${age} − ${k}) = ${age - k}. ln f = ${motorDec(a, 1)} − ${motorDec(-b * age, 3)} + ${motorDec(c * (age - k), 3)} = ${motorDec(eta, 3)}. f = e^(${motorDec(eta, 3)}) = ${motorDec(answer, 4)}. Below ${k} the hinge adds nothing; above it the slope becomes ${motorDec(b, 3)} + ${motorDec(c, 3)} = ${motorDec(b + c, 3)}.`,
  });
}

export function ep11Q06(rng) {
  const n = rng.pick([68, 120, 200, 271, 390, 600, 750, 900]);
  const answer = ep11R(Math.min(1, Math.sqrt(n / ep11Full)), 2);
  return ep11Q(6, "Partial credibility", "numeric", {
    prompt: `The full-credibility standard is ${motorNum(ep11Full)} claims. A group has ${n} claims. What credibility Z does it earn under the square-root rule? (2 decimals)`,
    answer, tolerance: 0.005, unit: "",
    picture: { kind: "line", title: "Claims against the standard", min: 0, max: 1200, ticks: [0, 400, 800, 1200], places: 0,
      marks: [{ value: n, label: `${n}`, tone: "claims" }, { value: ep11Full, label: motorNum(ep11Full), tone: "model" }] },
    explain: `Z = √(n ÷ ${motorNum(ep11Full)}) = √(${n} ÷ ${motorNum(ep11Full)}) = √${motorDec(n / ep11Full, 4)} = ${motorDec(answer, 2)}. The square root means a quarter of the standard earns a half, not a quarter.`,
  });
}

export function ep11Q07(rng) {
  const n = rng.pick([68, 120, 271, 390, 610]);
  const own = rng.pick([0.082, 0.09, 0.095, 0.105]);
  const book = rng.pick([0.06, 0.065, 0.07]);
  const z = ep11R(Math.min(1, Math.sqrt(n / ep11Full)), 2);
  const blend = ep11R((z * own + (1 - z) * book) * 1000, 1);
  return ep11Q(7, "A credibility blend", "table", {
    prompt: `An area has ${n} claims and its own frequency is ${motorDec(own, 3)}. The whole book's is ${motorDec(book, 3)}. Standard: ${motorNum(ep11Full)} claims. Fill in Z as a whole percentage, and the blended frequency per 1,000 car-years (1 decimal).`,
    rows: [{ id: "z", label: "Z (%)" }, { id: "blend", label: "Blend per 1,000 car-years" }],
    answer: { z: Math.round(z * 100), blend }, tolerance: 0.1,
    explain: `Z = √(${n} ÷ ${motorNum(ep11Full)}) = ${motorDec(z, 2)}, which is ${Math.round(z * 100)}%. Blend = ${motorDec(z, 2)} × ${motorDec(own, 3)} + ${motorDec(1 - z, 2)} × ${motorDec(book, 3)} = ${motorDec(blend / 1000, 4)}, or ${motorDec(blend, 1)} claims per 1,000 car-years.`,
  });
}
