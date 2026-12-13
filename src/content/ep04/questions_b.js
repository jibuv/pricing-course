/**
 * questions_b.js — episode 4's finale, questions 8–14: the three parts of a
 * GLM, a design-matrix row, a continuous factor, choosing distribution and
 * link, the variance function, the steps from profile to prediction, and a
 * judgement question about what a relativity is measured from. The list of
 * all fourteen is at the end.
 */

import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { ep04Q01, ep04Q02, ep04Q03, ep04Q04, ep04Q05, ep04Q06, ep04Q07 } from "./questions.js";

const ep04Qb = (n, concept, format, rest) => ({ id: `ep04-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 4, format, ...rest });
const ep04Rb = (v, places) => Math.round(v * 10 ** places) / 10 ** places;

export function ep04Q08(rng) {
  return ep04Qb(8, "The three parts of a GLM", "multiSelect", {
    prompt: "Which of these are the three parts of a generalised linear model? Select all that apply.",
    options: rng.shuffle([
      { id: "dist", text: "A distribution, such as Poisson or Gamma", why: "A part: it says what kind of numbers the answer can be and how they scatter." },
      { id: "lp", text: "A linear predictor η = β0 + β1x1 + …", why: "A part: the sum of coefficients times columns of data." },
      { id: "link", text: "A link function, such as the log link", why: "A part: it joins η to the average μ, e.g. μ = e^η." },
      { id: "sse", text: "The sum of squared errors, made as small as possible", why: "Not a part: that is the least squares rule for a straight line." },
      { id: "ewa", text: "An exposure-weighted average of the cells", why: "Not a part: it is a way to summarise data, not a piece of the model." },
    ]),
    answer: ["dist", "lp", "link"],
    explain: "A GLM = a distribution (Poisson for counts, Gamma for sizes) + a linear predictor η + a link function joining η to the average.",
  });
}

const ep04QAges = ["18-24", "25-39", "40-59", "60+"];
const ep04QLocs = ["metro", "other urban", "rural"];

export function ep04Q09(rng) {
  const age = rng.pick(ep04QAges);
  const loc = rng.pick(ep04QLocs);
  return ep04Qb(9, "A row of the design matrix", "table", {
    prompt: `Base levels: age 25-39 and location other urban. Fill in this policy's dummy columns (1 or 0). The driver is aged ${age} and lives in a ${loc} area.`,
    rows: [
      { id: "a1", label: "Age 18-24?" }, { id: "a3", label: "Age 40-59?" }, { id: "a4", label: "Age 60+?" },
      { id: "l1", label: "Metro?" }, { id: "l3", label: "Rural?" },
    ],
    answer: { a1: age === "18-24" ? 1 : 0, a3: age === "40-59" ? 1 : 0, a4: age === "60+" ? 1 : 0, l1: loc === "metro" ? 1 : 0, l3: loc === "rural" ? 1 : 0 },
    tolerance: 0,
    explain: `Each dummy is 1 only for its own level. A base level (25-39, other urban) has 0 in every column of its factor. Age ${age}: ${age === "25-39" ? "all age columns 0" : `only the ${age} column is 1`}; ${loc}: ${loc === "other urban" ? "both location columns 0" : `only the ${loc} column is 1`}.`,
  });
}

export function ep04Q10(rng) {
  const beta = rng.pick([-0.04, -0.06, -0.08, 0.03, 0.05]);
  const years = rng.pick([2, 3, 5]);
  const per = ep04Rb(Math.exp(beta), 3);
  const answer = ep04Rb(per ** years, 3);
  return ep04Qb(10, "A continuous factor on the log scale", "numeric", {
    prompt: `Vehicle age enters a log-link frequency model as a number of years with β = ${motorNum(beta, 2)}, so each extra year multiplies frequency by e^${motorNum(beta, 2)} = ${motorDec(per, 3)}. By what factor does frequency change over ${years} extra years? (3 decimals)`,
    answer, tolerance: 0.0015, unit: "",
    picture: { kind: "line", title: "Years of extra vehicle age", min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6], places: 0, marks: [{ value: 0, label: "start" }, { value: years, label: "now", tone: "claims" }] },
    explain: `Each year multiplies by ${motorDec(per, 3)}, so ${years} years multiply by ${motorDec(per, 3)}^${years} = ${motorDec(answer, 3)} (the same as e^(${motorNum(beta, 2)} × ${years}), apart from rounding).`,
  });
}

const ep04Targets = [
  { what: "the number of claims each policy makes in a year", answer: "pois" },
  { what: "the average cost of a claim", answer: "gamma" },
  { what: "the probability that a damaged car is beyond repair", answer: "logit" },
];

export function ep04Q11(rng) {
  const t = rng.pick(ep04Targets);
  const why = {
    pois: "Poisson with a log link: whole-number counts, mostly 0, and a positive average built by multiplying.",
    gamma: "Gamma with a log link: positive amounts whose spread grows with the average, priced by multiplying.",
    logit: "Binomial with a logit link: the average is a probability, which must stay between 0 and 1.",
    normal: "Normal with an identity link is least squares: it can predict negative values and assumes one spread everywhere.",
  };
  return ep04Qb(11, "Choosing distribution and link", "choice", {
    prompt: `You want to model ${t.what}. Which distribution and link suit it best?`,
    answer: t.answer,
    options: rng.shuffle([
      { id: "pois", text: "Poisson, log link", why: (t.answer === "pois" ? "Right: " : "Not here: ") + why.pois },
      { id: "gamma", text: "Gamma, log link", why: (t.answer === "gamma" ? "Right: " : "Not here: ") + why.gamma },
      { id: "logit", text: "Binomial, logit link", why: (t.answer === "logit" ? "Right: " : "Not here: ") + why.logit },
      { id: "normal", text: "Normal, identity link", why: `Wrong: ${why.normal}` },
    ]),
    explain: "Match the distribution to the kind of number (counts, positive amounts, probabilities) and the link to the range the average must stay in.",
  });
}

export function ep04Q12(rng) {
  const phi = rng.pick([0.25, 0.36, 0.49, 0.64]);
  const mu = rng.pick([1500, 2000, 2500, 3000, 4000]);
  const sd = ep04Rb(Math.sqrt(phi) * mu, 0);
  return ep04Qb(12, "The variance function", "numeric", {
    prompt: `Claim sizes are modelled with a Gamma distribution, so Var = φV(μ) with V(μ) = μ² and φ = ${motorDec(phi, 2)}. For a group with average claim ${motorEur(mu)}, what is the standard deviation, in euros?`,
    answer: sd, tolerance: 1, unit: "",
    explain: `Var = ${motorDec(phi, 2)} × ${motorNum(mu)}² = ${motorNum(phi * mu * mu)}. Standard deviation = √${motorNum(phi * mu * mu)} = ${motorEur(sd)}, which is √${motorDec(phi, 2)} = ${motorDec(Math.sqrt(phi), 1)} times the average. Double the average and the spread doubles.`,
  });
}

export function ep04Q13(rng) {
  const items = [
    { id: "row", text: "Write the policy's row: 1 for the intercept, then its 0/1 dummies" },
    { id: "sum", text: "Add up the coefficients wherever the row has a 1, giving η" },
    { id: "exp", text: "Raise e to η" },
    { id: "read", text: "Read the result as the predicted frequency: base × relativities" },
  ];
  return ep04Qb(13, "From a policy to a prediction", "order", {
    prompt: "Put the steps in order, from a policy's details to its predicted frequency under a log-link GLM (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Row of dummies → η as a sum of coefficients → e^η → a product of the base rate and the relativities that apply.",
  });
}

export function ep04Q14(rng) {
  const rel = rng.pick([1.08, 1.12, 1.19, 1.24]);
  return ep04Qb(14, "What a relativity is measured from", "choice", {
    prompt: `A report says: "SUV relativity ${motorDec(rel, 2)}." A manager asks whether SUVs cost ${motorNum((rel - 1) * 100, 0)}% more. What must you check first?`,
    answer: "base",
    options: rng.shuffle([
      { id: "base", text: "Which body type is the base level", why: `Right: a relativity compares with the base level. ${motorNum((rel - 1) * 100, 0)}% more than sedans is not ${motorNum((rel - 1) * 100, 0)}% more than the average car.` },
      { id: "count", text: "How many coefficients the model has", why: "Not the first thing: the count does not change what this relativity is compared with." },
      { id: "sum", text: "Whether the coefficients add up to zero", why: "Coefficients need not add up to anything; each one compares its level with the base." },
    ]),
    explain: "Every relativity is relative to its factor's base level, all other factors held the same. Always say what the base is.",
  });
}

/** Episode 4's own questions, in the order the sitting asks them. */
export const ep04QuizGenerators = [
  ep04Q01, ep04Q02, ep04Q03, ep04Q04, ep04Q05, ep04Q06, ep04Q07,
  ep04Q08, ep04Q09, ep04Q10, ep04Q11, ep04Q12, ep04Q13, ep04Q14,
];
