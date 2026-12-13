You are the implementer on a course-building project. Work in the current directory, which is `course-folder/`.

Read first: `design/engineering-brief.md`, `src/schemas/types.js`, `src/domain/rng.js`, `src/domain/quiz.js` and its test. Do not change anything under `src/interfaces/`.

TASK 3B: the question bank for the episode 1 finale quiz: 15 generators, each a pure function `(rng) => Question` that `quizMark` in `src/domain/quiz.js` can mark. Put them in `src/content/module-01/questions/`, about five generators per file (`questions_a.js`, `questions_b.js`, `questions_c.js`), plus `index.js` exporting `m01QuizGenerators` (the 15 in the order below). Names: `m01Q01` to `m01Q15`. Shared helpers (number formatting with thousands commas, rounding) go in `src/domain/format.js` with tests. Named exports only, unique top-level names, about 200 lines per file at most.

Every Question has: `id` ("m01-q01"…), `concept`, `fromModule: 1`, `format`, `prompt`, `explain` (the worked answer, shown after marking, with the arithmetic written out using the actual figures), and the format's own fields:
- `numeric`: `answer`, `tolerance`, `unit` (text shown after the entry box, may be "").
- `choice`: `options: [{ id, text, why }]` (shuffled with `rng.shuffle`; `why` says in one sentence why that option is right or wrong), `answer` (option id).
- `multiSelect`: `options` as above, `answer` (array of ids), and the prompt says how many to select.
- `order`: `items: [{ id, text }]` (presented shuffled), `answer` (ids in the right order).
- `table`: `rows: [{ id, label, value }]` where `value` is a number or `null` for a cell the learner fills, `answer: { rowId: number }`, `tolerance`.
- `chart`: `chart: { type: "floatCurve", points: [{ month, value }] , askMonth }`, `answer`, `tolerance`.
- `spotError`: `lines: [{ id, text }]`, `answer` (id of the wrong line), `explain` gives the corrected line.

Use British English. Never use the words "module" or "lesson" in learner-facing text. Money has no currency symbol. Do not use the terms "loss ratio", "expense ratio", "combined ratio", "earned", "written" or "reserve": episode 1 has not introduced them. Say "claims as a share of premium" instead. Figures must always be internally consistent and come out as whole numbers unless stated.

The 15 questions:

1. numeric, concept "Expected claims for a pool". Policies: pick from 1,500, 2,000, 2,500, 4,000. Premium each: 600, 800 or 1,200. Claims share: 60%, 65%, 70% or 75%. Ask for the expected total claims. Answer = policies × premium × share. Tolerance 0.

2. choice, concept "What the float is". Prompt: "Which of these is the float?" Right: "Premium the insurer has received and not yet paid out in claims, which it can invest meanwhile." Wrong options: "The profit left after claims and expenses are paid." / "The capital shareholders put in to start the company." / "The part of the premium that covers the insurer's expenses."

3. numeric, concept "Underwriting result". Premium: 400,000 to 900,000 in steps of 50,000. Claims: 62% to 74% of premium (even percentages). Expenses: 18% to 32% of premium (even percentages). Give the three amounts, ask for the underwriting result (may be negative; the prompt must say "enter a loss as a negative number"). Answer = premium − claims − expenses.

4. table, concept "Two engines". Rows: underwriting result (null), investment income (given, 20 to 60 in steps of 5), profit before tax (given, −10 to 40 in steps of 5). Answer: underwriting result = profit − investment income. The prompt reminds the learner a loss is negative.

5. chart, concept "Reading the float". A single group of policies pays total premium P (1,200, 1,800 or 2,400) at the start of month 1. Claims are paid at the end of months 3, 6 and 9, each one a quarter of P (so a quarter of P is still held at the end of the year). `points` gives the float at the end of each month 1 to 12. `askMonth` is 4, 7 or 10. Answer = float at the end of that month. Prompt: "Read the float held at the end of month N."

6. multiSelect (judgement), concept "What a profit figure hides". Prompt: "An insurer reports a profit of {8, 12 or 15} for the year and nothing else. Select the two pieces of information you most need before you can say whether the insurance business itself made money." Right (two): "The underwriting result: premium less claims and expenses." and "How much of the profit came from investment income." Wrong: "The number of policies sold." / "The share price at the year end." / "The number of staff employed."

7. numeric, concept "Claims as a share of premium". Premium: 1,500,000 to 3,000,000 in steps of 500,000. Share: 58% to 76% (even). Give premium and claims, ask for claims as a percentage of premium. `unit: "%"`. Tolerance 0.05.

8. spotError, concept "Order of the profit calculation". Lines of a worked example with generated figures (premium 1,000 to 2,000 in steps of 100; claims 65% of it; expenses 28%; investment income 30 to 60 in steps of 10): line a "Premium: X"; line b "Add investment income to get income from insurance: X + I"; line c "Less claims: C"; line d "Less expenses: E"; line e "Underwriting result: (X + I − C − E)". The wrong line is b. `explain`: investment income is not part of the underwriting result; underwriting result = X − C − E, and profit before tax = that plus I, with the figures.

9. order, concept "The life of a claim". Items: "Premium received (1 March)", "Accident happens (20 July)", "Claim reported (2 August)", "Claim paid (15 November)". Answer: that order. To vary it on a retry, pick one of two versions with `rng`: this one with dates, or the same four events without dates.

10. choice (judgement), concept "Is this investment income plausible?". Prompt: "An insurer holds a float of 100 all year and reports investment income of {Y}." Y is picked from 3, 4, 5, 12, 15. Ask: "What is the most reasonable reading?" If Y ≤ 5, right: "Plausible, provided the whole float was invested all year at about Y%." If Y ≥ 12, right: "Unlikely from the float alone: it implies a yield of Y%, so ask what else is in the figure." Always offer four options: the two just described (worded for the Y in play), plus "Impossible: a float cannot earn investment income." and "It tells us the underwriting result was a loss."

11. choice, concept "No delay, no float". Prompt: "Suppose every claim were paid on the same day the premium arrived. What happens to the business model?" Right: "There is no float, so no investment income; profit depends entirely on the underwriting result." Wrong: "Nothing changes: investment income depends on premium, not on timing." / "The underwriting result falls, because claims are paid sooner." / "Pooling stops working, because claims are no longer independent."

12. numeric, concept "From the pool to one policy". Pool of N policies (1,000, 2,000 or 5,000), premium 1,000 each, pool claims 660 × N. Give pool premium and pool claims, ask for the expected claim per policy. Answer 660. To vary: claims per policy is picked from 620, 660, 700.

13. choice (judgement), concept "A loss on underwriting but a profit overall". Prompt: "An insurer has an underwriting result of −{U} and a profit before tax of +{P}." (U from 10, 15, 20; P from 5, 10, 15.) "Which explanation fits?" Right: "Investment income of {U + P} on the float more than covered the underwriting loss." Wrong: "The figures must be wrong: a loss on underwriting always means a loss overall." / "Claims were lower than expected, which turned the loss into a profit." / "Expenses are deducted after profit before tax, so they have not been counted yet."

14. numeric, concept "Investment income on the float". Float: 300,000 to 800,000 in steps of 100,000. Yield: 2.5%, 3.0%, 3.5%, 4.0% or 4.5%. Ask for investment income for a full year. Answer = float × yield. Tolerance 0.5.

15. table, concept "What a premium is made of". Rows: premium, expected claims, expenses, margin. Generate premium (800, 1,000, 1,200 or 1,500), claims share (62% to 70%, even), expenses share (24% to 30%, even), margin the remainder. One row chosen by `rng` is `null`; the learner fills it.

Tests, in `tests/unit/content/module-01/questions.test.js`:
- For each of 200 seeds, `quizBuild(m01QuizGenerators, seed)` returns 15 questions with unique ids, every required field present for its format, and `quizMark(question, question.answer)` is correct for every one.
- For each question, a deliberately wrong answer is marked wrong.
- Numeric answers are finite; whole-number questions give integers.
- Across 50 seeds, question 1 produces at least three different answers (figures really vary).
- No learner-facing text (prompt, options, explain, labels) contains any of the banned terms listed above, checked case-insensitively across 50 seeds.
- Every `choice` and `multiSelect` question's options appear in more than one order across 20 seeds.

Finish: run `node --test tests/` (everything must pass) and `python3 build/build.py`. Do nothing beyond this task. End with a short report: files with line counts, the test summary line, anything you were unsure about.

Also in this task: bring `src/schemas/types.js` into line with the code as built (the `Progress` shape used by `src/domain/progress.js`, and the `Question` fields `explain`, per-option `why`, and the format-specific fields listed above).
