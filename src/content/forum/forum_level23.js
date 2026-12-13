/**
 * forum_level23.js — The Forum, levels 2 and 3: modelling exercises in Python.
 * Level 2 uses the Small Motor Book (Guide 8 generates it); level 3 uses freMTPL2 with the
 * fixed recipe of Guides 1–7. Every learner gets the same data, so answers are fixed and
 * checked within a tolerance; they come from bibleFigures (computed by the course's scripts).
 */

import { bibleFigures } from "../bible/figures.js";
import { motorEur, motorDec } from "../shared/motor_format.js";

const forumSmall = bibleFigures.small;
const forumRohan = bibleFigures.rohan;
const forumFre = bibleFigures.fremtpl2;
const fx = (file, n, concept, guide, rest) => ({
  id: `${file}-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 0, format: "numeric",
  source: { label: `Guide ${guide} in The Lab`, url: `#guide=guide${guide}` }, ...rest,
});

/* ------------------------------------------ Exercise 4: model the Small Motor Book */

const f4Sports = forumSmall.od_frequency.model.relativities["body=sports"].fitted;
const f4Metro = forumSmall.od_frequency.model.relativities["location=metro"].fitted;
const f4Old = forumSmall.total_loss.odds_ratios["vehicle_age=8+"];
const f4Ys = forumRohan.od_frequency.factors.young_x_sports;

const forum4 = [
  () => fx("forum4", 1, "Own-damage frequency: sports cars", 8, {
    prompt: "Fit the own-damage frequency GLM of Guide 8 (Poisson, ln exposure offset, driver age, body, location, vehicle age; base levels 25-39, sedan, other_urban, 3-7). What is the sports-car relativity? (3 decimals)",
    answer: f4Sports, tolerance: 0.0015, unit: "",
    explain: `The sports relativity is ${motorDec(f4Sports, 3)}, above the true 1.30 built into the book. The Tuning Shop explains why: a young-driver × sports effect is missing from this model.`,
  }),
  () => fx("forum4", 2, "Own-damage frequency: metro", 8, {
    prompt: "In the same model, what is the metro relativity? (3 decimals)",
    answer: f4Metro, tolerance: 0.0015, unit: "",
    explain: `Metro ${motorDec(f4Metro, 3)} against a true 1.25: well inside the range of plausible values.`,
  }),
  () => fx("forum4", 3, "Total-loss odds ratio", 8, {
    prompt: "Fit Guide 8's total-loss logistic regression (vehicle age, value band, body; bases 3-7, 15k-40k, sedan) on own-damage claims. What is the odds ratio for cars aged 8 years or more? (3 decimals)",
    answer: f4Old, tolerance: 0.0015, unit: "",
    explain: `e^β for vehicle age 8+ is ${motorDec(f4Old, 3)}: the odds of a write-off roughly double. Remember it is an odds ratio, not a ratio of probabilities.`,
  }),
  () => fx("forum4", 4, "Adding an interaction", 8, {
    prompt: "Add a 0/1 column for 'driver 18-24 AND sports car' to the frequency model of question 1 and refit. What is the relativity of that new term? (3 decimals)",
    answer: f4Ys, tolerance: 0.0015, unit: "",
    explain: `The young × sports term is ${motorDec(f4Ys, 3)} (true value 1.30), and the sports relativity falls to ${motorDec(forumRohan.od_frequency.factors["body=sports"], 3)}. The effect had been leaking into the main effects.`,
  }),
];

/* --------------------------------------------- Exercise 5: frequency on real data */

const forum5 = [
  () => fx("forum5", 1, "Training frequency", 1, {
    prompt: "Follow Guide 1 exactly. What is the claim frequency of the training set (policies whose number does not divide by 5)? (4 decimals)",
    answer: forumFre.train_frequency, tolerance: 0.00005, unit: "",
    explain: `Total claims ÷ total exposure on the training set = ${motorDec(forumFre.train_frequency, 4)}.`,
  }),
  () => fx("forum5", 2, "Area F relativity", 3, {
    prompt: "Fit Guide 3's frequency GLM. What is the relativity of area F against area C? (3 decimals)",
    answer: forumFre.freq_rel_area_F, tolerance: 0.0015, unit: "",
    explain: `e^β for area F = ${motorDec(forumFre.freq_rel_area_F, 3)}: denser areas claim more often.`,
  }),
  () => fx("forum5", 3, "Diesel relativity", 3, {
    prompt: "In the same model, what is the diesel relativity against regular petrol? (3 decimals)",
    answer: forumFre.freq_rel_diesel, tolerance: 0.0015, unit: "",
    explain: `Diesel ${motorDec(forumFre.freq_rel_diesel, 3)}: diesel cars tend to be driven further, so they have more time on the road.`,
  }),
  () => fx("forum5", 4, "Likelihood ratio test", 5, {
    prompt: "Guide 5: by how much does the deviance drop when ln(BM ÷ 100) is added? (1 decimal)",
    answer: forumFre.lr_test_log_bm.deviance_drop, tolerance: 0.15, unit: "",
    explain: `A drop of ${forumFre.lr_test_log_bm.deviance_drop} on 1 degree of freedom, against a 5% cut-off of 3.84: bonus-malus clearly belongs.`,
  }),
  () => fx("forum5", 5, "Overdispersion", 5, {
    prompt: "Guide 5: what is the Pearson χ² divided by its degrees of freedom for the full frequency model? (3 decimals)",
    answer: forumFre.pearson_chi2_over_df, tolerance: 0.0015, unit: "",
    explain: `${motorDec(forumFre.pearson_chi2_over_df, 3)}: above 1, so policy-level counts are overdispersed and the plain Poisson standard errors are too small.`,
  }),
];

/* ---------------------------------------- Exercise 6: severity, ranking and price */

const f6Young = forumFre.profiles.young_city;
const forum6 = [
  () => fx("forum6", 1, "Base severity", 4, {
    prompt: "Fit Guide 4's Gamma severity GLM on capped claims. What is the base severity, in whole euros?",
    answer: forumFre.sev_intercept, tolerance: 0.5, unit: "",
    explain: `e^β₀ = ${motorEur(forumFre.sev_intercept)}: the average capped claim for the base levels.`,
  }),
  () => fx("forum6", 2, "Large-loss loading", 4, {
    prompt: "With claims capped at €100,000, what is the large-loss loading (total cost ÷ capped cost)? (4 decimals)",
    answer: forumFre.large_loss_loading, tolerance: 0.00005, unit: "",
    explain: `${motorDec(forumFre.large_loss_loading, 4)}: a few huge claims add about ${Math.round((forumFre.large_loss_loading - 1) * 100)}% to the total.`,
  }),
  () => fx("forum6", 3, "Test-set Gini", 6, {
    prompt: "Guide 6: what is the frequency model's Gini coefficient on the test set? (3 decimals)",
    answer: forumFre.test_gini, tolerance: 0.0015, unit: "",
    explain: `${motorDec(forumFre.test_gini, 3)} on data the model never saw. Guide 10's boosting challenger does a little better, at a cost in explainability.`,
  }),
  () => fx("forum6", 4, "A risk's pure premium", 7, {
    prompt: "Guide 7: what pure premium does the rebalanced tariff give the young city driver (20 years old, 2-year-old car, area F, petrol, bonus-malus 100)? (2 decimals)",
    answer: f6Young.pure_premium, tolerance: f6Young.pure_premium * 0.005, unit: "",
    explain: `Frequency ${motorDec(f6Young.frequency, 4)} × severity ${motorEur(f6Young.severity)} × loading × rebalance factor ${motorDec(forumFre.rebalance_factor, 4)} = ${motorEur(f6Young.pure_premium, 2)}.`,
  }),
];

const forumL23Base = { scenes: [], number: 0, background: "#3A2340", world: "forum", quizHeading: "Your answers" };

/** Level 2 and 3 case files. */
export const forumLevel23 = [
  { ...forumL23Base, id: "forum4", title: "Model the Small Motor Book", kicker: "Exercise 4 · Python, Small Motor Book", blurb: "Generate the course's book, fit its frequency and total-loss models, and find the missing interaction.", quizLine: "Run Guide 8 in The Lab first. Answers within the tolerance count. Pass mark: 80%.", quiz: forum4 },
  { ...forumL23Base, id: "forum5", title: "Frequency on real data", kicker: "Exercise 5 · Python, freMTPL2", blurb: "Fit a frequency GLM to 540,000 real policies and test what belongs in it.", quizLine: "Follow Guides 1, 3 and 5 exactly. Pass mark: 80%.", quiz: forum5 },
  { ...forumL23Base, id: "forum6", title: "Severity, ranking and price", kicker: "Exercise 6 · Python, freMTPL2", blurb: "Severity, the large-loss loading, the test-set Gini and one customer's pure premium.", quizLine: "Follow Guides 4, 6 and 7 exactly. Pass mark: 80%.", quiz: forum6 },
];
