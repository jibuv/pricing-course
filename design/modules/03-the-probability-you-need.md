# Episode 3: The probability you need (The Dice Hall)

## Purpose
The learner leaves able to treat a claim count and a claim cost as random variables: compute an
expected value, variance and standard deviation from a table; use e, exp and ln and the two rules
that make powers and logs add; compute Poisson chances (and why λ = frequency × exposure); explain
overdispersion from a mix of drivers and name its two fixes; describe why a Gamma suits claim sizes.
Bernoulli and binomial are planted for episode 8.

## Outcomes
- Compute E[X], E[X²], Var(X) and SD from a small table.
- Use eᵃ·eᵇ = eᵃ⁺ᵇ and ln(ab) = ln a + ln b; solve 1 − e^(−λ) = s for λ with ln.
- Compute P(N = k) for a Poisson, and P(at least one) = 1 − e^(−λ), with λ scaled by exposure.
- Show that a mix of two Poisson groups has variance above its mean; compute φ and a negative binomial k.
- Compute Bernoulli and binomial chances, means and variances.
- State that a Gamma has mean αθ, variance αθ², constant CV 1/√α, so spread grows with the mean.

## Colour world
Background #3B1F4A. Course tones: claims = counts (and the variance), model = expected values and fitted
curves, cost = claim sizes, exposure = time at risk, premium = careful drivers / negative binomial,
sun = e, ln results and the dispersion parameter, sky = rain and the area under the density.

## Terms introduced
random variable, expected value, variance, standard deviation, factorial, natural logarithm, Poisson,
overdispersion, quasi-Poisson, dispersion parameter, negative binomial, Bernoulli, binomial, skewed,
Gamma distribution, coefficient of variation (lognormal named only).

## Scenes (12 scenes, 46 pages)
| Scene | Kind | Pages | What happens |
|---|---|---|---|
| ep03-s1 A number decided by chance | film | 4 | dice and a car; table of N; E[N] and E[N²] columns build; Var formula |
| ep03-d1 Finish the variance | decision (choice) | 3 | pick Var = 0.16 − 0.0144; hints for forgetting to square, to subtract, or keeping only (E[N])² |
| ep03-s2 e, exp and ln | film | 4 | compounding bars creep to 2.718; exp/ln machine; power rule with e^(−0.05)²; log rule with ln 2 + ln 3 |
| ep03-s3 The Poisson distribution | film | 5 | factorial pills; formula builds; λ = 0.1 bars 0.905 / 0.090 / 0.0045; mean = variance = λ; P(≥1) |
| ep03-s4 Rain on the car park | film (showpiece, dial) | 2 | claims rain on 1,000 cars; learner turns λ and watches cars and bars |
| ep03-d2 Half the cars claim | decision (dial) | 3 | turn λ until 50% claim; reveal λ = ln 2 = 0.693 |
| ep03-s5 Half a year, half the λ | film | 3 | year split in halves; e^(−0.05)·e^(−0.05) = e^(−0.1); λ = frequency × exposure |
| ep03-s6 Careful and risky drivers | film | 5 | Small Motor Book counts vs Poisson; two-group mix computed; overdispersion named |
| ep03-d3 When does variance equal mean? | decision (slider) | 5 | slide the risky λ until variance = mean (only at 0.05); quasi-Poisson φ = 1.067; negative binomial k = 2.25 |
| ep03-s7 Yes or no | film | 3 | Bernoulli p = 0.0952, variance 0.0861; binomial three cars, P(1) = 0.243 |
| ep03-s8 How big is a claim? | film | 5 | Small Motor Book partial-damage histogram; skew; density and area 42.1%; Gamma α = 1.12, θ = €2,407; CV |
| ep03-d4 Twice the mean | decision (choice) | 4 | SD of €4,000 claims with α = 2: €2,828; wrap-up of the toolkit |

Decisions are never guesses: d1 and d4 have every input and formula on screen; d2 and d3 are found by
moving the control while live readouts show the quantity asked for.

## More info plan
30 of 46 pages: random variables; E[N] step by step and as a long-run average; variance as average squared
distance; SD; where e comes from; exp and ln; why powers add; the log rule; factorials; Poisson assumptions;
λ = 0.1 worked to k = 3; mean = variance check; chances to counts; dial guide; solving with ln; adding
Poissons; exposure; the book's mean/variance; where the Poisson misses; the mix step by step; quasi-Poisson;
negative binomial; Bernoulli and binomial; skew; density as area; fitting the Gamma; CV constant and the
lognormal; d4 arithmetic.

## Quiz plan (12 own generators)
q01 E[X] (numeric, table picture) · q02 E, E², Var (table) · q03 Poisson P(k) (numeric) · q04 P(≥1) for part of a
year (numeric) · q05 λ from a target share with ln (numeric) · q06 variance slip (spotError) · q07 two-group mix
variance (numeric, bars picture) · q08 judging overdispersion (multiSelect) · q09 binomial exactly one (numeric) ·
q10 Gamma SD at a higher mean (numeric, bars picture) · q11 log rule (choice) · q12 rank Poisson outcomes (order).

## Cheat sheet
E[X], Var; power and log rules; Poisson formula; λ = frequency × exposure; overdispersion fixes; Gamma and Bernoulli.
Terms: random variable, Poisson, overdispersion, dispersion parameter, Gamma distribution, binomial.

## Figures
`tools/bible/figures_ep03.py` (`bibleFigures.ep03`): table, e, factorials, poisson, half, book (Small Motor
Book full-year claim counts), mix, yes_no, sizes (Small Motor Book partial-damage sizes, Gamma by moments,
curve), spread, half_target. Reconciled in `tests/unit/tools/bible/test_figures_ep03.py`.

## Checks before building
Figures exist in the bible; term check clean; every decision's facts are on screen.
