# Course design

The owner's standing decisions about how a course looks and teaches. Part 1 applies to every
course built with this kit. Part 2 is filled in for this course, with the owner. If anything
here is unclear, ask the owner.

# Part 1: standing decisions (every course)

## The feel

**In the owner's words:** "modern, new age, highly visual, proper animations, colourful,
people shouldnt feel they are training, it should be like they are watching a movie,
interpersed with quizes and learning. dont follow the traditional style of layouts, go out of
the box." Proper animations explain each concept, and the maths is covered wherever needed.

## Decided by the owner

- **Self-study.** No trainer view, no logins, no shared score tracking.
- **As visual as possible.** The animation is the explanation, not decoration beside text.
- **Quiz-based, with application-level questions,** to confirm understanding, not recall.
- **Free navigation.** Any episode can be opened at any time. No pre-test, no locked episodes.
- **Completion tracking:** not started, studied, quiz passed.
- **A comprehensive quiz after each episode** (its finale): about 15 questions, roughly a third
  from earlier episodes, pass mark 80%, unlimited retries, fresh figures on every attempt. Each
  wrong answer shows why it is wrong and names the episode it came from.
- **Episodes build on each other.** One depth only, the deeper one: derivations and edge cases
  included; episodes are as long as the content needs.
- **No voice for now.** Captions only, written so a voice could be added later.
- **Fonts available on most PCs.** Nothing downloaded or embedded. One offline file.
- **Progress stored in the browser,** with export and import.

## Reading at the learner's pace (owner, after the first course)

- **Step mode is the default.** Autoplay moved on before learners had understood. Every page
  waits until the learner presses → (or the Next button); ← goes back a page. Autoplay is an
  option the learner can switch on.
- **Page numbers.** Every caption change is a page, numbered scene.beat (2.1, 2.2, …) and shown
  at all times, so the learner knows where they are and can move back and forth.
- **More info notes.** Captions are short (≤ 32 words), so some concepts are not covered in
  depth on the page. Wherever that is the case, the page carries a More info note (ⓘ button,
  key I): a fuller explanation in plain words, with the arithmetic shown step by step using
  the page's own numbers. Review every page for this before release.
- **Nothing over the picture.** No titles or controls over the scene; text never overlaps text.
- **Clicking an answer must not trap the keyboard:** after a choice, the film's keys work at once.
- **Introduce every named thing before using it** (the first course used its toy model's name
  before saying what it was).

## Teaching methods

- **Predict before reveal:** the learner commits to an answer before the visual plays.
- **Visuals that can be manipulated** (sliders, dials, editable numbers); some questions are
  answered by using the visual.
- **Varied question formats:** numeric entry, spot the error, rank or order, fill in a table,
  read a chart, short scenarios. Multiple choice is the minority. No free-text answers.
- **Judgement questions with incomplete information** ("what else would you need to know?").
- **One running case:** a small worked example that can be calculated by hand, reused in every
  episode, plus real-world material for practice.
- **The maths is animated.** Formulas build on screen term by term, with real numbers.
- **Each episode ends with a one-page cheat sheet.**
- **A traps and failures episode:** classic mistakes as cases to diagnose.

## Beyond the episodes

- **The Lab:** build-from-scratch exercises on the running case, and hands-on guides.
- **The Forum:** a graded case bank of 15–20 real cases with model answers (short real quotes
  with links, never invented), and a capstone that applies everything to one real situation.
- **The Index:** a searchable glossary, every term linked to its episode.
- **Results:** weak topics, and spaced review (missed questions return after a week and a month).

## The film concept

- **Full-screen scenes, no course chrome** beyond a slim bar at the bottom. Each episode is a
  film of animated scenes with captions.
- **A story for the course;** the home screen is a place in that story (a journey map), not a menu.
- **Quizzes are part of the film:** a scene stops at a decision, the learner acts on the picture
  itself, and the consequence plays out. Decisions must not be guessing games.
- **Each episode has its own colour world;** colour means the same thing throughout an episode.
- **Quality floor:** captions always on screen, full keyboard control, a reduced-motion setting.

## Dropped (do not bring back without asking)

Role-specific tracks; a diagnostic pre-test; locked episodes; explain-it-back written
answers; two depths per episode; a limit on episode length.

# Part 2: this course (fill in with the owner)

- **Subject and goal:** actuarial motor insurance pricing. By the end, the learner can build a
  frequency × severity GLM tariff, check it, turn it into gross premiums, and explain who pays
  more and why.
- **Learner and starting level:** beginners to junior analysts, mostly in the UAE and Indian
  markets. School algebra is assumed. All the maths is covered, in high-school terms with no
  steps skipped (logs, e, probability, a short calculus intro in episode 5).
- **Market framing:** neutral, with UAE and India detail where a market matters. Nothing
  US-specific. Market rules are verified against IRDAI and Central Bank of the UAE sources
  before they are written.
- **Currency:** euros throughout (matches freMTPL2).
- **The running example:** two books, both computed by scripts in `tools/bible/`.
  - *Tiny Motor Book* (pencil work): 2 driver ages × 2 body types = 4 cells (exposure, claims,
    cost). Hand-fitted by the balance property. As is, the age × body interaction is not
    significant; with 10× the data it is (kept as a lesson).
  - *Small Motor Book* (demos, exercises): five factors (driver age, body type, location,
    vehicle age, vehicle value), simulated claim by claim with known true relativities and perils
    (OD partial, OD total loss, TP property damage, TP bodily injury).
- **The story / home-screen journey:** one driver's quote. Rohan, 22, is asking for car insurance
  (fictional). Each station builds part of his price, and the price tag is revealed near the end.
- **Labs:** Python (pandas, statsmodels, scikit-learn) on freMTPL2 (OpenML 41214 / 41215), as
  hands-on guides in The Lab; learners run them on their own machine.
- **Overrides from Part 1:**
  - **The Forum holds modelling exercises, not quoted real-world cases.** The learner does a set
    piece of work (fit a frequency or severity model, combine relativities, price a risk) and
    enters numeric answers, checked with a tolerance. Recipes are fully deterministic (fixed
    cleaning, test set chosen by policy ID, not by a random draw) so every learner can reach
    the same answer. The capstone prices a portfolio end to end.
  - The traps-and-failures episode is its own final episode (17), separate from Beyond GLMs (16).
