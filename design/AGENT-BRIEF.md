# Brief for an agent building one episode

You are building one episode of a film-style course on actuarial motor pricing. Other agents
are building other episodes at the same time; an integrator (the lead) registers, reviews and
commits everything. Work only in your own files.

## Who it is for and how it should feel
- Learners: beginners to junior analysts in India and the UAE. Explain like a patient tutor.
  **Cover the maths fully, in high-school terms, never skipping a step.** Derivations and the
  arithmetic with the page's own numbers go in More info notes.
- The owner's words: "modern, highly visual, proper animations, colourful; people shouldn't
  feel they are training, it should be like watching a movie, interspersed with quizzes."
  The animation *is* the explanation: draw the subject (cars, roads, claim forms, dice, scales,
  charts that build), not text slides. Predict-before-reveal decisions.

## Read first (in this order)
1. `ENGINE.md` (scene contract, ctx, widgets, formulas, quiz formats, sheet).
2. `COURSE-DESIGN.md` (Part 1 standing decisions; Part 2 this course).
3. `LEARNINGS.md` (engine gotchas; read them all).
4. `design/00-course-bible.md` (story, running examples, plants and payoffs).
5. `design/plan-from-chat.md`: the section for your episode (the maths to cover).
6. `tools/checks/spine.py` (which terms exist and when each is introduced).
7. **The reference episode:** every file in `src/content/ep01/`. Copy its patterns.
8. Shared drawing kit: `src/content/shared/motor_objects.js`, `motor_chart.js`, `motor_format.js`,
   `scene_draw.js`; formulas: `src/domain/formula/formula_nodes.js`, `src/interfaces/formula/formula_draw.js`.
9. Figures: `tools/bible/*.py` and `design/bible-figures.json` (what already exists).

## Files you own (create only these)
- `src/content/epNN/` — scenes (2–4 per file, each file under ~200 lines), `epNN_world.js` for
  shared pictures if useful, `questions.js` (+ `questions_b.js`), `sheet.js`, `episode.js`
  exporting `epNNEpisode` = `{ id: "epNN", number, title, world: "epNN", background, scenes, quiz, sheet }`
  (title and background exactly as in `src/content/course/episodes.js`).
- `design/modules/NN-<slug>.md` — a short module design (template `design/modules/00-TEMPLATE.md`).
- `tools/bible/figures_epNN.py` — your extra figures (`extra() -> dict`, appears as `bibleFigures.epNN`),
  computed from `tiny_book`, `small_book`, `rohan`, `glm_fit` (import them; never retype data).
- Optional: `tests/unit/tools/bible/test_figures_epNN.py` reconcile tests for your figures.
Do **not** edit anything else (no catalogue, episodes.js, spine.py, shared helpers, CSS, engine).
If you need a shared change (a new spine term, a helper fix), say so in your final report.
Do not run git.

## Shape of an episode
- 8–12 scenes, **at least 3 decisions** (`kind: "decision"`, loop on a wrong answer with a
  `ctx.hint` that teaches why it is wrong; never a guessing game: the facts must be on screen).
  About 30–45 pages (beats) in all. Scene ids `epNN-s1, epNN-d1, epNN-s2 …` in play order.
- Captions: at most 32 words, plain British English, no banned words (module, lesson, slide,
  "next episode/scene/stop"). Every caption's numbers come from figures via template strings.
- More info (`more`) on a third to two-thirds of pages: 15–260 words, plain words, the arithmetic
  step by step with the page's numbers. This is where the full maths lives.
- Formulas: build them term by term (`formulaDraw` with `align: "centre"`, `formulaHide`,
  `formulaBuild`), with real numbers after the symbols.
- Interactions beyond `choice`: use `slider`, `dial`, `drag`, `marker` or `vector` where a learner
  can *find* an answer by moving something (e.g. drag a band edge, slide a cap, dial λ).
- Artwork above y = 680 (captions below). Nothing over the top of the picture; text never
  overlaps text. Font size via `style`, never the attribute.
- **Stepping back rebuilds a page** by calling `setup` again and replaying earlier beats in fast
  mode: draw only through `ctx`, keep per-scene state in a module-level object that `setup` resets.
- Colour meaning (course-wide tones): `exposure` = time at risk, `claims` = claim counts,
  `cost` = money paid out, `premium` = money charged, `model` = fitted or predicted values;
  `right`, `wrong`, `prompt`, `muted`, `paper`, `sky`, `rose`, `sun` also exist.
- All top-level names prefixed with your episode (`ep04s3Draw`, never `draw`); the build rejects duplicates.
- First mention of a spine term from your episode: define it plainly on screen or in More info.
  Use **no** term introduced in a later episode (the check scans code too: comments, variable names).
  In episodes before 6 avoid the word "offset" even in code; before 11 avoid "interaction" in prose.

## Figures
- Every number shown comes from `bibleFigures` (import from `../bible/figures.js`). New numbers:
  compute in `figures_epNN.py`; run `python3 tools/bible/make_figures.py` to regenerate.
- Rounding rule: anything shown is computed from the rounded numbers shown beside it.
- Invented examples (e.g. "a car insured for 9 months") are fine if computed in your plug-in.

## Quiz
- 12 generators of your own, `(rng) => Question`, fresh figures every sitting, ids `epNN-q01…`,
  `fromEpisode: NN`; export `epNNQuizGenerators`. The lead adds review questions from earlier episodes.
- Formats varied: numeric (with tolerance), table, order, spotError, multiSelect, choice (a minority).
  Application and judgement questions ("what else would you need to know?"), not recall.
- Every choice option has a `why`; every question an `explain` that teaches the method.
- At least 2 questions carry a `picture` (`bars`, `table`, `line`, `vector`; see `src/domain/quiz_picture.js`),
  on numeric, choice or multiSelect questions only, never printing the answer.

## Cheat sheet
`sheet.js`: six lines `{ parts: [{ text, tone? }], note }` (tones teal, ember, plum, lime, amber)
and at most six terms `{ term, definition }`.

## Check your work (repeat until clean)
1. `python3 tools/bible/make_figures.py` then `sh tools/agent_check.sh NN`: builds privately with
   your episode registered, runs all tests (must all pass), runs the term check (0 early terms),
   and screenshots every page into `/tmp/agent-epNN/shots`.
2. **Look at every screenshot.** Make contact sheets, e.g.
   `cd /tmp/agent-epNN/shots && ls *.png | sort -V > l && split -l 6 l p_ && for f in p_*; do montage $(cat $f) -tile 2x3 -geometry 800x450+4+4 -background '#222' s_$f.png; done`
   then read each `s_*.png`. Fix overlaps, clipping, empty frames, off-centre formulas, a picture
   that contradicts its caption, unreadable small text.
3. Also open your quiz once: `node tools/probes/quiz_shot.cjs /tmp/agent-epNN/index.html /tmp/agent-epNN/q epNN` and read `/tmp/agent-epNN/q-1.png`.

## Final report (under 200 words)
Files created; scenes with page counts; the decisions and what the learner does in each;
figures added; spine terms you needed but could not find; anything you are unsure about.
