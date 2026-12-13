# Syllabus: Motor insurance pricing

Status: proposed, for the owner's approval. Topics added at the owner's request are never dropped
without asking. Full maths notes for each episode: `design/plan-from-chat.md`.

**Depth:** one depth only, the deeper one. Every episode includes the derivations and edge cases.
**Running example:** the Tiny Motor Book (4 cells, by hand) and the Small Motor Book (five factors).
**Story:** Rohan, 22, asks for a car insurance quote; each station builds part of his price.

## Episodes

### 1. What insurance pricing is (station: The Quote Desk)
- Expected cost; frequency, severity, pure premium; loss ratio; the pricing pipeline. Introduces both books.
- **Maths:** rates and ratios, exposure-weighted averages, why N cancels in pure premium.

### 2. Data and exposure (The Records Room)
- Joining policies and claims; written vs earned; trend; IBNR and development; capping; on-levelling.
- **Maths:** days/365, compound growth with fractional powers, chained development factors, min(x, cap).

### 3. The probability you need (The Dice Hall)
- Random variables; Poisson; overdispersion; negative binomial; Gamma; Bernoulli and binomial.
- **Maths:** E[X], Var(X), e and ln, factorials, the Poisson formula, mixtures, CV = 1/√α.

### 4. From linear regression to GLM (The Translator)
- Why least squares fails; the three parts of a GLM; dummy variables; links; relativities.
- **Maths:** least squares by hand, linear predictor, e^(a+b) = e^a e^b, power law from ln(value).

### 5. Fitting by maximum likelihood (The Balance Scales)
- Likelihood; the balance property; Bailey's method by hand; IRLS.
- **Maths:** short calculus intro, derivation of λ̂ = N/E, balance equations, Newton's method.

### 6. The frequency model (Frequency Street)
- Offset; five-factor prediction; base levels; confounding in one-way tables.
- **Maths:** ln(E) with coefficient 1, rebasing, a Simpson-style worked example.

### 7. The severity model and large losses (The Severity Garage)
- Gamma GLM with claim-count weights; TP vs OD; capping and the excess loading.
- **Maths:** weighted means, Var of a mean = σ²/n, percentiles, trend before capping.

### 8. Splitting the claim: perils and total loss (The Salvage Yard)
- Peril split; total loss propensity by logistic regression; recombining into OD severity.
- **Maths:** odds, log-odds, logistic function, odds ratio ≠ relativity, ROC/AUC, calibration.

### 9. Goodness of fit (The Test Track)
- Deviance; likelihood ratio test; AIC/BIC; standard errors and confidence intervals.
- **Maths:** deviance formulas, chi-square and p-values, SE from curvature, log-scale intervals.

### 10. Diagnostics (The Inspection Bay)
- Residuals; A/E; dispersion; lift and double lift; Lorenz and Gini; validation.
- **Maths:** Pearson and deviance residuals, Pearson χ²/df, trapezium rule, Gini = 1 − 2 × area.

### 11. Better rating factors (The Tuning Shop)
- Interactions; banding; splines; aliasing; credibility; smoothing; regularisation.
- **Maths:** (a−1)(b−1) df, hinge functions, credibility derivation (1,082), ridge and lasso penalties.

### 12. Thin data: modelling TP bodily injury (The Desert Crossing)
- Borrowing shape via an offset; credibility blends; pooling; attritional + large split; Pareto tail.
- **Maths:** offset from a related model, Z blends, large-loss load per car-year, (θ/x)^α.

### 13. Pure premium and Tweedie (The Mixing Room)
- Combining frequency and severity; compound Poisson; Tweedie.
- **Maths:** E[S] = E[N]E[X], Var[S] = λE[X²], variance power p.

### 14. From model to tariff (The Price Tag Office)
- Off-balance; expense and profit loading; no-claim bonus. Rohan's technical price is revealed.
- **Maths:** off-balance factor, deriving G = (PP + F)/(1 − v − p), NCB scale and double counting.

### 15. Impact and regulation (The Regulator's Gate)
- Dislocation and capping; fairness and proxies; retention; India (tariffed TP, detariffed OD,
  IDV) and UAE (unified policy minimum and maximum premiums).
- **Maths:** clamp formula, years to target, floors and caps, logistic retention, IDV depreciation.

### 16. Beyond GLMs (The Research Lab)
- GAMs; gradient boosting; SHAP; telematics and usage-based insurance.
- **Maths:** smoothing penalty, tree splits by deviance, gradient descent, Shapley values (2 variables).

### 17. Traps and failures (The Crash Museum)
- Classic mistakes as cases to diagnose: lost zero-claim rows, exposure as a variable instead of an
  offset, one-way double counting, forgotten trend, leakage, selection bias, NCB double counting,
  overfitting, odds read as relativities, adding percentages, forgotten off-balance.
- **Maths:** each trap is shown with the numbers that expose it.

## Practice (The Lab)

### Build from scratch (playable, fresh figures)
1. Pure premium and exposure for the Tiny Motor Book.
2. Fit the Tiny Motor Book by Bailey iterations.
3. Deviance and likelihood ratio test for the interaction.
4. Lorenz curve and Gini by hand.
5. From pure premium to gross premium with NCB.

### Hands-on guides (Python, freMTPL2)
One guide per modelling episode (load and join, overdispersion, frequency GLM, severity GLM,
total loss on the simulated book, goodness of fit, diagnostics and Gini, interactions and
regularisation, thin-data BI, Tweedie, tariff, boosting challenger).

## The Forum: modelling exercises (15–20, rising difficulty)

Numeric answers, checked with a tolerance; each has a worked model answer.
- **Level 1, by calculator** (fresh figures each sitting): earned exposure, trend, combining
  frequency × severity relativities, gross premium, credibility blend, off-balance, NCB, total
  loss severity mix, years to target under a cap.
- **Level 2, Python on the Small Motor Book** (generated by a seeded standard-library script, so
  every learner gets the same data): fit frequency, severity and total loss models; report given
  relativities.
- **Level 3, Python on freMTPL2** (fixed cleaning recipe, test set = policies with
  IDpol mod 5 = 0): frequency and severity relativities, a risk's predicted pure premium, the
  test-set Gini, a likelihood ratio test.

### Capstone
Price a portfolio end to end on freMTPL2: build the tariff, rebalance it, load it, and report
the gross premium for three given profiles (one is Rohan's lookalike), checked within 1%.

## Glossary
A searchable glossary runs alongside all episodes; every term links back to its episode.

## Showpiece animated scenes
1. Claims raining onto a car park: Poisson counts and overdispersion (ep 3).
2. The balance scales: Bailey iterations settling cell by cell (ep 5).
3. The log link turning a sum of coefficients into a stack of multipliers (ep 4).
4. The salvage yard: repair cost crossing the total-loss line as the car ages (ep 8).
5. The Lorenz curve drawing itself as risks are sorted (ep 10).
6. Rohan's price tag assembling: pure premium, expenses, profit, NCB (ep 14).
