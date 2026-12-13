/**
 * lab4.js — Exercise 4, "Draw the Lorenz curve" (skills from episode 10): the
 * playable exercise and its check, five generators with fresh figures.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";
import { lab4Scene1, lab4Decision1, lab4Decision2, lab4Decision3 } from "./lab4_scenes.js";

const lab4Q = (n, concept, format, rest) => ({ id: `lab4-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 10, format, ...rest });
const lab4Qr = (v, p) => Math.round(v * 10 ** p) / 10 ** p;
const lab4QNames = ["North city", "South city", "East town", "West town", "Hill villages", "Coast road"];

/** Four groups with distinct predicted frequencies, exposures and claims. */
function lab4QGroups(rng) {
  const names = rng.shuffle(lab4QNames.slice()).slice(0, 4);
  const preds = rng.shuffle([0.06, 0.08, 0.1, 0.13, 0.17, 0.21]).slice(0, 4).map((p) => lab4Qr(p + rng.int(0, 9) / 1000, 3));
  return names.map((name, i) => {
    const exposure = rng.pick([300, 500, 800, 1000, 1200]);
    return { id: `g${i}`, name, pred: preds[i], exposure, claims: Math.round(exposure * preds[i] * rng.pick([0.9, 1, 1.1])) };
  });
}

export function lab4Q01(rng) {
  const groups = lab4QGroups(rng);
  const sorted = groups.slice().sort((a, b) => a.pred - b.pred);
  return lab4Q(1, "Sorting for a Lorenz curve", "order", {
    prompt: `You are drawing a Lorenz curve. Put the groups in the order the curve walks through them (first at the top). Predicted frequencies: ${groups.map((g) => `${g.name} ${motorDec(g.pred, 3)}`).join(", ")}; actual claims: ${groups.map((g) => `${g.name} ${g.claims}`).join(", ")}.`,
    items: rng.shuffle(groups.map((g) => ({ id: g.id, text: g.name }))), answer: sorted.map((g) => g.id),
    explain: `Sort by the model's predicted frequency, lowest first: ${sorted.map((g) => `${g.name} (${motorDec(g.pred, 3)})`).join(", ")}. The actual claims give the heights, never the order.`,
  });
}

export function lab4Q02(rng) {
  const groups = lab4QGroups(rng).sort((a, b) => a.pred - b.pred);
  const e = groups.reduce((s, g) => s + g.exposure, 0);
  const n = groups.reduce((s, g) => s + g.claims, 0);
  const two = groups[0].claims + groups[1].claims;
  return lab4Q(2, "A point on the Lorenz curve", "numeric", {
    prompt: `The groups are already sorted by predicted frequency, lowest first. What is the running share of claims after the first two groups? (4 decimals)`,
    answer: lab4Qr(two / n, 4), tolerance: 0.00011, unit: "",
    picture: { kind: "table", title: "Sorted groups", header: ["Group", "Car-years", "Claims"], rows: groups.map((g) => [g.name, motorNum(g.exposure), String(g.claims)]) },
    explain: `Claims share = (${groups[0].claims} + ${groups[1].claims}) ÷ ${n} = ${two} ÷ ${n} = ${motorDec(two / n, 4)}. Its partner across is (${motorNum(groups[0].exposure)} + ${motorNum(groups[1].exposure)}) ÷ ${motorNum(e)} = ${motorDec((groups[0].exposure + groups[1].exposure) / e, 4)} of the exposure.`,
  });
}

export function lab4Q03(rng) {
  const x0 = lab4Qr(rng.int(20, 50) / 100, 2);
  const width = lab4Qr(rng.int(10, 30) / 100, 2);
  const left = lab4Qr(x0 * rng.pick([0.55, 0.65, 0.75]), 4);
  const right = lab4Qr(left + width * rng.pick([0.9, 1.1, 1.3]), 4);
  const area = lab4Qr((width * (left + right)) / 2, 4);
  return lab4Q(3, "The trapezium rule", "numeric", {
    prompt: `One straight piece of a Lorenz curve runs from (${motorDec(x0, 2)}, ${motorDec(left, 4)}) to (${motorDec(x0 + width, 2)}, ${motorDec(right, 4)}). What area lies under it? (4 decimals)`,
    answer: area, tolerance: 0.00011, unit: "",
    picture: { kind: "bars", title: "The strip's two heights", max: 1, rows: [
      { label: "Left", value: left, text: motorDec(left, 4), tone: "claims" },
      { label: "Right", value: right, text: motorDec(right, 4), tone: "claims" },
    ] },
    explain: `Width × average height = ${motorDec(width, 2)} × (${motorDec(left, 4)} + ${motorDec(right, 4)}) ÷ 2 = ${motorDec(width, 2)} × ${motorDec((left + right) / 2, 5)} = ${motorDec(area, 4)}.`,
  });
}

export function lab4Q04(rng) {
  const area = lab4Qr(rng.int(3000, 4800) / 10000, 4);
  return lab4Q(4, "From area to Gini", "numeric", {
    prompt: `The area under a model's Lorenz curve is ${motorDec(area, 4)}. What is its Gini? (4 decimals)`,
    answer: lab4Qr(1 - 2 * area, 4), tolerance: 0.00011, unit: "",
    explain: `Gini = 1 − 2 × area = 1 − 2 × ${motorDec(area, 4)} = 1 − ${motorDec(2 * area, 4)} = ${motorDec(1 - 2 * area, 4)}. The diagonal's area is 0.5, which gives a Gini of 0.`,
  });
}

export function lab4Q05(rng) {
  const g1 = lab4Qr(rng.int(14, 22) / 100, 2);
  const g2 = lab4Qr(g1 + rng.int(3, 8) / 100, 2);
  return lab4Q(5, "Comparing Ginis fairly", "choice", {
    prompt: `Model A scores a Gini of ${motorDec(g1, 2)} on last year's training data. Model B scores ${motorDec(g2, 2)} on a different book. What can you conclude?`,
    answer: "nothing",
    options: rng.shuffle([
      { id: "nothing", text: "Nothing yet: score both on the same held-back data", why: "Right: a Gini depends on the data it is measured on, and training data flatters a model." },
      { id: "b", text: "Model B sorts risks better", why: "Not on this evidence: the books differ, so the two numbers are not comparable." },
      { id: "a", text: "Model A is safer because its Gini is lower", why: "Wrong: a lower Gini means coarser sorting, not safety; and the numbers are not comparable." },
    ]),
    explain: "Compare Ginis only on the same data, ideally data the models never saw while fitting.",
  });
}

/** Exercise 4. */
export const lab4Exercise = {
  id: "lab4",
  number: 0,
  title: "Draw the Lorenz curve",
  kicker: "Exercise 4",
  blurb: "Sort the cells, add up the shares, measure the area by trapeziums and read off the Gini.",
  quizHeading: "The check",
  quizLine: "Fresh figures every sitting. Pass mark: 80%.",
  world: "lab",
  background: "#233A2E",
  scenes: [lab4Scene1, lab4Decision1, lab4Decision2, lab4Decision3],
  quiz: [lab4Q01, lab4Q02, lab4Q03, lab4Q04, lab4Q05],
  sheet: { lines: [], terms: [] },
};
