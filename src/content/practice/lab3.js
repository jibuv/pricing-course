/**
 * lab3.js — Exercise 3, "Test the young-sports factor" (skills from episode
 * 9): the playable exercise and its check, five generators with fresh figures.
 */

import { bibleFigures } from "../bible/figures.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { lab3Scene1, lab3Decision1, lab3Scene2, lab3Decision2 } from "./lab3_scenes.js";

const lab3Q = (n, concept, format, rest) => ({ id: `lab3-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 9, format, ...rest });
const lab3Qr = (v, p) => Math.round(v * 10 ** p) / 10 ** p;
const lab3QCuts = { 1: bibleFigures.ep09.cuts.df1, 2: bibleFigures.ep09.cuts.df2, 3: bibleFigures.ep09.cuts.df3 };
const lab3QLr = bibleFigures.tiny.lr_test.x1;

export function lab3Q01(rng) {
  const y = rng.int(30, 140);
  const mu = lab3Qr(y * rng.pick([0.9, 0.93, 0.95, 1.05, 1.08, 1.12]) + rng.int(0, 99) / 100, 2);
  const yln = lab3Qr(y * Math.log(y / mu), 3);
  const diff = lab3Qr(y - mu, 2);
  const term = lab3Qr(yln - diff, 3);
  return lab3Q(1, "A deviance term by hand", "numeric", {
    prompt: `A cell has y = ${y} actual claims and μ = ${motorNum(mu, 2)} fitted by a Poisson model. What does it add to the deviance, 2 × [y ln(y/μ) − (y − μ)]? (3 decimals)`,
    answer: lab3Qr(2 * term, 3), tolerance: 0.006, unit: "",
    picture: { kind: "bars", title: "Claims in the cell", rows: [
      { label: "Actual y", value: y, text: String(y), tone: "claims" },
      { label: "Fitted μ", value: mu, text: motorNum(mu, 2), tone: "model" },
    ] },
    explain: `y ln(y/μ) = ${y} × ln(${y} ÷ ${motorNum(mu, 2)}) = ${motorDec(yln, 3)}. y − μ = ${motorDec(diff, 2)}. Term: ${motorDec(yln, 3)} − (${motorDec(diff, 2)}) = ${motorDec(term, 3)}; doubled, ${motorDec(2 * term, 3)}. It is never negative.`,
  });
}

export function lab3Q02(rng) {
  const small = lab3Qr(-rng.int(1200, 2400) / 10 - rng.int(0, 99) / 100, 2);
  const gain = lab3Qr(rng.pick([0.4, 1.1, 1.7, 2.3, 2.9, 3.6, 4.4]) + rng.int(0, 9) / 100, 2);
  const big = lab3Qr(small + gain, 2);
  return lab3Q(2, "Drop in deviance from log-likelihoods", "numeric", {
    prompt: `A simpler model has log-likelihood ${motorDec(small, 2)}; adding one factor raises it to ${motorDec(big, 2)}. What is the drop in deviance? (2 decimals)`,
    answer: lab3Qr(2 * (big - small), 2), tolerance: 0.006, unit: "",
    explain: `Drop = 2 × (bigger log-likelihood − simpler log-likelihood) = 2 × (${motorDec(big, 2)} − (${motorDec(small, 2)})) = 2 × ${motorDec(big - small, 2)} = ${motorDec(2 * (big - small), 2)}.`,
  });
}

export function lab3Q03(rng) {
  const df = rng.pick([1, 1, 2, 3]);
  const cut = lab3QCuts[df];
  const drop = lab3Qr(cut * rng.pick([0.45, 0.7, 0.9, 1.15, 1.6, 2.2]), 2);
  const pass = drop > cut;
  return lab3Q(3, "The likelihood ratio test's verdict", "choice", {
    prompt: `Adding a factor with ${df} extra parameter${df > 1 ? "s" : ""} drops the deviance by ${motorDec(drop, 2)}. At the 5% level, what do you conclude?`,
    answer: pass ? "add" : "keep",
    picture: { kind: "line", title: "Chi-square cut-offs at 5%", min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], places: 2,
      marks: [1, 2, 3].map((k) => ({ value: lab3QCuts[k], label: `${k} df`, tone: "wrong" })) },
    options: rng.shuffle([
      { id: "add", text: "The factor earns its place: add it", why: pass ? `Right: ${motorDec(drop, 2)} beats the ${df}-degree cut-off ${motorDec(cut, 2)}.` : `Wrong: ${motorDec(drop, 2)} does not beat ${motorDec(cut, 2)}, the cut-off for ${df} degree${df > 1 ? "s" : ""} of freedom.` },
      { id: "keep", text: "Not shown: keep the simpler model", why: pass ? `Wrong: ${motorDec(drop, 2)} is beyond ${motorDec(cut, 2)}, so luck would rarely give a drop this big.` : `Right: ${motorDec(drop, 2)} is within what luck gives; the cut-off is ${motorDec(cut, 2)}.` },
      { id: "useless", text: "The factor certainly has no effect", why: "Wrong: a test can fail to show an effect; it never proves there is none." },
    ]),
    explain: `Compare the drop with the chi-square cut-off for the number of added parameters: ${df} degree${df > 1 ? "s" : ""} of freedom gives ${motorDec(cut, 2)}.`,
  });
}

export function lab3Q04(rng) {
  const d = lab3Qr(rng.pick([0.6, 0.85, 1.1, 1.3, 1.7]) + rng.int(0, 9) / 100, 2);
  const k = rng.pick([3, 4, 5, 6, 8]);
  return lab3Q(4, "How the drop grows with the book", "numeric", {
    prompt: `On a book the drop in deviance from a new factor is ${motorDec(d, 2)}. A book ${k} times as big has the same frequency in every cell. What drop do you expect there? (2 decimals)`,
    answer: lab3Qr(k * d, 2), tolerance: 0.011, unit: "",
    explain: `Each term y ln(y/μ) − (y − μ) grows ${k} times when y and μ both do, since y ÷ μ stays put. So the drop is ${k} × ${motorDec(d, 2)} = ${motorDec(k * d, 2)}${k * d > lab3QCuts[1] ? `, now beyond ${motorDec(lab3QCuts[1], 2)}` : `, still below ${motorDec(lab3QCuts[1], 2)}`}.`,
  });
}

export function lab3Q05(rng) {
  return lab3Q(5, "What a non-significant test means", "multiSelect", {
    prompt: `On the Tiny Motor Book the young-sports factor drops the deviance by ${motorDec(lab3QLr.deviance_drop, 2)}, p = ${motorDec(lab3QLr.p_value, 2)}. Which statements are fair? Select all that apply.`,
    options: rng.shuffle([
      { id: "luck", text: "Luck alone often gives a drop this big", why: `True: p = ${motorDec(lab3QLr.p_value, 2)} means about ${motorPct(lab3QLr.p_value, 0)} of the time.` },
      { id: "simple", text: "Keep the simpler model for now", why: "True: the extra factor has not earned its place on this evidence." },
      { id: "more", text: "More data could show the effect, if it is real", why: `True: the drop grows in step with the book, while the cut-off stays at ${motorDec(lab3QLr.critical_5pct, 2)}.` },
      { id: "none", text: "Young drivers in sports cars carry no extra risk", why: "False: not shown is not the same as no effect." },
      { id: "worse", text: "The bigger model fits worse than the simpler one", why: "False: adding a factor never raises the deviance; the question is whether it lowers it by more than luck would." },
    ]),
    answer: ["luck", "simple", "more"],
    explain: "A likelihood ratio test below its cut-off means the data cannot tell the effect from luck. Keep the simpler model and gather more evidence.",
  });
}

/** Exercise 3. */
export const lab3Exercise = {
  id: "lab3",
  number: 0,
  title: "Test the young-sports factor",
  kicker: "Exercise 3",
  blurb: "Work out the deviance cell by cell, then run the likelihood ratio test at 1× and 10× the data.",
  quizHeading: "The check",
  quizLine: "Fresh figures every sitting. Pass mark: 80%.",
  world: "lab",
  background: "#233A2E",
  scenes: [lab3Scene1, lab3Decision1, lab3Scene2, lab3Decision2],
  quiz: [lab3Q01, lab3Q02, lab3Q03, lab3Q04, lab3Q05],
  sheet: { lines: [], terms: [] },
};
