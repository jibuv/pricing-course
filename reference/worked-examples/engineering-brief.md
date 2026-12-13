# Engineering brief: course engine and module 1

Version 1, 2026-12-12. Written by the director. Every build task refers to this file.
Read with `visual-design-plan.md` (look), `00-course-bible.md` (figures) and
`modules/01-the-business-model.md` (content).

## 1. Hard rules

1. Plain HTML, CSS and JavaScript. No framework, no npm packages, no CDN, no network requests,
   no fonts or images loaded from outside. The course is one offline file.
2. JavaScript is written as ES modules with these restrictions, which the build enforces:
   - named exports only (`export function`, `export const`, `export class`);
   - no `export default`, no `export { … }` lists, no `import * as`, no renaming with `as`;
   - imports are relative paths ending in `.js`;
   - every top-level name is unique across the whole project (prefix by area if needed).
3. One purpose per file, about 200 lines at most. Split a file before it grows past that.
4. `src/domain/` is pure: no `document`, `window`, `localStorage`, timers or randomness without
   a seed passed in. It must run under Node.
5. Content (`src/content/`) is data and scene scripts; it contains no engine logic.
6. Every figure shown to the learner comes from the course bible or the module design. Never
   invent a figure.
7. British English in all text shown to the learner. Nothing on screen says "module",
   "lesson", "slide" or "next"; use "episode".
8. No personal names or pronouns for the people in the story.
9. Tests use Node's built-in runner (`node --test`), files named `*.test.js`, and mirror the
   source path (`tests/unit/domain/x.test.js` tests `src/domain/x.js`).
10. Work only on the task you are given. Do not create or change files outside
    `course-folder/src`, `course-folder/tests`, `course-folder/build` and
    `course-folder/package.json` unless the task says so. Never edit anything in `design/`.

## 2. Layout

```
course-folder/
├── package.json            {"type":"module","private":true} plus test and build scripts
├── build/build.py          joins everything into dist/index.html (Python standard library)
├── dist/index.html         generated; never edited by hand
├── src/
│   ├── schemas/types.js    JSDoc typedefs only
│   ├── domain/             pure logic
│   ├── application/        player, quiz session, course state
│   ├── infrastructure/     browser storage
│   ├── interfaces/
│   │   ├── index.template.html
│   │   ├── main.js         entry point
│   │   ├── styles/*.css
│   │   ├── stage/          SVG helpers, animation helpers
│   │   ├── widgets/        drag to slot, slider, dial, timeline marker
│   │   └── screens/        shelf (home), player chrome, quiz, cheat sheet
│   └── content/module-01/  scenes, decision points, questions, cheat sheet, glossary
└── tests/unit/…  tests/integration/…
```

## 3. The build (`build/build.py`)

- Starts at `src/interfaces/main.js`, follows imports, orders files so each comes after the
  files it imports, removes the `import` statements and the `export` keyword, and wraps the
  result in one `(() => { "use strict"; … })();`.
- Fails with a clear message and a non-zero exit code on: a forbidden import or export form,
  an import that does not resolve, a circular import, or a duplicate top-level name.
- Concatenates `src/interfaces/styles/*.css` in name order.
- Puts CSS and JavaScript into `src/interfaces/index.template.html` at the markers
  `/*__CSS__*/` and `/*__JS__*/` and writes `dist/index.html`.
- Prints the number of files joined and the output size.

## 4. The screen

- `index.template.html` has one root: `<div id="app">`. Everything else is created by code.
- The stage is one `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet">` that
  fills the window. Captions and controls are HTML layered over it.
- Colour and type tokens are CSS custom properties in `styles/tokens.css`, taken exactly from
  `visual-design-plan.md`. Episode colour worlds are set by a `data-world="m01"` attribute on
  the app root.
- Works at 1280 x 720 and above; must not break at smaller sizes.
- Keyboard: space pauses or resumes, left and right arrows step between scenes, Escape returns
  to the shelf. All interactive elements are focusable with a visible focus ring. Every drag
  interaction has a keyboard alternative (select the item, then select the target).
- Honour `prefers-reduced-motion` and an on-screen setting: movements become cuts, counts show
  their final value.

## 5. Scene contract

A scene is an object exported from `src/content/module-NN/`:

```js
export const m01Scene1 = {
  id: "m01-s1",
  title: "The sale and the unknown cost",
  setup(ctx) { /* draw the starting picture into ctx.root */ },
  beats: [
    { caption: "…", run: async (ctx) => { /* animate; may await ctx.ask(...) */ } },
  ],
};
```

`ctx` gives a scene everything it may use:

| Member | Purpose |
|---|---|
| `ctx.root` | The scene's own `<g>`; cleared when the scene ends or restarts |
| `ctx.el(tag, attrs, parent)` | Create an SVG element |
| `ctx.animate(node, keyframes, options)` | Web Animations wrapper; returns a promise; instant under reduced motion |
| `ctx.wait(ms)` | Pause; shortened under reduced motion |
| `ctx.countTo(node, from, to, ms, format)` | Count a number up or down in a text node |
| `ctx.ask(interaction)` | Hand control to the learner; resolves with the result |
| `ctx.signal` | `AbortSignal`; every helper rejects with an abort error when the scene is left |
| `ctx.reducedMotion` | Boolean |

- The player shows a beat's caption, awaits its `run`, then holds for a reading time of
  `max(2.5 s, 0.4 s per word)` before the next beat, unless paused.
- A scene must be restartable: stepping back clears `ctx.root` and calls `setup` again.
- A decision point is a scene with `kind: "decision"`. The player applies the freeze-frame
  look, and the scene's beats show the situation, await `ctx.ask`, then play the consequence
  for the choice made. A wrong choice on a question with a right answer plays its consequence
  and then asks again.

## 6. Quiz

- A question generator is a pure function `(rng) => Question`, where `rng` is a seeded random
  source, so a retry gives fresh figures and tests are repeatable.
- `Question` carries: `id`, `concept`, `fromModule`, `format` (`numeric`, `choice`,
  `multiSelect`, `order`, `table`, `chart`, `spotError`), the prompt, the data to draw, the
  correct answer, a tolerance for numeric answers, and feedback explaining the right answer
  and why each wrong option is wrong.
- Judgement questions are `choice` or `multiSelect` (for example "what else do you need to
  know?"). The learner never types free text.
- A session is 15 questions. The pass mark is 80% (12 of 15). Retries are unlimited. The
  result screen lists each missed question with its concept and the episode it came from.

## 7. Progress

- States per episode: `notStarted`, `studied` (reached the end of the film), `quizPassed`.
- Stored in `localStorage` under one key as JSON with a version number. Export downloads the
  JSON; import reads a file and validates it before replacing the stored value.
- The domain layer holds the rules; the infrastructure layer only reads and writes.

## 8. How each task is checked

- `node --test tests/` passes.
- `python3 build/build.py` succeeds and `dist/index.html` opens from disk with no console
  errors.
- The director reads the diff and views the result in Chrome before the task is marked done.
