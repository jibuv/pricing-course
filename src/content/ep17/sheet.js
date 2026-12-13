/**
 * sheet.js — episode 17's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep17SheetLines = [
  { parts: [{ text: "After every join: " }, { text: "policies and exposure unchanged", tone: "teal" }], note: "An inner join drops every claim-free policy." },
  { parts: [{ text: "Exposure enters as an " }, { text: "offset", tone: "teal" }, { text: ", coefficient fixed at 1" }], note: "Never as an ordinary variable." },
  { parts: [{ text: "Add tops and bottoms; " }, { text: "fit factors together", tone: "plum" }], note: "Averaged ratios and multiplied one-way tables both mislead." },
  { parts: [{ text: "Trend to the " }, { text: "middle of the future accidents", tone: "amber" }, { text: "; rebase with the " }, { text: "off-balance", tone: "amber" }], note: "Old costs undercharge; new relativities on an old base raise the rate level." },
  { parts: [{ text: "e^β in logistic regression multiplies the " }, { text: "odds", tone: "ember" }, { text: "; past claims in " }, { text: "one tool only", tone: "ember" }], note: "Not the probability; model or NCB, never both." },
  { parts: [{ text: "Ask: " }, { text: "known at quote time?", tone: "lime" }, { text: " " }, { text: "Who is in the data?", tone: "lime" }], note: "Leakage and selection bias pass every test on history." },
];

/** The glossary terms on the sheet. */
export const ep17SheetTerms = [
  { term: "Leakage", definition: "fitting a model with information that is only known after the event it predicts, such as a repair record." },
  { term: "Selection bias", definition: "data drawn from a group chosen by a process linked to the risk, such as the customers who accepted a price." },
  { term: "Overfitting", definition: "a model that fits the training data's noise: better on training data, worse on unseen data." },
  { term: "Off-balance", definition: "rescaling the base so new relativities leave the book's income unchanged." },
  { term: "Odds ratio", definition: "what e^β multiplies in logistic regression: the odds, p ÷ (1 − p), not the probability." },
  { term: "Confounding", definition: "two factors travelling together, so one-way tables count a shared effect twice." },
];
