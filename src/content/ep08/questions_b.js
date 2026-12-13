/**
 * questions_b.js — episode 8's finale, questions 8–12: reading e^β (spot the
 * error), own-damage severity put back together (table), the order of the
 * steps, what ROC, AUC and calibration tell you, and a judgement question.
 * The list of all twelve is at the end.
 */

import { motorEur, motorDec, motorPct } from "../shared/motor_format.js";
import { ep08Q01, ep08Q02, ep08Q03, ep08Q04, ep08Q05, ep08Q06, ep08Q07 } from "./questions.js";

const ep08Qb = (n, concept, format, rest) => ({ id: `ep08-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 8, format, ...rest });
const ep08Rb = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep08Q08(rng) {
  const beta = rng.pick([0.7, 0.8, 1.1]);
  const or = ep08Rb(Math.exp(beta), 2);
  const p0 = rng.pick([0.2, 0.3, 0.4]);
  return ep08Qb(8, "Reading e^β in logistic regression", "spotError", {
    prompt: "An analyst explains a write-off model to a manager. Select the first line that goes wrong.",
    lines: [
      { id: "l1", text: `The coefficient for cars 8 years or older is β = ${motorDec(beta, 1)}.` },
      { id: "l2", text: `So e^β = e^${motorDec(beta, 1)} = ${motorDec(or, 2)}.` },
      { id: "l3", text: `So an old car is ${motorDec(or, 2)} times as likely to be written off.` },
      { id: "l4", text: `A base car with p = ${motorDec(p0, 1)} becomes p = ${motorDec(p0 * or, 2)} when old.` },
    ],
    answer: "l3",
    explain: `e^β = ${motorDec(or, 2)} is an odds ratio: it multiplies the odds p ÷ (1 − p), not the probability. For p = ${motorDec(p0, 1)}: odds ${motorDec(p0 / (1 - p0), 4)} × ${motorDec(or, 2)} = ${motorDec((p0 / (1 - p0)) * or, 4)}, so p = ${motorDec(((p0 / (1 - p0)) * or) / (1 + (p0 / (1 - p0)) * or), 3)}, not ${motorDec(p0 * or, 2)}.`,
  });
}

export function ep08Q09(rng) {
  const value = rng.pick([10000, 15000, 20000, 25000, 30000]);
  const p = rng.pick([0.03, 0.04, 0.05, 0.06, 0.08]);
  const partial = rng.int(22, 40) * 100;
  const tl = Math.round(value * 0.8);
  const tlPart = Math.round(p * tl);
  const partPart = Math.round((1 - p) * partial);
  return ep08Qb(9, "Own-damage severity from its pieces", "table", {
    prompt: `A car worth ${motorEur(value)} has a write-off probability of ${motorDec(p, 2)} per own-damage claim; salvage is 20% of value; its average repair is ${motorEur(partial)}. Fill in each line, in whole euros.`,
    rows: [
      { id: "tl", label: "Write-off cost (value − salvage)" }, { id: "tlp", label: "P × write-off cost" },
      { id: "pp", label: "(1 − P) × average repair" }, { id: "sev", label: "Own-damage severity" },
    ],
    answer: { tl, tlp: tlPart, pp: partPart, sev: tlPart + partPart }, tolerance: 1,
    explain: `Write-off cost = ${motorEur(value)} − 0.20 × ${motorEur(value)} = ${motorEur(tl)}. ${motorDec(p, 2)} × ${motorEur(tl)} = ${motorEur(tlPart)}. ${motorDec(1 - p, 2)} × ${motorEur(partial)} = ${motorEur(partPart)}. Severity = ${motorEur(tlPart)} + ${motorEur(partPart)} = ${motorEur(tlPart + partPart)}.`,
  });
}

export function ep08Q10(rng) {
  const items = [
    { id: "eta", text: "Add the car's coefficients to get η" },
    { id: "p", text: "Turn η into P with 1 ÷ (1 + e^−η)" },
    { id: "tl", text: "Work out the write-off cost: value minus salvage" },
    { id: "mix", text: "Weight write-off cost by P and average repair by 1 − P" },
    { id: "add", text: "Add the two parts to get the own-damage severity" },
  ];
  return ep08Qb(10, "Recombining own damage", "order", {
    prompt: "Put the steps for one car's own-damage severity in order (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "η first (the linear predictor), then P from the logistic function, then the cost of each outcome, then the weighted average of the two outcomes.",
  });
}

export function ep08Q11(rng) {
  const auc = rng.pick([0.62, 0.66, 0.71, 0.75]);
  const pred = rng.pick([0.08, 0.1, 0.12]);
  const act = ep08Rb(pred * rng.pick([1.6, 1.8, 2]), 2);
  return ep08Qb(11, "ROC, AUC and calibration", "multiSelect", {
    prompt: `A write-off model has AUC ${motorDec(auc, 2)}. In its riskiest group of claims it predicts ${motorPct(pred, 0)} write-offs; ${motorPct(act, 0)} happen. Select every true statement.`,
    picture: { kind: "bars", title: "Riskiest group", rows: [
      { label: "Predicted", value: pred, text: motorPct(pred, 0), tone: "model" },
      { label: "Actual", value: act, text: motorPct(act, 0), tone: "rose" },
    ] },
    options: rng.shuffle([
      { id: "rank", text: "It ranks claims better than guessing", why: `True: guessing gives an AUC of 0.5; ${motorDec(auc, 2)} is above it.` },
      { id: "low", text: "It under-predicts write-offs in its riskiest group", why: `True: ${motorPct(pred, 0)} predicted against ${motorPct(act, 0)} actual.` },
      { id: "auc-fix", text: "A higher AUC would prove its probabilities are the right size", why: "False: the AUC only uses the order of the predictions. Doubling every P leaves it unchanged." },
      { id: "perfect", text: "An AUC of 1 would mean every write-off was ranked above every repair", why: "True: that is what a perfect AUC means." },
    ]),
    answer: ["rank", "low", "perfect"],
    explain: "The AUC measures order: the chance a random write-off gets a higher P than a random repair. Calibration measures level: predicted against actual rates, group by group. A pricing model needs both.",
  });
}

export function ep08Q12(rng) {
  const p = rng.pick([0.04, 0.06, 0.09]);
  return ep08Qb(12, "What else would you need to know?", "choice", {
    prompt: `A logistic regression gives a customer's car a write-off probability of ${motorDec(p, 2)} per own-damage claim. To work out the average cost of that car's own-damage claim, what else do you need?`,
    answer: "value",
    options: rng.shuffle([
      { id: "value", text: "The car's value, the salvage share and its average repair cost", why: "Right: severity = P × (value − salvage) + (1 − P) × average repair." },
      { id: "auc", text: "The model's AUC", why: "The AUC says how well the model ranks claims; it does not enter the cost of one claim." },
      { id: "odds", text: "The odds ratio of each rating factor", why: "They were already used to get P. The cost needs the money side: value, salvage and repairs." },
    ]),
    explain: "A probability alone is not a cost. Own-damage severity weights the cost of each outcome (write-off or repair) by its probability.",
  });
}

/** Episode 8's finale, in the order the sitting asks it. */
export const ep08QuizGenerators = [
  ep08Q01, ep08Q02, ep08Q03, ep08Q04, ep08Q05, ep08Q06, ep08Q07, ep08Q08, ep08Q09, ep08Q10, ep08Q11, ep08Q12,
];
