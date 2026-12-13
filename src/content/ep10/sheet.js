/**
 * sheet.js — episode 10's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep10SheetLines = [
  { parts: [{ text: "Pearson residual = " }, { text: "(y − μ) ÷ √μ", tone: "teal" }], note: "Poisson; a miss in standard deviations. Within ±2 is chance." },
  { parts: [{ text: "Deviance residual = sign(y − μ) × " }, { text: "√(2[y ln(y/μ) − (y − μ)])", tone: "plum" }], note: "Squared and added: the deviance." },
  { parts: [{ text: "A/E = " }, { text: "actual ÷ expected", tone: "ember" }], note: "Always 1.00 for factors in the model: check the others." },
  { parts: [{ text: "Dispersion = " }, { text: "Pearson χ² ÷ degrees of freedom", tone: "amber" }], note: "Near 1 for Poisson; well above 1 = overdispersion." },
  { parts: [{ text: "Gini = " }, { text: "1 − 2 × area under the Lorenz curve", tone: "lime" }], note: "Area by trapezia: width × average height." },
  { parts: [{ text: "Judge models on " }, { text: "unseen data", tone: "teal" }], note: "Test set (out-of-sample) and a later year (out-of-time)." },
];

/** The glossary terms on the sheet. */
export const ep10SheetTerms = [
  { term: "Residual", definition: "what is left over: actual minus fitted, raw or scaled (Pearson, deviance)." },
  { term: "A/E", definition: "actual versus expected: actual claims ÷ the model's expected claims for a group." },
  { term: "Lift chart", definition: "actual and predicted by deciles of predicted risk; double lift sorts by new ÷ current." },
  { term: "Gini", definition: "how sharply a model sorts risks: 1 − 2 × the area under its Lorenz curve." },
  { term: "Overfitting", definition: "fitting noise: better on training data, worse on unseen data." },
  { term: "Validation", definition: "scoring a model on data it was not fitted on: out-of-sample or out-of-time." },
];
