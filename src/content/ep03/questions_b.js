/**
 * questions_b.js — episode 3's own finale questions 7–12: a two-group mix and
 * overdispersion, judging a book's counts, the binomial, the Gamma's spread,
 * the log rule and ranking Poisson chances. The list of all twelve is at the end.
 */

import { motorEur, motorDec } from "../shared/motor_format.js";
import { ep03Q, ep03R, ep03Q01, ep03Q02, ep03Q03, ep03Q04, ep03Q05, ep03Q06 } from "./questions.js";

export function ep03Q07(rng) {
  const lo = rng.pick([0.04, 0.05, 0.06, 0.08]);
  const hi = rng.pick([0.2, 0.25, 0.3, 0.4]);
  const mean = ep03R((lo + hi) / 2, 4);
  const ex2 = ep03R((lo + lo * lo + hi + hi * hi) / 2, 4);
  const answer = ep03R(ex2 - mean * mean, 4);
  return ep03Q(7, "Overdispersion from a mix", "numeric", {
    prompt: "Half the drivers in a book are careful and half are risky; within each half, claims are Poisson with the λ shown. What is the variance of one driver's claim count, for a driver picked at random? (4 decimals)",
    answer, tolerance: 0.0003, unit: "",
    picture: { kind: "bars", title: "λ in each half", rows: [
      { label: "Careful", value: lo, text: String(lo), tone: "premium" }, { label: "Risky", value: hi, text: String(hi), tone: "claims" },
    ] },
    explain: `In each half E[N²] = λ + λ²: ${motorDec(lo + lo * lo, 4)} and ${motorDec(hi + hi * hi, 4)}; average ${motorDec(ex2, 4)}. Mean = (${lo} + ${hi}) ÷ 2 = ${motorDec(mean, 4)}. Variance = ${motorDec(ex2, 4)} − ${motorDec(mean, 4)}² = ${motorDec(answer, 4)}, above the mean: overdispersion.`,
  });
}

export function ep03Q08(rng) {
  const mean = rng.pick([0.1, 0.12, 0.14]);
  const ratio = rng.pick([1.3, 1.5, 1.8]);
  const v = ep03R(mean * ratio, 3);
  return ep03Q(8, "Judging overdispersion", "multiSelect", {
    prompt: `A book's claim counts per car-year have mean ${mean} and variance ${v}. Which statements are right? Select all that apply.`,
    options: rng.shuffle([
      { id: "over", text: "The counts are overdispersed", why: `Right: the variance ${v} is above the mean ${mean}.` },
      { id: "phi", text: `A quasi-Poisson would use a dispersion parameter of about ${motorDec(v / mean, 2)}`, why: `Right: φ = variance ÷ mean = ${v} ÷ ${mean} = ${motorDec(v / mean, 2)}.` },
      { id: "nb", text: "A negative binomial could describe these counts", why: "Right: its variance μ + μ²/k is always above its mean." },
      { id: "poisson", text: "A plain Poisson fits, since the mean is small", why: "Wrong: a Poisson needs variance = mean, whatever the size of the mean." },
      { id: "fewer", text: "Drivers in this book are more alike than a Poisson assumes", why: "Wrong: extra variance means drivers differ more, not less." },
    ]),
    answer: ["over", "phi", "nb"],
    explain: "A Poisson has variance equal to its mean. A bigger variance is overdispersion, usually because drivers differ in ways the data does not record. Quasi-Poisson scales the variance by φ; the negative binomial adds μ²/k.",
  });
}

export function ep03Q09(rng) {
  const n = rng.pick([3, 4, 5]);
  const p = rng.pick([0.1, 0.2]);
  const q = ep03R(1 - p, 1);
  const answer = ep03R(n * p * q ** (n - 1), 4);
  return ep03Q(9, "Binomial probability", "numeric", {
    prompt: `${n} cars are insured independently, each with chance ${p} of a claim this year. What is the chance that exactly one of them claims? (4 decimals)`,
    answer, tolerance: 0.0002, unit: "",
    explain: `One particular car claims and the other ${n - 1} do not: ${p} × ${q}^${n - 1} = ${motorDec(p * q ** (n - 1), 4)}. Any of the ${n} cars could be the one, so ${n} × ${motorDec(p * q ** (n - 1), 4)} = ${motorDec(answer, 4)}. This is the binomial with n = ${n}.`,
  });
}

export function ep03Q10(rng) {
  const alpha = rng.pick([1, 2, 4]);
  const cv = ep03R(1 / Math.sqrt(alpha), 3);
  const lowMean = rng.pick([1500, 2000, 2500]);
  const mult = rng.pick([2, 3]);
  const mean = lowMean * mult;
  const answer = Math.round(cv * mean);
  return ep03Q(10, "Gamma: spread grows with the mean", "numeric", {
    prompt: `Repair costs for two groups follow Gamma distributions with the same shape α = ${alpha}. Group A has mean ${motorEur(lowMean)}; group B has ${mult} times that. What is group B's standard deviation, in euros?`,
    answer, tolerance: Math.max(2, Math.round(mean * 0.002)), unit: "",
    picture: { kind: "bars", title: "Mean repair cost", rows: [
      { label: "Group A", value: lowMean, text: motorEur(lowMean), tone: "cost" }, { label: "Group B", value: mean, text: motorEur(mean), tone: "cost" },
    ] },
    explain: `For a Gamma, CV = SD ÷ mean = 1 ÷ √α = 1 ÷ √${alpha} = ${motorDec(cv, 3)}, whatever the mean. Group B's mean is ${motorEur(mean)}, so SD = ${motorDec(cv, 3)} × ${motorEur(mean)} = ${motorEur(answer)}.`,
  });
}

export function ep03Q11(rng) {
  const [a, b] = rng.pick([[2, 3], [2, 7], [3, 5], [4, 5]]);
  const la = ep03R(Math.log(a), 3);
  const lb = ep03R(Math.log(b), 3);
  const sum = ep03R(la + lb, 3);
  return ep03Q(11, "The log rule", "choice", {
    prompt: `ln ${a} = ${motorDec(la, 3)} and ln ${b} = ${motorDec(lb, 3)}. What is ln ${a * b}?`,
    answer: "sum",
    options: rng.shuffle([
      { id: "sum", text: motorDec(sum, 3), why: `Right: ln(${a} × ${b}) = ln ${a} + ln ${b} = ${motorDec(sum, 3)}.` },
      { id: "product", text: motorDec(la * lb, 3), why: "Wrong: that multiplies the logs. Logs of a product add." },
      { id: "plain", text: String(a * b), why: `Wrong: ${a * b} is the product itself, not its natural logarithm.` },
    ]),
    explain: `Because eᵖ × e^q = e^(p+q), ln(a × b) = ln a + ln b. Here ${motorDec(la, 3)} + ${motorDec(lb, 3)} = ${motorDec(sum, 3)}.`,
  });
}

export function ep03Q12(rng) {
  const lam = rng.pick([1.5, 2.5, 3.5]);
  const ps = [0, 1, 2, 3].map((k) => {
    let p = Math.exp(-lam);
    for (let i = 1; i <= k; i += 1) p *= lam / i;
    return { id: `k${k}`, text: `Exactly ${k} claim${k === 1 ? "" : "s"}`, p };
  });
  const answer = [...ps].sort((x, y) => y.p - x.p).map((x) => x.id);
  return ep03Q(12, "Reading the Poisson formula", "order", {
    prompt: `A taxi's claims in a year are Poisson with λ = ${lam}. Order these outcomes from most likely (top) to least likely.`,
    items: rng.shuffle(ps.map(({ id, text }) => ({ id, text }))), answer,
    explain: `Each chance is the one before times λ ÷ k: going from k − 1 to k multiplies by ${lam} ÷ k, so the chances rise while k is below ${lam} and fall after. Values: ${ps.map((x) => `P(${x.id.slice(1)}) = ${motorDec(x.p, 3)}`).join(", ")}.`,
  });
}

/** Episode 3's own questions, in the order the sitting asks them. */
export const ep03QuizGenerators = [
  ep03Q01, ep03Q02, ep03Q03, ep03Q04, ep03Q05, ep03Q06,
  ep03Q07, ep03Q08, ep03Q09, ep03Q10, ep03Q11, ep03Q12,
];
