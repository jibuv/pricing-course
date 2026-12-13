# Episode 04: From regression to GLM (The Translator)

## Purpose
The learner can say what a generalised linear model is made of (a distribution, a linear
predictor and a link function) and explain why a log link turns a sum of coefficients into a
tariff that multiplies: base rate × relativities. They see why a straight line fitted by least
squares fails for claims, how a factor becomes dummy variables in a design matrix, and how to
read a coefficient as a relativity. How coefficients are found is left to episode 5.

## Outcomes
- The learner can compute a sum of squared errors and find the least squares slope of a U-shaped total.
- The learner can give three reasons a straight line fails for claim counts and sizes.
- The learner can name the three parts of a GLM and match distribution and link to a target.
- The learner can count coefficients (1 + Σ(k − 1)) and write a policy's design-matrix row.
- The learner can turn β into a relativity e^β, price by multiplying, and know when β ≈ % change.
- The learner can state the variance function for Poisson (μ) and Gamma (μ²).

## Colour world
Background #0F4A3C. model (violet) = coefficients, η, fitted lines; premium (teal) = relativities,
base rate, tariff; claims (coral) = counts; cost (gold) = repair bills and claim sizes;
exposure (sky) = car-years; rose = errors and their squares; wrong = impossible predictions.

## Terms introduced
- least squares: choose the line that makes the sum of squared errors smallest.
- GLM / generalised linear model: distribution + linear predictor + link function.
- linear predictor: η = β0 + β1x1 + …
- link function: joins η to the average μ; log link ln μ = η; identity μ = η; logit for probabilities.
- dummy variable: a 0/1 column for one non-base level.
- base level: the level with the most exposure; no dummy.
- design matrix: one row per policy or cell, one column per coefficient.
- coefficient: a number the model chooses (β).
- relativity / relativities: e^β, the factor a level multiplies the base rate by.
- base rate: e^β0, the prediction at every base level.
- variance function: V(μ) in Var = φV(μ); μ for Poisson, μ² for Gamma.

## Scenes (44 pages)
| Scene | Kind | Pages | What happens |
|---|---|---|---|
| ep04-s1 The Translator | film | 3 | Tiny Book coefficients go into a machine; a tariff comes out |
| ep04-s2 A straight line | film | 4 | Four cars; y = mx + c built; errors; squared errors as real squares (3.40) |
| ep04-d1 Find the least squares line | decision (slider) | 3 | Learner turns the line about the average point until the squares total 0.20 at m = 1.4 |
| ep04-s3 Why a line fails | film | 4 | Line predicts −2.54 claims; 925/72/3 dot grid; claim-size spread doubles with the mean |
| ep04-s4 Three parts | film | 4 | Distribution, linear predictor, link (identity, log, logit) |
| ep04-s5 Dummies | film | 4 | Body type: sedan is base (most exposure); three 0/1 columns |
| ep04-d2 Count the coefficients | decision | 3 | 12 / 13 / 18; answer 1 + 3 + 3 + 2 + 2 + 2 = 13 |
| ep04-s6 Design matrix | film | 3 | Tiny Book rows with η; Rohan's 13-column row |
| ep04-s7 The log link multiplies | film | 4 | e^(sum) = product; two rulers (+0.405 ↔ ×1.5); 0.08 → 0.12; small-β table |
| ep04-d3 Price a young sports driver | decision | 3 | €666.80 / €720 / €780; €400 × 1.5 × 1.3 = €780 |
| ep04-s8 Coefficients to tariff | film | 4 | −2.551, 0.486, 0.363 → 0.0780, 1.626, 1.438; four cells; η = −1.702 |
| ep04-s9 Numbers and spread | film | 5 | e^(βx) per year; ln(value) power law; Var = φV(μ); recap |

Decisions: d1 is found by moving the slider (live total on screen; the readout says when the
squares grow); d2's facts (levels per factor) are in the table; d3's relativities are on the card.

## Figures
`tools/bible/figures_ep04.py` → `bibleFigures.ep04`: line, negative, counts, spread, dummies,
design, log_link, tiny_tariff, continuous. Tiny fit from `bibleFigures.tiny.fit`.

## Quiz plan
14 generators (ep04-q01…q14): SSE (table picture), best slope from a quadratic, coefficient
count (table picture), base level choice (bars picture), e^β, multiplicative price, spot the
added loadings, three parts (multiSelect), design-matrix row (table), continuous factor (line
picture), distribution + link choice, Gamma standard deviation from φμ², order of steps,
judgement: a relativity is measured from the base level.

## Cheat sheet
Least squares; GLM = three parts; log link; e^(sum) = product; k − 1 dummies and 13; Var = φV(μ).

## Hands on to later episodes
Fitting the coefficients (episode 5). The logit link returns in episodes 8 and 15.
