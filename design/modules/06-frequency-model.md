# Episode 6: The frequency model (Frequency Street)

## Purpose
The learner can fit and read a Poisson frequency GLM with an exposure offset on the Small Motor
Book, price one car from its rounded relativities, rebase a factor without moving any price, and
explain why one-way tables mislead when factors travel together.

## Outcomes
- Write ln(expected claims) = ln(exposure) + β0 + β1x1 + … and say why ln(exposure) has coefficient 1.
- Compute expected claims = exposure × base × relativities for any car (with part-year exposure).
- Rebase a factor: relativities ÷ k, base × k; show predictions are unchanged.
- Compute a one-way relativity and explain confounding and the double count it causes.
- Recognise Simpson's paradox in a two-by-two.
- Read a range of plausible values (meaning only; how it is built comes in episode 9).

## Colour world
Background #12424F, accent #FF7A59. exposure = time at risk (bars, ln(exposure)); claims = claim
counts and expected claims; model = fitted relativities, base frequency, ranges; sun = the true
values and the rebased column; wrong = one-way figures that mislead; cost = sports-car shares.

## Terms introduced
- offset: a known term in the linear predictor with coefficient fixed at 1 (here ln(exposure)).
- one-way: a table or relativity using one factor alone, ignoring the others.
- confounding: two factors travelling together, so a one-way figure mixes their effects.
- Simpson's paradox: a comparison true in every group reverses when the groups are added.
- rebasing: choosing a different base level; relativities ÷ k, base × k, predictions unchanged.

## Scenes (42 pages)
| Scene | Kind | Pages | Content | Figures |
|---|---|---|---|---|
| ep06-s1 Frequency Street | film | 2 | Arrival; the Small Motor Book's own-damage claims | small.portfolio, small.od_frequency.one_way_* |
| ep06-s2 The offset | film | 5 | Half-year car expects half; adding Poissons; log of a product; offset; undo the log | ep06.offset |
| ep06-d1 Fix the number in front | decision | 3 | Slider: find c so a half-year car expects half the claims | ep06.offset |
| ep06-s3 The model | film | 5 | Base car and frequency; dots; ranges; true ticks (10 of 10 inside); the sports / 18–24 puzzle | small.od_frequency.model, .true, ep06.plant, ep06.grouped |
| ep06-s4 Pricing one car | film | 3 | exposure × base × factors; Rohan 0.1950 | ep06.rohan |
| ep06-d2 Price a second car | decision | 3 | Choose expected claims of a 6-month car (0.0232) | ep06.second_car |
| ep06-s5 Rebasing | film | 2 | Hatchback as base: ÷ 0.900, base × 0.900 | ep06.rebasing |
| ep06-d3 Does the price move? | decision | 3 | Sports car after rebasing: 0.0836, unchanged | ep06.rebasing |
| ep06-s6 One-way tables | film | 4 | Tiny Book one-way vs model; 40% vs 20% sports; confounding | ep06.tiny |
| ep06-d4 Why the one-way price is too high | decision | 3 | Diagnose the double count (2.823 vs 2.406; model 2.338) | ep06.tiny, tiny.raw |
| ep06-s7 Simpson's paradox | film | 4 | Invented two-by-two: A worse overall, better in each age group | ep06.simpson |
| ep06-s8 Five factors at once | film | 5 | Small Book: age and body unrelated so one-way ≈ model; value band confounded by body; five-factor fit puts it near 1 | ep06.mix, ep06.five |

Decisions: d1 (slider; hints say too long / too short), d2 (wrong: forgot exposure; added factors),
d3 (wrong: old base with new relativity; new base with old relativity), d4 (wrong: too few claims;
repair cost). Every fact needed is on screen before each ask.

## More info plan
Adding Poissons; log of a product; the offset with ln(0.5) = −0.693; 0.5^c; grouped vs policy-level
fits (identical, via the balance equations); why a range; the puzzle in numbers; Rohan's running
products; the second car; why rebase; rebasing line by line; why predictions cannot change; one-way
by hand; the shares; confounding; the double count in numbers; Simpson's arithmetic; five factors.

## Quiz plan (12 own)
q01 exposure × rate (numeric); q02 price a car (numeric, table picture); q03 rebased relativity
(numeric); q04 rebased base (numeric); q05 why coefficient 1 (choice); q06 undo the log with an
offset (numeric); q07 rebasing slip (spotError); q08 one-way table by hand (table); q09 confounding
(multiSelect); q10 Simpson ratio (numeric, bars picture); q11 rank three cars (order); q12 what
else to check before trusting a one-way metro factor (choice, bars picture).

## Cheat sheet
Offset formula; exposure × base × relativities; price from rounded factors; rebasing ÷ k / × k;
one-way double counting; Simpson's paradox. Terms: offset, one-way table, confounding, Simpson's
paradox, rebasing, range of plausible values.

## Hands on to later episodes
- Episode 9 builds the ranges of plausible values.
- Episode 11 explains why sports (1.364) and 18–24 (1.902) sit above the truth; Rohan's 0.1950 is
  his frequency before that improvement.
- Episode 12 reuses the offset to borrow from property damage.
