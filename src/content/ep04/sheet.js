/**
 * sheet.js — episode 4's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep04SheetLines = [
  { parts: [{ text: "Least squares: choose m, c in y = mx + c to make " }, { text: "Σ (error)²", tone: "ember" }, { text: " smallest" }], note: "Fails for claims: negative predictions, one spread for all." },
  { parts: [{ text: "GLM = " }, { text: "distribution", tone: "teal" }, { text: " + " }, { text: "linear predictor η", tone: "plum" }, { text: " + " }, { text: "link", tone: "amber" }], note: "Poisson for counts, Gamma for sizes; η = β0 + β1x1 + …" },
  { parts: [{ text: "Log link: ln μ = η, so " }, { text: "μ = e^η", tone: "lime" }], note: "Always positive. Identity: μ = η. Logit: for probabilities." },
  { parts: [{ text: "e^(β0 + β1 + β2) = " }, { text: "e^β0 × e^β1 × e^β2", tone: "lime" }], note: "Base rate × relativities: the tariff multiplies." },
  { parts: [{ text: "k levels → " }, { text: "k − 1 dummies", tone: "plum" }, { text: "; base = most exposure" }], note: "Five Small Motor Book factors: 1 + 3 + 3 + 2 + 2 + 2 = 13." },
  { parts: [{ text: "Var = φ V(μ): " }, { text: "V = μ", tone: "teal" }, { text: " (Poisson), " }, { text: "V = μ²", tone: "amber" }, { text: " (Gamma)" }], note: "Small β: e^β − 1 ≈ β, so β = 0.05 ≈ +5%." },
];

/** The glossary terms on the sheet. */
export const ep04SheetTerms = [
  { term: "Linear predictor", definition: "η, the sum of coefficients times columns: β0 + β1x1 + …" },
  { term: "Link function", definition: "joins η to the average μ; the log link gives μ = e^η." },
  { term: "Dummy variable", definition: "a 0/1 column for one non-base level of a factor." },
  { term: "Base level", definition: "the level with no dummy (most exposure); others are measured from it." },
  { term: "Relativity", definition: "e^β: the factor a level multiplies the base rate by." },
  { term: "Design matrix", definition: "the table of 1s, 0s and numbers, one row per policy, one column per coefficient." },
];
