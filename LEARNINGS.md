# Learnings

Append-only (AGENTS.md). The first entry carries over what the previous course learned with
this engine and method; add a dated entry at the end of every session.

## Carried over from the previous course (14 episodes, practice, cases, capstone, glossary)

### Teaching and content
- Introduce every named thing before using it; the running example needs its own introduction
  page (what it is, why it is small, how it relates to the real thing).
- Short captions (≤ 32 words) leave concepts thin; a page-by-page review that adds More info
  notes where needed is worth a full pass before release.
- Two true figures can still contradict each other on screen (e.g. the same setting measured
  two different ways). Each scene must say exactly what its number measures.
- Show products and sums computed from the rounded numbers on screen, never from unrounded
  values (0.734 × 0.959 × 0.976 = 0.687 on screen, though the unrounded product rounds to 0.688).
- A picture must match its caption: a slider left at another value contradicts the text.
- Decisions work best as "diagnose, then reveal the measured cause"; a decision on facts not yet
  shown is a guessing game.
- One prompt or example can hide damage; average measures can hide one broken answer.
- Real sources only: when a site refused automated reading, the right move was another real
  source, never an invented post. Log every quote with its URL and date read.
- Verify anything a learner will paste into a terminal against the official page (e.g.
  `curl … | sh` install lines), even when a helper says it checked.
- Real names in scenes broke the "names only in dated data" rule; formats and terms are fine.

### Engine and SVG
- Font size must be set through `style`; the CSS overrides presentation attributes.
- A CSS transform animation replaces the `transform` attribute: fade instead, or set the final transform.
- SVG drops leading spaces and collapses runs of spaces: use ` `, or separators (";" or "·").
- Every colour world needs `--colour-deep-water` (else a black stage) and amber/teal (else dark quiz labels).
- Top-level names must be unique across the whole project and within an episode's own files;
  prefix with episode and scene. One-letter constants always collide.
- In JavaScript `-1 % 2` is -1: test oddness with `Math.abs`.
- `sceneN(4.85, 1)` shows 4.8 (binary floating point); show the value with enough decimals.
- Slider stops are placed by value: uneven values (80, 120, 800) collide; step through indexes.
  The bubble fits short text only if the widget sizes it (it now does).
- The cheat sheet overflows past about six terms.
- A stub random generator that always returns the same value hangs generators that loop until
  they get a suitable number; tests use the real seeded `rngCreate`.
- On Node 22 `node --test tests/` fails; `node --test` with no argument works.
- Typing in an HTML text box must not change the hash (the router redraws): use `history.replaceState`.

### Reviewing
- Review in a real browser by looking at every page; tests do not catch overlaps or empty frames.
- Browser checks must wait for the reading time (about 14 s per page in autoplay) or use step
  mode; opening a new page per scene avoids the previous scene running on.
- Start a quiz in a test by focusing `[role=button][aria-label="Begin"]` and pressing Enter.
- A reported engine bug is often the test: reproduce it in the browser before changing shared code.

### Working with several agents
- Contracts first (stubs with documented shapes), own files only, private builds, prefixed
  names, per-episode figure plug-ins, and the integrator runs every check on the merged tree.

### Tags
#carried-over #method #engine #review

## 2026-12-13 — Plan approved; running examples built

### What Worked
- Planning in chat first (episode list → maths per episode → owner decisions) before touching the kit.
- A plain-Python IRLS (`tools/bible/glm_fit.py`) matches statsmodels to 5 decimals on the Tiny Motor Book, so the figure scripts stay standard-library only.
- Building every sampler from `random.random()` makes the Small Motor Book identical on any Python version; learners can regenerate it for Forum exercises.

### What Didn't
- A 75%-of-value cap on partial repairs was blamed for a severity miss; it was chance noise instead. Test the sampler and raw group means before changing a model.
- The first seed showed two 95% intervals missing the truth, which would confuse beginners in episodes 6–7.

### User Preferences Surfaced
- "dont start building lets first plan it": plan first, build only after approval.
- Audience UAE and India; nothing US-specific; currency does not matter (euros chosen to match freMTPL2).
- Forum = modelling exercises with checked numeric answers, not quoted real cases.

### Decisions & Rationale
- Small Motor Book seed chosen openly by written criteria (`seed_check.py`, tested); "1 in 20 intervals miss" is taught in episode 9 by re-simulating, not by a lucky seed.
- The Tiny Motor Book's interaction is not significant as is but is at 10× the data; kept as a lesson.

### Tags
#running-example #figures #reproducibility #user-preference
