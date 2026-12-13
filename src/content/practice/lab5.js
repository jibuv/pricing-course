/**
 * lab5.js — Exercise 5, "From pure premium to Rohan's price" (skills from
 * episode 14): the playable exercise and its check, five generators with
 * fresh figures.
 */

import { bibleFigures } from "../bible/figures.js";
import { motorEur, motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { lab5Scene1, lab5Decision1, lab5Decision2, lab5Decision3 } from "./lab5_scenes.js";

const lab5Q = (n, concept, format, rest) => ({ id: `lab5-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 14, format, ...rest });
const lab5Qr = (v) => Math.round(v * 100) / 100;
const lab5QNcb = bibleFigures.rohan.ncb_scale;

/** Fresh expense assumptions. */
function lab5QCosts(rng) {
  return { fixed: rng.pick([30, 40, 50, 60, 75]), variable: rng.pick([0.15, 0.18, 0.2, 0.22]), profit: rng.pick([0.03, 0.05, 0.06]) };
}

export function lab5Q01(rng) {
  const pure = lab5Qr(rng.int(30000, 140000) / 100);
  const c = lab5QCosts(rng);
  const plr = lab5Qr(1 - c.variable - c.profit);
  const gross = lab5Qr((pure + c.fixed) / plr);
  return lab5Q(1, "Gross premium from pure premium", "numeric", {
    prompt: `Pure premium ${motorEur(pure, 2)}, fixed expense ${motorEur(c.fixed)} a policy, variable expense ${motorPct(c.variable, 0)} and profit ${motorPct(c.profit, 0)} of the gross premium. What is the gross premium, in euros? (2 decimals)`,
    answer: gross, tolerance: 0.02, unit: "",
    picture: { kind: "bars", title: "Shares of the gross premium", max: 1, rows: [
      { label: "Variable", value: c.variable, text: motorPct(c.variable, 0), tone: "premium" },
      { label: "Profit", value: c.profit, text: motorPct(c.profit, 0), tone: "premium" },
      { label: "Left over", value: plr, text: motorPct(plr, 0), tone: "cost" },
    ] },
    explain: `Gross = (pure premium + fixed expense) ÷ (1 − variable − profit) = (${motorEur(pure, 2)} + ${motorEur(c.fixed)}) ÷ ${motorDec(plr, 2)} = ${motorEur(pure + c.fixed, 2)} ÷ ${motorDec(plr, 2)} = ${motorEur(gross, 2)}.`,
  });
}

export function lab5Q02(rng) {
  const gross = lab5Qr(rng.int(60000, 220000) / 100);
  const years = rng.int(1, lab5QNcb.length - 1);
  const d = lab5QNcb[years];
  return lab5Q(2, "Applying the no-claim bonus", "numeric", {
    prompt: `A driver's gross premium is ${motorEur(gross, 2)} and they have ${years} claim-free years. On the scale ${lab5QNcb.map((x, k) => `${k} years ${motorPct(x, 0)}`).join(", ")}, what do they pay after the NCB? (2 decimals)`,
    answer: lab5Qr(gross * (1 - d)), tolerance: 0.02, unit: "",
    explain: `${years} claim-free years earn ${motorPct(d, 0)}. Price = ${motorEur(gross, 2)} × (1 − ${motorDec(d, 2)}) = ${motorEur(gross, 2)} × ${motorDec(1 - d, 2)} = ${motorEur(gross * (1 - d), 2)}.`,
  });
}

export function lab5Q03(rng) {
  const floor = bibleFigures.rohan.band.floor;
  const pct = bibleFigures.rohan.band.cap_pct;
  const value = rng.pick([8000, 12000, 18000, 24000, 30000, 40000]);
  const cap = lab5Qr(value * pct);
  const tech = lab5Qr(rng.pick([0.5, 0.8, 1.1, 1.4]) * cap + rng.int(0, 99) / 100);
  const pays = Math.min(Math.max(tech, floor), cap);
  return lab5Q(3, "The regulator's limits", "numeric", {
    prompt: `A regulator allows prices of at least ${motorEur(floor)} and at most ${motorPct(pct, 0)} of the car's value. The car is worth ${motorEur(value)} and the technical price is ${motorEur(tech, 2)}. What does the customer pay? (2 decimals)`,
    answer: lab5Qr(pays), tolerance: 0.006, unit: "",
    picture: { kind: "line", title: "Allowed prices", min: 0, max: Math.max(cap, tech) * 1.2, ticks: [0, floor, cap].sort((a, b) => a - b), places: 0,
      marks: [{ value: floor, label: "minimum", tone: "right" }, { value: cap, label: "maximum", tone: "right" }] },
    explain: `Maximum = ${motorPct(pct, 0)} × ${motorEur(value)} = ${motorEur(cap)}. ${tech > cap ? `${motorEur(tech, 2)} is above it, so it is cut to ${motorEur(cap, 2)}.` : tech < floor ? `${motorEur(tech, 2)} is below the minimum, so it is raised to ${motorEur(floor, 2)}.` : `${motorEur(tech, 2)} lies inside the limits, so it stands.`}`,
  });
}

export function lab5Q04(rng) {
  const pure = lab5Qr(rng.int(40000, 120000) / 100);
  const c = lab5QCosts(rng);
  const plr = lab5Qr(1 - c.variable - c.profit);
  const wrong = lab5Qr(pure * (1 + c.variable + c.profit) + c.fixed);
  return lab5Q(4, "Loading on top is a mistake", "spotError", {
    prompt: "An analyst loads a pure premium for expenses and profit. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `Pure premium ${motorEur(pure, 2)}; fixed expense ${motorEur(c.fixed)}` },
      { id: "l2", text: `Variable expense ${motorPct(c.variable, 0)} and profit ${motorPct(c.profit, 0)} of the gross premium` },
      { id: "l3", text: `Gross = ${motorEur(pure, 2)} × ${motorDec(1 + c.variable + c.profit, 2)} + ${motorEur(c.fixed)} = ${motorEur(wrong, 2)}` },
      { id: "l4", text: "So the price covers claims, expenses and profit" },
    ],
    answer: "l3",
    explain: `Line c adds the percentages to the claims, but they are shares of the gross premium. Right: (${motorEur(pure, 2)} + ${motorEur(c.fixed)}) ÷ ${motorDec(plr, 2)} = ${motorEur((pure + c.fixed) / plr, 2)}.`,
  });
}

export function lab5Q05(rng) {
  const lines = { od: lab5Qr(rng.int(40000, 120000) / 100), pd: lab5Qr(rng.int(8000, 20000) / 100), bi: lab5Qr(rng.int(5000, 12000) / 100), ll: lab5Qr(rng.int(50, 300) / 100) };
  const pure = lab5Qr(lines.od + lines.pd + lines.bi + lines.ll);
  return lab5Q(5, "Adding up the lines", "numeric", {
    prompt: "A customer's expected claims cost by line is shown. What is the pure premium, in euros? (2 decimals)",
    answer: pure, tolerance: 0.006, unit: "",
    picture: { kind: "table", title: "Expected cost per year", header: ["Line", "Euros"], rows: [
      ["Own damage", motorNum(lines.od, 2)], ["Third-party property", motorNum(lines.pd, 2)],
      ["Third-party injury", motorNum(lines.bi, 2)], ["Large-loss load", motorNum(lines.ll, 2)],
    ] },
    explain: `The pure premium is the sum of the lines: ${motorEur(lines.od, 2)} + ${motorEur(lines.pd, 2)} + ${motorEur(lines.bi, 2)} + ${motorEur(lines.ll, 2)} = ${motorEur(pure, 2)}.`,
  });
}

/** Exercise 5. */
export const lab5Exercise = {
  id: "lab5",
  number: 0,
  title: "From pure premium to Rohan's price",
  kicker: "Exercise 5",
  blurb: "Load Rohan's pure premium for expenses and profit, apply his NCB and the regulator's limits.",
  quizHeading: "The check",
  quizLine: "Fresh figures every sitting. Pass mark: 80%.",
  world: "lab",
  background: "#233A2E",
  scenes: [lab5Scene1, lab5Decision1, lab5Decision2, lab5Decision3],
  quiz: [lab5Q01, lab5Q02, lab5Q03, lab5Q04, lab5Q05],
  sheet: { lines: [], terms: [] },
};
