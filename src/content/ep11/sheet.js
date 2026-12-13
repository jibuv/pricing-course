/**
 * sheet.js — episode 11's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep11SheetLines = [
  { parts: [{ text: "Interaction column = " }, { text: "dummy A × dummy B", tone: "plum" }], note: "Full interaction of a and b levels: (a − 1)(b − 1) parameters." },
  { parts: [{ text: "Merged band = " }, { text: "(N₁ + N₂) ÷ (E₁ + E₂)", tone: "ember" }], note: "Merge thin bands into neighbours; never average the frequencies." },
  { parts: [{ text: "Hinge: " }, { text: "max(0, x − k)", tone: "lime" }], note: "Lets a curve bend at the knot k; slope b before, b + c after." },
  { parts: [{ text: "Full credibility: " }, { text: "N ≥ (1.645 ÷ 0.05)² ≈ 1,082", tone: "teal" }], note: "From 1.645√N ≤ 0.05N: within 5%, 90% of the time." },
  { parts: [{ text: "Z = √(n ÷ 1,082); " }, { text: "Z × own + (1 − Z) × book", tone: "amber" }], note: "Bühlmann: Z = n ÷ (n + k)." },
  { parts: [{ text: "Ridge λΣβ², lasso " }, { text: "λΣ|β|", tone: "plum" }], note: "Shrink towards relativity 1; lasso can drop a factor; cross-validation picks λ." },
];

/** The glossary terms on the sheet. */
export const ep11SheetTerms = [
  { term: "Interaction", definition: "when one factor's effect depends on another's level; fitted with a product of dummies." },
  { term: "Banding", definition: "grouping a factor's values into ranges that share one relativity." },
  { term: "Aliasing", definition: "a column that can be made exactly from others, so the fit cannot separate them." },
  { term: "Credibility", definition: "the weight Z given to a group's own experience against the whole book." },
  { term: "Regularisation", definition: "a penalty on coefficient size that shrinks relativities towards 1." },
  { term: "Cross-validation", definition: "scoring a model on parts of the data it was not fitted on, to choose settings such as λ." },
];
