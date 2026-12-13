// build.js — the motor pricing cram sheet. Numbers come from the course's figure file.
const fs = require("fs");
const L = require("./lib.js");
const { d, C, W, p, bullet, h, cell, table, box, gap, columns, band, keyTerms, check, grid, image, pageBreak } = L;

const F = JSON.parse(fs.readFileSync(process.argv[2]));
const OUT = process.argv[3];
const IMG = __dirname;
const n = (v, k = 0) => Number(v).toLocaleString("en-US", { minimumFractionDigits: k, maximumFractionDigits: k });
const eur = (v, k = 0) => "€" + n(v, k);
const T = F.tiny, R = F.rohan, S = F.small, FR = F.fremtpl2;
const cellOf = (c) => T.raw.cells.find((x) => x.cell === c);
const ys = cellOf("young_sports");
const BW = W / 2 - 160; // width of a box inside a column

/* ---------------------------------------------------------------- cover */
const tiles = [["PART 1", "Foundations", "Episodes 1–3"], ["PART 2", "The GLM", "Episodes 4–5"], ["PART 3", "Modelling", "Episodes 6–8"], ["PART 4", "Checking", "Episodes 9–10"],
  ["PART 5", "Better factors", "Episodes 11–12"], ["PART 6", "Model to price", "Episodes 13–15"], ["PART 7", "Beyond and traps", "Episodes 16–17"], ["EXTRAS", "Formula sheet", "Rohan's price, notes"]];
const tw = W / 4;
const tileRow = (items) => new d.TableRow({ children: items.map(([a, b, c]) => cell([p(a, { color: C.gold, size: 15, bold: true, after: 20 }), p(b, { color: "FFFFFF", size: 21, bold: true, after: 10 }), p(c, { color: "C9D6E8", size: 15, after: 0 })], tw, { fill: C.blue, margins: { top: 140, bottom: 140, left: 160, right: 120 }, borders: { top: { style: d.BorderStyle.SINGLE, size: 18, color: "FFFFFF" }, bottom: { style: d.BorderStyle.SINGLE, size: 18, color: "FFFFFF" }, left: { style: d.BorderStyle.SINGLE, size: 18, color: "FFFFFF" }, right: { style: d.BorderStyle.SINGLE, size: 18, color: "FFFFFF" } } })) });
const cover = [
  table([new d.TableRow({ children: [cell([
    p("ACTUARIAL MOTOR PRICING  |  SELF-STUDY", { color: C.gold, size: 17, bold: true, after: 500 }),
    p("Motor Pricing", { color: "FFFFFF", size: 76, bold: true, after: 0 }),
    p("Cram Sheet", { color: "FFFFFF", size: 76, bold: true, after: 240 }),
    new d.Paragraph({ children: [], border: { bottom: { style: d.BorderStyle.SINGLE, size: 12, color: C.gold, space: 1 } }, spacing: { after: 200 } }),
    p("The price of a quote", { color: C.gold, size: 34, bold: true, after: 60 }),
    p("Companion to the 17-episode film-style course", { color: "E5ECF5", size: 20, after: 220 }),
    p("Every formula, worked number and trap from the course on a few pages, for revision before an exam, an interview or a pricing review.", { color: "C9D6E8", size: 19, italics: true, after: 900 }),
  ], W, { fill: C.navy, margins: { top: 700, bottom: 400, left: 700, right: 700 } })] })], [W]),
  gap(),
  p("SEVEN PARTS AND A FORMULA SHEET", { color: C.navy, size: 17, bold: true, after: 60 }),
  table([tileRow(tiles.slice(0, 4)), tileRow(tiles.slice(4))], [tw, tw, tw, tw]),
  gap(),
  image(`${IMG}/journey.png`, 700, 100),
  p("[Your name]", { color: C.grey, size: 22, before: 160, after: 0 }),
  new d.Paragraph({ children: [], border: { bottom: { style: d.BorderStyle.SINGLE, size: 6, color: C.grey, space: 1 } }, spacing: { after: 60 } }),
  p("Write your name above. Keep this sheet with your course notes.", { size: 15, color: C.grey }),
];

/* ---------------------------------------------------------------- welcome and contents */
const titleBand = (title, sub) => [table([new d.TableRow({ children: [cell([p(title, { color: "FFFFFF", size: 32, bold: true, after: 20 }), p(sub, { color: "C9D6E8", size: 19, italics: true, after: 0 })], W, { fill: C.navy, margins: { top: 140, bottom: 140, left: 240, right: 200 } })] })], [W]), gap()];
const legendW = W / 5;
const legend = table([new d.TableRow({ children: [["KEY IDEA", "The big point", C.navy, C.paleBlue], ["REMEMBER", "Worth learning by heart", C.amber, C.paleAmber], ["WORKED EXAMPLE", "Real numbers from the course", C.green, C.paleGreen], ["WATCH OUT", "A classic mistake", C.red, C.paleRed], ["TRY IT", "Self-check, answer below", C.sky, C.paleSky]]
  .map(([a, b, col, fill]) => cell([p(a, { color: col, size: 15, bold: true, after: 10 }), p(b, { size: 16, after: 0 })], legendW, { fill, borders: { top: L.none, bottom: L.none, right: { style: d.BorderStyle.SINGLE, size: 12, color: "FFFFFF" }, left: { style: d.BorderStyle.SINGLE, size: 30, color: col } } })) })], [legendW, legendW, legendW, legendW, legendW]);
const contents = [
  pageBreak(),
  ...titleBand("Welcome and contents", "Seventeen episodes of motor pricing, condensed for quick revision"),
  box("key", [p("HOW TO USE THIS CRAM SHEET", { bold: true, size: 17, color: C.navy, after: 40 }),
    bullet("Read one part at a time, then cover the **TRY IT** answers and work them out yourself."),
    bullet("Each part fits on one page: ideas in two columns, then **Key terms** and a short **Check yourself** quiz."),
    bullet("Every number is the course's own: the **Tiny Motor Book** (4 cells, by pencil), the **Small Motor Book** (50,000 simulated policies) and **Rohan's quote**."),
    bullet("The last page is a **formula sheet** with Rohan's price rebuilt line by line, and space for notes."),
    bullet("Rohan, his car, his insurer and all prices are invented. Market rules are shown as of 2026-12.")], W),
  h("Your learning journey"),
  image(`${IMG}/journey.png`, 700, 100),
  p("You start with **what a price is** and the probability behind it (Part 1), build the **GLM engine** (Part 2), model **frequency, severity and perils** (Part 3), **check** the models (Part 4), make **better rating factors** and handle **thin data** (Part 5), turn models into a **price** inside the rules (Part 6), and finish with **machine learning** and the **classic traps** (Part 7)."),
  h("Contents"),
  grid(["Part", "Chapter", "What you will revise", "Page"], [
    ["PART 1", "Foundations (episodes 1–3)", "Pure premium, exposure, data adjustments, Poisson and Gamma", "3"],
    ["PART 2", "The GLM (4–5)", "Three parts of a GLM, the log link, maximum likelihood, Bailey", "4"],
    ["PART 3", "Modelling (6–8)", "Frequency with an offset, severity, capping, perils, total loss", "5"],
    ["PART 4", "Checking (9–10)", "Deviance, LR test, AIC, intervals, residuals, lift and Gini", "6"],
    ["PART 5", "Better factors (11–12)", "Interactions, banding, credibility, regularisation, thin data", "7"],
    ["PART 6", "Model to price (13–15)", "Tweedie, off-balance, gross premium, NCB, regulation", "8"],
    ["PART 7", "Beyond and traps (16–17)", "GAMs, trees, boosting, SHAP, telematics, eleven traps", "9"],
    ["EXTRAS", "Formula sheet", "Every formula, Rohan's price rebuilt, notes", "10"],
  ], [1100, 2700, 5966, 700], { boldFirst: true }),
  h("How to read the boxes"),
  legend,
];

/* ---------------------------------------------------------------- part 1 */
const part1 = [
  pageBreak(),
  ...band(1, "Foundations", "What a price is, how data become rates, and the probability you need", ["Frequency × severity = pure premium", "Exposure, trend, IBNR and capping", "Poisson, Gamma and overdispersion"]),
  columns([
    h("The one-line idea"),
    p("A price is set **before** anyone knows who will crash, so we charge the **expected cost**: the long-run average cost of a driver like this one."),
    p("**Frequency** = claims ÷ exposure (claims per car-year). **Severity** = cost ÷ claims (euros per claim). **Pure premium** = frequency × severity = cost ÷ exposure. It is also called loss cost or burning cost."),
    p("**Exposure** is time at risk in **car-years**: 12 months = 1, 6 months = 0.5."),
    box("example", [`Tiny Motor Book, young drivers in sports cars: ${ys.claims} claims in ${ys.exposure} car-years, ${eur(ys.cost)} of cost.`,
      `Frequency ${ys.claims} ÷ ${ys.exposure} = **${n(ys.frequency, 4)}**. Severity ${eur(ys.cost)} ÷ ${ys.claims} = **${eur(ys.severity)}**. Pure premium **${eur(ys.pure_premium)}** per car-year, more than three times older drivers in standard cars (${eur(cellOf("older_standard").pure_premium)}).`], BW),
    gap(),
    box("watch", [`**Never average ratios.** The four Tiny cells' frequencies average ${n(T.raw.total.simple_mean_of_cell_frequencies, 4)}. The book's real frequency is ${T.raw.total.claims} ÷ ${n(T.raw.total.exposure)} = **${n(T.raw.total.frequency, 4)}**. Add tops and bottoms first, then divide (exposure-weighted average).`], BW),
    h("Data you can trust"),
    bullet("**Earned exposure** = days covered in the period ÷ 365."),
    bullet("**Trend factor** = (1 + i)^t, with t from the data's mid-point to the rating period's mid-point. Example: 1.06^1.5 = 1.06 × √1.06 = **1.0913**."),
    bullet("**IBNR**: claims not yet known. Ultimate = reported × development factors."),
    bullet("**Large-loss capping**: model min(claim, cap); put the excess back with **total ÷ capped** as a loading."),
    bullet("**On-levelling**: restate past premiums at today's rates."),
  ], [
    h("Probability you need"),
    p("**Expected value** E[X] = Σ x·p(x). **Variance** Var(X) = E[X²] − (E[X])²; the **standard deviation** is its square root."),
    p("**Poisson** for counts: P(N = k) = e^(−λ) λ^k ÷ k!. Mean = variance = λ. With λ = 0.1: P(0) = e^(−0.1) = **0.905**, P(1) = 0.1 × 0.905 = **0.090**. P(at least one) = 1 − e^(−λ)."),
    image(`${IMG}/poisson.png`, 250, 145),
    p("**Overdispersion**: real counts spread more than the mean. Fixes: **quasi-Poisson** or the **negative binomial** (variance μ + μ² ÷ k)."),
    p("**Gamma** for sizes: skewed, variance ∝ mean², constant **coefficient of variation** (1 ÷ √α). **Bernoulli**: one yes/no trial, mean p, variance p(1 − p); **binomial**: n of them."),
    box("try", ["A car is insured from 1 April to 31 December. How much exposure is that?",
      p("**Answer:** 9 months ÷ 12 = **0.75** car-years.", { color: C.grey })], BW),
  ]),
  ...keyTerms([["Exposure", "time at risk, in car-years."], ["Frequency", "claims ÷ exposure."], ["Severity", "cost ÷ claims."], ["Pure premium", "cost per car-year; also loss cost."], ["Loss ratio", "claims ÷ premium."], ["Trend factor", "(1 + yearly change)^years."]]),
  ...check([["A cell has 600 car-years and 72 claims. Frequency?", "a) 0.12  b) 8.33  c) 0.072"], ["Claims inflation 5% a year for 2 years. Trend factor?", "a) 1.10  b) 1.1025  c) 1.05"], ["A Poisson count has mean 0.2. Its variance?", "a) 0.04  b) 0.447  c) 0.2"]], "1 a (72 ÷ 600), 2 b (1.05²), 3 c (mean = variance)."),
];

/* ---------------------------------------------------------------- part 2 */
const fit = T.fit;
const part2 = [
  pageBreak(),
  ...band(2, "The GLM", "Why straight lines fail, how a log link builds a tariff, and how the model is fitted", ["Distribution, linear predictor, link", "Relativities e^β and dummies", "Maximum likelihood and Bailey"]),
  columns([
    h("Why not ordinary regression?"),
    p("Least squares allows negative predictions and assumes equal spread everywhere. Claim counts are whole numbers, mostly 0, and claim sizes spread more as they grow. A straight line fitted to claims can predict **−2.54 claims**."),
    h("The three parts of every GLM"),
    bullet("**Distribution**: Poisson for frequency, Gamma for severity."),
    bullet("**Linear predictor** η = β₀ + β₁x₁ + β₂x₂ + …"),
    bullet("**Link function** joining the mean to η: pricing uses the **log link**, ln(μ) = η. (Logit is for probabilities.)"),
    p("A factor with k levels becomes **k − 1 dummy variables** plus a **base level** (the level with most exposure, relativity 1). The Small Motor Book's five factors need 1 + 3 + 3 + 2 + 2 + 2 = **13** coefficients."),
    box("key", ["The log link turns sums into products: μ = e^(β₀) × e^(β₁x₁) × … Each **e^β is a relativity**, exactly the multiplying factor in a rating table. β = 0.405 gives e^0.405 = **1.5**; β = 0 means no effect; a negative β is a discount."], BW),
    gap(),
    box("example", ["Base €400 × young driver 1.5 × sports car 1.3 = **€780**.", `Tiny Motor Book coefficients −2.551, 0.486, 0.363 become base ${n(fit.relativities.base, 4)} claims per car-year, young × **${n(fit.relativities.young, 3)}**, sports × **${n(fit.relativities.sports, 3)}**.`], BW),
  ], [
    h("Maximum likelihood"),
    p("Choose the β that make the observed data **most probable**. The likelihood is a product over policies; its log is a sum, maximised in the same place."),
    p("One parameter: ℓ(λ) = N ln λ − λE. Slope (derivative) N ÷ λ − E = 0, so **λ̂ = N ÷ E**. The obvious answer is the best answer. Tiny Book: 361 ÷ 3,500 = **0.1031**."),
    p("Two rules are all the calculus needed: d(ln x)/dx = 1/x and d(cx)/dx = c."),
    h("The balance property and Bailey"),
    p("For a Poisson log-link GLM, **predicted claims equal actual claims for every level of every factor**. Solving those balance equations by repeated substitution is **Bailey's minimum bias method**:"),
    bullet("Age step: age factor = row's actual claims ÷ Σ (exposure × car factor)."),
    bullet("Car step: car factor = column's actual claims ÷ Σ (exposure × age factor). Repeat until nothing moves."),
    box("example", [`Tiny Motor Book converges to base **${n(fit.relativities.base, 4)}**, young **${n(fit.relativities.young, 3)}**, sports **${n(fit.relativities.sports, 3)}**. Fitted claims ${fit.cells.map((c) => n(c.fitted, 1)).join(", ")}: rows add to 212 and 149, columns to 232 and 129, exactly the actual totals. Single cells do not match: that needs a fourth parameter.`], BW),
    gap(),
    box("remember", ["Software fits GLMs by **IRLS** (iteratively reweighted least squares), which is **Newton's method**: follow the tangent line to where the slope is zero."], BW),
  ]),
  ...keyTerms([["GLM", "distribution + linear predictor + link."], ["Linear predictor", "η = β₀ + Σβx."], ["Log link", "ln μ = η; effects multiply."], ["Relativity", "e^β, the factor for a level."], ["Base level", "relativity 1; most exposure."], ["Dummy variable", "a 0/1 column for one level."]]),
  ...check([["A coefficient is −0.223. Relativity?", "a) −0.223  b) 0.80  c) 1.25"], ["300 claims in 2,500 car-years. Maximum-likelihood λ?", "a) 0.12  b) 8.33  c) 0.30"], ["After a Poisson GLM fit, predicted claims for drivers 18–21 are…", "a) equal to actual  b) always lower  c) unrelated"]], "1 b (e^−0.223), 2 a (N ÷ E), 3 a (balance property)."),
];

/* ---------------------------------------------------------------- part 3 */
const wi = R.od_frequency_without_interaction;
const sev = R.od_severity;
const part3 = [
  pageBreak(),
  ...band(3, "Modelling", "Frequency with an offset, severity with weights, and claims split into perils", ["The offset and five-factor frequency", "Gamma severity, capping and loading", "Perils, logistic regression, total loss"]),
  columns([
    h("The frequency model"),
    p("ln(expected claims) = **ln(exposure)** + β₀ + β₁x₁ + … The ln(exposure) term is the **offset**: its coefficient is fixed at 1, because half a year of cover means half the expected claims."),
    box("example", [`Rohan before the Tuning Shop: ${n(wi.base, 4)} × young ${n(wi.factors["driver_age=18-24"], 3)} × sports ${n(wi.factors["body=sports"], 3)} × metro ${n(wi.factors["location=metro"], 3)} = **${n(wi.frequency, 4)}** own-damage claims a year (car age 3–7 is the base level).`], BW),
    gap(),
    p("**Rebasing** divides a factor's relativities by one number and multiplies the base by it: predictions do not change."),
    box("watch", ["**One-way tables double count.** Young drivers own more sports cars, so a one-way sports factor carries part of the age effect. Multiplying one-way factors overshoots: Tiny Book 1.757 × 1.607 = 2.823 against 1.626 × 1.438 = 2.338 fitted together. This is **confounding**."], BW),
    h("The severity model"),
    p("Fit on policies with claims: response = average claim, **weight = number of claims** (an average of n claims has variance σ² ÷ n). Use a **Gamma GLM with a log link**."),
    p(`Claim sizes are skewed: the Small Book's ${n(F.ep07.repairs.claims)} repairs have **median ${eur(F.ep07.repairs.median)}** but **mean ${eur(F.ep07.repairs.mean)}**. Price on the mean.`),
    box("remember", ["Cap at a high value (the course uses €100,000), model the capped claims, then load prices by **total ÷ capped**. Apply **trend before capping**."], BW),
  ], [
    h("Splitting the claim into perils"),
    p("Pure premium = Σ over perils (frequency × severity): own-damage repairs, total losses (written off), third-party property and **bodily injury**."),
    h("Total loss and logistic regression"),
    p("A **total loss** is a car written off. In India, a **constructive total loss** is when retrieval and repair exceed **75% of the IDV** (insured declared value = listed price less depreciation: 5%, 15%, 20%, 30%, 40%, 50% by age, as of 2026-12)."),
    p("Model the probability with **logistic regression**: **odds** = p ÷ (1 − p); **log-odds** = η; p = 1 ÷ (1 + e^(−η))."),
    box("watch", [`**e^β is an odds ratio, not a relativity.** η = −2.4 gives p = ${n(F.ep08.trap.p0, 3)}. Add β = 0.9: p = ${n(F.ep08.trap.p1, 3)}. The odds rose ${n(F.ep08.trap.odds_ratio, 2)} times, but the probability only **${n(F.ep08.trap.prob_ratio, 2)} times**.`], BW),
    gap(),
    box("example", [`Rohan's own-damage severity mixes the two outcomes: ${n(sev.p_total_loss, 4)} × ${eur(sev.total_loss_cost)} (value less 20% salvage) + ${n(1 - sev.p_total_loss, 4)} × ${eur(sev.partial_severity)} (repairs: ${eur(sev.partial_base)} × sports ${n(sev.partial_factors["body=sports"], 3)}) = **${eur(sev.severity)}**.`], BW),
    gap(),
    p("Check it with the **ROC curve and AUC** (0.5 guessing, 1 perfect) and **calibration** by group."),
    box("try", ["Under a Gamma model, claims averaging €2,000 have a standard deviation of €3,000. What standard deviation do you expect at a €4,000 average?", p("**Answer:** CV stays 1.5, so **€6,000**.", { color: C.grey })], BW),
  ]),
  ...keyTerms([["Offset", "ln(exposure), coefficient fixed at 1."], ["Confounding", "one factor taking credit for another."], ["Rebasing", "new base; same predictions."], ["Weights", "claim counts behind each average."], ["Excess loading", "total ÷ capped claims."], ["Peril", "one kind of claim."]]),
  ...check([["Why does ln(exposure) have coefficient 1?", "a) software default  b) half the cover, half the claims  c) to rebase"], ["A severity row is an average of 4 claims. Its weight?", "a) its exposure  b) 1  c) 4"], ["p = 0.5 and odds ratio 2.46. New probability?", "a) 1.23  b) 0.711  c) 1.40"]], "1 b, 2 c, 3 b (odds 1 × 2.46 = 2.46; p = 2.46 ÷ 3.46)."),
];

/* ---------------------------------------------------------------- part 4 */
const lr = T.lr_test, iv = fit.intervals;
const part4 = [
  pageBreak(),
  ...band(4, "Checking", "Does a variable belong, how sure are we, and does the model rank risks well?", ["Deviance, LR test, AIC and BIC", "Standard errors and intervals", "Residuals, A/E, lift and Gini"]),
  columns([
    h("Goodness of fit"),
    p("**Deviance**, Poisson: D = 2 Σ [y ln(y ÷ μ) − (y − μ)]. It measures distance from the **saturated model** (one parameter per cell). Lower is better."),
    p("**Likelihood ratio test**: the drop in deviance from adding a variable follows a **chi-square** with as many **degrees of freedom** as parameters added. 5% cut-off for 1 df: **3.84**."),
    box("example", [`Tiny Motor Book, adding a young-sports factor: drop **${n(lr.x1.deviance_drop, 2)}**, p = ${n(lr.x1.p_value, 4)}, AIC ${n(lr.x1.aic_main, 2)} against ${n(lr.x1.aic_interaction, 2)}: keep the simpler model.`, `Same rates with 10× the data: drop **${n(lr.x10.deviance_drop, 2)}**, p = ${n(lr.x10.p_value, 4)}, AIC ${n(lr.x10.aic_main, 2)} against ${n(lr.x10.aic_interaction, 2)}: add it. The pattern is the same; only more data can prove it.`], BW),
    gap(),
    p("**AIC** = −2 ln L + 2k; **BIC** = −2 ln L + k ln n. Lower is better; the penalty stops a model winning by size alone."),
    h("How sure is a relativity?"),
    p("One parameter: SE(ln λ̂) = 1 ÷ √N. A 95% **confidence interval** is β ± 1.96 SE on the log scale, then exponentiated, so it is lopsided."),
    p(`Tiny young factor: β ${n(iv.young.beta, 3)}, SE ${n(iv.young.se, 2)} to **${n(iv.young.low, 2)} to ${n(iv.young.high, 2)}**. **Wald z** = β ÷ SE; beyond 1.96 the factor belongs.`),
    box("remember", ["A 95% interval misses the truth about **1 time in 20**. The course re-simulated the Small Motor Book 20 times to show it."], BW),
  ], [
    h("Diagnostics"),
    p("**Pearson residual** = (y − μ) ÷ √μ for a Poisson. **Deviance residual** = sign × √(cell's deviance). Plot them against every variable, including ones not in the model."),
    p("**A/E** = actual ÷ expected claims. Model factors always show 1.00, so test groups the model did not use. Pearson χ² ÷ df near 1 means no overdispersion."),
    p("**Lift chart**: sort by predicted risk, cut into 10 equal-exposure **deciles**, compare actual with predicted. **Double lift**: sort by new ÷ current tariff."),
    image(`${IMG}/lorenz.png`, 250, 171),
    p(`**Lorenz curve and Gini**: sort from safest to riskiest; plot cumulative claims against cumulative exposure. Gini = 1 − 2 × area. Tiny Book **${n(T.gini.gini, 3)}**; freMTPL2 test set **${n(FR.test_gini, 3)}**.`),
    box("watch", ["**Overfitting**: a model full of meaningless variables wins on training data and loses on unseen data. Always judge on a **test set** (out-of-sample) and, better, a later year (out-of-time)."], BW),
  ]),
  ...keyTerms([["Deviance", "distance from a perfect fit."], ["Saturated model", "one parameter per point."], ["LR test", "deviance drop vs chi-square."], ["Degrees of freedom", "parameters added."], ["AIC / BIC", "fit plus a size penalty."], ["Standard error", "uncertainty of an estimate."]]),
  ...check([["Adding 1 parameter drops deviance by 2.1. Keep it at 5%?", "a) yes  b) no  c) only if AIC rises"], ["β = 0.486, SE = 0.11. Wald z?", "a) 0.053  b) 4.42  c) 1.96"], ["Training Gini 0.30, test Gini 0.12. What is wrong?", "a) overfitting  b) underdispersion  c) nothing"]], "1 b (below 3.84), 2 b (0.486 ÷ 0.11), 3 a."),
];

/* ---------------------------------------------------------------- part 5 */
const of = R.od_frequency;
const part5 = [
  pageBreak(),
  ...band(5, "Better factors", "Interactions, bands, credibility and regularisation, then a peril with almost no data", ["Interactions and the missing effect", "Banding, splines, aliasing", "Credibility and thin bodily-injury data"]),
  columns([
    h("Interactions"),
    p("Without an interaction, factors just multiply. An **interaction** is a product of dummies that lets one factor's effect depend on another; it adds (a − 1)(b − 1) degrees of freedom."),
    box("example", [`The Small Book's sports factor came out at ${n(wi.factors["body=sports"], 3)} against a true 1.30, because a young × sports effect was missing. With it: ${n(of.base, 3)} × ${n(of.factors["driver_age=18-24"], 3)} × ${n(of.factors["body=sports"], 3)} × ${n(of.factors["location=metro"], 3)} × young-sports **${n(of.factors.young_x_sports, 3)}** = Rohan's frequency **${n(of.frequency, 4)}** (was ${n(wi.frequency, 4)}).`], BW),
    h("Making factors behave"),
    bullet("**Banding**: merge thin levels; the merged rate is Σ claims ÷ Σ exposure. Keep neighbours sensible."),
    bullet("**Splines**: smooth curves for continuous variables; a hinge max(0, x − k) lets a line bend at a knot."),
    bullet("**Aliasing**: two variables carry the same information, so the model cannot split them. **Multicollinearity** is strong but partial overlap (sports cars are mostly worth over €40k)."),
    bullet("**Territory smoothing**: pull each area's factor towards its neighbours'."),
    bullet("**Regularisation**: a penalty shrinks thin coefficients towards relativity 1. **Ridge** λΣβ² shrinks all; **lasso** λΣ|β| can drop some; **elastic net** mixes them; **cross-validation** picks λ."),
  ], [
    h("Credibility"),
    p("How much to trust a group's own data? Want the count within ±5% of the truth 90% of the time: 1.645√N ≤ 0.05N, so **N ≥ (1.645 ÷ 0.05)² ≈ 1,082** claims."),
    p("With fewer claims: **Z = √(n ÷ 1,082)**, and blend = Z × own + (1 − Z) × book. **Bühlmann**: Z = n ÷ (n + k)."),
    box("try", ["A segment has 270 claims. What is Z?", p("**Answer:** √(270 ÷ 1,082) = √0.2495 ≈ **0.50**.", { color: C.grey })], BW),
    h("Thin data: bodily injury"),
    p(`The Small Book has only **${S.portfolio.perils.tp_injury.claims}** injury claims, so its own GLM has intervals wider than the effects. Fixes, most used first:`),
    bullet(`**Borrowing strength**: fit property damage (${n(S.portfolio.perils.tp_property.claims)} claims) and use ln(its prediction) as the injury model's offset; estimate only the level, the injury-to-property ratio **${n(R.portfolio.bi_to_pd_ratio, 4)}**.`),
    bullet("**Credibility-blend** each relativity towards the property one: 9 claims where 5 were expected, Z ≈ 0.09, adjustment ≈ **1.07**."),
    bullet("**Pooling** years, group and industry data (India's IIB)."),
    bullet(`**Attritional + large**: cap at €100,000; large-loss load = excess ÷ exposure = **${eur(R.portfolio.large_loss_load, 2)}** per car-year. The tail follows a **Pareto**, P(X > x) = (θ ÷ x)^α, with mean excess θ ÷ (α − 1).`),
    box("example", [`Rohan's injury line: ${n(R.tp_property_frequency.frequency, 4)} × ${n(R.portfolio.bi_to_pd_ratio, 4)} = ${n(R.tp_injury_frequency, 5)} claims × ${eur(R.portfolio.bi_capped_severity)} = **${eur(R.lines.tp_injury, 2)}**, plus the ${eur(R.portfolio.large_loss_load, 2)} load.`], BW),
  ]),
  ...keyTerms([["Interaction", "one factor's effect depends on another."], ["Banding", "merging neighbouring levels."], ["Spline", "a smooth curve joined at knots."], ["Aliasing", "variables with the same information."], ["Credibility", "Z × own + (1 − Z) × book."], ["Thin data", "too few claims for the effects."]]),
  ...check([["How many claims give full credibility (±5%, 90%)?", "a) 384  b) 1,082  c) 10,000"], ["Two bands: 40 claims in 400 car-years, 30 in 600. Merged frequency?", "a) 0.075  b) 0.07  c) 0.0625"], ["Which can drop a factor entirely?", "a) ridge  b) lasso  c) neither"]], "1 b, 2 b (70 ÷ 1,000), 3 b."),
];

/* ---------------------------------------------------------------- part 6 */
const ob = T.off_balance;
const part6 = [
  pageBreak(),
  ...band(6, "Model to price", "Combine the models, load for costs, apply the bonus and price inside the rules", ["Compound Poisson and Tweedie", "Off-balance, gross premium, NCB", "Dislocation, regulation, the twist"]),
  columns([
    h("Pure premium and Tweedie"),
    p("With log links, **pure premium relativity = frequency × severity relativity** (cars 8+ years: 1.057 × 0.874 = 0.924). **Compound Poisson**: S = X₁ + … + X_N, E[S] = λE[X], Var[S] = λE[X²]; most policies cost zero."),
    p("**Tweedie**: variance φμ^p; p = 1 Poisson, p = 2 Gamma, 1 < p < 2 compound Poisson–Gamma (typical 1.5–1.7, chosen by **profile likelihood**)."),
    h("From model to tariff"),
    p(`**Off-balance**: new base = old base × Σ E·old ÷ Σ E·new. Tiny Book: €300 × ${eur(ob.old_total)} ÷ ${eur(ob.new_total_at_old_base, 2)} = **${eur(ob.new_base, 2)}**.`),
    p("**Gross premium** = (pure premium + fixed expense) ÷ (1 − variable % − profit %). From G = PP + F + vG + pG, solve for G. 1 − v − p is the **permissible loss ratio**."),
    box("example", ["(€300 + €30) ÷ (1 − 0.20 − 0.05) = €330 ÷ 0.75 = **€440**. Adding 25% on top (€412.50) undercharges."], BW),
    gap(),
    box("remember", ["**No-claim bonus**, applied last: India 20%, 25%, 35%, 45%, 50% after 1–5 claim-free years (own damage); UAE reported 10%, 15%, 20%. A past-claims factor 1.30 with a 20% NCB charges a claimer 1.30 ÷ 0.80 = **1.625×**: they double count."], BW),
  ], [
    h("Rohan's price tag"),
    grid(["Line", "Working", "€"], [
      ["Own damage", `${n(of.frequency, 4)} × ${eur(sev.severity)}`, n(R.lines.own_damage, 2)],
      ["Third-party property", `${n(R.tp_property_frequency.frequency, 4)} × ${eur(R.portfolio.pd_severity)}`, n(R.lines.tp_property, 2)],
      ["Bodily injury", `${n(R.tp_injury_frequency, 5)} × ${eur(R.portfolio.bi_capped_severity)}`, n(R.lines.tp_injury, 2)],
      ["Large-loss load", "excess ÷ exposure", n(R.lines.large_loss_load, 2)],
      ["Pure premium", "sum", n(R.pure_premium, 2)],
      ["Gross premium", `(${n(R.pure_premium, 2)} + 60) ÷ 0.75`, n(R.gross, 2)],
      ["After NCB (0 years)", "× (1 − 0)", n(R.after_ncb, 2)],
      ["Charged", "band cap: 5% × €24,000", n(R.final_price, 0)],
    ], [1700, 2273, 1100], { boldFirst: true, right: true, size: 16 }),
    h("Impact and regulation"),
    p("**Dislocation**: how much prices move. **Price capping**: max(old(1 − c), min(old(1 + c), new)); years to target = ⌈ln(target ÷ old) ÷ ln(1 + c)⌉."),
    bullet("**India** (as of 2026-12): own damage detariffed from 2007; third-party premiums still set centrally (since 2022-23 by the Ministry of Road Transport and Highways with IRDAI); pay-as-you-drive add-ons allowed since July 2022."),
    bullet("**UAE**: regulated by the Central Bank since 2020; premium limits from 2016 (Decision No. 30), reported for a saloon's comprehensive cover as a fixed minimum and at most **5% of the car's value**."),
    box("key", [`**The twist:** Rohan costs ${eur(R.gross, 2)} but the band caps him at ${eur(R.final_price)}. The ${eur(R.gross - R.final_price, 2)} gap is paid by other customers: a **cross-subsidy**. Watch for **proxy discrimination** too.`], BW),
  ]),
  ...keyTerms([["Tweedie", "variance φμ^p, 1 < p < 2."], ["Compound Poisson", "a Poisson number of claim sizes."], ["Off-balance", "rescale the base to keep income."], ["Gross premium", "(PP + F) ÷ (1 − v − p)."], ["Permissible loss ratio", "1 − v − p."], ["NCB", "discount for claim-free years."]]),
  ...check([["Pure premium €200, fixed €40, variable 15%, profit 5%. Gross?", "a) €288  b) €300  c) €250"], ["Frequency relativity 1.6, severity 1.1. Pure premium relativity?", "a) 1.76  b) 2.7  c) 1.45"], ["Price must rise 40% with a 10% yearly cap. Renewals needed?", "a) 3  b) 4  c) 5"]], "1 b (240 ÷ 0.80), 2 a, 3 b (ln 1.4 ÷ ln 1.1 = 3.53, round up)."),
];

/* ---------------------------------------------------------------- part 7 */
const part7 = [
  pageBreak(),
  ...band(7, "Beyond and traps", "What machine learning adds, and the eleven classic ways a price goes wrong", ["GAMs, trees, boosting, SHAP", "Telematics and usage-based cover", "The Crash Museum's exhibits"]),
  columns([
    h("Beyond GLMs"),
    bullet("**GAM**: a GLM with smooth fitted curves instead of hand-made bands; fit = data fit + a penalty on wiggliness."),
    bullet("**Decision tree**: split by yes/no questions, each time where the deviance falls most."),
    bullet("**Gradient boosting**: add many small trees, each fixing what the others left. It is **gradient descent**: step = − learning rate × slope (too small is slow, too big overshoots)."),
    bullet("**SHAP / Shapley**: share one prediction among the variables by averaging each one's contribution over every order of adding them; the shares add up to prediction − average."),
    bullet("**Telematics** measures how a car is driven (mileage, speed, braking, time of day): the basis of **usage-based insurance**."),
    box("example", [`On freMTPL2's test set a boosting model reaches a Gini of **0.312** against the GLM's **${n(FR.test_gini, 3)}**. It ranks better but is harder to explain and cannot be filed as a rating table, so teams use it to find missing interactions and add them to the GLM.`], BW),
    gap(),
    box("key", ["Every trap on the right was in the course's own numbers. Ask what each number measures and where its data came from."], BW),
  ], [
    h("The Crash Museum: eleven traps"),
    grid(["Trap", "Symptom", "Fix"], [
      ["Lost zero-claim rows", "frequency far too high (1.1372 vs 0.1138)", "keep policies with no claims"],
      ["Exposure as a variable", "short policies mispriced", "use ln(exposure) as an offset"],
      ["One-way double count", "2.823 instead of 2.338", "fit factors together"],
      ["Averaging ratios", "0.1241 instead of 0.1031", "add tops and bottoms"],
      ["Forgotten trend", "next year priced at old costs", "apply (1 + i)^t"],
      ["Odds read as a relativity", "×2.46 instead of ×2.19", "convert odds back to p"],
      ["NCB double count", "claimers pay 1.625×", "do not stack past claims and NCB"],
      ["Overfitting", "wins on training, loses on test", "judge on unseen data"],
      ["Leakage", "near-perfect Gini, useless at quote", "only use quote-time facts"],
      ["Selection bias", "data show only accepted prices", "remember who is missing"],
      ["Forgotten off-balance", "rate level up 12.59% unseen", "rebalance the base"],
    ], [1500, 1900, 1673], { boldFirst: true, size: 15 }),
  ]),
  ...keyTerms([["GAM", "GLM with smooth curves."], ["Decision tree", "yes/no splits by deviance."], ["Gradient boosting", "small trees added in turn."], ["Learning rate", "size of each step."], ["SHAP", "a prediction split into shares."], ["Telematics", "measured driving behaviour."]]),
  ...check([["A variable known only after a claim makes the Gini jump. Why?", "a) leakage  b) credibility  c) aliasing"], ["Boosting's link to calculus?", "a) Bailey  b) gradient descent  c) Tweedie"], ["SHAP shares add up to…", "a) the prediction  b) prediction − average  c) 1"]], "1 a, 2 b, 3 b."),
];

/* ---------------------------------------------------------------- formula sheet */
const formulas = [
  pageBreak(),
  ...titleBand("Formula sheet", "Every formula from the course, and a quick reference"),
  grid(["Idea", "Formula or rule", "Example from the course"], [
    ["Frequency, severity", "N ÷ E;  C ÷ N", `${ys.claims} ÷ ${ys.exposure} = ${n(ys.frequency, 4)}`],
    ["Pure premium", "frequency × severity = C ÷ E", `${n(ys.frequency, 4)} × ${eur(ys.severity)} = ${eur(ys.pure_premium)}`],
    ["Loss ratio", "claims ÷ premium", "€1,038,000 ÷ €1,500,000 = 69.2%"],
    ["Trend factor", "(1 + i)^t", "1.06^1.5 = 1.0913"],
    ["Poisson", "e^(−λ) λ^k ÷ k!; mean = var = λ", "λ = 0.1: P(0) = 0.905"],
    ["Gamma", "Var ∝ μ²; CV = 1 ÷ √α", "double the mean, double the SD"],
    ["Log link", "μ = e^(β₀) × e^(β₁x₁) × …", "β = 0.405 to ×1.5"],
    ["Maximum likelihood", "λ̂ = N ÷ E", "361 ÷ 3,500 = 0.1031"],
    ["Offset", "ln(expected claims) = ln(E) + η", "half the cover, half the claims"],
    ["Logistic", "p = 1 ÷ (1 + e^(−η)); odds = p ÷ (1 − p)", "η = −1.5 to p = 0.182"],
    ["Deviance (Poisson)", "2 Σ [y ln(y ÷ μ) − (y − μ)]", "Tiny Book 0.85 (×10: 8.52)"],
    ["LR test", "drop vs chi-square; 3.84 for 1 df", "8.52 > 3.84: add the factor"],
    ["AIC / BIC", "−2 ln L + 2k;  −2 ln L + k ln n", "lower is better"],
    ["Interval", "e^(β ± 1.96 SE)", "young 1.31 to 2.02"],
    ["Gini", "1 − 2 × area under Lorenz", "1 − 2 × 0.4201 = 0.160"],
    ["Credibility", "Z = √(n ÷ 1,082); Z·own + (1 − Z)·book", "270 claims to Z = 0.50"],
    ["Large-loss load", "excess cost ÷ exposure", `${eur(R.portfolio.large_loss_load, 2)} per car-year`],
    ["Compound Poisson", "E[S] = λE[X];  Var[S] = λE[X²]", "lump at zero + skewed part"],
    ["Off-balance", "base × Σ E·old ÷ Σ E·new", `€300 to ${eur(ob.new_base, 2)}`],
    ["Gross premium", "(PP + F) ÷ (1 − v − p)", "€330 ÷ 0.75 = €440"],
    ["Price cap", "max(old(1 − c), min(old(1 + c), new))", "years = ⌈ln(target ÷ old) ÷ ln(1 + c)⌉"],
  ], [2000, 4300, 4166], { boldFirst: true, size: 16 }),
  h("Notes"),
  table(Array.from({ length: 8 }, () => new d.TableRow({ height: { value: 420, rule: d.HeightRule.EXACT }, children: [cell([p("", { after: 0 })], W, { borders: { top: L.none, left: L.none, right: L.none, bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.line } } })] })), [W]),
];

/* ---------------------------------------------------------------- document */
const header = new d.Header({ children: [new d.Paragraph({ children: [
  new d.TextRun({ text: "The price of a quote", bold: true, color: C.navy, size: 16, font: L.FONT }),
  new d.TextRun({ text: "  ·  Motor pricing", color: C.grey, size: 16, font: L.FONT }),
  new d.TextRun({ children: [new d.PositionalTab({ alignment: d.PositionalTabAlignment.RIGHT, relativeTo: d.PositionalTabRelativeTo.MARGIN, leader: d.PositionalTabLeader.NONE }), "Cram sheet"], color: C.grey, size: 16, font: L.FONT }),
], border: { bottom: { style: d.BorderStyle.SINGLE, size: 4, color: C.line, space: 4 } } })] });
const footer = new d.Footer({ children: [new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [
  new d.TextRun({ text: "Personal study notes  |  Page ", color: C.grey, size: 15, font: L.FONT }),
  new d.TextRun({ children: [d.PageNumber.CURRENT], color: C.navy, bold: true, size: 15, font: L.FONT }),
] })] });

const doc = new d.Document({
  creator: "Motor pricing course", title: "Motor Pricing Cram Sheet", description: "Revision companion to The price of a quote",
  styles: { default: { document: { run: { font: L.FONT, size: 19 } } } },
  numbering: { config: [{ reference: "bullets", levels: [{ level: 0, format: d.LevelFormat.BULLET, text: "•", alignment: d.AlignmentType.LEFT, style: { paragraph: { indent: { left: 280, hanging: 200 } }, run: { color: C.blue } } }] }] },
  sections: [
    { properties: { page: { margin: { top: 700, bottom: 700, left: 864, right: 864 } }, titlePage: true }, headers: { default: header, first: new d.Header({ children: [] }) }, footers: { default: footer, first: new d.Footer({ children: [] }) },
      children: [...cover, ...contents, ...part1, ...part2, ...part3, ...part4, ...part5, ...part6, ...part7, ...formulas] },
  ],
});
d.Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(OUT, buf); console.log("wrote", OUT); });
