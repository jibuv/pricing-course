/**
 * sheet.js — episode 13's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep13SheetLines = [
  { parts: [{ text: "Pure premium relativity = " }, { text: "frequency rel.", tone: "ember" }, { text: " × " }, { text: "severity rel.", tone: "amber" }], note: "With log links; on the log scale the coefficients add." },
  { parts: [{ text: "A factor missing from one model counts as " }, { text: "× 1", tone: "lime" }, { text: " there" }], note: "On the log scale it adds 0." },
  { parts: [{ text: "Pure premium = " }, { text: "Σ over perils", tone: "plum" }, { text: " of frequency × severity" }], note: "Multiply within each peril, then add the perils." },
  { parts: [{ text: "S = X1 + … + XN: " }, { text: "E[S] = λμ", tone: "teal" }, { text: ", " }, { text: "Var[S] = λ(μ² + σ²)", tone: "ember" }], note: "Compound Poisson: a Poisson number of random claims." },
  { parts: [{ text: "Chance of a year with no claim: " }, { text: "e^(−λ)", tone: "teal" }], note: "The lump at zero in every policy's yearly cost." },
  { parts: [{ text: "Tweedie: variance = φμ^p, " }, { text: "1 < p < 2", tone: "plum" }, { text: ", usually 1.5–1.7" }], note: "Choose p by profile likelihood: fit at each p, keep the best." },
];

/** The glossary terms on the sheet. */
export const ep13SheetTerms = [
  { term: "Compound Poisson", definition: "a total made of a Poisson number of independent amounts, S = X1 + … + XN." },
  { term: "Tweedie", definition: "a family of distributions with variance φμ^p; for 1 < p < 2, a compound Poisson count of Gamma claims." },
  { term: "Variance power", definition: "p in φμ^p: 1 is Poisson, 2 is Gamma; double the mean and the variance is multiplied by 2^p." },
  { term: "Profile likelihood", definition: "choosing p by fitting the model at each p and keeping the one with the highest likelihood." },
  { term: "Lump at zero", definition: "the share of policies costing exactly nothing in a year, about e^(−λ)." },
  { term: "Pure premium relativity", definition: "frequency relativity × severity relativity for the same level." },
];
