# The course engine

A film-style course engine in plain HTML, CSS and JavaScript (ES modules). No packages, no
network. It builds into one offline file, `dist/index.html`, that opens from disk. It ships
with one small demonstration episode and placeholder course data, to be replaced by the
course's own.

## Build, test, view

- Build: `python3 build/build.py` (Python 3, standard library); writes `dist/index.html`.
  `--src DIR --out FILE` builds from another source folder or to another file (useful when
  several agents work side by side).
- Test: `npm test` runs `node --test` with no argument (it finds every `*.test.js`; on Node 22
  a folder argument such as `tests/` fails). Python tests: `sh tools/run_python_tests.sh`.
- Figures: `python3 tools/bible/make_figures.py` regenerates `src/content/bible/figures.js`.
- Term order: `python3 tools/checks/term_order.py` fails if a file uses a term before the
  episode that introduces it (the spine is `tools/checks/spine.py`).
- Look at it: `node tools/probes/page_shots.cjs dist/index.html <outdir> <scene ids…>` steps
  through every page of the scenes and saves a screenshot per page plus `pages.tsv`
  (caption, anything off the stage, page errors). Chromium + Playwright are needed for this;
  `tools/browser_check.mjs` is an older single-screen check.

## Folder layout

```
build/               build.py joins the modules; js_rules.py enforces the module rules
src/schemas/         types.js: JSDoc typedefs only
src/domain/          pure logic (runs under Node): quiz, progress, review, routes, rng, timing,
                     formula/ (formula layout), quiz_picture, vector_math, widget_math
src/application/     player (one scene), episode player (pages), quiz session, scene context,
                     review registry
src/infrastructure/  browser storage for progress: save, export, import
src/interfaces/      entry point (main*.js), screens, stage, widgets, formula drawing, quiz formats, styles
src/content/course/  course_info.js (title), episodes.js (list), stations.js (map), catalogue.js
src/content/bible/   figures.js: GENERATED; every figure the course shows
src/content/shared/  scene_draw.js: drawing helpers for scenes
src/content/demo/    the demonstration episode (scenes, decision, quiz, cheat sheet, More info)
src/content/glossary|practice|forum/   data for The Index, The Lab and The Forum (stubs)
tests/               node:test files mirroring src/; tests/unit/tools: Python tests
tools/               bible/ (figure scripts), checks/ (term order), probes/ (browser checks)
dist/                generated; never edit by hand
```

Module rules (enforced by the build): named exports only, imports end in `.js`, and every
top-level name is unique across the whole project, so prefix names by episode and scene
(`ep04s5Weights`, never `W`).

## Routes (the URL hash)

- `#shelf` (or no hash): the home screen, a journey map (`stations.js`) with a station per
  episode and four signs: The Lab, The Forum, The Index, Results.
- `#play=<episode>` resumes at the saved scene; `#play=<episode>-<scene>` opens one scene.
- `#quiz=<episode>` the finale; `#sheet=<episode>` the cheat sheet.
- `#glossary` (optionally `&q=term`), `#lab`, `#guide=<id>`, `#forum`, `#results`, `#review`.
- `#widgets`: the widget bench. `&auto=1` answers every interaction; `&auto=wrong` answers wrongly.

## The film: pages, step mode, More info

A scene is a list of beats; **each beat is a page**, numbered scene.beat ("Page 5.2" in the
bar at the bottom left). Keys: → next page, ← previous page (crossing scene boundaries),
I opens More info, R replays the scene, Space pauses autoplay, Escape closes the panel or
leaves. Nothing is drawn over the top of the picture.

**Step mode** (on by default, a toggle in the bar, saved in `settings.stepMode`): every page
waits for → instead of the reading time `max(2.5 s, 0.4 s per word)`; the Next button glows
while it waits. Going back rebuilds the earlier page by calling `setup` again and replaying
the beats before it in fast mode (no waits, no movement, interactions answered at once), so a
beat must draw only through `ctx` and rebuild from what earlier beats drew. `&auto=1` plays on.

**More info** (the ⓘ button or I): a panel with a fuller explanation of the page, for when the
caption's few words cannot carry the concept. Put `more` on a beat (or on the scene, as the
default for its beats): a string (blank lines split paragraphs) or `{ title, text }` with text
a string or a list of paragraphs. 15–260 words, checked by `tests/unit/content/more_info.test.js`.
The panel pauses autoplay and can move to the other side of the picture.

## The scene contract

```js
export const ep01Scene1 = {
  id: "ep01-s1",           // the episode id, a hyphen, a letter and a number (s = film, d = decision)
  title: "A square",
  kind: "film",            // or "decision": the freeze-frame look for the whole scene
  setup(ctx) { /* draw the starting picture into ctx.root; safe to call again */ },
  beats: [
    { caption: "Two lines at most (32 words).", run: async (ctx) => { /* animate; may await ctx.ask */ },
      more: "Optional: the fuller explanation for this page." },
  ],
  more: { title: "Optional", text: ["Default More info for beats without their own."] },
};
```

| `ctx` member | Purpose |
|---|---|
| `root` | The scene's own SVG group (1600 × 900 stage units), cleared when the scene restarts |
| `el(tag, attrs, parent?)` | Create an SVG element; `parent` defaults to `root` |
| `animate(node, keyframes, options)` | Web Animations; resolves when done; instant under reduced motion or fast mode |
| `wait(ms)` | Pause; shortened under reduced motion; zero in fast mode; holds while paused |
| `countTo(node, from, to, ms, format?)` | Count a number in a text node |
| `ask(interaction)` | Hand control to the learner (a widget); resolves with the result |
| `hint(text, ms)` | Show a line in the caption area for a few seconds |
| `signal`, `reducedMotion` | Abort signal (every helper rejects when the scene is left); reduced-motion flag |

A decision loops on a wrong answer: clear the widget's root, `hint` why it is wrong, wait,
ask again (see `src/content/demo/scene_choice.js`). Captions sit at the bottom: keep artwork
above y = 680. SVG notes: set font size through `style` (the CSS overrides attributes); a CSS
transform animation replaces the `transform` attribute; leading spaces in text are dropped
(use ` `).

**Scene helpers** (`src/content/shared/scene_draw.js`): `sceneN`, `scenePct`, `sceneWord`,
`sceneText`, `scenePill`, `scenePillWidth`, `sceneFadeIn`, `sceneFadeOut`, `sceneProbBars`.

**Formulas** (`src/domain/formula/` lays out, `src/interfaces/formula/formula_draw.js` draws):
build a tree with `fRow, fNum, fVar, fOp, fText, fFrac, fSup, fSub, fSqrt, fParen, fMatrix,
fBigOp` (each takes `{ id, tone }`), then `formulaDraw(ctx, tree, { x, y, size })`,
`formulaHide(drawing, ids)` and `formulaBuild(ctx, drawing, ids, { each })` to build it term
by term, or `formulaReveal(ctx, drawing, id, ms)`. Tones are CSS variables `--tone-NAME`.

## Widgets

Pass one to `ctx.ask`; under `&auto=1` each answers for the learner. A finished widget
releases keyboard focus, so the film's keys work at once.

- `choice`: `{ type, root, options: [{id, label, x, y, width, height}], answer }`.
- `drag`: `{ type, root, items, targets, pairs, answer, multi?, hintFor? }` (items placed by
  centre, targets by top-left).
- `slider`: `{ type, root, x1, x2, y, min, max, step, value, stops?, format?, onChange?, until? }`.
  With uneven stop values, step through their index instead. `until(v, visited)` ends the ask.
- `dial`: `{ type, root, cx, cy, r, min, max, step, value, format?, onChange?, until?, target?, tolerance? }`.
- `marker`: `{ type, root, y, stops: [{id, x, label}], value, answer }`.
- `vector`: `{ type, root, x, y, values, labels, tones, min?, max?, step?, onChange?, answer? }`
  (editable bars, resolves with the values).

## Quiz

A generator is a pure function `(rng) => Question` (`rng.next/int/pick/shuffle`, seeded, so
tests repeat and every sitting has fresh figures). A question has `id` (`"ep04-q03"`),
`concept`, `fromEpisode`, `format` (`numeric`, `choice`, `multiSelect`, `order`, `table`,
`chart`, `spotError`), `prompt`, `answer`, `explain`, and optionally:

- `picture`: `{ kind: "bars"|"vector"|"line"|"table", … }` drawn beside the answers
  (`src/domain/quiz_picture.js` lists the fields);
- `source`: `{ label, url }`, shown as a link (for real-world case questions);
- choice options carry `why`, shown after answering.

Pass mark 80%. Every finished sitting feeds spaced review (a miss returns after 7 days, then
30) and the weak-topics tally on the Results page. Episode-like objects may set `kicker`,
`quizHeading` and `quizLine` to relabel the quiz and end cards (used by exercises, case files
and the review sitting).

## Cheat sheet

`episode.sheet` is `{ lines, terms }`. A line is `{ parts: [{ text, tone? }], note }` with
`tone` one of `teal`, `ember`, `plum`, `lime`, `amber`. A term is `{ term, definition }`; show
about six (more overflows).

## Off the map

- **The Index** (`src/content/glossary/glossary.js`): `{ term, definition, episode, aliases? }`,
  searchable, each linked to its episode.
- **The Lab** (`src/content/practice/practice.js`): exercises (playable episodes `lab1`… with
  `kicker`, `blurb`) and guides (`{ id, title, blurb, asOf, blocks }`, blocks of
  `h | p | steps | code | expect | note`).
- **The Forum** (`src/content/forum/forum.js`): case files (episodes with no scenes, only a
  quiz of sourced questions) and a capstone episode.
- **Results**: scores, weak topics and the spaced-review sitting (`#review`).

## Adding an episode

1. Create `src/content/epNN/` with scene files, `questions.js`, `sheet.js` and `episode.js`
   exporting `{ id, number, title, world, background, scenes, quiz, sheet }`.
2. Add `src/interfaces/styles/epNN.css` with `[data-world="epNN"] { --colour-deep-water: …;
   --colour-teal: …; --colour-amber: …; … }` (without `--colour-deep-water` the stage is black;
   without amber and teal, quiz labels turn dark).
3. Add its row to `episodes.js`, its station to `stations.js`, register it in `catalogue.js`
   and list its id in `courseBuiltIds`.
4. Copy `tests/unit/content/demo/episode.test.js` as `tests/unit/content/epNN/episode.test.js`
   and adapt it (unique ids, captions ≤ 32 words, banned words, every question marks its own
   answer right over many seeds).

## Known limits

- Designed for 1280 × 720 and above; smaller sizes have not been checked.
- Stepping back into a page after a slider shows the slider's starting value, not the one the
  learner chose (fast mode answers interactions with their `answer`).
- The old shelf screen (`shelf*.js`) is kept but unused; the map replaced it.
