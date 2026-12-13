You are the implementer on a course-building project. Work in the current directory, which is `course-folder/`.

Read first, in full: `design/engineering-brief.md`, `design/visual-design-plan.md`, every file of scene 1 (`src/content/module-01/scene_01*.js`) as the pattern to follow, `src/application/scene_context.js`, `src/interfaces/widgets/registry.js` and the widgets, `src/domain/policy_timeline.js`, `src/domain/pooling.js`, `src/interfaces/styles/m01.css`, and `src/content/module-01/episode.js`.

TASK 6A: three more scenes for episode 1, written to the director's script below. Follow scene 1's structure: one folder of small files per scene (`scene_00_*.js`, `scene_02_*.js`, `scene_03_*.js`), about 200 lines per file at most, named exports, unique top-level names with the prefixes `m01s0`, `m01s2`, `m01s3`, styles in `src/interfaces/styles/m01_s0.css`, `m01_s2.css`, `m01_s3.css`. Add the scenes to `m01Episode.scenes` in the order s0, s1, s2, s3. Every figure on screen must come from the domain functions named below, not be typed in by hand. Use the captions exactly as written. Colours: only the tokens (deep water background, river teal for premium and float, amber for money and light, ember for claims, plum for expenses, lime gold for margin and "right", ledger paper for text and paper). The picture must fill the frame and move; never leave the frame completely still for more than a second or two (a slow ambient drift is enough). Each scene must restart cleanly from `setup`, stop cleanly on abort, honour reduced motion, and play through under `&auto=1`.

## Scene `m01-s0`, title "The archive" (cold open; no interaction)

Picture: a dim records room in archive ink. On the left and right, tall shelving recedes towards the centre in simple perspective, filled with box files drawn as upright rectangles in muted versions of the fifteen episode colours (take the colours from `src/content/course/episodes.js`). In the centre, a closed door as a dark rectangle. Dust motes (a dozen small pale dots) drift slowly throughout.

Beats:
1. Caption: "First morning at ABC Insurance."
   Motion: the door opens: a tall wedge of warm amber light widens from the centre and spills across the floor; the nearest files catch the light and brighten.
2. Caption: "Six years of files. One company. Everything the board saw, in order."
   Motion: a slow push forward: the whole room scales up gently (about 8%) towards the shelves on the left; the files' numbers 1 to 6 become readable on the nearest spines as small paper labels reading "Year 1" to "Year 6".
3. Caption: "The first file is the oldest. It begins with a single policy."
   Motion: the "Year 1" file (deep water colour, amber ring) slides out of the shelf towards the viewer, turns to face front, and grows until its colour fills the whole frame, which becomes the deep water background of the next scene.

## Scene `m01-s2`, title "One policy, four dates"

Figures: from `timelineStory` and `timelineGaps(timelineStory)` in `src/domain/policy_timeline.js` (141, 13, 105 and 259 days; claim 8,000; premium 1,000). Positions along the line come from `timelineDayOfYear`, mapped linearly so that 1 March is at x = 180 and 30 November at x = 1420.

Picture: deep water background with the river drift. A horizontal timeline at y = 470, drawn as a river-teal line with month ticks and month names (March to November, label font, 22, ledger paper at 70%). Above the line there is room for markers; below it, room for the gap labels.

A marker is a pin: a round head (radius 26) in its colour with a simple white icon or initial, a stem down to the line, a date under the line and a name above the head (label font, 24). Colours: policy sold = river teal; accident = ember; reported = amber; paid = ledger paper with archive ink text.

Beats:
1. Caption: "One policy, sold on 1 March. The premium of 1,000 arrives the same day."
   Motion: the timeline draws itself left to right; the "Policy sold" pin drops onto 1 March with a small bounce; an amber coin lands beside it labelled "1,000".
2. Caption: "On 20 July there is an accident. The insurer does not know yet."
   Motion: a travelling dot runs along the line from 1 March and stops at 20 July, where the "Accident" pin drops. The stretch from sale to accident fills with a soft teal band labelled "141 days" beneath the line.
3. Caption: "The claim is reported on 2 August. For 13 days the insurer owed money it had never heard of."
   Motion: the dot moves on; the "Reported" pin drops; the short stretch fills in ember at 40% opacity, labelled "13 days".
4. Caption: "It is paid on 15 November: 8,000. For 105 days the claim was known but not settled."
   Motion: the dot moves on; the "Paid" pin drops; the stretch fills in amber at 40% opacity, labelled "105 days"; the figure "8,000" appears beside the pin and the coin from beat 1 visibly flies along the line and is joined by seven more to make the payment.
5. Caption: "Now put the three events back where they belong."
   Motion: the accident, reported and paid pins lift off and settle in a row below the timeline in the order Paid, Accident, Reported; three empty dashed rings remain on the line at the three dates (dates still shown).
   Interaction: `ctx.ask` of type `"drag"`: tokens are the three pins, slots are the three rings. Hints on a wrong drop: Accident: "The accident comes first: nothing can be reported or paid before it happens." Reported: "A claim is reported after the accident and before it is paid." Paid: "Payment comes last, once the claim has been reported and agreed."
6. Caption: "259 days from premium to payment. Three gaps, three different kinds of not knowing."
   Motion: a bracket spans the whole stretch from 1 March to 15 November labelled "259 days"; under the three bands, three short labels fade in one at a time: "not happened yet", "happened, not yet reported", "reported, not yet paid".

## Scene `m01-s3`, title "The pool"

Figures: from `src/domain/pooling.js`: `poolingExpected` (660), `poolingClaimSize` (8,000), `poolingBand(n)`, `poolingStdOfAverage(n)`, and `poolingSimulate(n, 60, rng)` with `rngCreate` and a fixed seed per pool size so the picture is the same each time.

Picture: deep water background. Left third: one policyholder, drawn as a simple car seen from the side on a short road, with a large card above it that can flip between "0" and "8,000". Right two-thirds, top: the pool, a field of small river-teal dots (draw at most 600 dots; for bigger pools the field simply fills and a label gives the true number, e.g. "100,000 policies"). Right two-thirds, bottom: a horizontal gauge titled "average claim per policy", scaled from 0 to 2,200, with a fixed lime-gold mark at 660 labelled "expected 660", a translucent amber band showing `poolingBand(n)`, and 60 small ember dots scattered within the gauge at the simulated averages (jittered vertically within the gauge height).

Beats:
1. Caption: "For one policyholder the year ends one of two ways: no claim, or a claim of 8,000."
   Motion: the card above the car flips six times, landing on 0, 0, 8,000, 0, 0, 0; on "8,000" the car shakes and the card turns ember.
2. Caption: "The insurer cannot predict a single policy any better. So it never sells just one."
   Motion: the car shrinks into a dot and joins nine others on the right: a pool of 10. The gauge appears with its band and sample dots for n = 10 (the band runs from 0 to about 2,050).
3. Caption: "Grow the pool and watch the average claim per policy."
   Interaction: `ctx.ask` of type `"slider"` placed under the pool, with three stops labelled "10", "1,000" and "100,000" (evenly spaced), starting at 10. `onChange`: the dot field grows or shrinks, the band animates to `poolingBand(n)`, the 60 sample dots move to the new simulated averages, and a readout beside the gauge says "usually between L and H" using the band rounded to whole numbers with thousands commas. `until`: all three stops visited.
4. Caption: "With 10 policies the average could land anywhere from 0 to about 2,050. With 100,000 it stays within 14 of 660."
   Motion: the gauge shows the n = 10 band and the n = 100,000 band together, one above the other, each labelled with its pool size. (Take both figures from `poolingBand`; write them with the same rounding as the readout.)
5. Caption: "The spread shrinks with the square root of the pool: a hundred times the policies, a tenth of the spread."
   Motion: three bars side by side whose heights are `poolingStdOfAverage` for 10, 1,000 and 100,000, labelled "696", "70" and "7" (rounded from the function) with their pool sizes beneath; a small formula in the label font reads "spread ∝ 1 ÷ √n".
6. Caption: "This works only while the claims are independent of one another. Hold on to that."
   Motion: the pool's dots pulse gently one at a time, at random, never together.

## Tests and finish

- Add `tests/unit/content/module-01/scenes.test.js`: every scene in `m01Episode.scenes` has a unique `id`, a `title`, a `setup` function and at least one beat; every beat has a non-empty `caption` of at most 30 words and a `run` function; no caption contains the words "module", "lesson", "slide" or "next". Captions must match the script above exactly for these three scenes (test at least the first caption of each).
- Run `node --test tests/` and `python3 build/build.py`; both must succeed.
- Do nothing beyond this task. End with a short report: files with line counts, the test summary line, and what you could not verify (you cannot see the browser; say so plainly).

## Checking in the browser (required, but keep it brief)

You have a browser tool: after `python3 build/build.py`, run
`node --experimental-websocket tools/browser_check.mjs "<hash>" <probe file or -> <ms> [<ms> ...]`
It opens `dist/index.html#<hash>` in real headless Chrome, saves a screenshot at each time into `tools/.check/`, evaluates the expression in the probe file (put probes in `tools/probes/`) and prints the result and any console messages. For each new scene, run it once with `play=<scene id>&auto=1` at a time long enough for the scene to finish, with a probe that reports: the scene id in play, the caption text, the number of SVG elements in the scene layer, and whether any element lies outside the 1600 x 900 stage or has zero size. There must be no console errors and each scene must reach its last caption. Fix what you find, but do not spend more than three check rounds on any one scene; report anything still wrong instead of looping. Write the code for all scenes first, then check.
