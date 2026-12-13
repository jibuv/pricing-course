/**
 * sheet.js — episode 16's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep16SheetLines = [
  { parts: [{ text: "GAM = GLM + " }, { text: "smooth curves", tone: "teal" }, { text: " for continuous factors" }], note: "Fit = data fit + a penalty on wiggliness." },
  { parts: [{ text: "Tree: split where the " }, { text: "deviance falls most", tone: "amber" }], note: "Yes/no questions, one split at a time." },
  { parts: [{ text: "Boosting: add small trees, each fixing " }, { text: "what is left", tone: "ember" }], note: "Many weak trees make one strong model." },
  { parts: [{ text: "Gradient descent: step = − " }, { text: "learning rate", tone: "plum" }, { text: " × slope" }], note: "Too small is slow; too big overshoots." },
  { parts: [{ text: "SHAP: contributions add up to " }, { text: "prediction − average", tone: "lime" }], note: "Shapley: average over every order of adding variables." },
  { parts: [{ text: "Telematics measures " }, { text: "how a car is driven", tone: "teal" }], note: "Usage-based insurance: India allowed pay-as-you-drive add-ons in 2022." },
];

/** The glossary terms on the sheet. */
export const ep16SheetTerms = [
  { term: "GAM", definition: "a GLM with smooth fitted curves for continuous variables." },
  { term: "Decision tree", definition: "yes/no splits into groups of similar risk." },
  { term: "Gradient boosting", definition: "many small trees added one after another." },
  { term: "Learning rate", definition: "the size of each improvement step." },
  { term: "SHAP", definition: "one prediction split into each variable's share." },
  { term: "Telematics", definition: "driving data from a device: mileage, speed, braking." },
];
