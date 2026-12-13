# Episode 13: Pure premium and Tweedie (The Mixing Room)

## Purpose
The learner can combine a frequency model and a severity model into a pure premium (relativities
multiply, coefficients add), build it peril by peril, describe one policy's yearly cost as a
compound Poisson with its lump at zero, and know when and how to model the pure premium directly
with a Tweedie GLM, choosing the variance power by profile likelihood.

## Outcomes
- Multiply frequency and severity relativities (or add coefficients) for any level; a factor missing from one model is × 1.
- Build a pure premium as Σ over perils of frequency × severity.
- Derive E[S] = E[N]E[X] and Var[S] = λ(μ² + σ²) for a compound Poisson and work them with numbers.
- Explain the lump at zero with P(N = 0) = e^(−λ) and predict its size.
- State the Tweedie variance φμ^p, what p = 1, p = 2 and 1 < p < 2 mean, and read 2^p as the doubling rule.
- Choose p from a profile likelihood; judge one model against two.

## Colour world
Background #2A1E4A, accent #3DDBB5. claims = frequency and claim counts; cost = severity and
claim amounts; premium = pure premiums; model = coefficients on the log scale, the variance curve
and fitted log-likelihoods; sun = highlights (the best p, a flagged row).

## Terms introduced
- Tweedie: distributions with variance φμ^p; for 1 < p < 2 a compound Poisson count of Gamma claims.
- compound Poisson: S = X1 + … + XN with N Poisson.
- variance power: p in φμ^p.
- profile likelihood: fit at each p (with its best φ), keep the p with the highest likelihood.

## Scenes (42 pages)
| Scene | Kind | Pages | Content | Figures |
|---|---|---|---|---|
| ep13-s1 The Mixing Room | film | 3 | Two flasks pour into a bowl; base 0.0613 × €2,572 = €157.66; the two models' factors | ep13.combine |
| ep13-s2 Multiply, add | film | 3 | Regroup the product; logs add | ep13.combine |
| ep13-d1 Mix the sports car | decision | 3 | Choose: add / multiply / average → 2.013, €317.37 | ep13.combine.rows |
| ep13-s3 The mixed table | film | 4 | Table of 8 levels; 8+ cars cancel (0.924); factors in one model × 1; log-scale bars | ep13.combine |
| ep13-s4 Peril by peril, and Rohan | film | 3 | Four perils sum to €433.51; Rohan 0.2443 × €4,588 = €1,120.85 | ep13.perils, ep13.rohan |
| ep13-s5 A year of claims | film | 5 | Poisson chances; S = ΣX; E[S]; Var[S] with CV 1.0 (assumption); sd €3,207 | ep13.rohan |
| ep13-d2 How many claim nothing? | decision | 3 | λ = 0.1138; choose 11% / 50% / 89% → e^(−λ) 0.8924 vs data 0.8921 | ep13.lump |
| ep13-s6 The lump at zero | film | 4 | Showpiece histogram of 34,996 full-year policies' yearly cost, zoomed ×20 | ep13.lump |
| ep13-s7 Tweedie | film | 4 | φμ^p; Poisson / compound / Gamma tiles; slider for p redraws μ^p, 2^p; 1.5–1.7 band | ep13.power |
| ep13-d3 Choose p | decision | 4 | Slider through eight Tweedie fits; find the peak (p = 1.5); compound reading 88.86% vs 89.21% | ep13.profile |
| ep13-d4 Why is area F cheap? | decision | 3 | freMTPL2 Guide 9: 1.219 vs 1.044 → implied severity 0.856 | ep13.fremtpl2 |
| ep13-s8 One model or two? | film | 3 | Pros and cons; build both; Rohan's pure premium €1,366.96 | ep13.rohan |

Decisions: d1 (hints: adding counts the base twice; averaging ignores compounding), d2 (hints: λ is
not the chance of none; 50% needs λ ≈ 0.7), d3 (slider, ends at the peak once both neighbours are
seen), d4 (hints: diesel agrees so the fit works; size changes certainty not direction).

## More info plan
Units cancelling; which factors in which model; regrouping a product; the log rule with the base
logs; why multiply in plain numbers; 8+ cars; why × 1; log bars; adding perils (and the rounding
gap to €433.60); where Rohan's numbers came from; the Poisson chances; compound Poisson; E[S] in
three steps; Var[S] in words (size wobble + count wobble) with the labelled CV assumption; sd and
pooling; e to a small negative power; reading the zoomed bars; why neither Poisson nor Gamma fits;
the parts of φμ^p; λ = μ^(2−p)/(φ(2−p)); 2^p; profile likelihood as a recipe; reading the curve;
the fitted compound reading; undoing the mix for area F; when to use which; Rohan's lines.

## Quiz plan (12 own)
q01 mix relativities (numeric); q02 add coefficients (numeric); q03 mixed table (table); q04 peril
by peril (numeric, table picture); q05 E[S] (numeric); q06 sd of S (numeric); q07 policies at €0
(numeric); q08 variance power ratio (numeric); q09 choose p (choice, bars picture); q10 mixing slip
(spotError); q11 one model or two (multiSelect); q12 what to check when Tweedie and frequency
disagree (choice, bars picture).

## Cheat sheet
Relativities multiply; missing factor × 1; Σ over perils; E[S] and Var[S]; e^(−λ); Tweedie φμ^p and
profile likelihood. Terms: compound Poisson, Tweedie, variance power, profile likelihood, lump at
zero, pure premium relativity.
