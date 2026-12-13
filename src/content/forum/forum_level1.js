/**
 * forum_level1.js — The Forum, level 1: modelling exercises done with a calculator.
 * Fresh figures every sitting; each answer is checked within a tolerance and the
 * explanation is the full worked solution.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";

const fq = (file, n, concept, rest) => ({ id: `${file}-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 0, format: "numeric", ...rest });
const round = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

/* --------------------------------------------- Exercise 1: records to rates */

function forum1Q1(rng) {
  const startDay = rng.pick([32, 60, 91, 152, 182, 244, 274]);  // day of the year cover starts
  const days = 366 - startDay;                                   // to 31 December, non-leap year
  const answer = round(days / 365, 3);
  return fq("forum1", 1, "Earned exposure", {
    prompt: `A one-year policy starts on day ${startDay} of a 365-day year. How much exposure does it earn in that calendar year, in car-years? (3 decimals)`,
    answer, tolerance: 0.0015, unit: " car-years",
    explain: `Days covered in the year: from day ${startDay} to day 365 inclusive = 365 − ${startDay} + 1 = ${days}. Earned exposure = ${days} ÷ 365 = ${motorDec(answer, 3)}.`,
  });
}

function forum1Q2(rng) {
  const i = rng.pick([4, 5, 6, 7, 8]);
  const t = rng.pick([1.5, 2, 2.5, 3]);
  const answer = round((1 + i / 100) ** t, 4);
  return fq("forum1", 2, "Trend factor", {
    prompt: `Claims inflation is ${i}% a year. The data's average accident date is ${t} years before the new prices' average accident date. What trend factor do you apply to old claims? (4 decimals)`,
    answer, tolerance: 0.0005, unit: "",
    explain: `Trend factor = (1 + ${i / 100})^${t} = ${motorDec(1 + i / 100, 2)}^${t} = ${motorDec(answer, 4)}. Growth compounds: each year's rise applies to a cost that already grew.`,
  });
}

function forum1Q3(rng) {
  const reported = rng.pick([480, 600, 720, 840]) * 1000;
  const f1 = rng.pick([1.15, 1.2, 1.25]);
  const f2 = rng.pick([1.04, 1.06, 1.08]);
  const ult = round(reported * f1 * f2, 0);
  return fq("forum1", 3, "Development to ultimate", {
    prompt: `Claims for the latest year are ${motorEur(reported)} at 12 months. Past years grew by ×${f1} from 12 to 24 months and ×${f2} from 24 months to final. Estimate the ultimate claims, in euros.`,
    answer: ult, tolerance: Math.max(1, ult * 0.001), unit: "",
    explain: `Factor to ultimate = ${f1} × ${f2} = ${motorDec(f1 * f2, 4)}. Ultimate = ${motorEur(reported)} × ${motorDec(f1 * f2, 4)} = ${motorEur(ult)}. The difference from the reported figure is the IBNR and growth still to come.`,
  });
}

function forum1Q4(rng) {
  const e = rng.pick([2400, 3000, 3600, 4800]);
  const n = rng.int(180, 420);
  const cost = n * rng.pick([2200, 2600, 3000]);
  const trend = rng.pick([1.05, 1.08, 1.1]);
  const answer = round((cost * trend) / e, 2);
  return fq("forum1", 4, "Trended pure premium", {
    prompt: `A segment had ${motorNum(e)} car-years, ${n} claims costing ${motorEur(cost)}. Apply a trend factor of ${trend} to the cost. What is the trended pure premium per car-year, in euros? (2 decimals)`,
    answer, tolerance: 0.01, unit: "",
    explain: `Trended cost = ${motorEur(cost)} × ${trend} = ${motorEur(cost * trend, 2)}. Pure premium = trended cost ÷ exposure = ${motorEur(cost * trend, 2)} ÷ ${motorNum(e)} = ${motorEur(answer, 2)}.`,
  });
}

/* ------------------------------- Exercise 2: combining assumptions into a price */

function forum2Q1(rng) {
  const base = rng.pick([0.06, 0.07, 0.08]);
  const fa = rng.pick([1.6, 1.8, 2.0]);
  const fb = rng.pick([1.2, 1.3, 1.4]);
  const sev = rng.pick([2500, 3000, 3500]);
  const sb = rng.pick([1.1, 1.25, 1.4]);
  const freq = round(base * fa * fb, 4);
  const severity = round(sev * sb, 0);
  const pure = round(freq * severity, 2);
  return fq("forum2", 1, "Combining frequency and severity relativities", {
    prompt: `Base frequency ${motorDec(base, 2)}; the driver's age relativity is ×${fa} and the city relativity ×${fb}. Base severity ${motorEur(sev)}; the car's severity relativity is ×${sb}. What is this risk's pure premium, in euros? (Round frequency to 4 decimals and severity to whole euros first.)`,
    answer: pure, tolerance: 0.01, unit: "",
    explain: `Frequency = ${motorDec(base, 2)} × ${fa} × ${fb} = ${motorDec(freq, 4)}. Severity = ${motorEur(sev)} × ${sb} = ${motorEur(severity)}. Pure premium = ${motorDec(freq, 4)} × ${motorEur(severity)} = ${motorEur(pure, 2)}. Log links make every relativity multiply.`,
  });
}

function forum2Q2(rng) {
  const pure = rng.pick([300, 420, 560, 750]);
  const fixed = rng.pick([30, 45, 60]);
  const v = rng.pick([15, 20, 22]);
  const p = rng.pick([5, 6, 8]);
  const gross = round((pure + fixed) / (1 - v / 100 - p / 100), 2);
  return fq("forum2", 2, "Gross premium", {
    prompt: `Pure premium ${motorEur(pure)}, fixed expense ${motorEur(fixed)} per policy, variable expenses ${v}% of premium and profit ${p}% of premium. What gross premium should be charged, in euros? (2 decimals)`,
    answer: gross, tolerance: 0.01, unit: "",
    explain: `Gross = (pure + fixed) ÷ (1 − variable − profit) = (${pure} + ${fixed}) ÷ (1 − ${v / 100} − ${p / 100}) = ${pure + fixed} ÷ ${motorDec(1 - v / 100 - p / 100, 2)} = ${motorEur(gross, 2)}. Variable costs come out of the gross premium, so you divide rather than add.`,
  });
}

function forum2Q3(rng) {
  const gross = rng.pick([640, 880, 1120, 1450]);
  const years = rng.int(1, 5);
  const scale = [0, 0.2, 0.25, 0.35, 0.45, 0.5];
  const answer = round(gross * (1 - scale[years]), 2);
  return fq("forum2", 3, "No-claim bonus", {
    prompt: `The no-claim bonus scale is 20%, 25%, 35%, 45%, 50% after 1, 2, 3, 4, 5 claim-free years. A customer with ${years} claim-free year${years > 1 ? "s" : ""} has a gross premium before bonus of ${motorEur(gross)}. What do they pay, in euros?`,
    answer, tolerance: 0.01, unit: "",
    explain: `After ${years} claim-free year${years > 1 ? "s" : ""} the discount is ${scale[years] * 100}%. Price = ${motorEur(gross)} × (1 − ${scale[years]}) = ${motorEur(answer, 2)}.`,
  });
}

function forum2Q4(rng) {
  const eA = rng.pick([6000, 8000]);
  const eB = rng.pick([1500, 2000]);
  const oldB = rng.pick([1.3, 1.4]);
  const newB = rng.pick([1.6, 1.7, 1.8]);
  const base = rng.pick([300, 350, 400]);
  const oldTotal = eA * base + eB * base * oldB;
  const newTotal = eA * base + eB * base * newB;
  const answer = round((base * oldTotal) / newTotal, 2);
  return fq("forum2", 4, "Off-balance", {
    prompt: `A tariff has two groups: A (${motorNum(eA)} car-years, relativity 1) and B (${motorNum(eB)} car-years). The base rate is ${motorEur(base)}. B's relativity rises from ${oldB} to ${newB}. To keep total premium unchanged, what should the new base rate be, in euros? (2 decimals)`,
    answer, tolerance: 0.01, unit: "",
    explain: `Old total = ${motorNum(eA)} × ${base} + ${motorNum(eB)} × ${base} × ${oldB} = ${motorEur(oldTotal)}. New total at the old base = ${motorEur(newTotal)}. New base = ${base} × ${motorNum(oldTotal)} ÷ ${motorNum(newTotal)} = ${motorEur(answer, 2)}.`,
  });
}

function forum2Q5(rng) {
  const n = rng.pick([120, 270, 480, 750]);
  const own = rng.pick([0.11, 0.12, 0.14]);
  const book = rng.pick([0.07, 0.08, 0.09]);
  const z = round(Math.min(1, Math.sqrt(n / 1082)), 3);
  const answer = round(z * own + (1 - z) * book, 4);
  return fq("forum2", 5, "Credibility blend", {
    prompt: `A segment has ${n} claims and its own frequency is ${motorDec(own, 2)}; the whole book's is ${motorDec(book, 2)}. With full credibility at 1,082 claims and Z = √(n ÷ 1,082) (rounded to 3 decimals), what blended frequency do you use? (4 decimals)`,
    answer, tolerance: 0.00005, unit: "",
    explain: `Z = √(${n} ÷ 1,082) = ${motorDec(z, 3)}. Blend = ${motorDec(z, 3)} × ${motorDec(own, 2)} + ${motorDec(1 - z, 3)} × ${motorDec(book, 2)} = ${motorDec(answer, 4)}.`,
  });
}

/* ------------------------------------ Exercise 3: risk judgement in numbers */

function forum3Q1(rng) {
  const value = rng.pick([8000, 12000, 20000, 30000]);
  const ptl = rng.pick([0.04, 0.06, 0.1, 0.15]);
  const partial = rng.pick([2200, 2600, 3000]);
  const tl = value * 0.8;
  const answer = round(ptl * tl + (1 - ptl) * partial, 0);
  return fq("forum3", 1, "Own-damage severity from its parts", {
    prompt: `A car is worth ${motorEur(value)}; salvage recovers 20% of its value when written off. ${Math.round(ptl * 100)}% of its own-damage claims are total losses; partial repairs average ${motorEur(partial)}. What is its average own-damage claim, in euros?`,
    answer, tolerance: 1, unit: "",
    explain: `Total-loss cost = ${motorEur(value)} × 0.8 = ${motorEur(tl)}. Severity = ${ptl} × ${motorEur(tl)} + ${motorDec(1 - ptl, 2)} × ${motorEur(partial)} = ${motorEur(answer)}.`,
  });
}

function forum3Q2(rng) {
  const eta = rng.pick([-2.6, -2.4, -2.0]);
  const beta = rng.pick([0.5, 0.7, 0.9]);
  const p = round(1 / (1 + Math.exp(-(eta + beta))), 4);
  return fq("forum3", 2, "From log-odds to a probability", {
    prompt: `A total-loss model gives a log-odds of ${eta} for a car of the base type. Older cars add ${beta} to the log-odds. What is an older car's probability of a total loss? (4 decimals)`,
    answer: p, tolerance: 0.00015, unit: "",
    explain: `Log-odds = ${eta} + ${beta} = ${motorDec(eta + beta, 1)}. p = 1 ÷ (1 + e^${motorDec(-(eta + beta), 1)}) = ${motorDec(p, 4)}. Note the odds ratio e^${beta} = ${motorDec(Math.exp(beta), 3)} is not the ratio of the probabilities.`,
  });
}

function forum3Q3(rng) {
  const old = rng.pick([500, 600, 800]);
  const up = rng.pick([30, 40, 60]);
  const cap = rng.pick([10, 15]);
  const target = old * (1 + up / 100);
  const answer = Math.ceil(Math.log(target / old) / Math.log(1 + cap / 100));
  return fq("forum3", 3, "Years to reach a new price under a cap", {
    prompt: `A customer's price of ${motorEur(old)} should rise by ${up}%, but no yearly rise may exceed ${cap}%. How many renewals until they pay the full new price?`,
    answer, tolerance: 0, unit: " renewals",
    explain: `Need (1 + ${cap / 100})^n ≥ ${motorDec(1 + up / 100, 2)}, so n ≥ ln ${motorDec(1 + up / 100, 2)} ÷ ln ${motorDec(1 + cap / 100, 2)} = ${motorDec(Math.log(1 + up / 100) / Math.log(1 + cap / 100), 2)}. Round up: ${answer}.`,
  });
}

function forum3Q4(rng) {
  const value = rng.pick([18000, 24000, 32000]);
  const tech = rng.pick([900, 1300, 1700, 2100]);
  const capPct = 5;
  const floor = 300;
  const answer = Math.min(Math.max(tech, floor), (value * capPct) / 100);
  return fq("forum3", 4, "Pricing inside a premium band", {
    prompt: `An illustrative band says a comprehensive premium must be at least ${motorEur(floor)} and at most ${capPct}% of the car's value. The car is worth ${motorEur(value)} and the technical price is ${motorEur(tech)}. What can be charged, in euros?`,
    answer, tolerance: 0.5, unit: "",
    explain: `Cap = ${capPct}% × ${motorEur(value)} = ${motorEur((value * capPct) / 100)}. Charged = min(max(${tech}, ${floor}), ${(value * capPct) / 100}) = ${motorEur(answer)}.${tech > (value * capPct) / 100 ? " The cap binds: the gap is paid by other customers (a cross-subsidy)." : ""}`,
  });
}

const forumL1Base = { scenes: [], number: 0, background: "#3A2340", world: "forum", quizHeading: "Your answers", quizLine: "Work it out on paper or a calculator. Pass mark: 80%." };

/** Level 1 case files. */
export const forumLevel1 = [
  { ...forumL1Base, id: "forum1", title: "From records to rates", kicker: "Exercise 1 · Calculator", blurb: "Earned exposure, trend, development to ultimate and a trended pure premium, with fresh figures every time.", quiz: [forum1Q1, forum1Q2, forum1Q3, forum1Q4] },
  { ...forumL1Base, id: "forum2", title: "Combining assumptions into a price", kicker: "Exercise 2 · Calculator", blurb: "Put relativities, expenses, profit, bonus and credibility together and say what to charge.", quiz: [forum2Q1, forum2Q2, forum2Q3, forum2Q4, forum2Q5] },
  { ...forumL1Base, id: "forum3", title: "Risk judgement in numbers", kicker: "Exercise 3 · Calculator", blurb: "Total-loss severity, log-odds, capped price changes and a premium band.", quiz: [forum3Q1, forum3Q2, forum3Q3, forum3Q4] },
];
