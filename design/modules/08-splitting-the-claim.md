# Episode 8: Splitting the claim (The Salvage Yard)

## Purpose
The learner can split a book's claims into perils and add the perils back into a pure premium,
explain total loss and constructive total loss (India: repair above 75% of IDV), model the
probability that an own-damage claim is a write-off with logistic regression, read e^β as an odds
ratio (not a relativity), check a probability model with ROC/AUC and calibration, and recombine
the pieces into own-damage severity. Plants Rohan's own-damage severity (€4,588 at last regeneration; read from bibleFigures.rohan.od_severity) for episode 14.

## Outcomes
- Compute pure premium = Σ over perils of frequency × severity.
- Compute IDV from listed price and age, the 75% line, and the net write-off cost after salvage.
- Turn p into odds and log-odds, and η into p with p = 1 ÷ (1 + e^−η).
- Apply an odds ratio to a probability correctly (through the odds).
- Combine P(write-off), value − salvage and the average repair into own-damage severity.
- Say what the AUC measures (order) and what calibration measures (level).

## Colour world
Background #2F3A1E. Perils: repair = blade, write-off = rose, third-party property = right (lime),
injury = sun. Probability p and fitted values = model (violet); odds = blade; η and log-odds = place
(green); money = cost (amber); IDV bars = cost.

## Terms introduced
peril, bodily injury, total loss, constructive total loss, salvage, propensity, logistic regression,
odds, odds ratio, log-odds, logistic function, ROC, AUC, calibration, IDV, insured declared value.

## Scenes (46 pages)
| Scene | Kind | Pages | What happens |
|---|---|---|---|
| ep08-s1 The Salvage Yard | film | 3 | Yard of wrecks; four perils as stacks of claim forms; own damage / third party; bodily injury |
| ep08-s2 Four perils, one premium | film | 4 | Peril table; pure-premium bars; Σ formula builds; why split |
| ep08-s3 Written off | film | 3 | Total loss; India's IDV schedule as falling bars; 75% line on each |
| ep08-d1 The repair that crosses the line | decision (slider) | 4 | Showpiece: drag the car's age; IDV and the 75% line fall, the €9,500 repair stays; stops at 3–4 years; salvage |
| ep08-s4 How often is a claim a write-off? | film | 3 | Write-off rate by car age; propensity; Bernoulli response |
| ep08-s5 Odds and log-odds | film | 4 | odds, log-odds, logit link, logistic curve drawn |
| ep08-s6 The trap | film | 4 | η −2.4 → 0.083; +0.9 → 0.182; odds ratio 2.46 vs probability ratio 2.19 |
| ep08-d2 The same factor at an even chance | decision | 3 | p = 0.5 with odds ratio 2.46: choose 1.23 / 0.711 / 1.40 |
| ep08-s7 The Small Motor Book's write-off model | film | 3 | Fitted odds ratios beside the true values; sports blurred by chance |
| ep08-s8 Putting the claim back together | film | 3 | Severity formula; new €20k car vs old €8k car |
| ep08-d3 Which car's claim costs more? | decision | 4 | Choose new / old / same; reveal €3,109 vs €2,535; Rohan’s own-damage severity (bibleFigures.rohan.od_severity.severity) |
| ep08-s9 Checking a probability model | film | 4 | ROC builds; AUC 0.645 shaded; calibration in ten equal groups |
| ep08-d4 Same order, wrong level | decision | 4 | Model B halves every P (same AUC): which model prices? Summary |

Decisions: d1 is found with a slider (the stamp reads REPAIR IT / WRITTEN OFF at each age; the
ask ends only at the first written-off age). d2 hints: 1.23 = p × odds ratio (above 1);
1.40 = β added to p. d3 hints: old car's write-offs are cheap; "same" differs by about €600.
d4 hints: Model B's predicted bars sit far below actual; AUC uses order only.

## Figures (bibleFigures.ep08, tools/bible/figures_ep08.py)
perils (5-decimal frequencies, pure premium from rounded figures, total €433.51 vs exact €433.60),
yard (IDV schedule, 75% lines, salvage, first written-off age), trap (worked logistic numbers),
tl (fitted betas, base p, true odds ratios from small_book_sim.TRUE), two_cars, rohan (check of
rohan.od_severity), checks (ROC points, AUC by trapezium, calibration in ten groups, halved model).

## Quiz plan (12 own)
q01 pure premium over perils (numeric, table picture); q02 IDV at two ages (table); q03 CTL line
(numeric, bars picture); q04 net write-off cost (numeric); q05 odds (numeric); q06 logistic
function (numeric); q07 odds ratio applied (numeric, line picture); q08 "times as likely"
(spotError); q09 own-damage severity (table); q10 recombining steps (order); q11 ROC/AUC/
calibration (multiSelect, bars picture); q12 what else do you need (choice).

## Cheat sheet
Six lines: Σ over perils; IDV; CTL 75%; odds and log-odds; logistic function and odds ratio;
severity recombination with ROC/AUC and calibration. Terms: peril, constructive total loss,
salvage, odds ratio, AUC, calibration.

## Checks before building
All figures in the bible; term check clean; market facts only from design/market-facts.md (2, 3, 6).
