/**
 * player.js — runs one scene: caption, movement, reading time, next beat.
 *
 * Space pauses and resumes; an aborted signal stops the run wherever it is.
 * Each beat is a page (scene.beat), and a scene can open on any of them.
 */

import { readingTimeMs } from "../domain/reading_time.js";
import { failureReport } from "./failure.js";

const playerAutoDelayMs = 600;
const playerEndHoldMs = 3000;
/** Interactions a widget draws and answers for itself under `auto`. */
const playerWidgetTypes = ["drag", "slider", "dial", "marker", "choice", "vector"];

/**
 * Pause until the learner presses space again.
 *
 * @param {Object} deps Player dependencies.
 * @returns {Promise<void>}
 */
async function playerHoldWhilePaused(deps) {
  while (deps.isPaused() && !deps.signal.aborted) await deps.wait(120);
}

/**
 * Play a scene from a beat to its last. Each beat is one page: its caption,
 * its movement, then either the reading time (autoplay) or, in step mode, a
 * wait for the learner to move on. Starting at a later beat replays the earlier
 * ones in fast mode first, so the picture is exactly what it would have been.
 *
 * @param {Object} scene A scene, as exported from `src/content/`.
 * @param {Object} deps
 * @param {SVGGElement} deps.root The scene's own `<g>`; cleared before `setup`.
 * @param {AbortSignal} deps.signal Aborts the run when the scene is left.
 * @param {(ms: number) => Promise<void>} deps.wait Pause that honours the signal.
 * @param {(text: string) => void} deps.showCaption Put a caption on screen.
 * @param {(interaction: Object, signal: AbortSignal, mode?: {auto: boolean, fast: boolean}) => Promise<*>} deps.ask
 *   Hand control to the learner; the widget must end when `signal` (the scene's) aborts.
 * @param {(text: string, ms: number) => void} [deps.showHint] Replace the caption briefly.
 * @param {() => boolean} deps.isPaused True while the film is paused.
 * @param {boolean} [deps.auto] Answer every interaction correctly, for automated checks.
 * @param {boolean} [deps.reducedMotion] Cut movement to stills.
 * @param {number} [deps.startBeat] The beat to open on; earlier beats are replayed fast.
 * @param {(beat: number, total: number) => void} [deps.onBeat] A page has started.
 * @param {() => boolean} [deps.stepMode] True when the learner moves page by page.
 * @param {() => Promise<void>} [deps.waitStep] Resolves when the learner moves on.
 * @param {() => void} [deps.onFinished] Called when the last beat has been read.
 * @param {boolean} [deps.endHold] Hold the last frame for 3 s; the episode player
 *   turns this off for every scene but the last. Defaults to true.
 * @returns {Promise<void>} Resolves when the scene has ended; rejects on abort.
 */
export async function playerPlayScene(scene, deps) {
  while (deps.root.firstChild) deps.root.removeChild(deps.root.firstChild);
  if (deps.signal.aborted) throw Object.assign(new Error("aborted"), { name: "AbortError" });

  const start = Math.max(0, Math.min(deps.startBeat || 0, scene.beats.length - 1));
  let fast = start > 0;
  const ctx = deps.createContext({
    root: deps.root,
    signal: deps.signal,
    reducedMotion: Boolean(deps.reducedMotion),
    isFast: () => fast,
    ask: (interaction) => playerAsk(interaction, deps, fast),
    showHint: deps.showHint,
  });

  scene.setup(ctx);
  for (let index = 0; index < scene.beats.length; index += 1) {
    const beat = scene.beats[index];
    if (index < start) {
      await beat.run(ctx);
      continue;
    }
    fast = false;
    await playerHoldWhilePaused(deps);
    if (deps.onBeat) deps.onBeat(index, scene.beats.length);
    deps.showCaption(beat.caption || "");
    await beat.run(ctx);
    if (deps.stepMode && deps.stepMode() && deps.waitStep) await deps.waitStep();
    else await deps.wait(readingTimeMs(beat.caption || ""));
  }
  if (deps.onFinished) deps.onFinished();
  const stepped = deps.stepMode && deps.stepMode();
  if (deps.endHold !== false && !stepped) await deps.wait(playerEndHoldMs);
}

/**
 * Hand an interaction to its widget. Under `auto` the widget draws the picture
 * and answers correctly for the learner, so the film still shows what it goes
 * on from; only interactions no widget knows are answered here.
 *
 * @param {Object} interaction The interaction a scene asked for.
 * @param {Object} deps Player dependencies.
 * @param {boolean} [fast] True while earlier beats are replayed to rebuild a page.
 * @returns {Promise<*>} The interaction's result.
 */
function playerAsk(interaction, deps, fast = false) {
  if (fast) {
    // Rebuilding a page: widgets answer for themselves at once; anything else is answered here.
    if (!playerWidgetTypes.includes(interaction.type)) return Promise.resolve(interaction.answer);
    return deps.ask(interaction, deps.signal, { auto: true, fast: true });
  }
  if (deps.auto && !playerWidgetTypes.includes(interaction.type)) return playerAutoAnswer(interaction, deps);
  // A widget that fails must say so: the scene's own catch may swallow it.
  // The scene's own signal goes with the interaction: leaving the scene must end the widget.
  return deps.ask(interaction, deps.signal).catch((error) => {
    failureReport(error, `the "${interaction.type}" interaction`);
    throw error;
  });
}

/**
 * Answer an interaction for the learner, correctly, after a short delay.
 *
 * @param {Object} interaction The interaction a scene asked for.
 * @param {Object} deps Player dependencies.
 * @returns {Promise<*>} The correct answer.
 */
async function playerAutoAnswer(interaction, deps) {
  await deps.wait(playerAutoDelayMs);
  return interaction.answer;
}
