# The price of a quote: actuarial motor pricing

A film-style, self-study course in actuarial motor insurance pricing for beginners and junior
analysts, mostly in the UAE and Indian markets. The whole course is one offline file:
**open `dist/index.html` in a browser.** Nothing is downloaded; progress is saved in the browser.

Rohan, 22, has just bought a four-year-old sports car worth €24,000. His insurer quotes **€1,200**.
Why that number? The course follows his quote along a road of 17 stations, from claims data to the
price tag, and rebuilds it line by line: a technical price of €1,902.61, capped at €1,200 by an
illustrative premium band shaped like the UAE's.

## What is inside

| | |
|---|---|
| **17 episodes** | Animated scenes with captions, step mode (→ next page, ← back), More info notes (I) with the maths worked step by step, three or more decisions per episode, a cheat sheet, and a 16–19 question finale (fresh figures every sitting; five questions review earlier episodes) |
| **The Lab** | Build-from-scratch exercises on the running examples, and 10 hands-on Python guides on freMTPL2 (about 680,000 real French motor policies) and the Small Motor Book, with the real output of every code block |
| **The Forum** | Six modelling exercises (by calculator, in Python on the Small Motor Book, in Python on freMTPL2) with answers checked within a tolerance, and an end-to-end capstone |
| **The Index** | 171 terms, each linked to the episode that introduces it |
| **Results** | Weak topics and spaced review (missed questions return after a week and a month) |

Episodes: 1 What insurance pricing is · 2 Data and exposure · 3 The probability you need ·
4 From regression to GLM · 5 Fitting by maximum likelihood · 6 The frequency model ·
7 Severity and large losses · 8 Splitting the claim · 9 Goodness of fit · 10 Diagnostics ·
11 Better rating factors · 12 Thin data: bodily injury · 13 Pure premium and Tweedie ·
14 From model to tariff · 15 Impact and regulation · 16 Beyond GLMs · 17 Traps and failures.

## Running examples
- **Tiny Motor Book** (`tools/bible/tiny_book.py`): 4 cells, older/young drivers × standard/sports
  cars, worked by pencil (Bailey fitting, deviance, Gini, off-balance).
- **Small Motor Book** (`tools/bible/small_book_sim.py`): 50,000 simulated policies, five rating
  factors, four perils, known true relativities and a planted young × sports interaction. Built only
  from `random.random()`, so it is identical on every Python version; learners can regenerate it.
- **Every figure on screen comes from a script** (`tools/bible/make_figures.py` writes
  `src/content/bible/figures.js`); shown results are computed from the rounded figures shown.

## Build and check
Python 3 (standard library) and Node 20 or 22; Chromium with Playwright for screenshots.

```
python3 tools/bible/make_figures.py      # regenerate every figure
python3 build/build.py                   # write dist/index.html
npm test                                 # JavaScript tests
sh tools/run_python_tests.sh             # Python tests (figures, spine, glossary)
python3 tools/checks/term_order.py       # no term used before the episode that teaches it
node tools/probes/page_shots.cjs dist/index.html shots ep05-s1   # screenshot every page of scenes
```

Dev-only reference answers for the freMTPL2 guides and exercises: `tools/reference/` (needs pandas,
numpy, statsmodels, scikit-learn and network access to OpenML; not shipped in the course).

## Market facts
India and UAE rules used in the course were verified on 2026-12-13 and are listed with their sources
in `design/market-facts.md`. Partly verified items are worded as reported. Rohan, his car, his insurer
and all prices are invented; the band is an illustration in euros, not a real price.

## Where things are
- `src/content/epNN/`: each episode's scenes, questions and cheat sheet; `src/content/shared/`: drawing kit.
- `design/`: the course bible, module designs, visual and market notes, review notes.
- `COURSE-DESIGN.md`, `SYLLABUS.md`, `TODO.md`, `LEARNINGS.md`, `CHANGELOG.md`: decisions, plan and history.
- `ENGINE.md`, `PLAYBOOK.md`, `KIT-README.md`, `AGENTS.md`: the film engine and the method it was built with.
