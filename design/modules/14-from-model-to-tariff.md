# Episode 14: From model to tariff (The Price Tag Office)

## Purpose
The story's climax. The learner turns model output into a price: rebalances a base rate for the
off-balance, loads a pure premium for fixed and variable expenses and profit, applies a no-claim
bonus, and rebuilds Rohan's technical price line by line. The episode ends on the planted question:
why is his €1,200 quote below the technical price?

## Outcomes
- The learner can compute an off-balance factor and a rebalanced base rate, and build a rate change on top.
- The learner can say which cells pay more and which pay less after rebalancing.
- The learner can derive and use G = (PP + F) ÷ (1 − v − p), and explain why adding v + p on top falls short.
- The learner can tell percentage points from percentage changes.
- The learner can apply an NCB scale multiplicatively and spot double counting with a past-claims factor.
- The learner can assemble a technical price from frequencies, severities and loadings.

## Colour world
Background #13404A (ep14). cost = expected claims and the pure premium; premium = gross premium,
prices and the technical price; exposure = car-years; claims = claim frequencies; model = relativities;
sky = fixed expense; rose = variable expense; sun = profit loading; right/wrong = cheaper/dearer.

## Terms introduced
- off-balance: the change in the overall rate level caused only by new relativities.
- rate level: the overall level of a tariff's prices for a fixed mix of business.
- gross premium: the full price charged, pure premium plus loadings.
- fixed expense: euros per policy. variable expense: a percentage of the premium.
- profit loading: a percentage of the premium kept as margin.
- permissible loss ratio: 1 − v − p, the share of premium allowed for claims and fixed costs.
- no-claim bonus (NCB): a discount for claim-free years, applied as a multiplier.
- technical price: claims plus expenses plus profit, less the NCB, on the insurer's own numbers.

## Scenes (45 pages)
| Scene | Kind | Pages | What happens |
|---|---|---|---|
| ep14-s1 The Price Tag Office | film | 3 | Blank tag; the three jobs; technical price defined |
| ep14-s2 The off-balance | film | 4 | Tiny Book old tariff, income €1,233,600; new relativities at €300 give €1,388,962.56 |
| ep14-d1 Rebalance the base | decision | 3 | Choose €266.44 (vs keep €300, vs inverted €337.78); formula built |
| ep14-s3 Who pays more | film | 3 | Diverging bars by cell (thickness = car-years); 57% of car-years cheaper; +5% rate change |
| ep14-s4 Expenses and profit | film | 2 | Fixed, variable, profit cards |
| ep14-d2 Load the premium | decision | 3 | Choose €440 (vs €412.50 "25% on top", vs €430 fixed added after); hints check each option |
| ep14-s5 The loading formula | film | 6 | Algebra G = PP + F + vG + pG → G = (PP + F) ÷ (1 − v − p); permissible loss ratio; slider on v: points vs per cent |
| ep14-s6 The no-claim bonus | film | 4 | India staircase, slider through years; UAE reported scale; multiplicative rule |
| ep14-d3 Counted twice? | decision | 3 | Past-claims factor 1.30 and 20% NCB: ratio 1.625; plant for episode 17 |
| ep14-s7 Rohan's price tag | film | 7 | Showpiece: OD frequency, OD severity, OD line, TP property, TP injury + large-loss load, pure premium |
| ep14-d4 Gross up Rohan | decision | 3 | Choose the gross premium (vs added on top, vs fixed not grossed up); three tag lines |
| ep14-s8 The technical price | film | 4 | Where the gross goes; NCB 0%; technical price; the €1,200 quote and the open question |

All figures: bibleFigures.ep14 (tools/bible/figures_ep14.py) and bibleFigures.rohan.

## Quiz plan (12 own)
q01 off-balance base (numeric, table picture); q02 off-balance factor (numeric); q03 who pays more
(multiSelect, bars picture); q04 rate change on top (numeric); q05 gross premium (numeric);
q06 derivation slip (spotError); q07 points vs per cent (choice); q08 loading table (table);
q09 NCB on India's scale (numeric, bars picture); q10 NCB double counting (multiSelect);
q11 order of the price-building steps (order); q12 a whole price tag (numeric).

## Cheat sheet
Off-balance formula; rate change on top; G formula; permissible loss ratio; NCB multiplier; points vs per cent.

## Checks before building
Figures exist; term check clean; every decision's facts are on screen; the twist is planted only
(no later-episode terms).
