/**
 * sheet.js — episode 3's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep03SheetLines = [
  { parts: [{ text: "E[X] = Σ x·p(x);  Var(X) = " }, { text: "E[X²] − (E[X])²", tone: "plum" }], note: "Standard deviation = √variance, in the units of X." },
  { parts: [{ text: "eᵃ × eᵇ = eᵃ⁺ᵇ;  " }, { text: "ln(a × b) = ln a + ln b", tone: "teal" }], note: "e ≈ 2.718; ln undoes exp: ln(eˣ) = x." },
  { parts: [{ text: "Poisson: P(N = k) = " }, { text: "e^(−λ) λᵏ ÷ k!", tone: "ember" }], note: "Mean = variance = λ; P(at least one) = 1 − e^(−λ)." },
  { parts: [{ text: "λ = frequency × " }, { text: "exposure", tone: "teal" }], note: "Independent Poissons add: half a year has half the λ." },
  { parts: [{ text: "Overdispersion: variance > mean. " }, { text: "Quasi-Poisson φ·μ;  negative binomial μ + μ²/k", tone: "amber" }], note: "Drivers differ, so real counts spread more than a Poisson." },
  { parts: [{ text: "Gamma: mean αθ, variance αθ², " }, { text: "CV = 1/√α", tone: "lime" }], note: "Skewed; spread grows with the mean. Bernoulli: mean p, variance p(1 − p)." },
];

/** The glossary terms on the sheet. */
export const ep03SheetTerms = [
  { term: "Random variable", definition: "a number whose value is settled by chance, such as next year's claim count." },
  { term: "Poisson", definition: "the distribution of counts of independent events at a steady rate λ; mean = variance = λ." },
  { term: "Overdispersion", definition: "a variance larger than the mean, usually because the risks differ." },
  { term: "Dispersion parameter", definition: "φ = variance ÷ mean in a quasi-Poisson; 1 for a plain Poisson." },
  { term: "Gamma distribution", definition: "a skewed curve for positive amounts with a constant coefficient of variation." },
  { term: "Binomial", definition: "the number of yeses in n independent Bernoulli (yes/no) trials." },
];
