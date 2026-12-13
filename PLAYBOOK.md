# Playbook: how a course gets built with this kit

The order of work that produced the previous 14-episode course, with what to watch for at
each step. Put these steps into `TODO.md` and get it approved (AGENTS.md) before starting.

## 1. Decisions and the plan

- Ask the owner the open questions in `README.md` (one round, at most five). Record the
  answers in `COURSE-DESIGN.md` Part 2 and `TODO.md` ("Owner decisions").
- Agree the syllabus (`SYLLABUS.md`). Then write `TODO.md` and wait for approval.

## 2. The course bible (single source of truth)

`design/00-course-bible.md` (template provided):
- **The story** and the home-screen journey map (stations, lines, legend).
- **The running example:** small enough to calculate by hand, used in every episode. Write it as
  code in `tools/bible/` (e.g. `example.py`) and compute every figure from it with
  `make_figures.py`. Add reconcile tests (`tests/unit/tools/bible/`): totals equal the sum of the
  parts *as shown*, probabilities sum to 1, rounded figures shown together agree.
- **Rounding rule:** anything shown on screen is computed from the rounded numbers shown beside
  it, so a learner who checks the arithmetic gets exactly the figure on screen.
- **Real-world figures** are round illustrations, labelled "Illustration, as of YYYY-MM", kept
  in dated data; real product or company names live only in dated data, the glossary and cases.
- **The concept spine** (`tools/checks/spine.py`): every term and the episode that introduces it.
  `term_order.py` then fails any file that uses a term too early.
- **Plants:** facts planted early that pay off later (list them, so no episode spoils a reveal).

## 3. Visual design plan and engineering brief

Colour worlds per episode (background, accent, tones), type, motion rules, the layout zones
(artwork above y = 680; captions and bar below). See `reference/worked-examples/`.

## 4. A pilot episode and an early look

Build one episode end to end, show the owner the home screen and a few scenes, and adjust the
look before building the rest. This checkpoint saved the most rework.

## 5. Each episode, in order

1. **Module design** (`design/modules/NN-<slug>.md`, template provided): purpose, outcomes,
   scenes with captions and the exact figures (from the bible), decision points, the quiz plan
   (10 new + 5 from earlier episodes), the cheat sheet, glossary terms. Run the term check on it.
2. **Scenes** in `src/content/epNN/`: a `epNN_world.js` for shared pictures, scene files of
   2–4 scenes each, every top-level name prefixed (`ep04s5…`). At least three decisions.
3. **More info** on every page whose caption cannot carry the concept (typically a third to two
   thirds of pages): plain words, the arithmetic step by step with the page's numbers, figures
   via template strings from `bibleFigures`.
4. **Questions** (`questions.js`): generators with fresh numbers each sitting, a `why` for every
   choice, an `explain` that teaches; pictures (`picture`) where they help.
5. **Sheet** (`sheet.js`): six lines, six terms, plus the episode's glossary list.
6. **Register** it (episodes.js, stations.js, catalogue.js, courseBuiltIds) and copy the test.
7. **Check:** tests, term check, build, then `tools/probes/page_shots.cjs` on every scene and
   **look at every page screenshot.** Passing tests say nothing about overlapping labels.
8. Update `TODO.md` and `LEARNINGS.md`; send the owner a short status with screenshots.

## 6. Beyond the episodes

The Index (glossary from every sheet, plus dated extra terms), The Lab (exercises that play
like episodes, and hands-on guides with commands checked against official docs), The Forum
(real cases, every quote read on the page and logged with its URL; never invent a source), the
capstone, Results and spaced review (already in the engine).

## 7. Release review

Step through the whole course page by page: overlaps, unclear concepts (add More info), terms
used before they are introduced, decisions that are guesses, figures that disagree. Then the
full check (all tests, term check, build, browser sweep of every scene) and `CHANGELOG.md`.

## Working with several agents side by side

It works well once the shared parts exist. Rules that made it safe:
- **Write the contracts first:** stub files with documented shapes (e.g. an empty
  `practiceEpisodes = []` with its shape in the header), so each agent fills its own file.
- **Own files only:** each agent edits only its folders; shared files (catalogue, TODO,
  LEARNINGS, shared code) are left to the integrator, who registers everything at the end.
- **Private builds:** each agent builds from a copy of `src/` (`build.py --src --out`) without
  the others' half-done folders.
- **Prefixed names:** the build rejects duplicate top-level names across the project.
- **Per-episode figure plug-ins** (`tools/bible/figures_epNN.py`) instead of editing the
  shared figure script.
- **Integrate and verify yourself:** rerun every check on the merged tree, spot-check
  screenshots, and verify anything risky an agent reports (e.g. install commands) yourself.
