# Episode 17: Traps and failures (The Crash Museum)

## Purpose
The learner can look at a pricing result and diagnose the classic mistakes from its numbers:
lost rows, exposure handled wrongly, averaged ratios, multiplied one-way tables, missing trend,
odds read as relativities, a no-claim bonus counted twice, overfitting, leakage, selection bias
and a forgotten off-balance. It closes the road with Rohan's quote and a send-off to The Lab,
The Forum and the capstone.

## Outcomes
- The learner can spot a join that dropped claim-free policies from a frequency above 1.
- The learner can explain why exposure is an offset with coefficient 1, not a fitted variable.
- The learner can recompute a portfolio frequency, a trend factor, a probability from an odds
  ratio, an NCB ratio and an off-balance base from a crashed model's working.
- The learner can tell overfitting, leakage and selection bias apart from their symptoms.
- The learner can ask of any variable "is it known at quote time?" and of any data "who is in it?"

## Colour world
Background #3A1414, accent #FF4F6D. Brass (#E2B866) is decoration only (plinths, placards,
labels). Data tones keep their course meanings; `wrong` marks the crashed figure, `right` the
corrected one; stamps reveal each cause.

## Terms introduced
- leakage: fitting with information known only after the event being predicted.
- selection bias: data from a group chosen by a process linked to the risk.

## Scenes (41 pages)
| Scene | Kind | Pages | Content | Figures |
|---|---|---|---|---|
| ep17-s1 The Crash Museum | film | 3 | hall of 11 plinths, guide walks, how a visit works | — |
| ep17-d1 Exhibit 1 | decision | 3 | click the first wrong line (inner join) | ep02.join.book |
| ep17-s2 Exhibit 2 | film | 4 | exposure as a variable, γ = 1.673; learner drags months 12 → 1; free ln(exposure) 0.990 | ep17.exposure |
| ep17-d2 Exhibit 3 | decision | 3 | why is 1.757 × 1.607 = 2.823 too high? (confounding) | ep06.tiny |
| ep17-s3 Exhibits 4, 5 | film | 4 | averaged frequencies 0.1241 vs 0.1031; trend × 1.1568 | ep17.averaging, ep17.trend |
| ep17-d3 Exhibit 6 | decision | 3 | click the wrong line: p × odds ratio | ep17.odds (from ep08 trap) |
| ep17-d4 Exhibit 7 | decision | 3 | how many times does the tariff charge? 1.625 | ep17.ncb (from ep14) |
| ep17-s4 Exhibit 8 | film | 3 | policy-number digit: training win, test loss | ep10.small.models |
| ep17-d5 Exhibit 9 | decision | 4 | which variable is unknown at quote time? (repair shop) | ep17.leakage |
| ep17-s5 Exhibit 10 | film | 4 | 1,000 quotes, acceptance by risk: 0.20 vs 0.16 | ep17.selection |
| ep17-s6 Exhibit 11 | film | 3 | hidden 12.59% rise; rebased €266.44 | ep17.off_balance (from ep14) |
| ep17-s7 The road behind you | film | 4 | map of 17 stations; Rohan €1,200 vs €1,902.61; Lab, Forum, capstone | rohan, ep17.recap |

Decisions are never guesses: the working, the shares or the variables are on the placard
before the learner is asked; each wrong pick gets a hint explaining why.

## Quiz plan (12 own)
q01 spotError join (inner join or dividing by policies) · q02 choice + table picture,
exposure as a variable · q03 spotError one-way product · q04 numeric + bars, averaging ratios ·
q05 spotError trend period or simple-interest trend · q06 numeric, odds → probability ·
q07 numeric, NCB double count · q08 choice + table picture, choose on test deviance ·
q09 multiSelect, leaking variables · q10 numeric + bars, booked frequency under selection ·
q11 spotError off-balance · q12 choice, name the trap from its symptom.

## Cheat sheet
Six lines (joins, offset, tops and bottoms, trend and off-balance, odds and NCB, quote-time and
selection) and terms leakage, selection bias, overfitting, off-balance, odds ratio, confounding.

## Checks before building
All figures from bibleFigures (ep02, ep06, ep10, ep14, rohan, ep17); term check clean.
