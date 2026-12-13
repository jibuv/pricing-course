/**
 * lab1.js — Exercise 1, "Pure premium by hand" (skills from episode 1): the
 * playable exercise and its check, five generators with fresh figures.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { lab1Scene1, lab1Decision1, lab1Decision2, lab1Decision3 } from "./lab1_scenes.js";

const lab1Q = (n, concept, format, rest) => ({ id: `lab1-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 1, format, ...rest });
const lab1R = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

export function lab1Q01(rng) {
  const e = rng.pick([250, 400, 500, 800, 1250]);
  const f = rng.pick([0.06, 0.08, 0.09, 0.11, 0.14]);
  const n = Math.round(e * f);
  const sev = rng.pick([2200, 2400, 2800, 3300, 3900]);
  const cost = n * sev;
  return lab1Q(1, "Filling in a cell by hand", "table", {
    prompt: `A cell has ${motorNum(e)} car-years, ${n} claims and ${motorEur(cost)} of claims cost. Fill in its frequency (4 decimals), severity and pure premium (2 decimals).`,
    rows: [{ id: "freq", label: "Frequency" }, { id: "sev", label: "Severity (€)" }, { id: "pp", label: "Pure premium (€)" }],
    answer: { freq: lab1R(n / e, 4), sev, pp: lab1R(cost / e, 2) }, tolerance: 0.006,
    explain: `Frequency = ${n} ÷ ${motorNum(e)} = ${motorDec(n / e, 4)}. Severity = ${motorEur(cost)} ÷ ${n} = ${motorEur(sev)}. Pure premium = ${motorEur(cost)} ÷ ${motorNum(e)} = ${motorEur(cost / e, 2)}, the same as frequency × severity.`,
  });
}

export function lab1Q02(rng) {
  const months = [12, rng.pick([3, 6, 9]), rng.pick([4, 8]), rng.pick([1, 2, 5, 7, 10, 11])];
  const exposures = months.map((m) => lab1R(m / 12, 4));
  const total = lab1R(months.reduce((a, b) => a + b, 0) / 12, 2);
  return lab1Q(2, "Exposure in car-years", "numeric", {
    prompt: `Four cars are insured for ${months.join(", ")} months of the same year. How much exposure do they add up to, in car-years? (2 decimals)`,
    answer: total, tolerance: 0.006, unit: " car-years",
    picture: { kind: "bars", title: "Months insured", max: 12, rows: months.map((m, i) => ({ label: `Car ${i + 1}`, value: m, text: `${m} months`, tone: "exposure" })) },
    explain: `Each car adds months ÷ 12: ${exposures.map((x) => motorDec(x, 2)).join(" + ")}. Easier: add the months first, ${months.reduce((a, b) => a + b, 0)} ÷ 12 = ${motorDec(total, 2)} car-years.`,
  });
}

export function lab1Q03(rng) {
  const e1 = rng.pick([1500, 2000, 2500]);
  const e2 = rng.pick([200, 300, 400]);
  const n1 = Math.round(e1 * rng.pick([0.06, 0.07, 0.08]));
  const n2 = Math.round(e2 * rng.pick([0.18, 0.2, 0.24]));
  const answer = lab1R((n1 + n2) / (e1 + e2), 4);
  return lab1Q(3, "Exposure-weighted average", "numeric", {
    prompt: `Two cells: ${motorNum(e1)} car-years with ${n1} claims, and ${motorNum(e2)} car-years with ${n2} claims. What is the frequency of the two together? (4 decimals)`,
    answer, tolerance: 0.00006, unit: "",
    picture: { kind: "bars", title: "Exposure, car-years", rows: [
      { label: "Cell A", value: e1, text: motorNum(e1), tone: "exposure" },
      { label: "Cell B", value: e2, text: motorNum(e2), tone: "exposure" },
    ] },
    explain: `Add the claims and the exposure first: (${n1} + ${n2}) ÷ (${motorNum(e1)} + ${motorNum(e2)}) = ${n1 + n2} ÷ ${motorNum(e1 + e2)} = ${motorDec(answer, 4)}. The plain average of ${motorDec(n1 / e1, 4)} and ${motorDec(n2 / e2, 4)} would over-weight the small cell.`,
  });
}

export function lab1Q04(rng) {
  const cells = [0, 1, 2].map(() => ({ e: rng.pick([300, 500, 700, 900]), cost: rng.int(40, 220) * 1000 }));
  const e = cells.reduce((s, c) => s + c.e, 0);
  const cost = cells.reduce((s, c) => s + c.cost, 0);
  return lab1Q(4, "Pure premium of a whole book", "numeric", {
    prompt: `A book has three cells: ${cells.map((c) => `${motorNum(c.e)} car-years costing ${motorEur(c.cost)}`).join("; ")}. What is the book's pure premium per car-year? (2 decimals)`,
    answer: lab1R(cost / e, 2), tolerance: 0.006, unit: "",
    picture: { kind: "table", title: "The book", header: ["Cell", "Car-years", "Cost"], rows: cells.map((c, i) => [`Cell ${i + 1}`, motorNum(c.e), motorEur(c.cost)]) },
    explain: `Total cost ÷ total exposure = ${motorEur(cost)} ÷ ${motorNum(e)} = ${motorEur(cost / e, 2)}. Averaging the three cells' pure premiums would ignore their sizes.`,
  });
}

export function lab1Q05(rng) {
  const e = rng.pick([400, 500, 800]);
  const n = rng.pick([40, 48, 60, 64]);
  const sev = rng.pick([2500, 3000, 3200]);
  const f = lab1R(n / e, 4);
  return lab1Q(5, "Checking a pure premium", "spotError", {
    prompt: "An analyst prices a cell by hand. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `Exposure ${motorNum(e)} car-years, ${n} claims, cost ${motorEur(n * sev)}` },
      { id: "l2", text: `Frequency = ${n} ÷ ${motorNum(e)} = ${motorDec(f, 4)}` },
      { id: "l3", text: `Severity = ${motorEur(n * sev)} ÷ ${n} = ${motorEur(sev)}` },
      { id: "l4", text: `Pure premium = ${motorEur(sev)} ÷ ${motorDec(f, 4)} = ${motorEur(sev / f, 2)}` },
    ],
    answer: "l4",
    explain: `Line d divides where it should multiply. Pure premium = frequency × severity = ${motorDec(f, 4)} × ${motorEur(sev)} = ${motorEur(f * sev, 2)}, the same as ${motorEur(n * sev)} ÷ ${motorNum(e)}.`,
  });
}

/** Exercise 1. */
export const lab1Exercise = {
  id: "lab1",
  number: 0,
  title: "Pure premium by hand",
  kicker: "Exercise 1",
  blurb: "Fill in the Tiny Motor Book: frequency, severity and pure premium for every cell and the whole book.",
  quizHeading: "The check",
  quizLine: "Fresh figures every sitting. Pass mark: 80%.",
  world: "lab",
  background: "#233A2E",
  scenes: [lab1Scene1, lab1Decision1, lab1Decision2, lab1Decision3],
  quiz: [lab1Q01, lab1Q02, lab1Q03, lab1Q04, lab1Q05],
  sheet: { lines: [], terms: [] },
};
