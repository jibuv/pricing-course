/**
 * sheet.js — episode 12's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep12SheetLines = [
  { parts: [{ text: "Thin data: " }, { text: "few claims per level", tone: "ember" }, { text: ", ranges wider than the effects" }], note: "Count claims, not policies. Full credibility needs about 1,082." },
  { parts: [{ text: "ln(expected injury) = " }, { text: "ln(property-damage prediction)", tone: "teal" }, { text: " + β0" }], note: "Borrowing strength: e^β0 = injury claims ÷ property-damage claims." },
  { parts: [{ text: "Adjustment = " }, { text: "Z", tone: "amber" }, { text: " × A/E + (1 − Z)" }, { text: ", Z = √(n ÷ 1,082)", tone: "amber" }], note: "Blended relativity = borrowed relativity × adjustment." },
  { parts: [{ text: "Large-loss load = " }, { text: "excess above the cap", tone: "plum" }, { text: " ÷ exposure" }], note: "Attritional part + load = the whole cost; the cap only splits it." },
  { parts: [{ text: "Pareto: P(X > x) = " }, { text: "(θ ÷ x)^α", tone: "lime" }], note: "Mean excess over θ = θ ÷ (α − 1), for α above 1. One claim can dominate." },
  { parts: [{ text: "Pool", tone: "teal" }, { text: " years, companies, industry (India: IIB); " }, { text: "shrink", tone: "ember" }, { text: " thin coefficients" }], note: "Constant × property damage is honest when the thin data cannot prove a different shape." },
];

/** The glossary terms on the sheet. */
export const ep12SheetTerms = [
  { term: "Thin data", definition: "too few claims to measure each effect reliably: few claims per level, ranges wider than the effects." },
  { term: "Borrowing strength", definition: "steadying a thin estimate with a related, data-rich one, e.g. injury modelled as a ratio of property damage." },
  { term: "Attritional", definition: "the everyday part of claims cost: every claim cut at the cap." },
  { term: "Large-loss load", definition: "the cost above the cap shared over all exposure: excess ÷ car-years." },
  { term: "Pareto", definition: "a heavy-tailed distribution for large claims: P(X > x) = (θ ÷ x)^α for x from θ." },
  { term: "Mean excess", definition: "the average amount by which claims above a threshold exceed it; θ ÷ (α − 1) for a Pareto over θ." },
];
