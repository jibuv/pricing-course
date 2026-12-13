/**
 * questions.js — episode 14's own quiz, questions 1–6: the off-balance base by
 * hand, the off-balance factor, who pays more after rebalancing, a rate change
 * on top, the gross premium, and a slip in the loading algebra.
 * Answers are computed from the rounded figures shown.
 */

import { motorNum, motorDec, motorEur, motorPct } from "../shared/motor_format.js";

export const ep14Q = (n, concept, format, rest) => ({ id: `ep14-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 14, format, ...rest });
export const ep14R2 = (v) => Math.round(v * 100) / 100;
export const ep14R4 = (v) => Math.round(v * 10000) / 10000;

/** A random 2 × 2 book with an old and a new tariff. */
export function ep14QBook(rng) {
  const base = rng.pick([200, 250, 300, 400]);
  const oldY = rng.pick([1.3, 1.4, 1.5]);
  const oldS = rng.pick([1.1, 1.2, 1.25]);
  const newY = rng.pick([1.55, 1.6, 1.7]);
  const newS = rng.pick([1.3, 1.35, 1.45]);
  const e = [rng.pick([1500, 2000, 2500]), rng.pick([400, 500, 600]), rng.pick([500, 600, 700]), rng.pick([300, 400])];
  const cells = [["Older, standard", 0, 0], ["Older, sports", 0, 1], ["Young, standard", 1, 0], ["Young, sports", 1, 1]].map(([name, y, s], i) => ({
    name, exposure: e[i],
    oldRel: ep14R4((y ? oldY : 1) * (s ? oldS : 1)), newRel: ep14R4((y ? newY : 1) * (s ? newS : 1)),
  }));
  const oldTotal = ep14R2(cells.reduce((t, c) => t + c.exposure * base * c.oldRel, 0));
  const newTotal = ep14R2(cells.reduce((t, c) => t + c.exposure * base * c.newRel, 0));
  const newBase = ep14R2(base * oldTotal / newTotal);
  return { base, oldY, oldS, newY, newS, cells, oldTotal, newTotal, newBase, factor: ep14R4(oldTotal / newTotal) };
}

export function ep14Q01(rng) {
  const b = ep14QBook(rng);
  return ep14Q(1, "Rebalancing the base rate", "numeric", {
    prompt: `The old tariff has base €${b.base}. The new relativities are in the picture. What new base rate keeps the book's total income unchanged? (euros, 2 decimals)`,
    answer: b.newBase, tolerance: 0.02, unit: " €",
    picture: { kind: "table", title: "Car-years and relativities", header: ["Cell", "Car-years", "Old", "New"],
      rows: b.cells.map((c) => [c.name, motorNum(c.exposure), motorDec(c.oldRel, 4), motorDec(c.newRel, 4)]) },
    explain: `Old income = Σ E × €${b.base} × old relativity = ${motorEur(b.oldTotal, 2)}. New relativities at the old base: ${motorEur(b.newTotal, 2)}. New base = €${b.base} × ${motorNum(b.oldTotal, 2)} ÷ ${motorNum(b.newTotal, 2)} = ${motorEur(b.newBase, 2)}. The base absorbs the off-balance, so the relativities move money between cells without changing the total.`,
  });
}

export function ep14Q02(rng) {
  const oldTotal = rng.pick([980000, 1150000, 1240000, 2400000]);
  const rise = rng.pick([0.06, 0.08, 0.11, 0.14, -0.05]);
  const newTotal = Math.round(oldTotal * (1 + rise));
  const answer = ep14R4(oldTotal / newTotal);
  return ep14Q(2, "The off-balance factor", "numeric", {
    prompt: `With the old tariff the book brings in ${motorEur(oldTotal)}. With the new relativities at the old base rate it would bring in ${motorEur(newTotal)}. What off-balance factor should multiply the base rate? (4 decimals)`,
    answer, tolerance: 0.00015, unit: "",
    explain: `Off-balance factor = Σ E·old ÷ Σ E·new = ${motorNum(oldTotal)} ÷ ${motorNum(newTotal)} = ${motorDec(answer, 4)}. ${answer < 1 ? "The new relativities alone would raise income, so the base comes down." : "The new relativities alone would lower income, so the base goes up."}`,
  });
}

export function ep14Q03(rng) {
  let b;
  let ups;
  for (;;) {
    b = ep14QBook(rng);
    ups = b.cells.filter((c) => b.newBase * c.newRel > b.base * c.oldRel + 0.005);
    if (ups.length > 0 && ups.length < 4) break;
  }
  const ids = ["os", "osp", "ys", "ysp"];
  return ep14Q(3, "Who pays more after rebalancing", "multiSelect", {
    prompt: `After the switch to new relativities, the base rate is rebalanced by the off-balance factor ${motorDec(b.factor, 4)}. The picture shows each cell's new relativity ÷ old relativity. Whose price goes up? Select all that apply.`,
    picture: { kind: "bars", title: "New relativity ÷ old", rows: b.cells.map((c) => ({ label: c.name, value: c.newRel / c.oldRel, text: motorDec(c.newRel / c.oldRel, 3), tone: "model" })) },
    options: b.cells.map((c, i) => {
      const r = b.factor * c.newRel / c.oldRel;
      return { id: ids[i], text: c.name, why: `${motorDec(c.newRel / c.oldRel, 3)} × ${motorDec(b.factor, 4)} = ${motorDec(r, 3)}: ${r > 1 ? "above 1, so the price rises" : "below 1, so the price falls"}.` };
    }),
    answer: b.cells.map((c, i) => (ups.includes(c) ? ids[i] : null)).filter(Boolean),
    explain: "New price ÷ old price = (new base ÷ old base) × (new relativity ÷ old relativity) = off-balance factor × relativity ratio. A cell pays more only if its relativity rose by more than the base fell.",
  });
}

export function ep14Q04(rng) {
  const base = rng.pick([250, 300, 320, 400]);
  const factor = rng.pick([0.8881, 0.9124, 0.9450, 1.0350]);
  const change = rng.pick([0.03, 0.04, 0.05, 0.075, -0.02]);
  const offBase = ep14R2(base * factor);
  const answer = ep14R2(offBase * (1 + change));
  return ep14Q(4, "An overall rate change on top", "numeric", {
    prompt: `Old base €${base}. New relativities give an off-balance factor of ${motorDec(factor, 4)}. The insurer also wants an overall rate change of ${change > 0 ? "+" : "−"}${motorPct(Math.abs(change), 1)}. What is the new base rate? (Round the rebalanced base to the cent first, then apply the change; 2 decimals.)`,
    answer, tolerance: 0.02, unit: " €",
    explain: `Rebalance first: €${base} × ${motorDec(factor, 4)} = ${motorEur(offBase, 2)}. Then the deliberate change: ${motorEur(offBase, 2)} × ${motorDec(1 + change, 3)} = ${motorEur(answer, 2)}. Skipping the off-balance would change the rate level by more (or less) than intended.`,
  });
}

export function ep14Q05(rng) {
  const pp = rng.pick([250, 300, 420, 560, 800]);
  const fixed = rng.pick([25, 30, 40, 50]);
  const v = rng.pick([0.15, 0.18, 0.2, 0.22]);
  const p = rng.pick([0.03, 0.05, 0.06]);
  const plr = ep14R4(1 - v - p);
  const answer = ep14R2((pp + fixed) / plr);
  return ep14Q(5, "The gross premium", "numeric", {
    prompt: `Pure premium €${pp}, fixed expense €${fixed} per policy, variable expense ${motorPct(v, 0)} of premium, profit loading ${motorPct(p, 0)} of premium. What gross premium covers it all? (euros, 2 decimals)`,
    answer, tolerance: 0.02, unit: " €",
    explain: `G = (PP + F) ÷ (1 − v − p) = (${pp} + ${fixed}) ÷ (1 − ${motorDec(v, 2)} − ${motorDec(p, 2)}) = ${pp + fixed} ÷ ${motorDec(plr, 2)} = ${motorEur(answer, 2)}. Check: ${motorPct(v + p, 0)} of ${motorEur(answer, 2)} is ${motorEur((v + p) * answer, 2)}, leaving ${motorEur(pp + fixed, 2)}. Adding ${motorPct(v + p, 0)} on top would fall short.`,
  });
}

export function ep14Q06(rng) {
  const slip = rng.pick(["l3", "l4", "l5"]);
  const lines = [
    { id: "l1", text: "G = PP + F + vG + pG" },
    { id: "l2", text: "G − vG − pG = PP + F" },
    { id: "l3", text: slip === "l3" ? "G(1 + v + p) = PP + F" : "G(1 − v − p) = PP + F" },
    { id: "l4", text: slip === "l4" ? "G = (PP + F) × (1 − v − p)" : slip === "l3" ? "G = (PP + F) ÷ (1 + v + p)" : "G = (PP + F) ÷ (1 − v − p)" },
    { id: "l5", text: slip === "l5" ? "So G = PP ÷ (1 − v − p) + F" : slip === "l4" ? "So G = (PP + F)(1 − v − p)" : slip === "l3" ? "So G = (PP + F) ÷ (1 + v + p)" : "So G = (PP + F) ÷ (1 − v − p)" },
  ];
  const why = {
    l3: "Line c takes G out with the wrong signs: G − vG − pG = G(1 − v − p).",
    l4: "Line d multiplies by (1 − v − p) instead of dividing: to undo a multiplication, divide both sides.",
    l5: "Line e takes the fixed expense out of the bracket: F must be divided too, because commission is paid on the whole premium.",
  };
  return ep14Q(6, "Deriving the loading formula", "spotError", {
    prompt: "An analyst derives the gross premium formula. Select the first line that goes wrong.",
    lines, answer: slip,
    explain: `${why[slip]} The correct chain: G = PP + F + vG + pG, so G − vG − pG = PP + F, so G(1 − v − p) = PP + F, so G = (PP + F) ÷ (1 − v − p).`,
  });
}
