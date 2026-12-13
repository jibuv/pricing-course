/**
 * questions_b.js — episode 17's own quiz, questions 7–12: a no-claim bonus
 * counted twice, choosing between models on test data, spotting leaking
 * variables, selection bias in a booked book, a forgotten off-balance, and
 * naming the trap from its symptom. The list of all twelve is at the end.
 */

import { motorNum, motorDec, motorPct, motorEur } from "../shared/motor_format.js";
import { ep17Q, ep17Qr, ep17Q01, ep17Q02, ep17Q03, ep17Q04, ep17Q05, ep17Q06 } from "./questions.js";

export function ep17Q07(rng) {
  const f = rng.pick([1.2, 1.25, 1.3, 1.4, 1.5]);
  const d = rng.pick([0.1, 0.15, 0.2, 0.25, 0.3]);
  const answer = ep17Qr(f / (1 - d), 3);
  return ep17Q(7, "A no-claim bonus counted twice", "numeric", {
    prompt: `A frequency model includes last year's claims: a driver who claimed is × ${motorDec(f, 2)}. The tariff then gives claim-free drivers a ${motorPct(d, 0)} no-claim discount. Otherwise alike, how many times the claim-free driver's premium does the claimer pay? (3 decimals)`,
    answer, tolerance: 0.0015, unit: " times",
    explain: `Claimer: × ${motorDec(f, 2)} and no discount. Claim-free: × 1 and × ${motorDec(1 - d, 2)}. Ratio ${motorDec(f, 2)} ÷ ${motorDec(1 - d, 2)} = ${motorDec(answer, 3)}, against ${motorDec(f, 2)} in the data: past claims counted twice. Let one tool carry past claims, not both.`,
  });
}

export function ep17Q08(rng) {
  const base = rng.pick([12000, 13000, 14000]);
  const testBase = rng.pick([3200, 3300, 3400]);
  const drop1 = rng.pick([110, 130, 150]);
  const drop2 = rng.pick([18, 22, 26]);
  const gain = rng.pick([9, 11, 13]);
  const worse = rng.pick([5, 7, 9]);
  const m = {
    a: { params: 4, train: base, test: testBase },
    b: { params: 11, train: base - drop1, test: testBase - gain },
    c: { params: 24, train: base - drop1 - drop2, test: testBase - gain + worse },
  };
  return ep17Q(8, "Choosing on unseen data", "choice", {
    prompt: "Three frequency models were fitted on training policies and scored on test policies the fit never saw. Which should go into the tariff?",
    picture: { kind: "table", title: "Deviance (lower is better)", header: ["Model", "Parameters", "Training", "Test"],
      rows: ["a", "b", "c"].map((k) => [`Model ${k.toUpperCase()}`, String(m[k].params), motorNum(m[k].train), motorNum(m[k].test)]) },
    answer: "b",
    options: rng.shuffle([
      { id: "b", text: "Model B: lowest test deviance", why: "Right: on policies it never saw, B predicts best. C's extra training gain did not carry over." },
      { id: "c", text: "Model C: lowest training deviance", why: "Training deviance always falls as parameters are added, even for meaningless ones. C is worse than B on the test policies: overfitting." },
      { id: "a", text: "Model A: fewest parameters", why: "Simplicity matters, but A is clearly worse than B on the test policies too: it misses real effects." },
    ]),
    explain: `Judge models on data they were not fitted to. C's training deviance is ${drop2} below B's, yet its test deviance is ${worse} above: it learned the training policies' noise.`,
  });
}

const ep17QVars = [
  { id: "shop", text: "Whether a repair shop was used during the policy year", leak: true, why: "Known only after a claim: leakage." },
  { id: "notes", text: "Words in the claim handler's notes", leak: true, why: "Written after a claim is reported: leakage." },
  { id: "police", text: "Whether a police report was filed during the year", leak: true, why: "Filed after an accident: leakage." },
  { id: "ncbnow", text: "NCB level refreshed at the year's end", leak: true, why: "Updated after the year's claims are known: leakage, unless the level at the start is used." },
  { id: "age", text: "Driver age at the start of the policy", leak: false, why: "On the proposal form: known at quote time." },
  { id: "value", text: "Vehicle value declared at purchase", leak: false, why: "Declared before cover starts: known at quote time." },
  { id: "past", text: "Claims in the three years before the quote", leak: false, why: "Past claims are history at quote time: allowed (watch for double counting with an NCB)." },
  { id: "postcode", text: "Postcode of the insured address", leak: false, why: "Given at quote time." },
];

export function ep17Q09(rng) {
  const leaks = rng.shuffle(ep17QVars.filter((v) => v.leak)).slice(0, rng.pick([1, 2]));
  const safe = rng.shuffle(ep17QVars.filter((v) => !v.leak)).slice(0, 5 - leaks.length);
  const options = rng.shuffle([...leaks, ...safe]).map((v) => ({ id: v.id, text: v.text, why: v.why }));
  return ep17Q(9, "Spotting leakage", "multiSelect", {
    prompt: "A team builds a claim frequency model to price new business. Which of these variables would leak information the insurer cannot have at quote time? Select all that apply.",
    options, answer: leaks.map((v) => v.id),
    explain: "Ask of every variable: when does its value become known? Anything recorded or updated after a claim (repair records, claim notes, police reports, a refreshed status) leaks the answer into the model: it scores superbly on history and fails at quote time.",
  });
}

export function ep17Q10(rng) {
  const careful = rng.pick([500, 600, 700]);
  const risky = 1000 - careful;
  const fc = rng.pick([0.06, 0.08, 0.1]);
  const fr = rng.pick([0.2, 0.25, 0.3]);
  const ac = rng.pick([0.2, 0.25, 0.3]);
  const ar = rng.pick([0.6, 0.7, 0.8]);
  const bc = Math.round(careful * ac);
  const br = Math.round(risky * ar);
  const claims = ep17Qr(bc * fc + br * fr, 1);
  const answer = ep17Qr(claims / (bc + br), 4);
  const all = ep17Qr((careful * fc + risky * fr) / 1000, 4);
  return ep17Q(10, "Selection bias in the book", "numeric", {
    prompt: `Of 1,000 quotes, ${careful} come from careful drivers (${motorDec(fc, 2)} claims a year) and ${risky} from risky ones (${motorDec(fr, 2)}). ${motorPct(ac, 0)} of careful and ${motorPct(ar, 0)} of risky drivers accept. What frequency will the insurer's own book show? (4 decimals)`,
    answer, tolerance: 0.00006, unit: "",
    picture: { kind: "bars", title: "Quotes and acceptances", rows: [
      { label: "Careful, quoted", value: careful, text: motorNum(careful), tone: "exposure" },
      { label: "Careful, booked", value: bc, text: motorNum(bc), tone: "exposure" },
      { label: "Risky, quoted", value: risky, text: motorNum(risky), tone: "claims" },
      { label: "Risky, booked", value: br, text: motorNum(br), tone: "claims" },
    ] },
    explain: `Booked: ${bc} careful and ${br} risky. Claims: ${bc} × ${motorDec(fc, 2)} + ${br} × ${motorDec(fr, 2)} = ${motorDec(claims, 1)}; ÷ ${bc + br} = ${motorDec(answer, 4)}. Everyone who asked averages ${motorDec(all, 4)}. The book describes those who said yes: selection bias.`,
  });
}

export function ep17Q11(rng) {
  const base = rng.pick([250, 300, 400]);
  const i0 = rng.pick([1000000, 1200000, 1500000]);
  const rise = rng.pick([0.06, 0.08, 0.1, 0.12]);
  const i1 = ep17Qr(i0 * (1 + rise), 0);
  const k = ep17Qr(i0 / i1, 4);
  const inverted = rng.next() < 0.5;
  const lines = [
    { id: "l1", text: `Old tariff, base ${motorEur(base)}: book income ${motorEur(i0)}` },
    { id: "l2", text: `New relativities on the old base: income ${motorEur(i1)}` },
    inverted
      ? { id: "l3", text: `Off-balance factor: ${motorEur(i1)} ÷ ${motorEur(i0)} = ${motorDec(i1 / i0, 4)}` }
      : { id: "l3", text: `Off-balance factor: ${motorEur(i0)} ÷ ${motorEur(i1)} = ${motorDec(k, 4)}` },
    inverted
      ? { id: "l4", text: `New base: ${motorEur(base)} × ${motorDec(i1 / i0, 4)} = ${motorEur(base * i1 / i0, 2)}` }
      : { id: "l4", text: `New base: ${motorEur(base)} ÷ ${motorDec(k, 4)} = ${motorEur(base / k, 2)}` },
  ];
  return ep17Q(11, "Applying the off-balance", "spotError", {
    prompt: "New relativities are going into the tariff with no change in overall rate level intended. Select the first line that goes wrong.",
    lines, answer: inverted ? "l3" : "l4",
    explain: `Income must stay at ${motorEur(i0)}, so the base is scaled by old income ÷ new income = ${motorDec(k, 4)}: new base ${motorEur(base)} × ${motorDec(k, 4)} = ${motorEur(ep17Qr(base * k, 2), 2)}. ${inverted ? "Line c turns the ratio upside down, which would add the hidden rise twice." : "Line d divides by the factor, raising the base instead of lowering it."}`,
  });
}

const ep17QTraps = {
  join: "Zero-claim rows lost in a join",
  leak: "Leakage",
  overfit: "Overfitting",
  odds: "An odds ratio read as a relativity",
  offbal: "A forgotten off-balance",
  ncb: "No-claim bonus counted twice",
};

export function ep17Q12(rng) {
  const key = rng.pick(Object.keys(ep17QTraps));
  const f = rng.pick([1.04, 1.12, 1.21]);
  const g = rng.pick([0.91, 0.93, 0.95]);
  const symptoms = {
    join: `A book's frequency comes out at ${motorDec(f, 2)} claims per car-year.`,
    leak: `A model scores Gini ${motorDec(g, 2)} on training and on test data, but predicts a tenth of the claims when used on new quotes.`,
    overfit: `A new factor cuts training deviance by ${rng.pick([15, 20, 25])} but raises test deviance by ${rng.pick([5, 8, 11])}.`,
    odds: `A pricing sheet gives a car a total-loss probability of 0.6 × e^β = ${motorDec(0.6 * rng.pick([1.8, 2.2]), 2)}.`,
    offbal: `New relativities go in on the old base; the book's income rises ${rng.pick([6, 9, 12])}% though the memo says no rate change.`,
    ncb: `The model gives claimers × 1.3 and the tariff also gives claim-free drivers 20% off: claimers pay ${motorDec(1.3 / 0.8, 3)} times as much.`,
  };
  const others = rng.shuffle(Object.keys(ep17QTraps).filter((k) => k !== key)).slice(0, 3);
  const why = {
    join: "Shows as a frequency far too high, often above 1 per car-year: the exposure of claim-free policies went missing.",
    leak: "Shows as near-perfect scores, on test data too, that collapse at quote time: a variable known only after a claim.",
    overfit: "Shows as gains on training data that turn into losses on unseen data.",
    odds: "Shows as probabilities multiplied by e^β from a logistic model, which can even pass 1.",
    offbal: "Shows as income moving when only relativities changed.",
    ncb: "Shows as a claimer/claim-free ratio above what the data support, because past claims sit in both the model and the bonus.",
  };
  return ep17Q(12, "Naming the trap from its symptom", "choice", {
    prompt: `${symptoms[key]} Which trap is this?`,
    answer: key,
    options: rng.shuffle([key, ...others]).map((k) => ({ id: k, text: ep17QTraps[k], why: why[k] })),
    explain: `${ep17QTraps[key]}. ${why[key]}`,
  });
}

/** Episode 17's own questions, in the order the sitting asks them. */
export const ep17QuizGenerators = [
  ep17Q01, ep17Q02, ep17Q03, ep17Q04, ep17Q05, ep17Q06,
  ep17Q07, ep17Q08, ep17Q09, ep17Q10, ep17Q11, ep17Q12,
];
