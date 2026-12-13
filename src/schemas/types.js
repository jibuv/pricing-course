/**
 * types.js — JSDoc typedefs only. No code, no exports, no runtime effect.
 *
 * Contracts are described in ENGINE.md: scenes, quiz and progress. Editors pick these up; the build joins this file in only if
 * another file imports it.
 */

/* ---------------------------------------------------------------- scenes */

/**
 * The context handed to every scene. A scene may use nothing else: no global
 * lookups, no direct DOM access outside `root`, no timers of its own.
 *
 * @typedef {Object} SceneContext
 * @property {SVGGElement} root The scene's own `<g>`; cleared when the scene
 *   ends or restarts.
 * @property {(tag: string, attrs?: Object<string, string|number>, parent?: Element) => Element} el
 *   Create an SVG element, optionally parented.
 * @property {(node: Element, keyframes: Array<Object<string, *>>, options?: Object) => Promise<void>} animate
 *   Web Animations wrapper; resolves when the movement ends; instant under
 *   reduced motion.
 * @property {(ms: number) => Promise<void>} wait Pause; shortened under
 *   reduced motion.
 * @property {(node: Element, from: number, to: number, ms: number, format?: (value: number) => string) => Promise<void>} countTo
 *   Count a number up or down inside a text node; jumps to `to` under reduced
 *   motion.
 * @property {(interaction: Interaction) => Promise<*>} ask Hand control to the
 *   learner; resolves with the interaction's result.
 * @property {AbortSignal} signal Every helper rejects with an abort error when
 *   the scene is left.
 * @property {boolean} reducedMotion True when the learner or the operating
 *   system has asked for reduced motion.
 */

/**
 * One step of a scene: a caption on screen and the movement that goes with it.
 *
 * @typedef {Object} Beat
 * @property {string} caption Subtitle text, two lines at most, British English.
 * @property {(ctx: SceneContext) => Promise<void>} run Animate the beat; may
 *   await `ctx.ask(...)`.
 */

/**
 * A scene is an object exported from a folder under `src/content/`.
 *
 * @typedef {Object} Scene
 * @property {string} id Unique within the course, e.g. `"demo-s1"`.
 * @property {string} title Shown on the shelf spine and in the player chrome.
 * @property {"film"|"decision"} [kind] `"decision"` makes the player apply the
 *   freeze-frame look; defaults to `"film"`.
 * @property {(ctx: SceneContext) => void} setup Draw the starting picture into
 *   `ctx.root`. Called again on restart, so it must be safe to repeat.
 * @property {Beat[]} beats Played in order.
 */

/* ------------------------------------------------------------ interaction */

/**
 * A request for the learner to act on the picture, passed to `ctx.ask`. The
 * learner never types free text: every interaction is a drag, a choice on the
 * drawing, or a control. Each has a keyboard alternative (select the item, then
 * select the target).
 *
 * @typedef {Object} Interaction
 * @property {"drag"|"select"|"slider"|"dial"|"timeline"} type Which widget
 *   draws it.
 * @property {string} prompt The short question shown on the picture itself.
 * @property {Array<{id: string, label: string}>} [items] Draggable or
 *   selectable items; every one carries a text label, so nothing depends on
 *   colour alone.
 * @property {Array<{id: string, label: string}>} [targets] Slots the items may
 *   be dropped on.
 * @property {number} [min] Lower bound for a slider or dial.
 * @property {number} [max] Upper bound for a slider or dial.
 * @property {number} [step] Increment for a slider or dial.
 * @property {*} [answer] The correct value, when there is one.
 * @property {number} [tolerance] Accepted distance from `answer` for numeric
 *   interactions.
 * @property {boolean} [retry] Whether a wrong answer asks again after playing
 *   its consequence. Defaults to true on decision points.
 * @property {(result: *) => {correct: boolean, consequence?: string}} [judge]
 *   Marks the learner's result and names the consequence to play.
 */

/* ------------------------------------------------------------------ quiz */

/**
 * A quiz question. Generators are pure: `(rng) => Question`, so a retry gives
 * fresh figures and tests are repeatable. Marked by `quizMark` in
 * `src/domain/quiz.js`.
 *
 * @typedef {Object} Question
 * @property {string} id Unique within the course, e.g. `"demo-q01"`.
 * @property {string} concept What it tests, in the learner's words.
 * @property {number} fromEpisode Episode the question comes from, counted from 1.
 * @property {"numeric"|"choice"|"multiSelect"|"order"|"table"|"chart"|"spotError"} format
 *   How the question is drawn and answered.
 * @property {string} prompt The question text; small on screen beside a large
 *   working picture.
 * @property {string} explain The worked answer, shown after marking, with the
 *   arithmetic written out using the actual figures.
 * @property {*} answer The correct answer, shaped by the format: a number
 *   (`numeric`, `chart`), an option id (`choice`, `spotError`), an array of
 *   option ids (`multiSelect`), ids in the right order (`order`), or
 *   `{rowId: number}` for the cells to fill (`table`).
 * @property {number} [tolerance] Accepted distance from `answer` for
 *   `"numeric"`, `"chart"` and per cell for `"table"`.
 * @property {string} [unit] For `"numeric"`: text shown after the entry box,
 *   for example `"%"`; may be `""`.
 * @property {Array<{id: string, text: string, why: string}>} [options] For
 *   `"choice"` and `"multiSelect"`, shuffled with `rng.shuffle`; `why` says in
 *   one sentence why that option is right or wrong.
 * @property {Array<{id: string, text: string}>} [items] For `"order"`,
 *   presented shuffled.
 * @property {Array<{id: string, label: string, value: number|null}>} [rows]
 *   For `"table"`; `null` marks a cell the learner fills.
 * @property {{type: "stepCurve", points: Array<{month: number, value: number}>, askMonth: number}} [chart]
 *   For `"chart"`: the curve to draw and the month asked about.
 * @property {Array<{id: string, text: string}>} [lines] For `"spotError"`:
 *   the worked lines, one of which is wrong.
 */

/**
 * The outcome of one 15-question session. Pass mark is 80% (12 of 15); retries
 * are unlimited.
 *
 * @typedef {Object} QuizResult
 * @property {number} episodeId Episode the session belongs to.
 * @property {number} score Number answered correctly.
 * @property {number} total Always 15.
 * @property {number} passMark Number needed to pass (12).
 * @property {boolean} passed True when `score >= passMark`.
 * @property {number} attempts Attempt number, counted from 1.
 * @property {Array<{questionId: string, concept: string, fromEpisode: number, answer: *, correct: boolean}>} missed
 *   Each missed question with its concept and the episode it came from, for the
 *   result screen.
 * @property {string} finishedAt ISO date and time the session ended.
 */

/* -------------------------------------------------------------- progress */

/**
 * Progress for one episode.
 *
 * @typedef {"notStarted"|"studied"|"quizPassed"} ProgressState
 */

/**
 * The stored record for one episode, as used by `src/domain/progress.js`.
 *
 * @typedef {Object} EpisodeProgress
 * @property {ProgressState} state How far the learner is; never moves backwards.
 * @property {number|null} bestScore Highest quiz fraction achieved, 0 to 1;
 *   `null` before the first attempt.
 * @property {number} attempts Quiz attempts, counted from 0.
 * @property {string|null} lastSceneId Scene the film was last on; `null` when
 *   the film has not been opened.
 */

/**
 * Course progress: `notStarted`, `studied` (reached the end of the film) or
 * `quizPassed` per episode. Stored in `localStorage` under one key as JSON with
 * a version number. Export downloads this object; import validates a file
 * before replacing the stored value. The domain layer holds the rules; the
 * infrastructure layer only reads and writes.
 *
 * @typedef {Object} Progress
 * @property {number} version Storage format version, counted from 1.
 * @property {Object<string, EpisodeProgress>} episodes Keyed by episode id,
 *   for example `"demo"`.
 */
