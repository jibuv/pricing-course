/**
 * questions.js — episode 2's finale, questions 1–7: earned exposure and
 * premium, written premium, the join bug, trend factors and trend periods.
 * Fresh figures each sitting; answers are computed from the rounded figures shown.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";

const ep02Q = (n, concept, format, rest) => ({ id: `ep02-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 2, format, ...rest });
const ep02R = (v, p) => Math.round(v * 10 ** p) / 10 ** p;
const ep02Months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** Days from a date in 2025 to 1 January 2026 (2025 is not a leap year). */
const ep02DaysLeft = (m, d) => (Date.UTC(2026, 0, 1) - Date.UTC(2025, m - 1, d)) / 86400000;

export function ep02Q01(rng) {
  const [m, d] = rng.pick([[2, 15], [3, 1], [5, 20], [7, 1], [8, 10], [9, 15], [11, 1], [12, 1]]);
  const days = ep02DaysLeft(m, d);
  const answer = ep02R(days / 365, 4);
  return ep02Q(1, "Earned exposure in days", "numeric", {
    prompt: `A one-year policy starts on ${d} ${ep02Months[m - 1]} 2025. How much exposure does it earn in calendar year 2025, in car-years? Count the start day; 2025 has 365 days. (4 decimals)`,
    answer, tolerance: 0.00015, unit: " car-years",
    explain: `From ${d} ${ep02Months[m - 1]} to 31 December 2025 is ${days} days, counting both ends. Earned exposure = days ÷ 365 = ${days} ÷ 365 = ${motorDec(answer, 4)} car-years. The other ${365 - days} days are earned in 2026.`,
  });
}

export function ep02Q02(rng) {
  const [m, d] = rng.pick([[4, 1], [6, 1], [7, 1], [9, 1], [10, 1], [11, 1]]);
  const days = ep02DaysLeft(m, d);
  const written = rng.pick([365, 730, 1095, 1460]);
  const answer = ep02R((written * days) / 365, 2);
  return ep02Q(2, "Earned premium", "numeric", {
    prompt: `A one-year policy is sold on ${d} ${ep02Months[m - 1]} 2025 for ${motorEur(written)}. How much premium is earned in 2025, in euros?`,
    answer, tolerance: 0.5, unit: "",
    picture: { kind: "table", title: "The policy", header: ["Item", "Value"], rows: [["Written premium", motorEur(written)], ["Start", `${d} ${ep02Months[m - 1]} 2025`], ["Length", "365 days"]] },
    explain: `Days of cover in 2025: ${days}. Earned premium = written × days ÷ 365 = ${motorEur(written)} × ${days} ÷ 365 = ${motorEur(answer, 2)}. The rest, ${motorEur(written - answer, 2)}, is earned in 2026.`,
  });
}

export function ep02Q03(rng) {
  const written = rng.pick([480, 600, 720, 900]);
  const month = rng.pick([["1 July", 184], ["1 October", 92], ["1 April", 275]]);
  return ep02Q(3, "Written versus earned premium", "choice", {
    prompt: `A one-year policy is sold on ${month[0]} 2025 for ${motorEur(written)}. What is its written premium in 2025?`,
    answer: "full",
    options: rng.shuffle([
      { id: "full", text: motorEur(written), why: "Right: written premium is the full price, booked on the day of sale." },
      { id: "earned", text: motorEur(ep02R((written * month[1]) / 365, 2), 2), why: `That is the earned premium for the ${month[1]} days of cover in 2025, not the written premium.` },
      { id: "zero", text: "€0, until the year ends", why: "Premium is written when the policy is sold, not at the end of the year." },
    ]),
    explain: `Written premium is booked in full when the policy is sold: ${motorEur(written)}. Earned premium follows the days of cover: ${month[1]} ÷ 365 of it in 2025.`,
  });
}

export function ep02Q04(rng) {
  const policies = rng.pick([8000, 10000, 12000, 20000]);
  const exposure = Math.round(policies * rng.pick([0.85, 0.9]));
  const claimantShare = rng.pick([0.07, 0.08, 0.09]);
  const claimantExposure = Math.round(exposure * claimantShare);
  const claims = Math.round(claimantExposure * rng.pick([1.05, 1.08, 1.1]));
  const answer = ep02R(claims / exposure, 4);
  return ep02Q(4, "The dropped-policies join bug", "numeric", {
    prompt: `An analyst joins claims to policies with an inner join and reports a frequency of ${motorDec(claims / claimantExposure, 4)} (${motorNum(claims)} claims ÷ ${motorNum(claimantExposure)} car-years). The policies table holds ${motorNum(policies)} policies and ${motorNum(exposure)} car-years. What is the right frequency? (4 decimals)`,
    answer, tolerance: 0.00005, unit: "",
    picture: { kind: "bars", title: "Exposure, car-years", rows: [
      { label: "Policies table", value: exposure, text: motorNum(exposure), tone: "exposure" },
      { label: "After the join", value: claimantExposure, text: motorNum(claimantExposure), tone: "wrong" },
    ] },
    explain: `The inner join kept only policies with a claim, so the exposure of every claim-free policy vanished. Use all of it: ${motorNum(claims)} ÷ ${motorNum(exposure)} = ${motorDec(answer, 4)}.`,
  });
}

export function ep02Q05(rng) {
  const i = rng.pick([0.04, 0.05, 0.06, 0.07, 0.08]);
  const t = rng.pick([1.5, 2.5, 3.5]);
  const whole = Math.floor(t);
  const answer = ep02R(ep02R((1 + i) ** whole, 4) * ep02R(Math.sqrt(1 + i), 5), 4);
  return ep02Q(5, "Trend factor with a fractional power", "numeric", {
    prompt: `Claims inflation is ${motorNum(i * 100)}% a year. What is the trend factor over ${t} years? (4 decimals)`,
    answer, tolerance: 0.00015, unit: "",
    explain: `Trend factor = (1 + i) to the power t = ${motorDec(1 + i, 2)} to the power ${t} = ${motorDec(1 + i, 2)} to the power ${whole} × √${motorDec(1 + i, 2)} = ${motorDec((1 + i) ** whole, 4)} × ${motorDec(Math.sqrt(1 + i), 5)} = ${motorDec(answer, 4)}. Growth compounds, so it is not ${t} × ${motorNum(i * 100)}%.`,
  });
}

export function ep02Q06(rng) {
  const dataYear = rng.pick([2022, 2023, 2024]);
  const gap = rng.pick([1, 2, 3]);
  const sell = dataYear + gap;
  const answer = gap + 0.5;
  return ep02Q(6, "Trend period, midpoint to midpoint", "numeric", {
    prompt: `The data are accidents during ${dataYear}. New prices apply to one-year policies sold evenly through ${sell}. How long is the trend period, in years?`,
    answer, tolerance: 0.01, unit: " years",
    explain: `Middle of the data: 1 July ${dataYear}. Policies sold through ${sell}, each for a year, have accidents from 1 January ${sell} to 31 December ${sell + 1}, on average on 1 January ${sell + 1}. From 1 July ${dataYear} to 1 January ${sell + 1} is ${answer} years.`,
  });
}

export function ep02Q07(rng) {
  const i = rng.pick([0.05, 0.06, 0.07]);
  const t = rng.pick([2, 3]);
  const right = ep02R((1 + i) ** t, 4);
  const added = ep02R(1 + i * t, 4);
  return ep02Q(7, "Compound, not added", "spotError", {
    prompt: `An analyst trends a claim of €10,000 at ${motorNum(i * 100)}% a year for ${t} years. Select the first line that goes wrong.`,
    lines: [
      { id: "l1", text: `Inflation is ${motorNum(i * 100)}% a year, so each year multiplies by ${motorDec(1 + i, 2)}` },
      { id: "l2", text: `Over ${t} years the claim rises by ${t} × ${motorNum(i * 100)}% = ${motorNum(i * t * 100)}%` },
      { id: "l3", text: `Trend factor = ${motorDec(added, 4)}` },
      { id: "l4", text: `Trended claim = €10,000 × ${motorDec(added, 4)} = ${motorEur(10000 * added)}` },
    ],
    answer: "l2",
    explain: `Line b adds the yearly rises, forgetting that each year's rise applies to an amount that has already grown. The factor is ${motorDec(1 + i, 2)} to the power ${t} = ${motorDec(right, 4)}, so the claim becomes ${motorEur(10000 * right)}.`,
  });
}
