/**
 * sheet.js — episode 9's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep09SheetLines = [
  { parts: [{ text: "Poisson deviance D = 2Σ[" }, { text: "y ln(y/μ) − (y − μ)", tone: "ember" }, { text: "]" }], note: "Twice the log-likelihood gap to the saturated model (D = 0)." },
  { parts: [{ text: "LR test: " }, { text: "drop in deviance", tone: "amber" }, { text: " vs chi-square cut-off" }], note: "df = parameters added (k − 1 for a factor); 3.84 for 1 df at 5%." },
  { parts: [{ text: "p-value = " }, { text: "how often chance alone", tone: "plum" }, { text: " gives a drop this big" }], note: "Below 0.05: add. Not significant means not yet shown." },
  { parts: [{ text: "AIC = −2 ln L + " }, { text: "2k", tone: "ember" }, { text: "; BIC = −2 ln L + " }, { text: "k ln n", tone: "ember" }], note: "Lower is better; the penalty stops size alone winning." },
  { parts: [{ text: "SE(ln λ) = " }, { text: "1/√N", tone: "teal" }, { text: "; interval e^(β ± 1.96 SE)" }], note: "Built on the log scale, so lopsided; about 1 in 20 miss." },
  { parts: [{ text: "Wald z = " }, { text: "β ÷ SE", tone: "lime" }, { text: "; scaled deviance = D ÷ φ" }], note: "|z| > 1.96: the effect is beyond luck. Divide by φ when overdispersed." },
];

/** The glossary terms on the sheet. */
export const ep09SheetTerms = [
  { term: "Deviance", definition: "twice the log-likelihood gap between a model and the saturated model; smaller fits better." },
  { term: "Saturated model", definition: "a model with one parameter per row, fitting every count exactly (deviance 0)." },
  { term: "Likelihood ratio test", definition: "compares the drop in deviance from added parameters with a chi-square cut-off." },
  { term: "p-value", definition: "how often chance alone would give a result at least this extreme." },
  { term: "AIC and BIC", definition: "−2 ln L plus a penalty per parameter (2, or ln n); lower is better." },
  { term: "Standard error", definition: "the typical size of an estimate's error; 1 ÷ √curvature." },
];
