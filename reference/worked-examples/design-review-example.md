# Review of module drafts, round 1

Reviewer: the director. Date: 2026-12-12.
Each draft was read in full and checked against the course bible. Every draft needs a
revision; the notes below are the required changes.

## General

- The course bible is now version 0.2. Recheck every figure against it. Investment income,
  profit, equity, invested assets, solvency, leverage and return on equity have all changed,
  and new sections give claims by line, reserves, a balance sheet, rate changes and a
  catastrophe curve. Use them.
- Follow the term order in the module spine. "Loss ratio" may be used from module 3,
  "expense ratio" from module 5, "combined ratio" and "COR" only from module 6. Before a term
  is introduced, describe the idea in plain words. The section "Hands on to later modules" is
  a note for the design team and may name later terms.
- No spoilers. Storm Ilse happens in module 11. The Y6 reserve strengthening and the truth
  about Y5 are revealed only in module 14. Earlier modules may plant clues, never outcomes.
- Decision points must follow section 5 of the bible: a defensible right answer, or an
  explicit judgement call with the consequence of each choice shown. Remove guessing games.
- At least half of the scenes must have a learner action on the picture.
- Expert depth: include the derivations and edge cases listed for the module below.
- Illustrations that are not ABC Insurance figures must be labelled "Illustration" and their
  arithmetic shown.
- Keep the same section structure and exactly 15 quiz rows. Length up to 2,300 words.

## Module 1

- Open with the framing from the bible: the analyst arrives and opens the archive. This module
  sets it up for the whole course.
- Do not use the term "loss ratio". Say "claims take 660 of every 1,000 of premium" or "66% of
  premium". Fix scene 4 and quiz questions 1 and 7.
- Follow the one policy properly, using the bible's dates: sold 1 March, accident 20 July,
  reported 2 August, paid 15 November for 8,000. Show the gaps between event, report and
  payment on a timeline; these gaps are what module 3 builds on.
- The pooling scene is only a multiplication. Replace it with the real idea: one policyholder
  faces either nothing or 8,000; the pool faces a predictable average. Let the learner slide
  the pool size from 10 to 1,000 to 100,000 and watch the spread of the average claim per
  policy narrow. Add the edge case: pooling fails when losses are correlated (one event hits
  many policies).
- Scene 5 defines the underwriting result before expenses. Use the bible's illustration:
  premium 1,000 = expected claims 660 + expenses 280 + 60 left over. The underwriting result
  is premium less claims less expenses.
- Add what premium is made of (expected claims, expenses, margin) and why the insurer does not
  know its cost of goods sold on the day it sells.
- Add the link between tail and float: the longer the delay before payment, the larger the
  float per unit of premium.
- Decision point 1 (month of peak float) is acceptable only for a single cohort paid on day
  one; say so.

## Module 2

- Remove "loss ratio" and "COR" from the decision-point consequences and from quiz question
  13. Show the consequence as a wrong income figure instead.
- Add the two-year earning rule with the bible's figures: Y2 GEP 230 = half of 260 plus half
  of 200. Add the Y6 edge case: GEP 475 exceeds GWP 470 because growth has stopped. The
  learner should be able to predict whether earned premium lags or leads written premium from
  the growth rate alone.
- Decision 3 is wrong on the insurance: writing all business in January is not merely
  cosmetic, because it changes the period of cover and the premium earned. Replace it with a
  decision that uses the growth rule, for example predicting Y2 GEP from Y2 GWP.
- Expert depth to add: earning by days (1/365) against the half-year approximation and the
  1/24 method; premium that does not earn evenly (seasonal risk); multi-year policies;
  reinsurers' share of UPR (25.0 in Y1) and net UPR; cancellations and premium adjustments.
- Introduce quota share only as the reason 25% is ceded; the structures come in module 10.
- Remove "reinstatement" from anywhere except the hand-on note.

## Module 3

- Use the bible's revised Y1 split: paid 36.8, case outstanding 14.8, IBNR 14.4.
- Introduce the loss ratio here (incurred claims over earned premium): Y1 66.0%, Y2 71.6%.
- Do not use "prior-year development" or show the Y2 release. Scene 4 should total the claims
  for accidents in Y2 (166.8) and note that the accounts show 164.8; the 2.0 gap is left as
  the cliff-hanger for module 4. Remove the toggle in scene 7.
- Decision point 1 (guess the IBNR from three options) is a guessing game. Replace it: give
  six claims on a timeline with accident, report and payment dates, and have the learner sort
  each at the year end into paid, case outstanding or IBNR.
- Decision point 2: 200 x (1.03^7 - 1) is 46.0, not 45.9.
- Say that the inflation calculation is an approximation and state what it assumes.
- Expert depth to add: claims handling costs and where they are reported; reopened claims;
  salvage and recoveries from third parties; why case reserves can be systematically too high
  or too low; how a threshold defines a "large" loss.
- Add one more question from an earlier module so that at least five are (currently four).

## Module 4

- Scene 2: the factors are volume-weighted column ratios, not an average "down the diagonal".
  Use the definition in section 3.5 and show one in full:
  (44.1 + 101.6 + 112.8 + 121.1) / (36.3 + 84.8 + 94.5 + 100.2) = 1.2020.
  Contrast volume-weighted with simple average as an edge case.
- Scene 3 contains arithmetic errors. Use exactly the projections in section 3.5:
  Y2 111.6, Y3 125.6, Y4 134.1, Y5 152.4.
- Scene 5: the Bornhuetter-Ferguson formula is wrong. It is
  ultimate = reported + expected claims x unreported share. Use the bible's motor working
  (151.9) and say why the two methods agree for motor.
- Add the liability contrast from section 3.5 as a scene and as a decision point: chain ladder
  67.5 against Bornhuetter-Ferguson 78.3 on one year of thin data. The learner chooses; the
  film shows what each choice assumes, then states that the company booked 67.5, and moves on
  without comment.
- Do not use "combined ratio" or "COR". Scene 7 restates only the loss ratio: 66.0% reported,
  68.0% excluding the 6 release. The Y3 release is on property. Resolve the cliff-hanger from
  module 3 (the 2.0 in Y2) here.
- Replace decision points 1 and 2. Suggested: (a) a judgement call on whether to exclude an
  unusual development factor, showing the effect on IBNR; (b) at the end of Y3 the triangle
  suggests property reserves are 6 too high: release all, half or none, with the consequence
  of each for the reported loss ratio.
- Add a scene on IBNER: case reserves moving on claims already reported, and why a reported
  incurred triangle captures both IBNR and IBNER.
- Expert depth to add: paid against incurred triangles and what a gap between them signals;
  the tail factor beyond the last column; the assumptions the chain ladder makes (stable
  reporting and settlement patterns, stable mix, stable case reserving) and what breaks them;
  the range around a best estimate.
- Quiz: questions 8 and 14 use COR; rewrite them on the loss ratio.

## Module 5

- Scene 6 gives the wrong reason for the net ratio exceeding the gross ratio. The reason is
  that the 30% ceding commission is lower than the 45.0% gross expense ratio, so the reinsurer
  pays back less than its share of costs. Show the rule: net ratio is below gross when the
  commission rate exceeds the gross expense ratio (Y2 and Y3, figures in section 3.7).
- Deferred acquisition cost: ABC does defer. Use the bible: Y1 acquisition cost paid 30.0,
  15.0 expensed, 15.0 carried forward. Show what the Y1 result would be without deferral.
- Decision point 1 must not treat one denominator as correct. Both conventions are in use.
  The decision is to state which is being used and keep it consistent; show the board's
  reaction to each figure.
- Remove "COR" from quiz question 15.
- Expert depth to add: commission types (brokerage, profit commission, overrider); fixed
  against variable costs and operating leverage; the acquisition ratio and the administration
  ratio as two parts of the expense ratio; where claims handling costs sit and why that
  matters when comparing companies; deferred ceding commission.
- Add one more question from an earlier module so that at least five are (currently four).

## Module 6

- Merge scenes 6 and 7. There are two conventions to contrast: the course standard (both on
  earned) and the mixed convention (claims on earned, expenses on written). Present the mixed
  convention as legitimate and common, with its rationale (acquisition costs arise when
  business is written). The risk is comparing two companies on different conventions.
- Scene 5 is thin. Explain why gross and net ratios differ: the quota share returns 30%
  commission, above the gross expense ratio in Y3, which lowers the net expense ratio.
- Decision point 3: remove the fast-forward to Y6 (a spoiler, and not caused by the Y3
  release). Reporting 93.8% is not wrong; the right action is to show both figures.
- Add: the COR excluding prior-year development (95.8% in Y3) and the accident-year view; what
  the COR leaves out (investment income and the time value of money, so long-tail lines can
  run above 100% and still pay); the two parts of the expense ratio; why the COR is not a
  profit margin under the mixed convention.
- Quiz question 10 is unclear (111.0% is a gross COR). Rewrite it.

## Module 7

- All figures change with bible version 0.2: investment income 8.0, average invested assets
  200.8, yield 4.0%, invested assets 228.2, equity 118.2, policyholders' funds 110.1, return
  on equity 3.6%. The rounding note in scene 6 is no longer needed (-2.3 + 8.0 = 5.7).
- Scene 7: remove "barely beat a risk-free deposit"; no such rate is given. Compare with an
  illustrative cost of capital of 10% and label it as an illustration.
- Add the break-even COR: 100% + investment income / NEP = 104.6% in Y2. Make it a decision
  point in place of decision point 4.
- Add the decomposition of return on equity before tax: (underwriting result / equity) +
  yield x asset leverage, with Y2 figures: -2.3 / 118.2 = -1.9%; 4.0% on average assets of
  200.8 is 8.0, which is 6.8% of equity; total 4.8% before tax.
- Expert depth to add: why long-tail lines carry more float per unit of premium; what a rise
  in interest rates does (bond values fall now, reinvestment yield rises later); unrealised
  gains and why a profit that relies on them is weaker; matching assets to the timing of
  claims.
- Replace quiz question 9 (ranking the share of profit from investment is meaningless in a
  loss year).

## Module 8

- Use the balance sheet in section 3.9 for scene 1 and build it properly, with real figures
  for Y3, including the reinsurers' share and deferred acquisition costs.
- Scene 2 should use the reserves by line in section 3.6.
- Decision point 2: say "a net strengthening of 5".
- Decision point 3: use the bible's figures for the 40% quota share alternative (NWP 204.0,
  required capital 61.2, solvency 224% before the effect on profit) and list what it costs:
  profit ceded, and dependence on the reinsurer.
- Add reserve leverage (net claims reserves / equity: 0.45 in Y3, 1.14 in Y5) and explain why
  a 10% error in reserves is a far bigger share of equity when this ratio is high.
- Add what the toy rule leaves out: real regimes charge capital for reserve risk, catastrophe
  risk, market risk and counterparty risk, and do not count every asset as capital.
- Add the link between growth and capital: if premium grows faster than retained profit,
  solvency falls even in a profitable year.
- Quiz question 15 is mislabelled; question 11 relies on a tax credit the bible does not
  allow. Rewrite both.

## Module 9

- Remove every reference to the Y6 strengthening (scene 7, decision points 1 and 2). This
  module shows the risk building; the outcome belongs to module 14.
- Scene 6: use the bible's mix decomposition. The honest finding is that the mix shift adds
  only 0.2 points to the reported ratio (67.0% to 69.0%, of which 1.8 points are within
  lines). The real effect of mix is on reserves: liability is 23% of premium but 40.4% of
  claims reserves in Y5. Build the scene around that contrast: "same ratio, different risk".
- Use the loss ratios by line and the payment patterns in section 3.6.
- Expert depth to add: float and investment income by line (ties to module 7); capital need
  by line (ties to module 8); expense ratios differ by line; a company-level COR hides
  offsetting lines.
- Decision point 2 (drag a threshold) has no defensible answer. Replace it with a calculation
  or a labelled judgement call.

## Module 10

- This module is the renewal, before the storm. Storm Ilse has not happened. Present the 74
  gross loss as the broker's stress scenario (section 3.4), with the same figures. Do not name
  it Storm Ilse.
- Decision point 1 must be a judgement call: show both programmes in a quiet year and in the
  stress scenario (section 3.4 table) and have the learner state the trade-off. Then say the
  board chose the excess-of-loss programme.
- Decision point 3 is wrong: with one reinstatement at 100% pro rata, reinstatement is
  automatic, not a choice. Replace it with a decision on the priority: a higher priority is
  cheaper but keeps more of each event (use the bible's priority-of-50 comparison: only 16.6
  recovered, net loss 50.0).
- Use the bible's illustrations for surplus, sliding-scale commission, loss corridor and
  aggregate stop loss, with their arithmetic.
- Expert depth to add: how an excess-of-loss layer is priced in outline (expected loss to the
  layer plus loading, and why rate on line exceeds expected loss); annual aggregate
  deductibles; the difference between a per-risk and a per-event cover applied to the same
  loss; why facultative cover is needed when a risk exceeds treaty capacity (the surplus
  illustration); ceded premium earned differently for proportional and excess-of-loss covers.
- Cover every bullet of the syllabus for this module, including blanket covers.

## Module 11

- Replace all four "FIGURE NEEDED" markers with the figures now in section 3.4 (exceedance
  curve, average annual loss 11.1, return periods, sums insured 6,000).
- Scene 7: distinguish the COR without any catastrophe (101.9%) from the normalised COR with
  catastrophe at budget (105.1%).
- Scene 8 and decision point 3 use invented figures (a commutation at 40.0) and a commutation
  of a catastrophe recovery, which is not typical. Use the bible's credit-risk figure (equity
  179.5 to 156.2, solvency 182% to 158%) and the reinsurers' share of claims reserves in
  section 3.9 (42.6 in Y4). Explain commutation as a concept with a labelled illustration.
- Decision point 1 (slider guess) is a guessing game. Replace it with reading the exceedance
  curve: at what gross loss does the cover attach and exhaust, and what is the net loss for a
  1-in-200 event (answers in section 3.4).
- Decision point 2: the figure 54.0 is wrong. Remove it.
- Decision point 4 is vague. Tie it to the frequency-against-severity comparison in the bible.
- Add a scene on frequency against severity (three storms of 18 against one of 54), which the
  syllabus requires.
- Add the gross-to-net bridge for Y4 from section 3.1, including the cession ratio of 17.9%.

## Module 12

- Scene 4: the two-year figure is 75.5%, not 75.6%.
- Use the rate-change history and claims inflation in section 3.2 to build a rate-adequacy
  index across Y2 to Y6.
- Explain the soft market after the storm: Storm Ilse was a property event; motor and
  liability pricing softened as competitors chased growth.
- Decision point 3 must not preview Y6. Decision point 4 uses "a peer": call it an
  illustration, since XYZ Insurance has no releases.
- Expert depth to add: why the cycle exists (capital flows in after good years and out after
  bad ones); the difference between written and earned rate change, worked with the course's
  earning rule; why headline rate change can overstate adequacy (weaker terms, higher limits,
  changing mix); new business priced below renewals; how the lag is longer for long-tail lines.
- Use the liability clue from section 3.6: the Y5 liability pick fell to 75.0% while rates
  fell. Plant it without drawing the conclusion.

## Module 13

- Update the Y5 figures to bible version 0.2 (profit before tax 6.2, return on equity 2.5%,
  solvency 152%, leverage 2.19).
- Teach an order for reading a results pack: growth and its sources; the COR split into
  current-year, catastrophe and prior-year parts; expenses; investment; reserves and balance
  sheet; capital. Make that order the structure of the scenes.
- Use the new figures to plant the red flags: loss ratio picks by line (section 3.6), reserve
  leverage 1.14, liability at 40.4% of reserves, paid-to-incurred ratio, rate change against
  claims inflation.
- Scene 4 needs the rate history from section 3.2.
- Comparison with XYZ Insurance: add what must be checked before comparing (ratio convention,
  mix of business, reinsurance, whether releases are included).
- End with the learner writing a five-line view of the year, compared with a model answer.
  The model answer must not say that reserves were deficient; it may say that reserve
  adequacy cannot be confirmed from the pack.

## Module 14

- Scene 3 is wrong. The shortfall is in liability, not motor, and "carried IBNR 19.9" is
  invented. Use section 3.5: the Y5 liability reserve was booked at the chain-ladder figure
  of 67.5 when Bornhuetter-Ferguson gave 78.3; the final cost is 85.5, a shortfall of 18.
  Link back to the choice shown in module 4.
- Every scene must be a case the learner diagnoses before the reveal. Replace the "None
  (watch)" actions.
- Scene 5 (reinsurance) is not a trap as written. Reframe: the net result hides gross
  volatility (Y4 gross COR 116.4% against net 111.1%), and a ceding commission above the gross
  expense ratio flatters the net expense ratio (Y3).
- Add the consequences in Y6: COR 113.4%, loss of 32.2, solvency 128%, reserve leverage 1.98.
- Add the Y4 restatement (113.2%) beside the Y5 restatement (107.8%).
- Decision points 2 and 3 rest on the wrong triangle; rewrite them on the liability figures.
- End with a checklist of the six traps and the earliest signal of each.

## Module 15

- Update for bible version 0.2: investment income 21.5, net financial result 12.5, profit
  before tax -32.2 traditional and -34.3 under IFRS 17.
- Scene 8: the explanation of the 109.9% is wrong. It differs because the denominator is gross
  revenue while the numerator includes the net cost of reinsurance, and because claims are
  discounted. Show both definitions from section 3.8 (109.9% and 111.3%). Decision point 3
  must be a judgement call: the right ratio depends on which definition the peer uses.
- Add the balance-sheet mapping with figures from section 3.8 (claims reserves 338.4 become a
  liability for incurred claims of 335.4).
- Add the link to the story from section 3.8: the Y5 liability business as a group of onerous
  contracts. Make this the closing scene. Note the caveat that under the premium allocation
  approach the onerous test applies when facts and circumstances indicate a group is onerous.
- Cover every row of the bridge table in the syllabus, including acquisition cash flows and
  reinsurance contracts held, and the three measurement models with when each applies.
- Expert depth to add: annual cohorts and why profitable and loss-making groups cannot be
  offset; what discounting does to a long-tail line's ratios; the option to take the effect of
  changes in discount rates outside profit; why IFRS 17 and traditional equity differ.
