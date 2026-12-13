# Episode 10: Diagnostics (The Inspection Bay)

## Purpose
The learner can check a fitted frequency model: read raw, Pearson and deviance residuals and
their patterns, use actual versus expected (A/E) on groups outside the model, test for
overdispersion with Pearson chi-square over degrees of freedom, build and read lift and double
lift charts, draw a Lorenz curve and compute the Gini coefficient by the trapezium rule, and
judge models on unseen data (out-of-sample and out-of-time), spotting overfitting.

## Outcomes
- Compute a Pearson residual (y − μ)/√μ and a deviance residual by hand, and say which cell fits worst.
- Explain why A/E is 1.00 for every factor in the model and pick the A/E tables that can catch a problem.
- Compute dispersion = Pearson χ² ÷ df and say what a value well above 1 implies.
- Build a lift chart from equal-exposure deciles and read a double lift chart.
- Compute a Lorenz curve's area by trapezia and Gini = 1 − 2 × area.
- Recognise overfitting: better training deviance, worse test deviance.

## Colour world
Background #422020, accent #FFC23D. claims = actual counts; model = fitted or predicted;
exposure = car-years; blade = positive residual or A/E above 1; rose = negative residual or
A/E below 1; cost = the area under the Lorenz curve; right = passed checks.

## Terms introduced
residual, Pearson residual, deviance residual, actual versus expected, A/E, lift chart,
double lift, Lorenz curve, Gini, overfitting, out-of-sample, out-of-time, validation, decile
(definitions as in the cheat sheet and on screen).

## Scenes (45 pages)
| Scene | Kind | Pages | Content |
|---|---|---|---|
| ep10-s1 Into the Inspection Bay | film | 3 | car on the lift; five checks; the Tiny Book fit |
| ep10-s2 Residuals | film | 4 | ruler per cell: raw ±4.1, √μ band, Pearson 0.33 |
| ep10-d1 Which cell fits worst? | decision | 3 | same raw miss; learner picks older/sports (−0.55) |
| ep10-s3 Deviance residuals and patterns | film | 4 | formula; −0.55 by hand; + − − + corners; Small Book cloud |
| ep10-s4 Actual versus expected | film | 4 | A/E; margins 1.00; value band ≈ 1; young sports 1.25 |
| ep10-d2 Which A/E table can catch it? | decision | 3 | driver-age-only tariff; learner picks location (1.20, 0.98, 0.77) |
| ep10-s5 Is it really Poisson? | film | 3 | Pearson χ²; ÷ df; gauge 138.9 ÷ 133 = 1.04 |
| ep10-s6 Unseen data and the lift chart | film | 5 | policy_id mod 5 = 0 test set; deciles; lift 2.46 |
| ep10-s7 Double lift | film | 3 | sort by new ÷ current; actual follows the new model at the ends |
| ep10-s8 The Lorenz curve and Gini | film | 6 | slider draws the curve; trapezia 0.4201; Gini 0.160; train 0.194 vs test 0.146 |
| ep10-d3 Which model goes into the tariff? | decision | 4 | digit model wins on training, loses on test; learner picks the four-factor model |
| ep10-s9 Out of time, and the checklist | film | 3 | out-of-time in words; the checklist |

Decisions are on facts shown on screen: fitted counts and raw misses (d1), the tariff's factor
list and the balance property from episode 5 (d2), the full train/test table (d3).

## Figures
`tools/bible/figures_ep10.py` → `bibleFigures.ep10`: Tiny residual steps (from the rounded
fitted counts), Lorenz strips; Small Book own-damage frequency: dispersion, residual cloud,
A/E tables, test split by policy_id mod 5 == 0, lift and double lift deciles, train/test
deviance and Gini for the driver-age-only tariff, the four-factor model and the model plus a
needless factor (the second-last digit of policy_id).

## Quiz plan (12 own generators)
Pearson residual (numeric); worst fit by spread (choice, table picture); deviance residual
(numeric); A/E (numeric, bars picture); which A/E tables can catch a problem (multiSelect);
dispersion ratio (numeric); acting on overdispersion (choice); Gini from area (numeric);
trapezium strips (table); lift chart steps (order); overfitting (spotError); double lift
reading (choice, table picture).

## Checks before building
Term check clean (no later terms; the missing young-sports effect is called "a separate
young-sports factor"); every number from `bibleFigures`; decisions on facts on screen.
