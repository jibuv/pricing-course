# Actuarial motor pricing course: plan

Status: planning. Nothing is built yet. The draft `index.html` in this folder is an early sketch made before planning started and will be replaced.

## Decisions
- **Audience:** beginners to junior analysts, mostly in the UAE and India. All the maths is covered, explained in high-school terms with no steps skipped.
- **Market framing:** neutral, with UAE and India detail where a market matters. Nothing US-specific.
- **Currency:** euros throughout, to match freMTPL2.
- **Labs:** Python (pandas, numpy, statsmodels, scikit-learn) on freMTPL2 (OpenML 41214 / 41215).
- **Engine:** the user will share the film-style engine from the LLM course. Check its episode structure before building.
- **Every figure comes from a script.**

## Running examples
- **Tiny Motor Book (pencil work):** 2 driver ages (older/young) × 2 body types (standard/sports) = 4 cells, each with exposure, claims and cost. Hand-fit by the balance property. With the data as is, the interaction is not significant; with 10× the data it is. That is kept as a lesson.
- **Small Motor Book (demos and simulated labs):** five factors, simulated with known true relativities.

| Factor | Levels | What it teaches |
|---|---|---|
| Driver age | 18–24, 25–39, 40–59, 60+ | Strong frequency effect, U-shape, banding |
| Body type | Hatchback, sedan, SUV, sports/luxury | Base level choice; planted young × sports interaction |
| Location | Metro, other urban, rural | Frequency effect; emirate or city tier |
| Vehicle age | 0–2, 3–7, 8+ years | Affects both frequency and severity; drives total loss |
| Vehicle value | Under €15k, €15–40k, over €40k | Mainly severity; overlaps with body type (aliasing); links to IDV |

The Small Motor Book is simulated at claim level, with these perils: OD partial, OD total loss (flag driven by vehicle age and value), TP property damage, and TP bodily injury (rare, heavy-tailed).

## Episode template
Goal sentence → idea in plain words → maths line by line on a toy book → "try it" calculator → quiz with explained answers → Python lab → key terms.

## Episodes and the maths in each

### Part 1: Foundations
**1. What insurance pricing is.** Rates and ratios; expected value as a long-run average; exposure-weighted averages (the portfolio frequency is not the simple mean of cells); frequency N/E, severity C/N, pure premium C/E; loss ratio.

**2. Data and exposure.** Earned exposure as days/365 (including leap years); written vs earned; compound growth with fractional powers (1.06^1.5); midpoint-to-midpoint trend period; development factors and chained age-to-age factors; capping min(x, cap) and the excess ratio; on-level factors.

**3. The probability you need.** Random variables, E[X], Var(X) = E[X²] − E[X]²; e, exp, ln and the log rules; factorials; Poisson pmf, mean = variance = λ, P(≥1) = 1 − e^−λ; adding Poissons (why λ scales with exposure); overdispersion from a two-group mixture; negative binomial variance μ + μ²/k; density as area; skewness; Gamma mean αθ, variance αθ², CV = 1/√α. **Bernoulli and binomial** (setup for episode 8).

### Part 2: The GLM
**4. From linear regression to GLM.** Least squares by hand and why it fails for claims; dummy variables (k−1 per factor, base level, parameter count); linear predictor and design matrix; links (log, identity, logit); relativity e^β, and β ≈ % change when small; e^(βx) and the power law from ln(value); variance function φV(μ).

**5. Fitting by maximum likelihood.** Likelihood as a product, log-likelihood as a sum; short calculus intro (slope = 0 at the maximum, d ln x/dx = 1/x); derive λ̂ = N/E; balance equations from partial derivatives; Bailey iteration by hand; IRLS as Newton's method (optional matrix box: β = (XᵀWX)⁻¹XᵀWz).

### Part 3: Modelling
**6. The frequency model.** Offset ln(E) with its coefficient fixed at 1 (from Poisson additivity); five-factor prediction; rebasing a factor; confounding / Simpson-style double counting in one-way tables; grouped and policy-level data give the same estimates.

**7. The severity model and large losses.** Weighted averages, and why weight = claim count (Var of a mean = σ²/n); Gamma with log link; mean vs median under skew; choosing a cap from percentiles; trend before capping; excess loading = total/capped; limited expected value (in words); TP vs OD cover.

**8. Splitting the claim: perils and total loss (NEW).**
- Peril split: OD partial, OD total loss, TP property damage, TP bodily injury. Pure premium = Σ over perils of frequency × severity.
- Total loss propensity with **logistic regression**: Bernoulli response, odds p/(1−p), log-odds, logistic function p = 1/(1+e^−η).
- **Odds ratio ≠ relativity.** Worked: η = −2.4 → p = 0.083; +0.9 → p = 0.182; the odds ratio is 2.46 but probability rises only 2.19×.
- OD severity = P(TL) × (value − salvage) + (1 − P(TL)) × partial average. Worked: new €20k car gives €3,580; old €8k car gives €3,085 (more total losses, cheaper claims).
- Checks: binomial deviance, ROC and AUC, calibration by decile.
- India constructive total loss: repair > 75% of IDV (**verify** against IRDAI before writing).
- Lab: simulated Small Motor Book claims (freMTPL2 is TP-only with no total-loss flag).

### Part 4: Checking
**9. Goodness of fit.** Poisson and Gamma deviance; deviance as 2 × the log-likelihood gap; chi-square, df, 3.84, p-values; likelihood ratio test (k−1 df per factor); scaled deviance; AIC and BIC; SE from curvature (SE(ln λ̂) = 1/√N); log-scale confidence intervals, exponentiated (lopsided); Wald z = β/SE. Hand: Tiny Book interaction test at 1× and 10× the data.

**10. Diagnostics.** Raw, Pearson and deviance residuals; A/E; dispersion as Pearson χ²/df; deciles, lift and double lift; Lorenz curve area by the trapezium rule, Gini = 1 − 2 × area; train/test split, out-of-time validation, overfitting.

### Part 5: Better factors
**11. Better rating factors.** Interactions (product of dummies, (a−1)(b−1) df); banding as pooled weighted averages; polynomials and hinge splines max(0, x−k); aliasing as linear dependence; correlation for multicollinearity (body type vs value); credibility derivation 1.645√N ≤ 0.05N → 1,082, Z = √(n/1,082), Bühlmann n/(n+k); territory smoothing; ridge/lasso penalties and cross-validation.

**12. Thin data: modelling TP bodily injury (NEW).**
- Spotting thin data: claims per level, CI wider than the effect.
- Borrowing shape: BI GLM with an offset of ln(PD prediction), estimating only an intercept (≈ BI:PD ratio) plus 1–2 adjustments.
- Credibility-blending relativities towards the PD ones. Worked: 9 vs 5 expected, Z ≈ 0.09, adjustment ≈ 1.07, final ≈ 1.8 × 1.07 ≈ 1.93.
- Pooling years (trended), group, reinsurer and industry data (India: IIB).
- Regularisation towards relativity 1.
- Attritional + large split; large-loss load = excess cost / exposure (worked: €4.8m / 250,000 = €19.20 per car-year); Pareto tail P(X>x) = (θ/x)^α and mean excess.
- When "BI = constant × PD" is the honest model. India: TP premium is tariffed, so BI modelling serves monitoring and reserving.
- Lab: Small Motor Book BI plus freMTPL2 large claims for the tail.

### Part 6: From model to price
**13. Pure premium and Tweedie.** Combining models (sum of coefficients = product of relativities); compound Poisson E[S] = E[N]E[X], Var[S] = λE[X²]; Tweedie φμ^p with 1 < p < 2, mass at zero; choosing p by profile likelihood (concept).

**14. From model to tariff.** Off-balance factor; overall rate change; deriving G = (PP + F)/(1 − v − p) from G = PP + F + vG + pG; permissible loss ratio; % vs percentage points; rounding; **no-claim bonus** scale applied multiplicatively, and the double counting with frequency GLMs (freMTPL2 `BonusMalus`).

**15. Impact and regulation.** Distribution of % changes; capping clamp max(old(1−c), min(old(1+c), new)); years to target n = ⌈ln(target/old)/ln(1+c)⌉; revenue given up by capping; fairness metrics and proxy checks; retention as a logistic curve and elasticity. Markets: India (IRDAI-tariffed TP, detariffed OD, IDV depreciation schedule, pay-as-you-drive add-ons); UAE (Central Bank unified motor policy minimum/maximum premiums, comprehensive cover as % of vehicle value); pricing inside a floor and cap. **Verify all market rules against IRDAI and CBUAE sources before writing.**

### Part 7: Beyond
**16. Beyond GLMs.** GAMs (smooth curve + wiggliness penalty); trees (split by deviance reduction); boosting as gradient descent with a learning rate; SHAP (Shapley averaging; 2-variable worked example); telematics and usage-based insurance; traps (leakage, selection, thin cells, black boxes, missing trend).

## Extras
Hand-calculation exercise bank · case bank · capstone (a simulated book with known truth, then freMTPL2 end to end) · glossary · spaced review · reading list (CAS Monograph 5, Anderson et al., Ohlsson & Johansson, de Jong & Heller, Wüthrich & Merz).

## Build order
1. Script both toy books and generate every figure.
2. Pilot episode 5 (heaviest maths) in the shared engine; user reviews.
3. Remaining episodes in parts; labs tested on freMTPL2.
4. Extras and capstone.
