/**
 * episode_player.js — plays an episode's scenes one after another, and takes
 * commands at any time: pause, resume, replay, previous, following, go to a
 * scene, leave. A command that changes scene aborts the running scene through
 * its own controller and starts the target from its `setup`; nothing is left
 * animating or listening. Between scenes the picture dissolves through the
 * episode's background colour.
 *
 * Positions are pages: scene and beat. `nextPage` and `previousPage` step one
 * beat, crossing into the neighbouring scene at either end. In step mode each
 * page waits for the learner; `nextPage` then simply lets it go on.
 */

import { playerPlayScene } from "./player.js";
import { episodeNavNext, episodeNavPrevious, episodeNavIndexOf } from "../domain/episode_nav.js";

const episodePlayerDissolveMs = 400;

/**
 * Start an episode player.
 *
 * @param {Object} episode `{ id, scenes }`; scenes in play order.
 * @param {string|null} startSceneId Scene to open on; the first when unknown.
 * @param {Object} deps
 * @param {SVGGElement} deps.root The scene layer; emptied between scenes.
 * @param {(ms: number, signal: AbortSignal) => Promise<void>} deps.wait Pause honouring a signal.
 * @param {(ms: number, signal: AbortSignal, half: "out"|"in") => Promise<void>} deps.dissolve
 *   Fade the scene layer out to, or in from, the episode's background colour.
 * @param {(scene: Object, sceneDeps: Object) => Promise<void>} [deps.playScene] Runs one scene;
 *   defaults to `playerPlayScene`.
 * @param {Object} deps.sceneDeps Everything `playerPlayScene` needs except `root` and `signal`:
 *   `wait`, `showCaption`, `showHint`, `isPaused`, `auto`, `reducedMotion`, `createContext`, `ask`.
 * @param {(paused: boolean) => void} deps.setPaused Pause or resume the film.
 * @param {(sceneIndex: number, beat: number, beats: number) => void} [deps.onPage] A page started.
 * @param {() => boolean} [deps.stepMode] True when the learner moves page by page.
 * @param {(waiting: boolean) => void} [deps.onWaiting] A page has finished and waits for the learner.
 * @param {(sceneId: string, index: number, total: number) => void} deps.onSceneStart
 * @param {(scene: Object, index: number, total: number) => void} [deps.onSceneEnter] Freeze-frame look.
 * @param {(scene: Object) => void} [deps.onSceneLeave]
 * @param {() => void} deps.onEpisodeEnd After the last scene's end hold.
 * @param {() => void} [deps.onLeave] The learner left the episode.
 * @returns {{command: (cmd: Object) => boolean, finished: Promise<void>, currentSceneId: () => string|null}}
 */
export function episodePlayerRun(episode, startSceneId, deps) {
  const scenes = episode.scenes;
  const ids = scenes.map((scene) => scene.id);
  const playScene = deps.playScene || playerPlayScene;
  const runController = new AbortController();
  let sceneController = null;
  let index = Math.max(0, episodeNavIndexOf(ids, startSceneId));
  let beat = 0;
  let target = { index, beat: 0 };
  let moving = false; // a command has aborted the scene and the loop has not yet turned
  let gate = null; // the step-mode wait on the page on screen
  let ended = false;
  let resolveFinished = () => {};
  let rejectFinished = () => {};
  const finished = new Promise((resolve, reject) => {
    resolveFinished = resolve;
    rejectFinished = reject;
  });

  /** Stop the running scene, if any, without touching the run itself. */
  const abortScene = () => {
    if (sceneController) sceneController.abort();
  };
  const lastBeatOf = (sceneIndex) => scenes[sceneIndex].beats.length - 1;
  /** Where commands count from: the page asked for, if one is pending, else the page on screen. */
  const here = () => (moving ? target : { index, beat });
  const go = (next) => {
    target = next;
    moving = true;
    abortScene();
  };

  /**
   * Take a command. Page and scene commands abort the running scene; the loop
   * then starts the target. Returns false once the player has finished.
   *
   * @param {{type: string, sceneId?: string}} cmd
   * @returns {boolean} True when the command was taken.
   */
  const command = (cmd) => {
    if (runController.signal.aborted || ended) return false;
    const at = here();
    switch (cmd.type) {
      case "pause": deps.setPaused(true); return true;
      case "resume": deps.setPaused(false); return true;
      case "nextPage":
        if (gate && !moving) {
          // The page has finished and is waiting: let it go on, no rebuild needed.
          const open = gate;
          gate = null;
          open();
          return true;
        }
        if (at.beat < lastBeatOf(at.index)) go({ index: at.index, beat: at.beat + 1 });
        else if (at.index < scenes.length - 1) go({ index: at.index + 1, beat: 0 });
        else if (gate) {
          const open = gate;
          gate = null;
          open();
        }
        return true;
      case "previousPage":
        if (at.beat > 0) go({ index: at.index, beat: at.beat - 1 });
        else if (at.index > 0) go({ index: at.index - 1, beat: lastBeatOf(at.index - 1) });
        else go({ index: 0, beat: 0 });
        return true;
      case "replay": go({ index: at.index, beat: 0 }); return true;
      case "previous": go({ index: episodeNavPrevious(ids, at.index), beat: 0 }); return true;
      case "following": go({ index: episodeNavNext(ids, at.index), beat: 0 }); return true;
      case "goto": {
        const found = episodeNavIndexOf(ids, cmd.sceneId);
        if (found < 0) return false;
        go({ index: found, beat: 0 });
        return true;
      }
      case "leave":
        // The scene's own cleanup runs first; the run loop then sees it was left.
        abortScene();
        runController.abort();
        if (deps.onLeave) deps.onLeave();
        return true;
      default: return false;
    }
  };

  /** The step-mode wait: resolves on `nextPage`, rejects when the scene is left. */
  const waitStep = (signal) => new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
      return;
    }
    const onAbort = () => {
      gate = null;
      if (deps.onWaiting) deps.onWaiting(false);
      reject(Object.assign(new Error("aborted"), { name: "AbortError" }));
    };
    signal.addEventListener("abort", onAbort, { once: true });
    gate = () => {
      signal.removeEventListener("abort", onAbort);
      if (deps.onWaiting) deps.onWaiting(false);
      resolve();
    };
    if (deps.onWaiting) deps.onWaiting(true);
  });

  /** Play one scene from a beat to its end, or to the abort a command raises. */
  const playOne = async (scene, sceneIndex, startBeat) => {
    sceneController = new AbortController();
    const signal = sceneController.signal;
    moving = false;
    deps.onSceneStart(scene.id, sceneIndex, scenes.length);
    if (deps.onSceneEnter) deps.onSceneEnter(scene, sceneIndex, scenes.length);
    const last = sceneIndex === scenes.length - 1;
    try {
      await playScene(scene, {
        ...deps.sceneDeps, root: deps.root, signal, endHold: last, startBeat,
        wait: (ms) => deps.wait(ms, signal),
        stepMode: deps.stepMode || (() => false),
        waitStep: () => waitStep(signal),
        onBeat: (beatIndex, total) => {
          beat = beatIndex;
          if (deps.onPage) deps.onPage(sceneIndex, beatIndex, total);
        },
      });
    } catch (error) {
      if (!error || error.name !== "AbortError") throw error;
    }
    if (deps.onSceneLeave) deps.onSceneLeave(scene);
    return !signal.aborted;
  };

  /** Hold between scenes: out through the background colour, then in. */
  const dissolve = async (signal) => {
    await deps.dissolve(episodePlayerDissolveMs / 2, signal, "out");
    while (deps.root.firstChild) deps.root.removeChild(deps.root.firstChild);
    await deps.dissolve(episodePlayerDissolveMs / 2, signal, "in");
  };

  const run = async () => {
    while (!runController.signal.aborted) {
      index = target.index;
      beat = target.beat;
      const scene = scenes[index];
      let completed = false;
      try {
        completed = await playOne(scene, index, target.beat);
      } catch (error) {
        runController.abort();
        throw error;
      }
      if (runController.signal.aborted) return;
      // A command moved us: cut straight to the page asked for.
      if (!completed) continue;
      if (index === scenes.length - 1) {
        ended = true;
        deps.onEpisodeEnd();
        return;
      }
      target = { index: index + 1, beat: 0 };
      try {
        await dissolve(runController.signal);
      } catch (error) {
        if (!error || error.name !== "AbortError") throw error;
        return;
      }
    }
  };

  run().then(resolveFinished, rejectFinished);
  return {
    command, finished,
    currentSceneId: () => (ended ? null : scenes[index].id),
    currentPage: () => (ended ? null : { index, beat }),
  };
}
