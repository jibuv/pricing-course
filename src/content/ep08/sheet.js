/**
 * sheet.js — episode 8's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep08SheetLines = [
  { parts: [{ text: "Pure premium = " }, { text: "Σ over perils", tone: "teal" }, { text: " of frequency × severity" }], note: "Repair, write-off, property, injury: each modelled on its own." },
  { parts: [{ text: "IDV = listed price × (1 − " }, { text: "depreciation by age", tone: "amber" }, { text: ")" }], note: "India: 5%, 15%, 20%, 30%, 40%, 50% up to 5 years." },
  { parts: [{ text: "Constructive total loss: repair > " }, { text: "75% of IDV", tone: "ember" }], note: "Same bill, older car: written off. Salvage (20% here) comes back." },
  { parts: [{ text: "odds = p ÷ (1 − p);  " }, { text: "ln(odds) = η", tone: "plum" }], note: "Logistic regression: Bernoulli response, logit link." },
  { parts: [{ text: "p = 1 ÷ (1 + e^−η); " }, { text: "e^β is an odds ratio", tone: "ember" }], note: "It multiplies the odds, not p: never \"times as likely\"." },
  { parts: [{ text: "Severity = P × (value − salvage) + " }, { text: "(1 − P) × average repair", tone: "lime" }], note: "Check P with ROC/AUC (order) and calibration (level)." },
];

/** The glossary terms on the sheet. */
export const ep08SheetTerms = [
  { term: "Peril", definition: "the kind of event behind a claim, e.g. a repair, a write-off, property damage or bodily injury." },
  { term: "Constructive total loss", definition: "a repairable car treated as written off because the repair would cost too much (India: over 75% of IDV)." },
  { term: "Salvage", definition: "what the insurer recovers by selling a written-off car." },
  { term: "Odds ratio", definition: "e^β in logistic regression: the factor that multiplies the odds p ÷ (1 − p)." },
  { term: "AUC", definition: "area under the ROC curve: the chance a random write-off gets a higher P than a random repair." },
  { term: "Calibration", definition: "whether predicted probabilities match actual rates, group by group." },
];
