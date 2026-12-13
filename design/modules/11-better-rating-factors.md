# Episode 11: Better rating factors (The Tuning Shop)

## Purpose
The learner leaves able to improve a working GLM's rating factors: add an interaction where two
factors meet, merge thin bands sensibly, let a numeric factor bend with a hinge spline, spot
aliasing and multicollinearity, and stop a few claims from fooling the model with credibility,
territory smoothing and regularisation chosen by cross-validation. It pays off the puzzle from
Frequency Street (sports 1.364 and 18-24 1.902 above the truth): the missing young × sports term.

## Outcomes
- The learner can build an interaction as a product of dummies, count its (a − 1)(b − 1) parameters and combine its factor with the main effects.
- The learner can merge bands by adding claims and exposure, and choose neighbouring merges.
- The learner can read a hinge spline max(0, x − k) and compute a fitted value with it.
- The learner can derive the 1,082-claim standard, compute Z = √(n ÷ 1,082) and the blend; and Bühlmann's n ÷ (n + k).
- The learner can smooth an area with its neighbours by a weighted average.
- The learner can explain ridge, lasso and elastic net penalties and pick λ by cross-validation.

## Colour world
Background #1C3D35, accent #B79CFF. Course tones: claims = claim counts and frequencies, exposure =
car-years, cost = money and the over-€40k band, model = fitted values, the interaction column, Z and λ;
paper ticks mark the true values built into the Small Motor Book; wrong = the odd corner and wrong merges.

## Terms introduced
- interaction: one factor's effect depends on another's level; a product of dummies.
- banding: grouping a factor's values into ranges that share a relativity.
- spline: a line built from hinges max(0, x − k) that bends at knots.
- aliasing: a column made exactly from others; the fit cannot separate them.
- multicollinearity: strongly overlapping columns; wide standard errors, swinging relativities.
- credibility: the weight Z on a group's own experience against the book.
- Bühlmann: credibility Z = n ÷ (n + k).
- territory smoothing: an area's frequency as a weighted average with its neighbours.
- regularisation: a penalty on coefficient size that shrinks relativities towards 1.
- ridge: penalty λΣβ². lasso: penalty λΣ|β|, can drop a factor. elastic net: a mix of both.
- cross-validation: scoring fits on held-out parts of the data to choose settings such as λ.

## Scenes
Decisions: d1 diagnose the odd corner (options noise / young + sports / base level; hints: noise
would scatter A/E everywhere; rebasing changes no fitted value); d2 drag 18-20 and 75+ into
neighbouring bands (hint: neighbours, and 75+ matches 18-20 only by chance on 9 claims); d3 compute
Z for 271 claims (hints: 0.25 forgets the square root; 1.00 needs 1,082 claims); d4 pick λ from the
cross-validation chart (hints: λ = 0 and λ = 400 score worse on held-out data). Each rests on facts
on screen. Interactions beyond choice: drag (d2), slider for n (credibility showpiece), slider for λ.

### ep11-s1: A puzzle on the lift (film)

| Page | Caption | More info? |
|---|---|---|
| 1.1 | Welcome to the Tuning Shop. The frequency model already runs. Here we tune its rating factors until they tell the truth. |  |
| 1.2 | Remember the puzzle from Frequency Street: sports came out at 1.364 and 18-24 at 1.902, both above the true 1.30 and 1.80. | yes |
| 1.3 | Check each corner of the book: actual claims against what the model expected. Three corners sit close to 1. One does not. | yes |

### ep11-d1: Why are both too high? (decision)

| Page | Caption | More info? |
|---|---|---|
| 2.1 | Your call. Young drivers in sports cars had 107 claims where the model expected 85.4. Why are both relativities too high? |  |
| 2.2 | Choose the explanation that fits all four corners at once. |  |
| 2.3 | Young sports drivers claim more than 1.902 × 1.364 says. The model cannot fit that corner alone, so it raises both factors to get closer. | yes |

### ep11-s2: The interaction term (film)

| Page | Caption | More info? |
|---|---|---|
| 3.1 | The fix is an interaction term: one more column, the product of the two dummies. It is 1 only for young drivers in sports cars. | yes |
| 3.2 | Refit with it. 18-24 becomes 1.807, sports 1.257, and the interaction factor is 1.416. All three now sit near the truth. | yes |
| 3.3 | A young driver in a sports car: 1.807 × 1.257 × 1.416 = 3.216, against 2.594 without the term. The truth is 3.042. | yes |
| 3.4 | Rohan's own-damage frequency becomes 0.2443 claims a year, not 0.1950. Without the interaction, his price was too low. | yes |
| 3.5 | Interactions cost parameters: factors with a and b levels need (a − 1)(b − 1). Age × body in full is 3 × 3 = 9. We added just one. | yes |
| 3.6 | The Tiny Motor Book has the same corner. Its factor is only 1.056, and at the Test Track it was not significant: four cells are too few to see it. | yes |

### ep11-s3: Banding (film)

| Page | Caption | More info? |
|---|---|---|
| 4.1 | Rating factors often come in bands. An invented book splits drivers into six age bands. Some bands hold very few car-years. | yes |
| 4.2 | 18-20 has 120 car-years and 18 claims; 75+ has just 60 and 9. Their 0.1500 frequencies rest on a handful of claims. | yes |
| 4.3 | Merging two bands uses the rule from the Quote Desk: add the claims, add the exposure, then divide. Never average the two frequencies. | yes |

### ep11-d2: Merge the thin bands (decision)

| Page | Caption | More info? |
|---|---|---|
| 5.1 | Your call. Merge each thin band into one other band. Prices should change smoothly with age, so think about which merge a customer would call sensible. |  |
| 5.2 | Drag 18-20 and 75+ onto the band each one should join. |  |
| 5.3 | Merged: 18-24 at 0.1147, and 60+ at 126 ÷ 1,860 = 0.0677. Neighbours stay together and the price follows age smoothly. | yes |

### ep11-s4: Curves that bend (film)

| Page | Caption | More info? |
|---|---|---|
| 6.1 | Age is really a number. A straight line on the log scale can only fall or only rise, so it misses the U-shape of the four Small Motor Book bands. | yes |
| 6.2 | The hinge max(0, age − 40) is 0 up to the knot at 40, then grows by 1 a year. A line built from hinges, a spline, bends at each knot. | yes |
| 6.3 | Fitted: the slope is −0.0514 before 40 and 0.0151 after. The curve bends up again, and the deviance falls from 153.1 to 5.6. | yes |

### ep11-s5: Two factors, one story (film)

| Page | Caption | More info? |
|---|---|---|
| 7.1 | Two factors can tell the same story. In the Small Motor Book 59.3% of sports cars are worth over €40k; only 2.0% of hatchbacks are. |  |
| 7.2 | The correlation coefficient measures how two columns move together, from −1 through 0 to +1. The sports dummy and the over-€40k dummy score 0.32. | yes |
| 7.3 | When two columns overlap heavily, the model struggles to split an effect between them. Standard errors widen and relativities swing. That is multicollinearity. | yes |
| 7.4 | If the overlap were perfect, every sports car over €40k and no other car, the two columns would be identical. No fit can separate them. That is aliasing. | yes |

### ep11-s6: Credibility (film)

| Page | Caption | More info? |
|---|---|---|
| 8.1 | How many claims before a group's own experience can be trusted? Claim counts are random: a count N has a standard deviation of √N. | yes |
| 8.2 | Ask for the count to land within 5% of its expected value 90% of the time: 1.645√N ≤ 0.05N. | yes |
| 8.3 | Divide both sides by 0.05√N: √N ≥ 32.9, so N ≥ 32.9² ≈ 1,082 claims. That is the standard for full credibility. | yes |
| 8.4 | Fewer claims earn partial credibility, Z = √(n ÷ 1,082). The estimate blends the two: Z × own experience + (1 − Z) × the whole book. | yes |
| 8.5 | Drag n up. An area's own frequency is 0.0950; the book's is 0.0683. Watch the blend leave the book and reach the area at 1,082 claims. |  |
| 8.6 | Bühlmann's version: Z = n ÷ (n + k), where k compares the noise inside a group with the real differences between groups. With k = 400, 271 claims give 0.404. | yes |

### ep11-d3: How far to trust 271 claims (decision)

| Page | Caption | More info? |
|---|---|---|
| 9.1 | Your call. An area has 271 claims. Its own frequency is 0.0950; the book's is 0.0683. What credibility does it earn? |  |
| 9.2 | Work out Z with the formula on screen, then choose. |  |
| 9.3 | √(271 ÷ 1,082) = √0.25 = 0.50. Blend: 0.50 × 0.0950 + 0.50 × 0.0683 = 0.0817. | yes |

### ep11-s7: Territory smoothing (film)

| Page | Caption | More info? |
|---|---|---|
| 10.1 | Places need the same care. Five invented neighbouring areas: C is small, 150 car-years, and its 0.1200 stands out. |  |
| 10.2 | Territory smoothing replaces each area's frequency with a weighted average of itself and its neighbours. Here each neighbour counts half as much as the area itself. | yes |
| 10.3 | For C: 89.5 ÷ 1,300 = 0.0688, down from 0.1200. The big areas barely move: their own claims outweigh their neighbours'. |  |

### ep11-s8: Regularisation (film)

| Page | Caption | More info? |
|---|---|---|
| 11.1 | The bodily-injury model has only 150 claims, and its relativities wander: 60+ came out at 0.719 against a true 1.20. |  |
| 11.2 | Regularisation adds a penalty to the fit. Ridge minimises deviance + λΣβ²: large coefficients cost extra, so each is pulled towards 0, which is relativity 1. | yes |
| 11.3 | Turn λ up. Every relativity slides towards 1, the shaky ones furthest. Somewhere between no penalty and too much lies a better balance. |  |
| 11.4 | Lasso uses λΣ\|β\| instead, and can push a coefficient exactly to 0. At λ = 20, both location relativities are 1: the factor drops out. Elastic net mixes both penalties. | yes |

### ep11-d4: Choose λ by cross-validation (decision)

| Page | Caption | More info? |
|---|---|---|
| 12.1 | Your call. Cross-validation: split the policies into 5 parts, fit on 4, score the one left out, and repeat for each part. Which λ should the model use? |  |
| 12.2 | Choose the λ the chart supports. |  |
| 12.3 | λ = 5, held-out deviance 65.0. 18-24 moves from 2.172 to 1.924, nearer the true 2.00. A few claims no longer fool the model. | yes |

## More info plan
Derivations and arithmetic with the page's own numbers: the A/E corners, the interaction's
deviance drop and interval, the combined relativity and Rohan's frequency factor by factor, the
parameter count, the Tiny Motor Book's 1.056, merged band arithmetic, the hinge at age 60, the
correlation recipe, why overlap widens errors, the full-credibility algebra step by step, Bühlmann's
k, territory smoothing weights, the ridge penalty at λ = 10, the lasso path, and what λ = 5 changed.

## Quiz plan (12 own)
q01 combined relativity (numeric); q02 interaction parameters (numeric); q03 merged band (numeric,
table picture); q04 averaging bands (spotError); q05 hinge spline value (numeric); q06 Z by square
root (numeric, line picture); q07 blend (table); q08 Bühlmann Z (numeric); q09 territory smoothing
(numeric, bars picture); q10 penalties (multiSelect); q11 λ from cross-validation (choice, bars
picture); q12 overlapping factors judgement (choice). The lead adds review questions.

## Cheat sheet
See `src/content/ep11/sheet.js`: interaction column, merged band, hinge, full credibility, blend
and Bühlmann, ridge and lasso; terms interaction, banding, aliasing, credibility, regularisation,
cross-validation.

## Checks before building
Figures in `tools/bible/figures_ep11.py` (reconciled by `tests/unit/tools/bible/test_figures_ep11.py`);
term check clean; every decision's facts are on screen before it is asked.
