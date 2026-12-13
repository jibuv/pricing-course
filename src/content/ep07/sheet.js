/**
 * sheet.js — episode 7's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep07SheetLines = [
  { parts: [{ text: "Severity rows: " }, { text: "average claim", tone: "amber" }, { text: ", weight = " }, { text: "number of claims", tone: "ember" }], note: "Only policies with at least one claim." },
  { parts: [{ text: "Variance of an average of n claims = " }, { text: "σ² ÷ n", tone: "plum" }], note: "Four times the claims, half the spread." },
  { parts: [{ text: "Gamma GLM, log link: severity = " }, { text: "base × factors", tone: "teal" }], note: "Relativities multiply, as in frequency." },
  { parts: [{ text: "Mean > median", tone: "lime" }, { text: " for skewed claims" }], note: "Price on the mean: mean × claims = total cost." },
  { parts: [{ text: "Trend first, then " }, { text: "cap: min(x, cap)", tone: "amber" }], note: "Choose the cap near a high percentile." },
  { parts: [{ text: "Excess loading = " }, { text: "total ÷ capped total", tone: "teal" }], note: "Puts the cut back, shared fairly by all." },
];

/** The glossary terms on the sheet. */
export const ep07SheetTerms = [
  { term: "Weights", definition: "how much each row counts in a fit; for severity, its number of claims." },
  { term: "Gamma GLM", definition: "a GLM for positive, right-skewed amounts such as claim sizes." },
  { term: "Median and percentile", definition: "the middle claim; the p-th percentile has p% of claims at or below it." },
  { term: "Large loss", definition: "a rare claim big enough to swing an average on its own." },
  { term: "Excess loading", definition: "total claims ÷ capped claims; multiplies the capped severity." },
  { term: "Limited expected value", definition: "the average claim if every claim is capped at c." },
];
