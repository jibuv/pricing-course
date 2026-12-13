/**
 * questions_b.js — episode 2's finale, questions 8–13: development factors,
 * ultimate and IBNR, capping and its loading, the order of the adjustments,
 * on-levelling, and a judgement question. The list of all thirteen is at the end.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { ep02Q01, ep02Q02, ep02Q03, ep02Q04, ep02Q05, ep02Q06, ep02Q07 } from "./questions.js";

const ep02Qb = (n, concept, format, rest) => ({ id: `ep02-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 2, format, ...rest });
const ep02Rb = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

export function ep02Q08(rng) {
  const a = [rng.pick([800, 900, 1000]), rng.pick([1100, 1200]), rng.pick([300, 400])];
  const g = [rng.pick([1.2, 1.25]), rng.pick([1.22, 1.3]), rng.pick([1.45, 1.5])];
  const b = a.map((v, i) => Math.round(v * g[i]));
  const top = b.reduce((s, v) => s + v, 0);
  const bottom = a.reduce((s, v) => s + v, 0);
  const answer = ep02Rb(top / bottom, 3);
  return ep02Qb(8, "Combining age-to-age factors", "numeric", {
    prompt: "Three accident years show incurred claims (€ thousands) at 12 and 24 months. What 12-to-24-month development factor should be used? Combine the years by adding tops and bottoms. (3 decimals)",
    answer, tolerance: 0.0015, unit: "",
    picture: { kind: "table", title: "Incurred, € thousands", header: ["Year", "12 months", "24 months"], rows: a.map((v, i) => [`Year ${i + 1}`, motorNum(v), motorNum(b[i])]) },
    explain: `Add tops and bottoms: (${b.map((v) => motorNum(v)).join(" + ")}) ÷ (${a.map((v) => motorNum(v)).join(" + ")}) = ${motorNum(top)} ÷ ${motorNum(bottom)} = ${motorDec(answer, 3)}. Averaging the three ratios would give the small third year as much say as the big ones.`,
  });
}

export function ep02Q09(rng) {
  const incurred = rng.pick([900, 1000, 1200, 1500]);
  const f = [rng.pick([1.25, 1.3, 1.35]), rng.pick([1.05, 1.06]), rng.pick([1.01, 1.02])];
  const toUlt = ep02Rb(f[0] * f[1] * f[2], 3);
  const ult = ep02Rb(incurred * toUlt, 1);
  const ibnr = ep02Rb(ult - incurred, 1);
  return ep02Qb(9, "Ultimate and IBNR", "table", {
    prompt: `An accident year is 12 months old with incurred claims of ${motorNum(incurred)} (€ thousands). The age-to-age factors are ${f.map((v) => motorDec(v, 2)).join(", ")} (12→24, 24→36, 36→48), with no growth after 48 months. Fill in the factor to ultimate (3 decimals), the ultimate and the IBNR (1 decimal).`,
    rows: [{ id: "f", label: "Factor to ultimate" }, { id: "u", label: "Ultimate (€ thousands)" }, { id: "i", label: "IBNR (€ thousands)" }],
    answer: { f: toUlt, u: ult, i: ibnr }, tolerance: 0.15,
    explain: `Factor to ultimate = ${f.map((v) => motorDec(v, 2)).join(" × ")} = ${motorDec(toUlt, 3)}. Ultimate = ${motorNum(incurred)} × ${motorDec(toUlt, 3)} = ${motorNum(ult, 1)}. IBNR = ultimate − incurred = ${motorNum(ult, 1)} − ${motorNum(incurred)} = ${motorNum(ibnr, 1)}.`,
  });
}

export function ep02Q10(rng) {
  const small = rng.shuffle([2000, 3500, 4200, 6100, 8800, 2600, 5400]).slice(0, 5);
  const big = rng.pick([140000, 180000, 220000]);
  const cap = rng.pick([50000, 100000]);
  const claims = rng.shuffle([...small, big]);
  const total = claims.reduce((s, v) => s + v, 0);
  const capped = claims.reduce((s, v) => s + Math.min(v, cap), 0);
  const answer = ep02Rb(total / capped, 3);
  return ep02Qb(10, "Capping and its loading", "numeric", {
    prompt: `Six claims (already trended) are capped at ${motorEur(cap)}. What loading spreads the cost above the cap back over everyone? (3 decimals)`,
    answer, tolerance: 0.0015, unit: "",
    picture: { kind: "bars", title: "The six claims", rows: claims.map((v, i) => ({ label: `Claim ${i + 1}`, value: v, text: motorEur(v), tone: "cost" })) },
    explain: `Total: ${motorEur(total)}. Capped, each claim is the smaller of itself and ${motorEur(cap)}, so ${motorEur(big)} counts as ${motorEur(cap)}: capped total ${motorEur(capped)}. Loading = total ÷ capped total = ${motorNum(total)} ÷ ${motorNum(capped)} = ${motorDec(answer, 3)}.`,
  });
}

export function ep02Q11(rng) {
  const items = [
    { id: "trend", text: "Restate each past claim in today's money (trend)" },
    { id: "cap", text: "Cap each trended claim" },
    { id: "totals", text: "Add up the total and the capped total" },
    { id: "load", text: "Loading = total ÷ capped total" },
  ];
  return ep02Qb(11, "Trend before capping", "order", {
    prompt: "Put these steps for handling very large claims in order (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "The cap is set in today's money, so claims are trended first and capped second. Only then can the cost above the cap be measured and spread as a loading.",
  });
}

export function ep02Q12(rng) {
  const premium = rng.pick([1500, 2000, 2500, 3000]);
  const c1 = rng.pick([0.03, 0.04, 0.05]);
  const c2 = rng.pick([0.02, 0.06, -0.02]);
  const factor = ep02Rb((1 + c1) * (1 + c2), 4);
  const answer = ep02Rb(premium * factor, 1);
  const pct = (c) => `${c < 0 ? "−" : "+"}${motorNum(Math.abs(c) * 100)}%`;
  return ep02Qb(12, "On-levelling premium", "numeric", {
    prompt: `Earned premium for 2024 was ${motorNum(premium)} (€ thousands). Rates then changed by ${pct(c1)} on 1 January 2025 and ${pct(c2)} on 1 January 2026. What is the 2024 premium at today's rates, in € thousands? (1 decimal)`,
    answer, tolerance: 0.15, unit: "",
    explain: `On-level factor = ${motorDec(1 + c1, 2)} × ${motorDec(1 + c2, 2)} = ${motorDec(factor, 4)}. On-level premium = ${motorNum(premium)} × ${motorDec(factor, 4)} = ${motorNum(answer, 1)}. Rate changes multiply, like trend.`,
  });
}

export function ep02Q13(rng) {
  const old = rng.pick([2020, 2021]);
  return ep02Qb(13, "What else would you need to know?", "multiSelect", {
    prompt: `A manager compares loss ratios: ${old} was 74%, 2024 is 61%, "so the book has improved". What would you check before agreeing? Select all that apply.`,
    options: rng.shuffle([
      { id: "dev", text: "How developed each year's claims are", why: "Yes: 2024's claims are young; once developed to ultimate (IBNR added) its ratio will rise." },
      { id: "rates", text: "Rate changes since each year (on-levelling)", why: "Yes: premium charged at different rate levels cannot be compared directly." },
      { id: "inflation", text: "Claims inflation between the years", why: "Yes: claims in different years are in different money until trended." },
      { id: "colour", text: "The most common car colour", why: "No: nothing here suggests colour explains a change in loss ratio." },
      { id: "staff", text: "How many staff the claims team has", why: "No: staff numbers do not restate either year's claims or premium." },
    ]),
    answer: ["dev", "rates", "inflation"],
    explain: "Two loss ratios compare fairly only after both are developed to ultimate, trended to the same money and on-levelled to the same rates. A young year always looks better before development.",
  });
}

/** Episode 2's own questions, in the order the sitting asks them. */
export const ep02QuizGenerators = [
  ep02Q01, ep02Q02, ep02Q03, ep02Q04, ep02Q05, ep02Q06, ep02Q07,
  ep02Q08, ep02Q09, ep02Q10, ep02Q11, ep02Q12, ep02Q13,
];
