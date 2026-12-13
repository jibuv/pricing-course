/**
 * questions.js — episode 4's finale, questions 1–7: least squares by hand,
 * the best slope from a U-shaped total, counting coefficients, choosing a base
 * level, β to relativity, pricing by multiplying, and a spot-the-error on
 * adding loadings. Answers are computed from the rounded figures shown.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";

const ep04Q = (n, concept, format, rest) => ({ id: `ep04-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 4, format, ...rest });
const ep04R = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep04Q01(rng) {
  const m = rng.pick([1, 2]);
  const c = rng.pick([1, 2, 3]);
  const pts = [1, 2, 3].map((x) => [x, m * x + c + rng.pick([-2, -1, 1, 2])]);
  const errs = pts.map(([x, y]) => y - (m * x + c));
  const sse = errs.reduce((s, e) => s + e * e, 0);
  return ep04Q(1, "Sum of squared errors", "numeric", {
    prompt: `The line y = ${m}x + ${c} is tried on the three points in the table. What is its sum of squared errors?`,
    answer: sse, tolerance: 0.001, unit: "",
    picture: { kind: "table", title: "Points", header: ["x", "y", `line: ${m}x + ${c}`], rows: pts.map(([x, y]) => [String(x), String(y), String(m * x + c)]) },
    explain: `Errors = y − line: ${errs.map((e) => motorNum(e, 0)).join(", ")}. Squares: ${errs.map((e) => String(e * e)).join(" + ")} = ${sse}. Least squares picks the line that makes this total smallest.`,
  });
}

export function ep04Q02(rng) {
  const best = rng.pick([0.8, 1.2, 1.5, 2, 2.5]);
  const k = rng.pick([2, 4, 5, 10]);
  const b = ep04R(2 * k * best, 2);
  const a = ep04R(k * best * best + rng.pick([0.5, 1, 2, 3]), 2);
  return ep04Q(2, "The least squares slope", "numeric", {
    prompt: `For lines through the average point, the total area of the squared errors is ${motorNum(a, 2)} − ${motorNum(b, 2)}m + ${k}m². Which slope m makes it smallest?`,
    answer: best, tolerance: 0.005, unit: "",
    explain: `The total is a U-shaped curve in m. Its lowest point is at m = ${motorNum(b, 2)} ÷ (2 × ${k}) = ${motorNum(best, 2)}. Any other slope gives a bigger total.`,
  });
}

const ep04Pool = [["Driver age", 4], ["Body type", 4], ["Location", 3], ["Vehicle age", 3], ["Vehicle value", 3], ["Engine size", 5], ["Annual mileage", 4], ["Garaging", 2], ["Use", 3], ["Region", 6]];

export function ep04Q03(rng) {
  const n = rng.pick([3, 4, 5]);
  const factors = rng.shuffle(ep04Pool.slice()).slice(0, n);
  const total = 1 + factors.reduce((s, [, k]) => s + k - 1, 0);
  return ep04Q(3, "Counting coefficients", "numeric", {
    prompt: "A GLM uses the factors in the table, each with an intercept and dummy variables. How many coefficients does it estimate, the intercept included?",
    answer: total, tolerance: 0, unit: "",
    picture: { kind: "table", title: "Factors", header: ["Factor", "Levels"], rows: factors.map(([f, k]) => [f, String(k)]) },
    explain: `Each factor with k levels needs k − 1 dummies (its base level needs none), plus one intercept: 1 + ${factors.map(([, k]) => k - 1).join(" + ")} = ${total}.`,
  });
}

export function ep04Q04(rng) {
  const levels = ["Metro", "Other urban", "Rural", "Coastal"];
  const exps = rng.shuffle([rng.int(9000, 12000), rng.int(5000, 8000), rng.int(2000, 4500), rng.int(500, 1500)]);
  const top = exps.indexOf(Math.max(...exps));
  const lowest = exps.indexOf(Math.min(...exps));
  const highFreq = rng.pick([0, 1, 2, 3].filter((i) => i !== top && i !== lowest));
  const freqs = exps.map((_, i) => (i === highFreq ? 0.14 : i === top ? 0.07 : 0.09));
  return ep04Q(4, "Choosing the base level", "choice", {
    prompt: "Which location should be the base level of this factor? The chart shows each level's exposure in car-years.",
    answer: "most",
    picture: { kind: "bars", title: "Exposure, car-years", rows: levels.map((l, i) => ({ label: l, value: exps[i], text: motorNum(exps[i]), tone: "exposure" })) },
    options: rng.shuffle([
      { id: "most", text: levels[top], why: `Right: ${levels[top]} has the most exposure (${motorNum(exps[top])} car-years), so its frequency is the best known, a solid reference for the others.` },
      { id: "least", text: levels[lowest], why: "Wrong: the smallest level is the least reliable; every other coefficient would be measured from a shaky reference." },
      { id: "risky", text: `${levels[highFreq]}, the highest frequency (${motorDec(freqs[highFreq], 2)})`, why: "Wrong: the base is chosen for reliability, not for being the riskiest. Choose the level with the most exposure." },
    ]),
    explain: "The base level is the one with the most exposure. Its dummy column is dropped, and every other level's relativity is measured against it.",
  });
}

export function ep04Q05(rng) {
  const beta = rng.pick([0.12, 0.18, 0.25, 0.33, 0.47, 0.58, 0.69, -0.15, -0.22, -0.36]);
  const rel = ep04R(Math.exp(beta), 3);
  return ep04Q(5, "From coefficient to relativity", "numeric", {
    prompt: `A log-link GLM gives a coefficient β = ${motorNum(beta, 2)} for a level. What is its relativity? (3 decimals)`,
    answer: rel, tolerance: 0.0005, unit: "",
    explain: `Relativity = e^β = e^${motorNum(beta, 2)} = ${motorDec(rel, 3)}: ${beta > 0 ? `${motorDec((rel - 1) * 100, 1)}% more than` : `${motorDec((1 - rel) * 100, 1)}% less than`} the base level. Reading β as a percentage (${motorNum(beta * 100, 0)}%) is only close when β is small.`,
  });
}

export function ep04Q06(rng) {
  const base = rng.pick([300, 350, 400, 450, 500]);
  const b1 = rng.pick([0.26, 0.34, 0.41, 0.53]);
  const b2 = rng.pick([0.1, 0.18, 0.22, -0.12]);
  const r1 = ep04R(Math.exp(b1), 3);
  const r2 = ep04R(Math.exp(b2), 3);
  const price = ep04R(base * r1 * r2, 2);
  return ep04Q(6, "A multiplicative tariff", "numeric", {
    prompt: `Base price ${motorEur(base)}. Driver age band: β = ${motorNum(b1, 2)} (relativity ${motorDec(r1, 3)}). Location: β = ${motorNum(b2, 2)} (relativity ${motorDec(r2, 3)}). What is the price for this driver, in euros? (2 decimals)`,
    answer: price, tolerance: 0.02, unit: "",
    explain: `Under the log link the relativities multiply: ${motorEur(base)} × ${motorDec(r1, 3)} × ${motorDec(r2, 3)} = ${motorEur(price, 2)}. Same as e^(ln ${base} + ${motorNum(b1, 2)} + ${motorNum(b2, 2)}).`,
  });
}

export function ep04Q07(rng) {
  const base = rng.pick([300, 400, 500, 600]);
  const r1 = rng.pick([1.2, 1.4, 1.5, 1.6]);
  const r2 = rng.pick([1.1, 1.25, 1.3]);
  const wrong = ep04R(base * (1 + (r1 - 1) + (r2 - 1)), 2);
  const right = ep04R(base * r1 * r2, 2);
  return ep04Q(7, "Relativities multiply", "spotError", {
    prompt: "An analyst prices a young driver of a sports car from a log-link tariff. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `Base price: ${motorEur(base)}` },
      { id: "l2", text: `Young driver relativity ${motorDec(r1, 2)}; sports car relativity ${motorDec(r2, 2)}` },
      { id: "l3", text: `Total loading: ${motorNum((r1 - 1) * 100, 0)}% + ${motorNum((r2 - 1) * 100, 0)}% = ${motorNum((r1 + r2 - 2) * 100, 0)}%` },
      { id: "l4", text: `Price: ${motorEur(base)} × ${motorDec(1 + (r1 - 1) + (r2 - 1), 2)} = ${motorEur(wrong, 2)}` },
    ],
    answer: "l3",
    explain: `Line c adds the loadings. Under the log link relativities multiply: ${motorEur(base)} × ${motorDec(r1, 2)} × ${motorDec(r2, 2)} = ${motorEur(right, 2)}. The second loading applies to the price already raised by the first.`,
  });
}
