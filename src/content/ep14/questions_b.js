/**
 * questions_b.js — episode 14's own quiz, questions 7–12: percentage points
 * against percentages, a loading table, the NCB on India's scale, double
 * counting with a claims-history factor, the order of the price-building steps,
 * and a whole price tag. The list of all twelve is at the end.
 */

import { bibleFigures } from "../bible/figures.js";
import { motorDec, motorEur, motorPct } from "../shared/motor_format.js";
import { ep14Q, ep14R2, ep14R4, ep14Q01, ep14Q02, ep14Q03, ep14Q04, ep14Q05, ep14Q06 } from "./questions.js";

const ep14QIndia = bibleFigures.ep14.ncb.india;

export function ep14Q07(rng) {
  const v0 = rng.pick([0.15, 0.2, 0.25]);
  const pts = rng.pick([2, 3, 5]);
  const v1 = ep14R4(v0 + pts / 100);
  const rel = ep14R4(v1 / v0 - 1);
  return ep14Q(7, "Percentage points and percentages", "choice", {
    prompt: `Commission rises from ${motorPct(v0, 0)} to ${motorPct(v1, 0)} of premium. Which description is right?`,
    answer: "both",
    options: rng.shuffle([
      { id: "both", text: `Up ${pts} percentage points, a ${motorPct(rel, 1)} rise in the rate`, why: `Right: ${motorPct(v1, 0)} − ${motorPct(v0, 0)} = ${pts} points; ${motorDec(v1, 2)} ÷ ${motorDec(v0, 2)} − 1 = ${motorPct(rel, 1)}.` },
      { id: "pct", text: `Up ${pts}%`, why: `Ambiguous at best: ${pts}% of ${motorPct(v0, 0)} would be only ${motorPct(v0 * pts / 100, 2)} more. Say percentage points.` },
      { id: "rel", text: `Up ${motorPct(rel, 1)} percentage points`, why: `The plain difference is ${pts} points; ${motorPct(rel, 1)} is the relative rise.` },
      { id: "premium", text: `The gross premium rises ${pts}%`, why: `The premium rises by ${motorPct((1 - v0 - 0.05) / (1 - v1 - 0.05) - 1, 1)} if profit is 5%: it depends on the permissible loss ratio, not on the points alone.` },
    ]),
    explain: "A percentage point is the difference between two percentages; a percentage change divides by the old value. Always say which one you mean.",
  });
}

export function ep14Q08(rng) {
  const pp = rng.pick([300, 400, 500, 650]);
  const fixed = rng.pick([30, 40, 60]);
  const v = rng.pick([0.15, 0.2, 0.25]);
  const p = rng.pick([0.04, 0.05]);
  const plr = ep14R4(1 - v - p);
  const g = ep14R2((pp + fixed) / plr);
  const va = ep14R2(v * g);
  return ep14Q(8, "Loading a pure premium", "table", {
    prompt: `Pure premium €${pp}, fixed expense €${fixed}, variable expense ${motorPct(v, 0)}, profit ${motorPct(p, 0)} (both of premium). Fill in the table (permissible loss ratio to 2 decimals, euros to 2 decimals).`,
    rows: [{ id: "plr", label: "Permissible loss ratio" }, { id: "g", label: "Gross premium (€)" }, { id: "va", label: "Variable expense in euros" }],
    answer: { plr, g, va }, tolerance: 0.02,
    explain: `Permissible loss ratio = 1 − ${motorDec(v, 2)} − ${motorDec(p, 2)} = ${motorDec(plr, 2)}. G = (${pp} + ${fixed}) ÷ ${motorDec(plr, 2)} = ${motorEur(g, 2)}. Variable expense = ${motorDec(v, 2)} × ${motorEur(g, 2)} = ${motorEur(va, 2)}, a share of the gross premium, not of the pure premium.`,
  });
}

export function ep14Q09(rng) {
  const years = rng.int(1, 5);
  const gross = rng.pick([640, 880, 1200, 1500, 2100]);
  const d = ep14QIndia[years];
  const answer = ep14R2(gross * (1 - d));
  return ep14Q(9, "Applying the no-claim bonus", "numeric", {
    prompt: `A driver's gross premium is ${motorEur(gross)} and she has ${years} claim-free year${years === 1 ? "" : "s"}. Using the India scale in the picture, applied to the whole price, what does she pay? (euros, 2 decimals)`,
    answer, tolerance: 0.01, unit: " €",
    picture: { kind: "bars", title: "NCB discount by claim-free years (India)", rows: ep14QIndia.map((x, i) => ({ label: `${i} years`, value: Math.max(x, 0.001), text: motorPct(x, 0), tone: "premium" })) },
    explain: `The NCB multiplies at the end: ${motorEur(gross)} × (1 − ${motorDec(d, 2)}) = ${motorEur(gross)} × ${motorDec(1 - d, 2)} = ${motorEur(answer, 2)}. (In India the discount applies to the own-damage part of the premium.)`,
  });
}

export function ep14Q10(rng) {
  const f = rng.pick([1.2, 1.3, 1.4]);
  const d = rng.pick([0.2, 0.25]);
  return ep14Q(10, "NCB and the frequency model", "multiSelect", {
    prompt: `A frequency model includes "claims in the last year" (× ${motorDec(f, 2)} with a claim). The tariff then applies an NCB of ${motorPct(d, 0)} for each claim-free driver. Which statements are true? Select all that apply.`,
    options: rng.shuffle([
      { id: "twice", text: "A driver with a recent claim is charged for it twice", why: `True: × ${motorDec(f, 2)} from the model and no discount, so ${motorDec(f / (1 - d), 3)} times a claim-free driver.` },
      { id: "fix1", text: "One fix: fit the model with the NCB level as a rating factor", why: "True: then the model measures only what the NCB does not already capture." },
      { id: "fix2", text: "Another fix: leave claims history out of the model and let the NCB carry it", why: "True: one of the two should hold the information, not both." },
      { id: "fine", text: "There is no problem because the NCB is applied last", why: "False: the order of multiplication does not matter; the same fact is priced in twice." },
      { id: "add", text: `The claimer pays ${motorDec(f + d, 2)} times as much`, why: `False: factors multiply. ${motorDec(f, 2)} ÷ ${motorDec(1 - d, 2)} = ${motorDec(f / (1 - d), 3)}.` },
    ]),
    answer: ["twice", "fix1", "fix2"],
    explain: `Past claims already raise the modelled frequency; the NCB rewards their absence again. Together a recent claimer pays ${motorDec(f, 2)} ÷ ${motorDec(1 - d, 2)} = ${motorDec(f / (1 - d), 3)} times a claim-free driver, more than the ${motorDec(f, 2)} the data support.`,
  });
}

export function ep14Q11(rng) {
  const items = [
    { id: "fs", text: "Multiply frequency × severity for each peril" },
    { id: "pp", text: "Add the perils and the large-loss load: the pure premium" },
    { id: "fx", text: "Add the fixed expense per policy" },
    { id: "dv", text: "Divide by the permissible loss ratio, 1 − v − p" },
    { id: "ncb", text: "Multiply by (1 − NCB discount)" },
  ];
  return ep14Q(11, "Building a technical price", "order", {
    prompt: "Put the steps that turn the models into a technical price in order, first to last.",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Expected cost per peril (frequency × severity), summed with the large-loss load into the pure premium; add the fixed expense; gross up by dividing by 1 − v − p; finally apply the NCB as a multiplier.",
  });
}

export function ep14Q12(rng) {
  const od = rng.pick([620.4, 845.2, 1010.75]);
  const pd = rng.pick([118.3, 152.14, 176.9]);
  const bi = rng.pick([64.2, 92.84]);
  const large = rng.pick([1.13, 2.4]);
  const fixed = rng.pick([50, 60]);
  const years = rng.int(0, 5);
  const pure = ep14R2(od + pd + bi + large);
  const gross = ep14R2((pure + fixed) / 0.75);
  const answer = ep14R2(gross * (1 - ep14QIndia[years]));
  return ep14Q(12, "A whole price tag", "numeric", {
    prompt: `Expected costs: own damage ${motorEur(od, 2)}, third-party property ${motorEur(pd, 2)}, third-party injury ${motorEur(bi, 2)}, large-loss load ${motorEur(large, 2)}. Fixed expense €${fixed}; variable expense 20% and profit 5% of premium; ${years} claim-free year${years === 1 ? "" : "s"} on the India scale (${motorPct(ep14QIndia[years], 0)}). Round the pure and gross premiums to the cent. Technical price? (2 decimals)`,
    answer, tolerance: 0.02, unit: " €",
    explain: `Pure premium ${motorEur(od, 2)} + ${motorEur(pd, 2)} + ${motorEur(bi, 2)} + ${motorEur(large, 2)} = ${motorEur(pure, 2)}. Gross (${motorDec(pure, 2)} + ${fixed}) ÷ 0.75 = ${motorEur(gross, 2)}. After the NCB: × (1 − ${motorDec(ep14QIndia[years], 2)}) = ${motorEur(answer, 2)}.`,
  });
}

/** Episode 14's own questions, in the order the sitting asks them. */
export const ep14QuizGenerators = [
  ep14Q01, ep14Q02, ep14Q03, ep14Q04, ep14Q05, ep14Q06,
  ep14Q07, ep14Q08, ep14Q09, ep14Q10, ep14Q11, ep14Q12,
];
