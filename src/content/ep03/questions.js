/**
 * questions.js — episode 3's own finale questions 1–6: expected value,
 * variance, the Poisson with exposure, solving for λ with ln, and spotting a
 * slip in a variance. Answers are computed from the rounded figures shown.
 */

import { motorDec, motorPct } from "../shared/motor_format.js";

export const ep03Q = (n, concept, format, rest) => ({ id: `ep03-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 3, format, ...rest });
export const ep03R = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

/** A three-value claim table with chances in hundredths. */
function ep03QTable(rng) {
  const p1 = rng.pick([0.06, 0.08, 0.1, 0.12, 0.15]);
  const p2 = rng.pick([0.01, 0.02, 0.03, 0.04]);
  const p0 = ep03R(1 - p1 - p2, 2);
  return { p0, p1, p2, mean: ep03R(p1 + 2 * p2, 2), ex2: ep03R(p1 + 4 * p2, 2) };
}

export function ep03Q01(rng) {
  const t = ep03QTable(rng);
  return ep03Q(1, "Expected value", "numeric", {
    prompt: "A car's claims next year, N, follow the table shown. What is the expected value E[N]? (2 decimals)",
    answer: t.mean, tolerance: 0.005, unit: " claims",
    picture: { kind: "table", title: "Claims next year", header: ["Claims x", "Chance p(x)"], rows: [["0", motorDec(t.p0, 2)], ["1", motorDec(t.p1, 2)], ["2", motorDec(t.p2, 2)]] },
    explain: `E[N] = Σ x × p(x) = 0 × ${motorDec(t.p0, 2)} + 1 × ${motorDec(t.p1, 2)} + 2 × ${motorDec(t.p2, 2)} = ${motorDec(t.mean, 2)}. Each value is weighted by its chance.`,
  });
}

export function ep03Q02(rng) {
  const t = ep03QTable(rng);
  const msq = ep03R(t.mean * t.mean, 4);
  const v = ep03R(t.ex2 - msq, 4);
  return ep03Q(2, "Variance from a table", "table", {
    prompt: `N is 0, 1 or 2 with chances ${motorDec(t.p0, 2)}, ${motorDec(t.p1, 2)} and ${motorDec(t.p2, 2)}. Fill in E[N], E[N²] and Var(N) (4 decimals).`,
    rows: [{ id: "mean", label: "E[N]" }, { id: "ex2", label: "E[N²]" }, { id: "var", label: "Var(N)" }],
    answer: { mean: t.mean, ex2: t.ex2, var: v }, tolerance: 0.0006,
    explain: `E[N] = ${motorDec(t.p1, 2)} + 2 × ${motorDec(t.p2, 2)} = ${motorDec(t.mean, 2)}. E[N²] = 1 × ${motorDec(t.p1, 2)} + 4 × ${motorDec(t.p2, 2)} = ${motorDec(t.ex2, 2)}. Var(N) = E[N²] − (E[N])² = ${motorDec(t.ex2, 2)} − ${motorDec(msq, 4)} = ${motorDec(v, 4)}.`,
  });
}

export function ep03Q03(rng) {
  const lam = rng.pick([0.05, 0.08, 0.12, 0.15, 0.2, 0.3]);
  const e0 = ep03R(Math.exp(-lam), 4);
  const k = rng.pick([0, 1, 2]);
  const fact = [1, 1, 2][k];
  const answer = ep03R((e0 * lam ** k) / fact, 4);
  return ep03Q(3, "Poisson probabilities", "numeric", {
    prompt: `A car's claims are Poisson with λ = ${lam}, and e^(−${lam}) = ${motorDec(e0, 4)}. What is the chance of exactly ${k} claim${k === 1 ? "" : "s"}? (4 decimals)`,
    answer, tolerance: 0.00011, unit: "",
    explain: `P(N = k) = e^(−λ) λᵏ ÷ k!. With k = ${k}: ${motorDec(e0, 4)} × ${lam}${k === 2 ? "²" : k === 1 ? "" : "⁰"} ÷ ${fact} = ${motorDec(answer, 4)}.`,
  });
}

export function ep03Q04(rng) {
  const freq = rng.pick([0.08, 0.1, 0.12, 0.15, 0.18]);
  const months = rng.pick([3, 4, 6, 8, 9]);
  const lam = ep03R((freq * months) / 12, 4);
  const answer = ep03R(1 - Math.exp(-lam), 4);
  return ep03Q(4, "λ scales with exposure", "numeric", {
    prompt: `Claims are Poisson with a frequency of ${freq} per car-year. A car is insured for ${months} months. What is the chance it makes at least one claim? (4 decimals)`,
    answer, tolerance: 0.0002, unit: "",
    explain: `λ = frequency × exposure = ${freq} × ${months}/12 = ${motorDec(lam, 4)}. P(at least one) = 1 − e^(−λ) = 1 − ${motorDec(Math.exp(-lam), 4)} = ${motorDec(answer, 4)}. Adding independent Poissons adds their λs, so part of a year gets part of the λ.`,
  });
}

export function ep03Q05(rng) {
  const share = rng.pick([0.2, 0.25, 0.3, 0.4, 0.6]);
  const left = ep03R(1 - share, 2);
  const ln = ep03R(Math.log(left), 4);
  const answer = ep03R(-ln, 4);
  return ep03Q(5, "Solving for λ with ln", "numeric", {
    prompt: `For which λ would ${motorPct(share, 0)} of cars make at least one claim in a year? You may use ln ${motorDec(left, 2)} = ${motorDec(ln, 4)}. (4 decimals)`,
    answer, tolerance: 0.0002, unit: "",
    explain: `1 − e^(−λ) = ${motorDec(share, 2)}, so e^(−λ) = ${motorDec(left, 2)}. Take ln of both sides: −λ = ln ${motorDec(left, 2)} = ${motorDec(ln, 4)}, so λ = ${motorDec(answer, 4)}.`,
  });
}

export function ep03Q06(rng) {
  const t = ep03QTable(rng);
  const msq = ep03R(t.mean * t.mean, 4);
  return ep03Q(6, "Variance formula", "spotError", {
    prompt: `An analyst works out the variance of N (0, 1, 2 with chances ${motorDec(t.p0, 2)}, ${motorDec(t.p1, 2)}, ${motorDec(t.p2, 2)}). Select the first line that goes wrong.`,
    lines: [
      { id: "l1", text: `E[N] = 1 × ${motorDec(t.p1, 2)} + 2 × ${motorDec(t.p2, 2)} = ${motorDec(t.mean, 2)}` },
      { id: "l2", text: `E[N²] = 1 × ${motorDec(t.p1, 2)} + 4 × ${motorDec(t.p2, 2)} = ${motorDec(t.ex2, 2)}` },
      { id: "l3", text: `Var(N) = E[N²] − E[N] = ${motorDec(t.ex2, 2)} − ${motorDec(t.mean, 2)} = ${motorDec(t.ex2 - t.mean, 2)}` },
      { id: "l4", text: `SD = √${motorDec(t.ex2 - t.mean, 2)} = ${motorDec(Math.sqrt(t.ex2 - t.mean), 3)}` },
    ],
    answer: "l3",
    explain: `Line c subtracts the mean instead of the mean squared. Var(N) = ${motorDec(t.ex2, 2)} − ${motorDec(t.mean, 2)}² = ${motorDec(t.ex2, 2)} − ${motorDec(msq, 4)} = ${motorDec(t.ex2 - msq, 4)}.`,
  });
}
