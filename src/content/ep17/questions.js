/**
 * questions.js — episode 17's own quiz, questions 1–6: diagnosing fresh
 * cases of the museum's traps — a join that lost rows, exposure used as an
 * ordinary variable, one-way tables multiplied, averaged ratios, a trend
 * period, and an odds ratio turned back into a probability.
 * Answers are computed from the rounded figures shown.
 */

import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";

export const ep17Q = (n, concept, format, rest) => ({ id: `ep17-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 17, format, ...rest });
export const ep17Qr = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep17Q01(rng) {
  const policies = rng.pick([20000, 30000, 40000]);
  const exposure = ep17Qr(policies * rng.pick([0.82, 0.86, 0.9]), 1);
  const freq = rng.pick([0.06, 0.08, 0.1, 0.12]);
  const claims = Math.round(exposure * freq);
  const inner = rng.next() < 0.5;
  const claimant = ep17Qr(claims * rng.pick([0.85, 0.88, 0.9]), 1);
  const lines = inner
    ? [
      { id: "l1", text: `Policies table: ${motorNum(policies)} policies, ${motorNum(exposure, 1)} car-years` },
      { id: "l2", text: "Join claims to policies, keeping only rows found in both tables" },
      { id: "l3", text: `Exposure of the joined policies: ${motorNum(claimant, 1)} car-years` },
      { id: "l4", text: `Frequency = ${motorNum(claims)} ÷ ${motorNum(claimant, 1)} = ${motorDec(claims / claimant, 4)}` },
    ]
    : [
      { id: "l1", text: `Policies table: ${motorNum(policies)} policies, ${motorNum(exposure, 1)} car-years` },
      { id: "l2", text: "Start from the policies table; count each policy's claims, zero if none" },
      { id: "l3", text: `Claims counted: ${motorNum(claims)}` },
      { id: "l4", text: `Frequency = ${motorNum(claims)} ÷ ${motorNum(policies)} = ${motorDec(claims / policies, 4)}` },
    ];
  const right = motorDec(claims / exposure, 4);
  return ep17Q(1, "Diagnosing a frequency built from joined tables", "spotError", {
    prompt: "A junior analyst works out a book's claim frequency. Select the first line that goes wrong.",
    lines, answer: inner ? "l2" : "l4",
    explain: inner
      ? `Line b: keeping only rows found in both tables drops every claim-free policy and its exposure. Use all ${motorNum(exposure, 1)} car-years: ${motorNum(claims)} ÷ ${motorNum(exposure, 1)} = ${right}.`
      : `Line d divides by policies, not car-years. Policies insured for part of a year count only their time at risk: ${motorNum(claims)} ÷ ${motorNum(exposure, 1)} = ${right}.`,
  });
}

export function ep17Q02(rng) {
  const gamma = rng.pick([1.5, 1.6, 1.7, 1.8]);
  const scale = rng.pick([300, 400, 500]);
  const groups = [["1–3 months", 0.15], ["4–6 months", 0.42], ["7–9 months", 0.67], ["Full year", 1]];
  const rows = groups.map(([label, s]) => {
    const n = rng.pick([0.9, 1, 1.1]);
    const actual = Math.round(scale * n * s);
    const predicted = Math.round(scale * n * Math.exp(gamma * (s - 1)));
    return [label, String(actual), String(predicted)];
  });
  return ep17Q(2, "Exposure used as an ordinary variable", "choice", {
    prompt: "A frequency model's actual and predicted claims, by how long policies were insured, are in the picture. The fit looks fine for full-year cars. What is the most likely mistake?",
    picture: { kind: "table", title: "Claims by length of policy", header: ["Insured for", "Actual", "Predicted"], rows },
    answer: "variable",
    options: rng.shuffle([
      { id: "variable", text: "Exposure went in as an ordinary variable instead of an offset", why: "Right: a fitted curve in exposure cannot keep claims in proportion to time at risk. It overcharges short policies and undercharges middle ones." },
      { id: "trend", text: "The costs were not trended forward", why: "Trend changes costs, not claim counts, and it would affect every row alike, not just the short policies." },
      { id: "dispersion", text: "The claims are overdispersed", why: "Overdispersion widens the uncertainty around each prediction; it does not bend predictions by policy length." },
      { id: "join", text: "Claim-free policies were lost in a join", why: "That would push predictions and frequencies up everywhere, not make short policies alone over-predicted." },
    ]),
    explain: "With the offset ln(exposure), coefficient fixed at 1, expected claims are exactly in proportion to time at risk. Entered as an ordinary variable, exposure gets a curve e^(γ × exposure) that fits full-year cars and misprices everyone else.",
  });
}

export function ep17Q03(rng) {
  const ry = rng.pick([1.6, 1.7, 1.8]);
  const rs = rng.pick([1.4, 1.5, 1.6]);
  const so = rng.pick([10, 15, 20]);
  const sy = so * 2;
  const product = ep17Qr(ry * rs, 2);
  return ep17Q(3, "One-way tables multiplied", "spotError", {
    prompt: "An analyst prices young drivers in sports cars from one-way tables. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `One-way relativity for young drivers: ${motorDec(ry, 2)}` },
      { id: "l2", text: `One-way relativity for sports cars: ${motorDec(rs, 2)}` },
      { id: "l3", text: `Sports cars are ${so}% of older drivers' cars and ${sy}% of young drivers'` },
      { id: "l4", text: `So a young driver in a sports car: ${motorDec(ry, 2)} × ${motorDec(rs, 2)} = ${motorDec(product, 2)} × base` },
    ],
    answer: "l4",
    explain: `Lines a to c are true facts about the book. Line d multiplies one-way figures that overlap: because young drivers own more sports cars, each one-way relativity carries part of the other's effect, so ${motorDec(product, 2)} counts it twice. Fit both factors together instead.`,
  });
}

export function ep17Q04(rng) {
  const exp = [rng.pick([3000, 4000, 5000]), rng.pick([800, 1000]), rng.pick([200, 300])];
  const freq = [rng.pick([0.05, 0.06, 0.07]), rng.pick([0.09, 0.1]), rng.pick([0.2, 0.25, 0.3])];
  const claims = exp.map((e, i) => Math.round(e * freq[i]));
  const total = exp.reduce((a, b) => a + b, 0);
  const n = claims.reduce((a, b) => a + b, 0);
  const shown = claims.map((c, i) => ep17Qr(c / exp[i], 4));
  const simple = ep17Qr((shown[0] + shown[1] + shown[2]) / 3, 4);
  const answer = ep17Qr(n / total, 4);
  return ep17Q(4, "Averaging ratios", "numeric", {
    prompt: `Three cells: ${motorNum(exp[0])} car-years with ${claims[0]} claims, ${motorNum(exp[1])} with ${claims[1]}, ${motorNum(exp[2])} with ${claims[2]}. An analyst averages the cell frequencies and reports ${motorDec(simple, 4)}. What is the book's frequency? (4 decimals)`,
    answer, tolerance: 0.00006, unit: "",
    picture: { kind: "bars", title: "Car-years in each cell", rows: exp.map((e, i) => ({ label: `Cell ${i + 1}`, value: e, text: motorNum(e), tone: "exposure" })) },
    explain: `Add tops and bottoms: (${claims.join(" + ")}) ÷ (${exp.map((e) => motorNum(e)).join(" + ")}) = ${n} ÷ ${motorNum(total)} = ${motorDec(answer, 4)}. The simple average gave the small cell of ${motorNum(exp[2])} car-years the same say as the big one.`,
  });
}

export function ep17Q05(rng) {
  const year = rng.pick([2022, 2023, 2024]);
  const ahead = rng.pick([1, 2]);
  const rate = rng.pick([0.04, 0.05, 0.06, 0.08]);
  const writing = year + ahead;
  const t = ahead + 0.5;
  const periodWrong = rng.next() < 0.5;
  const factor = ep17Qr((1 + rate) ** t, 4);
  const lines = [
    { id: "l1", text: `Claims data from ${year}: mid-point 1 July ${year}` },
    { id: "l2", text: `Annual policies written in ${writing}: accidents centred on 1 January ${writing + 1}` },
    periodWrong
      ? { id: "l3", text: `Trend period: ${writing} − ${year} = ${ahead} year${ahead > 1 ? "s" : ""}` }
      : { id: "l3", text: `Trend period: 1 July ${year} to 1 January ${writing + 1} = ${motorDec(t, 1)} years` },
    periodWrong
      ? { id: "l4", text: `Trend factor: ${motorDec(1 + rate, 2)}^${ahead} = ${motorDec((1 + rate) ** ahead, 4)}` }
      : { id: "l4", text: `Trend factor: 1 + ${motorDec(rate, 2)} × ${motorDec(t, 1)} = ${motorDec(1 + rate * t, 4)}` },
  ];
  return ep17Q(5, "The trend period", "spotError", {
    prompt: `Claims inflation is ${motorPct(rate, 0)} a year, compounding. An analyst moves ${year} costs forward to price policies written in ${writing}. Select the first line that goes wrong.`,
    lines, answer: periodWrong ? "l3" : "l4",
    explain: `Trend runs from the middle of the data (1 July ${year}) to the middle of the accidents the new policies will have (1 January ${writing + 1}): ${motorDec(t, 1)} years. Inflation compounds, so the factor is ${motorDec(1 + rate, 2)}^${motorDec(t, 1)} = ${motorDec(factor, 4)}. ${periodWrong ? "Line c stops at the writing year and misses the half-year." : "Line d adds the inflation instead of compounding it."}`,
  });
}

export function ep17Q06(rng) {
  const p0 = rng.pick([0.05, 0.08, 0.1, 0.15, 0.2]);
  const or = rng.pick([1.8, 2.2, 2.5, 3]);
  const odds0 = ep17Qr(p0 / (1 - p0), 4);
  const odds1 = ep17Qr(odds0 * or, 4);
  const answer = ep17Qr(odds1 / (1 + odds1), 3);
  return ep17Q(6, "An odds ratio is not a relativity", "numeric", {
    prompt: `A total-loss model gives the base car a probability of ${motorDec(p0, 2)}. A factor has e^β = ${motorDec(or, 1)}. A pricing sheet says the car with the factor has ${motorDec(p0, 2)} × ${motorDec(or, 1)} = ${motorDec(p0 * or, 3)}. What is the right probability? (3 decimals)`,
    answer, tolerance: 0.0015, unit: "",
    explain: `e^β multiplies the odds. Odds = ${motorDec(p0, 2)} ÷ ${motorDec(1 - p0, 2)} = ${motorDec(odds0, 4)}; × ${motorDec(or, 1)} = ${motorDec(odds1, 4)}; back to a probability: ${motorDec(odds1, 4)} ÷ ${motorDec(1 + odds1, 4)} = ${motorDec(answer, 3)}. Multiplying p itself overstates it, more so as p grows.`,
  });
}
