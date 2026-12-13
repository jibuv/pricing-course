# Episode 05: Fitting by maximum likelihood (The Balance Scales)

## Purpose
The learner can fit a Poisson model (base × age factor × car factor) to the Tiny Motor Book
with a pencil, knows why the answer is the maximum likelihood answer (the balance property),
and knows what software does instead (Newton's method, IRLS).

## Outcomes
- Write a likelihood as a product of independent chances and a log-likelihood as a sum.
- Read a derivative as the slope of a tangent; use d(ln x)/dx = 1/x and d(cx)/dx = c.
- Derive λ̂ = N/E from ℓ(λ) = N ln λ − λE.
- State the balance equations and solve them by Bailey's iteration.
- Explain why margins balance but cells do not (three numbers, four cells).
- Take one Newton step; say in words what IRLS solves each round.

## Colour world
Background #4A2A12 (warm brass). Tones: claims = actual claims (left pans), model = predicted
claims and fitted numbers (right pans, factor chips), exposure = car-years, cost = the
log-likelihood curve, premium = tangent lines and slopes, right = level / the winning answer.

## Terms introduced
- likelihood: the probability a choice of numbers gives to the data actually seen.
- maximum likelihood: choose the numbers with the highest likelihood.
- log-likelihood: the log of the likelihood; a sum instead of a product.
- derivative: the slope of a curve at a point (slope of its tangent).
- balance property: predicted total = actual total for every level of every factor.
- minimum bias / Bailey: solving the balance equations factor by factor, round after round.
- IRLS / Newton's method: ride tangent lines to where a slope is zero; IRLS does it for all numbers at once.

## Scenes (45 pages)
| Scene | Kind | Pages | What happens |
|---|---|---|---|
| ep05-s1 Choosing the numbers | film | 3 | Scales, model shape, Tiny Book, the principle |
| ep05-s2 The probability of all the data | film | 3 | Three drivers 0/1/0, Poisson chances, product = 0.0741 |
| ep05-d1 Which frequency fits best? | decision | 3 | Choose λ = 0.1, 1/3 or 0.5; bars reveal 1/3 |
| ep05-s3 Logs turn a product into a sum | film | 4 | 3,500 tiles; log rule; same top; ℓ(λ) = 361 ln λ − 3,500λ |
| ep05-s4 Slopes and hilltops | film | 5 | Curve, tangent +1,657 → −921, flat top; two rules; slope 361/λ − 3,500 |
| ep05-d2 Find the top | decision | 3 | Slider over λ; tangent and slope follow; stops at 0.1031 |
| ep05-s5 The obvious answer, proved | film | 2 | Algebra to λ̂ = N/E |
| ep05-s6 Two factors: the balance equations | film | 4 | μ per cell, slope for y, young balance, four scales |
| ep05-d3 Which scales will balance? | decision | 3 | After an age step: age scales only |
| ep05-s7 Bailey by hand | film | 5 | Round 1 age/car steps, summary, round 2, settle at 0.0780 / 1.626 / 1.438 |
| ep05-d4 Level margins, uneven cells | decision | 4 | Cells vs totals; why cells cannot match |
| ep05-s8 What software does | film | 6 | Newton on the slope curve; IRLS update; table vs Bailey; recipe |

Decisions are never guesses: d1 shows L(λ) = λe^−3λ and the record; d2 shows the slope readout;
d3 shows the step rules; d4 shows four cells and three numbers. Each wrong answer gets a hint
with the page's own numbers.

## More info plan
Every derivation step lives in More info: Poisson chances, the product rule for independent
events, log rule check, the book's log-likelihood from car-years, slope and tangent, the two
rules checked numerically, the general proof of λ̂ = N/E, one cell's log-likelihood, the slope
for y with no step skipped, balance property and minimum bias, Bailey rounds 1 and 2 in full,
fitted cells, a Newton step, every Newton step, and the IRLS update in words.

## Quiz plan (12)
MLE frequency (numeric, table picture); likelihood product (numeric); which way is the top
(choice, line picture); two rules (numeric); broken derivation (spotError); Bailey age step
(numeric, table picture); Bailey car step (numeric); hidden cell from the balance property
(numeric, table picture); what a fitted model matches (multiSelect); steps in order (order);
a Newton step (numeric); a margin that does not balance (choice, judgement).

## Cheat sheet
Likelihood = product; log rule; two derivative rules; best λ = N/E; balance equations; IRLS.

## Figures
`tools/bible/figures_ep05.py`: three-driver chances and curve, the book's log-likelihood curve,
slider stops and tangents, ln-slope check, pencil Bailey (rounded as shown), fitted cells,
Newton steps, IRLS rounds. Reconciled in `tests/unit/tools/bible/test_figures_ep05.py`.

## Hands on to later episodes
- The derivative as a slope pays off in episode 16 (gradient descent).
- The young-sports gap (77 against 72.9) is tested in episode 9 and modelled in episode 11.
- Frequency Street (episode 6) fits five factors with the same machinery.
