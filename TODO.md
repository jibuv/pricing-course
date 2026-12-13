# TODO - Motor insurance pricing course

## Goal
A 17-episode film-style course on actuarial motor pricing for beginners and junior analysts
(UAE and India), built on the course kit, with The Lab (exercises and Python guides), The Forum
(checked modelling exercises and a capstone), The Index and Results. One offline `dist/index.html`.

## Owner decisions
- Audience beginners to junior analysts; all maths covered in high-school terms.
- Market-neutral with UAE and India detail; nothing US-specific. Euros throughout.
- Python labs on freMTPL2. Running example: Tiny Motor Book (4 cells) + Small Motor Book (5 factors).
- Story: Rohan, 22, asks for a quote. 17 episodes (Beyond GLMs and Traps split).
- Forum = modelling exercises with numeric answers checked by tolerance, not quoted cases.
- Pilot: home map + episode 1, then episode 5.

## Python Environment Lock
- **Python:** 3.13 (system, no venv). **Node:** for `npm test`.
- **Build and figures:** standard library only (kit rule). Toy-book GLM fits are hand-written (IRLS / Bailey).
- **Dev-only, for reference answers to Python guides and Forum exercises (needs approval):**
  pandas, numpy, statsmodels, scikit-learn, plus network access to OpenML. Not shipped in the course.
- **Entry points:** `python3 build/build.py`, `npm test`, `sh tools/run_python_tests.sh`,
  `python3 tools/checks/term_order.py`, `node tools/probes/page_shots.cjs`.

## Project Layout
Kit layout (see ENGINE.md). Additions: `tools/bible/tiny_book.py`, `small_book.py`, `glm_fit.py`,
`figures_epNN.py`; `tools/reference/` (dev-only answer scripts); `src/content/epNN/` per episode.

## Tasks
### 1. Decisions and plan
- [x] Unpack kit; build and tests pass (179 JS, 4 Python).
- [x] Record owner decisions in COURSE-DESIGN.md Part 2; carry chat plan to `design/plan-from-chat.md`.
- [x] Owner approves SYLLABUS.md and this TODO.md.
- [x] Initialise a local git repository for the project.

### 2. Course bible
- [x] `tools/bible/glm_fit.py`: stdlib Poisson, Gamma and logistic fits (IRLS) + Bailey; unit tests.
- [x] `tools/bible/tiny_book.py`: Tiny Motor Book and every figure from it; reconcile tests.
- [x] `tools/bible/small_book.py`: seeded claim-level simulation (5 factors, 4 perils); tests that fits recover the truth.
- [x] Wire both into `make_figures.py`; regenerate `figures.js`.
- [x] `design/00-course-bible.md`: story, 17-station map, running examples, plants and payoffs.
- [x] `tools/checks/spine.py`: every term and the episode that introduces it.

### 3. Visual design plan and engineering brief
- [ ] Colour world per episode, type, motion rules, layout zones (`design/visual-design-plan.md`).

### 4. Pilot (owner checkpoint)
- [x] Home map: 17 stations in `stations.js`, `episodes.js`, `course_info.js`.
- [x] Episode 1: module design → scenes → More info → questions → sheet → register → test → screenshots.
- [x] Owner gave full authority to proceed without review checkpoints (2026-12-13).
- [ ] Episode 5 (heaviest maths) end to end; owner review.

### 5. Remaining episodes (same 8 steps each, in order)
- [ ] Ep 2 · [ ] Ep 3 · [ ] Ep 4 · [ ] Ep 6 · [ ] Ep 7 · [ ] Ep 8 · [ ] Ep 9 · [ ] Ep 10
- [ ] Ep 11 · [ ] Ep 12 · [ ] Ep 13 · [ ] Ep 14 · [ ] Ep 15 · [ ] Ep 16 · [ ] Ep 17

### 6. Beyond the episodes
- [ ] The Lab: 5 build-from-scratch exercises.
- [x] The Lab: Python guides, each run against freMTPL2 and its printed output checked.
- [x] The Forum: Level 1 calculator exercises (generators with fresh figures).
- [x] The Forum: Level 2 Small Motor Book exercises (stdlib data script + reference answers).
- [x] The Forum: Level 3 freMTPL2 exercises (fixed recipe + reference answers).
- [x] Capstone on freMTPL2 with reference answers.
- [x] The Index (from the spine; coverage test); check Results and spaced review.

### 7. Release
- [ ] Page-by-page review (overlaps, More info, term order, figures agree).
- [ ] Full checks; CHANGELOG.md; LEARNINGS.md entry.

## Discovered Tasks
- [ ] Ep 9 figure plug-in: re-simulate the Small Motor Book 20 times and count how many 95%
      intervals miss the truth (teaches "1 in 20" with real numbers). Added because the seed is
      now chosen by written criteria (`tools/bible/seed_check.py`) so early episodes show no chance misses.

## Progress notes (2026-12-13)
- Episodes 2-11 (except 8, started later) are being built by helper agents in parallel, each in its own
  folder, checked with `tools/agent_check.sh`; the lead integrates, reviews screenshots and commits.
- Market facts verified and stored in `design/market-facts.md`; Rohan's band reshaped to the UAE structure.
- Still to do: episodes 12-17, the Lab's build-from-scratch exercises, review questions from earlier
  episodes in every quiz, release review.

## Notes & Risks
- **Market facts to verify before writing:** India constructive total loss (repair > 75% of IDV),
  IDV depreciation schedule, TP tariff and OD detariffing, pay-as-you-drive add-ons, IIB data;
  UAE unified motor policy minimum and maximum premiums (Central Bank of the UAE).
- **OpenML access** from this environment is untested; if blocked, the network setting needs changing.
- **Disclosure:** before the kit arrived I installed statsmodels in this container to test a
  draft script. It touches nothing in the project.
- Forum exercises depend on deterministic recipes: test set by IDpol mod 5, no random splits;
  Small Motor Book data from Python's `random` with a fixed seed (stable across versions).
- Files kept to ~200 lines; scene files hold 2–4 scenes each.
