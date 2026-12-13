/**
 * questions_b.js — episode 15's finale, questions 7–12: a cross-subsidy,
 * retention from a logit, elasticity, the India and UAE rules (as of
 * 2026-12), a fairness judgement, and an error in years to target. The list
 * of all twelve is at the end.
 */

import { bibleFigures } from "../bible/figures.js";
import { motorEur, motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { ep15Q, ep15r, ep15Q01, ep15Q02, ep15Q03, ep15Q04, ep15Q05, ep15Q06 } from "./questions.js";

const ep15QMkt = bibleFigures.ep15.markets;

export function ep15Q07(rng) {
  const tech = rng.pick([1500, 1680, 1820, 2050]) + rng.int(0, 99) / 100;
  const cap = rng.pick([1000, 1100, 1200]);
  const others = rng.pick([19, 24, 39, 49]);
  const gap = ep15r(tech - cap, 2);
  const each = ep15r(gap / others, 2);
  return ep15Q(7, "Cross-subsidy", "numeric", {
    prompt: `A band caps one customer's price at ${motorEur(cap)}; the technical price is ${motorEur(tech, 2)}. If the other ${others} customers in a book of ${others + 1} share the gap equally, how much more does each pay, in euros? (2 decimals)`,
    answer: each, tolerance: 0.01, unit: "",
    explain: `Gap = ${motorDec(tech, 2)} − ${motorNum(cap)} = ${motorEur(gap, 2)}. Shared by ${others}: ${motorDec(gap, 2)} ÷ ${others} = ${motorEur(each, 2)} each. Money flowing from some customers to others through the prices is a cross-subsidy.`,
  });
}

export function ep15Q08(rng) {
  const a = rng.pick([1.6, 1.8, 2.0, 2.2]);
  const b = rng.pick([6, 7, 8, 9]);
  const ch = rng.pick([0.05, 0.1, 0.15, 0.2]);
  const eta = ep15r(a - b * ch, 2);
  const e = ep15r(Math.exp(-eta), 3);
  const p = ep15r(1 / (1 + e), 3);
  return ep15Q(8, "Retention from a logistic curve", "numeric", {
    prompt: `A retention model: logit of renewing = ${motorDec(a, 1)} − ${b} × change (as a fraction). For a ${motorPct(ch, 0)} rise, using e^−${motorDec(eta, 2)} = ${motorDec(e, 3)}, what is the chance of renewing? (3 decimals)`,
    answer: p, tolerance: 0.0015, unit: "",
    explain: `η = ${motorDec(a, 1)} − ${b} × ${motorDec(ch, 2)} = ${motorDec(eta, 2)}. P = 1 ÷ (1 + e^−η) = 1 ÷ (1 + ${motorDec(e, 3)}) = 1 ÷ ${motorDec(1 + e, 3)} = ${motorDec(p, 3)}.`,
  });
}

export function ep15Q09(rng) {
  const p0 = rng.pick([0.86, 0.88, 0.9, 0.92]);
  const rise = rng.pick([5, 10, 20]);
  const p1 = ep15r(p0 - rng.pick([0.03, 0.05, 0.08, 0.12]) * (rise / 10), 2);
  const rel = ep15r((p1 - p0) / p0 * 100, 2);
  const el = ep15r(rel / rise, 2);
  return ep15Q(9, "Elasticity", "numeric", {
    prompt: `At no change, ${motorPct(p0, 0)} of customers renew; after a ${rise}% rise, ${motorPct(p1, 0)} do. What is the elasticity of renewals to price? (2 decimals; negative if renewals fall)`,
    answer: el, tolerance: 0.011, unit: "",
    picture: { kind: "bars", title: "Customers renewing", rows: [
      { label: "No change", value: p0, text: motorPct(p0, 0), tone: "premium" },
      { label: `+${rise}%`, value: p1, text: motorPct(p1, 0), tone: "cost" },
    ] },
    explain: `% change in renewals = (${motorDec(p1, 2)} − ${motorDec(p0, 2)}) ÷ ${motorDec(p0, 2)} = ${motorDec(rel, 2)}%. Elasticity = ${motorDec(rel, 2)} ÷ ${rise} = ${motorDec(el, 2)}. Beyond −1, customers react more than the price moved.`,
  });
}

export function ep15Q10(rng) {
  const ae = ep15QMkt.uae;
  const ind = ep15QMkt.india;
  return ep15Q(10, "India and UAE rules", "multiSelect", {
    prompt: `A new analyst writes notes on the two markets (as of ${ep15QMkt.as_of}). Select every note that is correct.`,
    options: rng.shuffle([
      { id: "od", text: "India: own damage is detariffed; each insurer prices it", why: `Correct: tariffs were withdrawn from January ${ind.detariffed_year}, with full own-damage freedom from ${ind.od_freedom_year}.` },
      { id: "tp", text: "India: third-party premiums are notified centrally", why: `Correct: since ${ind.tp_since} by the Ministry of Road Transport and Highways, with IRDAI.` },
      { id: "cb", text: "UAE: motor insurance is regulated by the Central Bank", why: `Correct: the Insurance Authority was merged into it in ${ae.merger_year}.` },
      { id: "tpfree", text: "India: each insurer sets its own third-party price", why: "Wrong: third-party premiums are set centrally; own damage is the part insurers price." },
      { id: "nomax", text: "UAE: comprehensive cover has a minimum premium but no maximum", why: `Wrong: the reported limits for a saloon include a maximum of ${motorPct(ae.saloon_max_pct, 0)} of the car's value (partly verified).` },
    ]),
    answer: ["od", "tp", "cb"],
    explain: `India: own damage detariffed, third party notified centrally, IIB data (set up ${ind.iib_year}) feeding third-party pricing. UAE: the Central Bank regulates; Decision No. ${ae.decision} of ${ae.decision_year} set premium limits, reported as a floor and a share-of-value cap.`,
  });
}

export function ep15Q11(rng) {
  const gap = rng.pick([12, 18, 25, 30]);
  return ep15Q(11, "Proxy discrimination: what else would you need?", "choice", {
    prompt: `A tariff does not use gender, yet women pay ${gap}% less than men on average. Before calling it proxy discrimination, what do you most need to know?`,
    answer: "risk",
    options: rng.shuffle([
      { id: "risk", text: "Which factors drive the gap, how linked they are to gender, and whether they predict claims in their own right", why: "Right: a gap can reflect real risk; the worry is a factor that mainly stands in for gender." },
      { id: "remove", text: "Nothing: any gap by gender proves discrimination", why: "Wrong: groups can differ in real risk, for example in the cars they drive. A gap is a signal to investigate, not proof." },
      { id: "total", text: "Whether the total premium of the book balances", why: "Wrong: the book can balance in total while one group is priced through a proxy." },
    ]),
    explain: "Check one: average premium by group. Check two: each factor's correlation with the protected variable. Then ask whether the strongly linked factors have their own risk reason.",
  });
}

export function ep15Q12(rng) {
  const old = rng.pick([400, 480, 520]);
  const target = ep15r(old * rng.pick([1.22, 1.26, 1.36]), 2);
  const c = 0.1;
  const ratio = ep15r(target / old, 4);
  const lnR = ep15r(Math.log(ratio), 4);
  const lnS = ep15r(Math.log(1 + c), 4);
  const q = ep15r(lnR / lnS, 3);
  return ep15Q(12, "Years to target: rounding", "spotError", {
    prompt: `An analyst works out how many years a capped price (at most 10% a year) takes to go from ${motorEur(old)} to ${motorEur(target, 2)}. Select the first line that goes wrong.`,
    lines: [
      { id: "l1", text: `Target ÷ old = ${motorDec(target, 2)} ÷ ${old} = ${motorDec(ratio, 4)}` },
      { id: "l2", text: `ln(${motorDec(ratio, 4)}) = ${motorDec(lnR, 4)}; ln(1.10) = ${motorDec(lnS, 4)}` },
      { id: "l3", text: `${motorDec(lnR, 4)} ÷ ${motorDec(lnS, 4)} = ${motorDec(q, 3)}` },
      { id: "l4", text: `So it takes ${Math.round(q)} years` },
    ],
    answer: "l4",
    explain: `${motorDec(q, 3)} years means ${Math.floor(q)} full rises are not enough, so round up: ${Math.ceil(q)} years. The formula is n = ⌈ln(target ÷ old) ÷ ln(1 + c)⌉, never ordinary rounding.`,
  });
}

/** Episode 15's own questions, in the order the sitting asks them. */
export const ep15QuizGenerators = [
  ep15Q01, ep15Q02, ep15Q03, ep15Q04, ep15Q05, ep15Q06, ep15Q07, ep15Q08, ep15Q09, ep15Q10, ep15Q11, ep15Q12,
];
