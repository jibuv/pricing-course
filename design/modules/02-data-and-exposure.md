# Episode 02: Data and exposure (The Records Room)

## Purpose
After this episode the learner can turn raw policy and claim records into a clean basis for
pricing: one row per policy with earned exposure, claims restated in future money (trend),
developed to ultimate (IBNR), with very large claims capped and past premium on-levelled.

## Outcomes
- The learner can join a claims table to a policies table by policy ID into one row per
  policy, and explain why dropping claim-free policies overstates frequency.
- The learner can compute earned exposure and earned premium by days ÷ 365, and tell written
  from earned premium.
- The learner can compute a trend factor (1 + i)^t, including fractional t, and find t from the
  middle of the data to the average accident date of the new policies.
- The learner can work a small development triangle: age-to-age factors (adding tops and
  bottoms), a chained factor to ultimate, the ultimate and the IBNR.
- The learner can cap claims with min(claim, cap), compute the loading total ÷ capped total,
  and knows that trend comes before capping.
- The learner can on-level past premium with a product of (1 + rate change).

## Colour world
Background #2B2F4A (ep02). Tones: exposure (sky blue) = time at risk; claims (coral) = claim
counts and incurred claims; cost (gold) = money paid and trend; premium (teal) = written,
earned and on-level premium; model (lilac) = ultimate; sun = development factors; prompt =
brackets, caps and the learner's own measurements; right / wrong = the safe and the buggy
version of a calculation.

## Terms introduced
- earned exposure: the part of a policy's time at risk inside the period, days ÷ 365.
- written premium: the full premium, booked on the day of sale.
- earned premium: the part of written premium that pays for cover already given.
- trend: a steady change in claim costs over time.
- trend factor: (1 + i)^t, restating past claims in future money.
- claims inflation: the yearly rise in the cost of repairs, parts and medical bills.
- incurred: claims paid so far plus estimates on open claims.
- IBNR: incurred but not reported; loosely the whole gap from incurred to ultimate.
- development factor: incurred at one age ÷ incurred a year earlier, same accident year.
- ultimate: the final cost of an accident year once every claim is known and settled.
- large-loss capping: replacing each claim by min(claim, cap), the excess spread as a loading.
- on-levelling: restating past premium at today's rates.

## Scenes (12 scenes, 45 pages)

| Scene | Kind | Pages | Content | Figures |
|---|---|---|---|---|
| ep02-s1 Two filing cabinets | film | 4 | cabinets; policies table (6 real Small Motor Book rows); claims table; arrows by policy ID | ep02.join.sample |
| ep02-d1 One row for what? | decision | 3 | choose 2 / 3 / 6 rows; reveal joined table, 3 ÷ 6.0 = 0.5000 | ep02.join.sample |
| ep02-s2 The missing zeros | film | 3 | inner join drops zeros (1.5000 on the sample); whole book 0.1138 vs 1.1372 | ep02.join.book |
| ep02-s3 Written and earned | film | 4 | policy sold 1 October 2025; 92 + 273 days; 92 ÷ 365 = 0.2521; written €730 | ep02.earned |
| ep02-d2 Earned in 2025 | decision | 3 | choose €730 / €182.50 / €184 / €546 | ep02.earned |
| ep02-s4 Claims inflation | film | 6 | bars €1,000 → €1,191; (1 + i)^t; 1.06^1.5 = 1.06 × √1.06; midpoint to midpoint (3 years, tent) | ep02.trend |
| ep02-d3 How many years of trend? | decision | 3 | marker on the trend period (data 2024, policies sold in 2026): 2.5 years, 1.1568 | ep02.trend.decision, by_half |
| ep02-s5 Claims still to come | film | 5 | incurred curve, ultimate, IBNR gap; triangle; age-to-age ratios | ep02.triangle |
| ep02-d4 Combine the ratios | decision | 3 | 1.305 (average of ratios) / 1.280 (totals) / 1.400 (latest): the Quote Desk rule | ep02.triangle |
| ep02-s6 To ultimate | film | 3 | 1.280 × 1.059 × 1.010 = 1.369; 1,200 × 1.369 = 1,642.8; table of ultimates and IBNR | ep02.triangle |
| ep02-s7 Very large claims | film | 4 | min(claim, cap); slider over caps (loading 2.824 … 1.050); €100,000 → 1.403; trend before cap | ep02.capping |
| ep02-s8 Today's prices, clean records | film | 4 | on-level 2,000 × 1.092 = 2,184.0; loss ratios 60.0% → 82.1% → 87.0% | ep02.on_level |

Decisions:
- d1: facts on screen (6 policies, 3 claims on 2 policies, goal: claims per car-year). Wrong
  "2 rows" hint: drops 4.0 car-years with no claims. Wrong "3 rows" hint: policy 121's
  exposure would count twice.
- d2: facts on screen (written €730, 92 and 273 days). Hints: written is booked at sale;
  months are unequal (count days); €546 is the 2026 part.
- d3: facts on screen (data block 2024 with its midpoint, tent over 2026–2027). The marker's
  stops sit on the time axis itself, so the learner finds the answer by reading the picture.
  Hints for 1.5, 2 and 3 years say which date each reaches; others get the general rule.
- d4: facts on screen (triangle, three ratios, simple average, totals). Hints: the average gives
  the small 2023 year a third of the say; one year alone is a thin base.

## More info plan
Joins and keys; inner vs left join and the three checks; earned exposure with leap years;
written vs earned premium; why trend compounds; fractional powers; average accident date;
incurred and ultimate; IBNR; age-to-age factors; two ways to combine ratios; why factors
chain; the whole triangle; capping and its loading (with the Small Motor Book's 1.003);
trend before capping; on-levelling (mid-year changes in words); the full chain to 87.0%.

## Quiz plan (13 own generators)
q01 earned exposure by days (numeric); q02 earned premium (numeric, table picture); q03 written
vs earned (choice); q04 the join bug on a whole book (numeric, bars picture); q05 trend factor
with fractional power (numeric); q06 trend period midpoint to midpoint (numeric); q07 added vs
compounded inflation (spotError); q08 combining age-to-age factors (numeric, table picture);
q09 factor to ultimate, ultimate, IBNR (table); q10 capping loading (numeric, bars picture);
q11 trend → cap → totals → loading (order); q12 on-levelling (numeric); q13 judgement: what to
check before comparing two loss ratios (multiSelect). Review questions from episode 1 are added
by the lead.

## Cheat sheet
One row per policy; earned exposure days ÷ 365; trend factor (1 + i)^t; ultimate = incurred ×
chained factors; min(claim, cap) and the loading; on-level factor. Terms: earned exposure,
earned premium, trend factor, incurred, IBNR, on-levelling.

## Glossary
As "Terms introduced" above.

## Checks before building
All figures from `tools/bible/figures_ep02.py` (`bibleFigures.ep02`); the join uses real
Small Motor Book rows; term check clean; no decision depends on facts not on screen; the
€100,000 cap is shown briefly, leaving its choice to the Severity Garage.
