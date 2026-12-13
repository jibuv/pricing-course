# Episode 07: Severity and large losses (The Severity Garage)

## Purpose
The learner can fit and read a Gamma severity GLM on claiming policies with claim-count weights,
describe skewed claims with the mean, median and percentiles, and cap large losses with a fair
excess loading, trending before capping.

## Outcomes
- The learner can build a severity row: average claim as the response, number of claims as the weight.
- The learner can show why an average of n claims has variance σ² ÷ n and spread σ ÷ √n.
- The learner can predict a severity from a Gamma GLM with a log link by multiplying relativities.
- The learner can find a median and a nearest-rank percentile and say why the price uses the mean.
- The learner can cap claims, compute the excess loading and the limited expected value.
- The learner can explain why trend comes before capping.

## Colour world
Background #3A2340, accent #FFB03B. cost (amber) = claim amounts; claims (coral) = claim counts
and weights; model (purple) = fitted relativities and their ranges; right (lime) = true values;
rose = the part of a claim above the cap; prompt (cream) = the cap and the loading.

## Terms introduced
- weights: how much each row counts in a fit; for severity, the number of claims.
- Gamma GLM: a GLM with a Gamma response, for positive right-skewed amounts.
- median: the middle claim once sorted.
- percentile: the p-th percentile has p% of claims at or below it (nearest-rank rule).
- excess loading: total claims ÷ capped claims.
- large loss: a rare claim big enough to swing an average on its own.
- limited expected value: the average claim if every claim is capped at c.

## Scenes
| Scene | Pages | What happens | Figures |
|---|---|---|---|
| ep07-s1 The Severity Garage | 3 | car into the garage; 500 dots, 27 lit (claiming policies); policy 890's row | ep07.policy_fit, ep07.example_policy |
| ep07-s2 Averages that wobble | 4 | strips of single claims, averages of 4 and 16; σ²/n built; weight = n | ep07.wobble |
| ep07-d1 How much to trust an average | 3 | decision: weight of 16 claims vs 1 (same / 4 / 16) | ep07.trust |
| ep07-s3 The Gamma GLM | 4 | response/weight/model cards; multiplicative formula; fitted relativities; ranges with true ticks | small.od_partial_severity, ep07.true_sev, ep07.book_average |
| ep07-s4 Mean, median and percentiles | 5 | histogram of 2,754 repairs; median, mean; percentile ladder; 99th as a cap candidate | ep07.repairs |
| ep07-d2 Which average goes into the price? | 3 | decision: median / mean / largest | ep07.repairs |
| ep07-s5 Capping, and putting the cut back | 4 | ten claims; cap €10,000; loading 1.127; limited expected value | ep07.ten |
| ep07-d3 Move the cap | 3 | slider decision: lowest cap with loading under 1.10 (€12,000) | ep07.ten |
| ep07-s6 Injuries to people | 4 | own damage vs third party; 150 injury claims, largest €129,252; cap €100,000 (planted); loading 1.0204; LEV €15,980 | ep07.injury, small.portfolio |
| ep07-d4 Trend first, then cap | 4 | decision: €95,000 two years ago, 5% trend, cap €100,000 → €100,000 | ep07.trend |
| ep07-s7 Rohan's repair bill | 4 | €2,572 × 1.476 = €3,796 (model €3,795); tools recap | ep07.rohan, rohan.od_severity |

Decisions are never guesses: every fact needed is on screen (the strips and σ²/n before d1; the
total paid and claim count in d2; a live loading readout in d3; claim, trend factor and cap in d4).

## More info plan
Why only claiming policies (counts add up); variance of an average derived; weights as "add tops
and bottoms"; the Gamma variance φμ²; reading relativities with a worked prediction and the
policy-level vs claim-level fit; model against truth (base a little high, book average close);
median and nearest-rank percentiles with positions; mean above median; large loss and capping;
excess loading as a fair loading; limited expected value; the caps either side of the limit;
the heavy injury tail; the cap's percentile; trend order with a €120,000 example; Rohan step by step.

## Quiz plan
14 own generators (ep07-q01…q14): severity row (table), spread of an average (numeric), which
policies enter (multiSelect), weighted average (numeric, picture), Gamma prediction (numeric,
picture), median (numeric), percentile position (numeric), capping five claims (table), excess
loading (numeric, picture), trend-before-cap (spotError), order of the work (order), what to know
before a cap (multiSelect), limited expected value (numeric, picture), mean or median (choice).

## Cheat sheet
See `src/content/ep07/sheet.js`.

## Hands on to later episodes
- The €100,000 cap and the injury excess are planted for episode 12's large-loss load.
- Rohan's €3,795 repair severity feeds episode 8's own-damage severity mix.
- Whether a range of plausible values misses its truth by chance is left to episode 9.
