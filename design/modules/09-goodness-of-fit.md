# Episode 09: Goodness of fit (The Test Track)

## Purpose
The learner can measure how well a model fits (deviance), and decide whether a variable belongs
in it with the likelihood ratio test, AIC/BIC and standard errors (intervals and the Wald test),
knowing what a p-value and a 95% interval do and do not promise.

## Outcomes
- The learner can compute a Poisson deviance term and the deviance of a small model by hand.
- The learner can run a likelihood ratio test: drop in deviance, degrees of freedom, cut-off, p-value.
- The learner can compute and compare AIC and BIC.
- The learner can find SE(ln λ) = 1/√N, build a log-scale 95% interval and exponentiate it.
- The learner can compute a Wald z and read it against 1.96.
- The learner can explain why the same pattern becomes significant with more data, and why about 1 in 20 95% intervals miss.

## Colour world
Background #1E2B44. claims = actual counts; model = fitted (simpler model); sky = the bigger or
saturated model and the 10× book; sun = test statistics (deviance, SE, scores); right/wrong =
verdicts, truth line and misses.

## Terms introduced
- deviance: twice the log-likelihood gap to the saturated model.
- saturated model: one parameter per row; fits every count; deviance 0.
- likelihood ratio test: compare the drop in deviance with a chi-square cut-off.
- chi-square: the distribution of chance drops in deviance.
- degrees of freedom: parameters added (k − 1 for a factor with k levels).
- p-value: how often chance alone would give a drop this big.
- AIC / BIC: −2 ln L + 2k / + k ln n; lower is better.
- standard error: typical size of an estimate's error; 1 ÷ √curvature.
- confidence interval: estimate ± 1.96 SE on the log scale, exponentiated.
- Wald test: z = β ÷ SE against 1.96.
- scaled deviance: deviance ÷ φ.

## Scenes (44 pages)
| Scene | Kind | Pages | What happens |
|---|---|---|---|
| ep09-s1 The Test Track | film | 3 | Track; actual vs fitted claims for the Tiny Book; the young-sports gap |
| ep09-s2 Deviance, cell by cell | film | 5 | Formula built; table of terms (fitted to 2 decimals); D = 0.85 |
| ep09-s3 The saturated model | film | 3 | Fitted bars move to actual; ln L ladder; Gamma deviance formula |
| ep09-s4 Could chance do that? | film | 4 | 1,000 simulated drops; chi-square curve; 3.84; p-value 0.3561 |
| ep09-d1 Keep it simple, or add? | decision | 3 | Gauge; keep / add / "D is 0" |
| ep09-s5 AIC and BIC | film | 4 | Formulas built; table at 1× |
| ep09-d2 Ten times the data | decision (showpiece) | 4 | Slider 1× ↔ 10× updates the panel; then add / keep / can't tell |
| ep09-s6 How sure is a rate? | film | 4 | Log-likelihood hills for 361 and 3,610 claims; SE = 1/√N; interval |
| ep09-s7 Intervals for relativities | film | 4 | Log scale → exponentiated (lopsided); Wald z |
| ep09-d3 What does Wald say? | decision | 3 | Young-sports β 0.21, SE 0.229: no evidence / β > 0 / 1.23 > 1 |
| ep09-d4 One in twenty | decision (showpiece) | 4 | Predict misses; 20 re-simulated intervals around the truth; tally |
| ep09-s8 Scaled deviance and the toolkit | film | 3 | D ÷ φ; location's 2-df test on the Small Book; toolkit |

Decisions are not guesses: d1 shows the drop, cut-off and p-value; d2 shows every figure for both
sizes before asking; d3 shows β, SE and the ±1.96 zone; d4 follows the definition of 95% given on
the page before.

## Figures (bibleFigures.ep09, tools/bible/figures_ep09.py)
deviance (cell terms), x1 / x10 (log-likelihoods, drop, p, AIC, BIC, young-sports Wald), chance
(1,000-run simulation), cuts, single (SE of one rate), intervals, factor_test (location, 2 df),
resim (20 re-simulations of the Small Motor Book: rural relativity bars and a tally over 8
relativities), scaled.

## Quiz plan
12 own generators: deviance term (numeric), LR decision with df (choice, table picture), AIC
(table), BIC (numeric), SE 1/√N (numeric), interval (table), Wald z (numeric, line picture),
symmetric-interval error (spotError), p-value meaning (multiSelect), LR steps (order), scaled
deviance (numeric), not-yet-shown judgement (choice, bars picture).

## Hands on to later episodes
The young-sports effect is called a "factor for one cell" here; episode 11 names it properly.
