/**
 * sheet.js — episode 5's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep05SheetLines = [
  { parts: [{ text: "Likelihood = " }, { text: "product", tone: "amber" }, { text: " of each record's chance" }], note: "Independent policies: multiply their probabilities." },
  { parts: [{ text: "Log-likelihood: " }, { text: "ln(a × b) = ln a + ln b", tone: "teal" }], note: "The product becomes a sum; the top stays at the same place." },
  { parts: [{ text: "Slope of ln x = " }, { text: "1/x", tone: "ember" }, { text: "; slope of c × x = " }, { text: "c", tone: "ember" }], note: "At the top of a hill the slope is 0." },
  { parts: [{ text: "ℓ(λ) = N ln λ − λE  →  " }, { text: "best λ = N/E", tone: "lime" }], note: "Claims over exposure is the maximum likelihood frequency." },
  { parts: [{ text: "Balance: for every level, " }, { text: "Σ actual = Σ predicted", tone: "plum" }], note: "Bailey's minimum bias equations; totals, never averages of ratios." },
  { parts: [{ text: "Newton / IRLS: " }, { text: "β = (XᵀWX)⁻¹XᵀWz", tone: "teal" }], note: "Ride tangent lines to slope 0; software's way, same answer as Bailey." },
];

/** The glossary terms on the sheet. */
export const ep05SheetTerms = [
  { term: "Likelihood", definition: "the probability a choice of numbers gives to the data actually seen." },
  { term: "Maximum likelihood", definition: "choosing the numbers that make the observed data most probable." },
  { term: "Derivative", definition: "the slope of a curve at a point; zero at the top of a hill." },
  { term: "Balance property", definition: "after a Poisson fit, predicted claims equal actual claims for every level of every factor." },
  { term: "Bailey's minimum bias", definition: "solving the balance equations by hand, one factor at a time, round after round." },
  { term: "IRLS", definition: "iteratively reweighted least squares: Newton's method for a GLM's numbers." },
];
