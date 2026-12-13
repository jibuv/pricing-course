/**
 * sheet.js — episode 6's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep06SheetLines = [
  { parts: [{ text: "ln(expected claims) = " }, { text: "ln(exposure)", tone: "teal" }, { text: " + β0 + β1x1 + …" }], note: "ln(exposure) is the offset: its coefficient is fixed at 1." },
  { parts: [{ text: "Expected claims = " }, { text: "exposure", tone: "teal" }, { text: " × base × " }, { text: "relativities", tone: "plum" }], note: "Half a year at risk, half the expected claims." },
  { parts: [{ text: "Price one car: multiply the " }, { text: "rounded factors shown", tone: "amber" }], note: "A base level counts as × 1." },
  { parts: [{ text: "Rebasing: relativities " }, { text: "÷ k", tone: "ember" }, { text: ", base frequency " }, { text: "× k", tone: "lime" }], note: "k = the new base level's old relativity. Predictions do not change." },
  { parts: [{ text: "One-way tables " }, { text: "double count", tone: "ember" }, { text: " when factors travel together" }], note: "Fit all factors at once: the model compares like with like." },
  { parts: [{ text: "Split before you compare: " }, { text: "Simpson's paradox", tone: "plum" }], note: "A total can reverse what every group shows." },
];

/** The glossary terms on the sheet. */
export const ep06SheetTerms = [
  { term: "Offset", definition: "a known term in the linear predictor with its coefficient fixed at 1, such as ln(exposure)." },
  { term: "One-way table", definition: "frequency by the levels of one factor alone, ignoring all others." },
  { term: "Confounding", definition: "two factors travelling together, so a one-way table mixes their effects." },
  { term: "Simpson's paradox", definition: "a comparison that holds within every group reverses when the groups are added together." },
  { term: "Rebasing", definition: "choosing a different base level: divide that factor's relativities by k, multiply the base by k." },
  { term: "Range of plausible values", definition: "where the true relativity probably lies, given the data's randomness (episode 9)." },
];
