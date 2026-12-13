/**
 * questions.js — episode 16's own quiz, questions 1–6: a gradient descent
 * step, scoring a tree split by its drop in deviance, a Shapley value, reading
 * a learning rate from its walk, what a GAM does, and growing a tree in order.
 * Answers are computed from the rounded figures shown.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";

const ep16Q = (n, concept, format, rest) => ({ id: `ep16-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 16, format, ...rest });
const ep16R = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

/** One gradient-descent step on error = λ − f ln λ, rounded as shown. */
export const ep16QStep = (f, lam, rate) => {
  const slope = ep16R(1 - f / lam, 4);
  const move = ep16R(rate * slope, 4);
  return { slope, move, next: ep16R(lam - move, 4) };
};

export function ep16Q01(rng) {
  const n = rng.pick([180, 240, 300, 361, 420]);
  const e = rng.pick([2000, 2500, 3000, 4000]);
  const f = ep16R(n / e, 4);
  const lam = rng.pick([0.2, 0.25, 0.3, 0.35]);
  const rate = rng.pick([0.05, 0.1]);
  const s = ep16QStep(f, lam, rate);
  return ep16Q(1, "One step of gradient descent", "numeric", {
    prompt: `A book has ${n} claims in ${motorNum(e)} car-years, so error = λ − ${motorDec(f, 4)} ln λ, with slope 1 − ${motorDec(f, 4)} ÷ λ. From λ = ${motorDec(lam, 2)}, take one gradient descent step with learning rate ${motorDec(rate, 2)}. What is the new λ? (4 decimals)`,
    answer: s.next, tolerance: 0.00015, unit: "",
    explain: `Slope at ${motorDec(lam, 2)}: 1 − ${motorDec(f, 4)} ÷ ${motorDec(lam, 2)} = ${motorDec(s.slope, 4)}. Move = ${motorDec(rate, 2)} × ${motorDec(s.slope, 4)} = ${motorDec(s.move, 4)}. New λ = ${motorDec(lam, 2)} − ${motorDec(s.move, 4)} = ${motorDec(s.next, 4)}, a step towards the bottom at ${motorDec(f, 4)}.`,
  });
}

export function ep16Q02(rng) {
  const el = rng.pick([1000, 1500, 2000]);
  const er = rng.pick([6000, 8000, 10000]);
  const nl = Math.round(el * rng.pick([0.11, 0.13, 0.15]));
  const nr = Math.round(er * rng.pick([0.05, 0.06, 0.07]));
  const f = (nl + nr) / (el + er);
  const tl = nl * Math.log((nl / el) / f);
  const tr = nr * Math.log((nr / er) / f);
  const drop = ep16R(2 * (tl + tr), 1);
  return ep16Q(2, "Scoring a tree split", "numeric", {
    prompt: "A tree tries one split of a group of drivers. Using Poisson deviance with exposure, by how much does the split lower the deviance? (1 decimal)",
    answer: drop, tolerance: 0.3, unit: "",
    picture: { kind: "table", title: "The split", header: ["Group", "Claims", "Car-years"], rows: [["Yes", nl, motorNum(el)], ["No", nr, motorNum(er)], ["Both", nl + nr, motorNum(el + er)]] },
    explain: `Drop = 2 × [N_L ln(f_L ÷ f) + N_R ln(f_R ÷ f)]. f = ${nl + nr} ÷ ${motorNum(el + er)} = ${motorDec(f, 5)}; f_L = ${motorDec(nl / el, 5)}; f_R = ${motorDec(nr / er, 5)}. ${nl} × ln(${motorDec(nl / el / f, 4)}) = ${motorDec(tl, 2)}; ${nr} × ln(${motorDec(nr / er / f, 4)}) = ${motorDec(tr, 2)}. 2 × (${motorDec(tl, 2)} + ${motorDec(tr, 2)}) = ${motorDec(drop, 1)}.`,
  });
}

export function ep16Q03(rng) {
  const none = rng.pick([90, 100, 110]);
  const a = none + rng.pick([30, 40, 50]);
  const b = none + rng.pick([20, 25, 35]);
  const both = Math.max(a, b) + rng.pick([25, 30, 40]);
  const share = ep16R(((a - none) + (both - b)) / 2, 2);
  return ep16Q(3, "A Shapley value", "numeric", {
    prompt: "A model's average prediction and its predictions when only some variables are known are shown (claims per 1,000 car-years). What is the Shapley value of variable A for this driver?",
    answer: share, tolerance: 0.01, unit: "",
    picture: { kind: "table", title: "What is known", header: ["Known", "Prediction"], rows: [["Nothing", none], ["A only", a], ["B only", b], ["A and B", both]] },
    explain: `A first adds ${a} − ${none} = ${a - none}. A second (after B) adds ${both} − ${b} = ${both - b}. Shapley averages over both orders: (${a - none} + ${both - b}) ÷ 2 = ${motorDec(share, share % 1 ? 1 : 0)}.`,
  });
}

export function ep16Q04(rng) {
  const f = rng.pick([0.08, 0.1, 0.12]);
  const lam = ep16R(f * rng.pick([2.5, 3]), 2);
  const rate = ep16R(f * 2.4, 2);
  const path = [lam];
  for (let k = 0; k < 4; k += 1) path.push(ep16QStep(f, path[k], rate).next);
  return ep16Q(4, "Reading a learning rate from its walk", "choice", {
    prompt: `Gradient descent heads for the bottom of an error curve at λ = ${motorDec(f, 2)}. Starting at ${motorDec(lam, 2)}, its λ goes ${path.slice(1).map((v) => motorDec(v, 4)).join(", ")}. What should change?`,
    answer: "smaller",
    picture: { kind: "line", title: "λ after each step", min: 0, max: ep16R(Math.max(...path) + 0.05, 1), ticks: [0, f, ep16R(Math.max(...path) + 0.05, 1)], places: 2,
      marks: path.map((v, i) => ({ value: v, label: String(i), tone: i === 0 ? "sun" : "model" })) },
    options: rng.shuffle([
      { id: "smaller", text: "Use a smaller learning rate", why: "Right: λ jumps from one side of the bottom to the other. Steps that are too big overshoot; smaller steps settle." },
      { id: "bigger", text: "Use a bigger learning rate", why: "Bigger steps would overshoot even further and swing harder." },
      { id: "more", text: "Keep the rate and take more steps", why: "The walk is swinging, not crawling: more steps keep it swinging instead of settling." },
    ]),
    explain: "A learning rate that is too small crawls; too big overshoots the bottom and swings. The cure for swinging is a smaller rate.",
  });
}

export function ep16Q05(rng) {
  return ep16Q(5, "What a GAM does", "multiSelect", {
    prompt: "Which of these are true of a GAM used for driver age in a frequency model? Select all that apply.",
    options: rng.shuffle([
      { id: "curve", text: "Age gets a smooth fitted curve instead of hand-made bands", why: "True: that is the point of a GAM." },
      { id: "penalty", text: "The fit minimises deviance plus λ × wiggliness", why: "True: the penalty stops the curve from chasing noise." },
      { id: "tiny", text: "With λ near 0 the curve follows the noise in each age", why: "True: nothing stops it bending through every dot." },
      { id: "link", text: "It drops the log link, so factors no longer multiply", why: "False: a GAM keeps the GLM's link; the pieces still add on the log scale." },
      { id: "always", text: "A wigglier curve always predicts next year better", why: "False: past a point, extra wiggles learn this year's luck and predict worse." },
    ]),
    answer: ["curve", "penalty", "tiny"],
    explain: "A GAM is a GLM in which a continuous factor's effect is a smooth curve chosen by minimising deviance + λ × wiggliness. λ is chosen by checking unseen data: too small overfits, too large is too stiff.",
  });
}

export function ep16Q06(rng) {
  const items = [
    { id: "start", text: "Work out claims ÷ car-years for the whole group" },
    { id: "try", text: "Try every two-group split of every factor's levels" },
    { id: "score", text: "Score each split by its drop in deviance" },
    { id: "keep", text: "Split on the best one" },
    { id: "repeat", text: "Repeat the search inside each branch" },
    { id: "stop", text: "Stop before the leaves get too small, checked on unseen data" },
  ];
  return ep16Q(6, "Growing a decision tree", "order", {
    prompt: "Put the steps of growing a frequency tree in order (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Start with one group and its frequency; search every split, score each by the drop in Poisson deviance, keep the best, and repeat inside each branch until further splits would only follow noise.",
  });
}
