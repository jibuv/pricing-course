/**
 * main_player.js — the play screen: the episode player wired to the stage, the
 * caption, the film controls and the widgets, then the end card. The router
 * hands it an episode and a route; it hands back a promise that settles when
 * the film is left or has ended.
 */

import { motionAnimate, motionWait } from "./stage/motion.js";
import { sceneContextCreate } from "../application/scene_context.js";
import { episodePlayerRun } from "../application/episode_player.js";
import { episodeNavStartIndex } from "../domain/episode_nav.js";
import { widgetAsk } from "./widgets/registry.js";
import { chromeCreate } from "./screens/chrome.js";
import { endCardRender } from "./screens/end_card.js";
import { failureReport } from "../application/failure.js";
import { routeQuiz, routeSheet, routeShelf } from "../domain/route.js";
import {
  progressGet, progressMarkScene, progressMarkStudied, progressSetReducedMotion,
  progressSetStepMode, progressStepMode,
} from "../domain/progress.js";

/**
 * Report the end card if its entrance fails for any reason but being left.
 *
 * @param {*} error Whatever the entrance rejected with.
 * @returns {void}
 */
function mainCardFailure(error) {
  failureReport(error, "the end card");
}

/**
 * Play an episode.
 *
 * @param {Object} stage The stage from `stageCreate`.
 * @param {Object} caption The caption overlay.
 * @param {Object} episode The playable episode.
 * @param {Object} route `{ sceneId, auto }`.
 * @param {Object} app `{ controller, reducedMotion, reducedMotionOverride,
 *   progress, saveProgress, go }`.
 * @returns {Promise<void>}
 */
export async function mainPlayEpisode(stage, caption, episode, route, app) {
  const { appEl, sceneRoot, svg, layers } = stage;
  appEl.dataset.screen = "play";
  appEl.dataset.world = episode.world;
  appEl.dataset.freeze = "false";
  caption.clear();
  const controller = app.controller;
  const signal = controller.signal;
  let paused = false;
  let chrome = null;
  let player = null;
  let ended = false;
  let reduced = app.reducedMotion();
  // Page by page unless the learner has turned it off; automated runs play on.
  let stepMode = route.auto ? false : progressStepMode(app.progress);

  const setPaused = (value) => {
    paused = value;
    appEl.dataset.paused = value ? "true" : "false";
    sceneRoot.getAnimations({ subtree: true }).forEach((animation) => {
      if (value) animation.pause();
      else animation.play();
    });
    if (chrome) chrome.setPaused(value);
  };
  const command = (cmd) => {
    if (cmd.type === "leave") {
      // The player aborts the scene and cleans up; `app.go` then changes the hash.
      if (player) player.command(cmd);
      app.go(routeShelf());
      return;
    }
    if (player) player.command(cmd);
  };
  chrome = chromeCreate({
    layers, episode, signal, command, reducedMotion: reduced,
    onReducedMotion: (on) => {
      app.reducedMotionOverride = on;
      app.saveProgress(progressSetReducedMotion(app.progress, on));
    },
    stepMode,
    onStepMode: (on) => {
      stepMode = on;
      app.saveProgress(progressSetStepMode(app.progress, on));
      // Turning step mode off on a waiting page lets the film play on from it.
      if (!on && player) player.command({ type: "nextPage" });
    },
  });

  const isPaused = () => paused;
  const env = () => ({ signal, reducedMotion: reduced, isPaused });
  const ids = episode.scenes.map((scene) => scene.id);
  const savedScene = progressGet(app.progress, episode.id).lastSceneId;
  const startId = route.sceneId || ids[episodeNavStartIndex(ids, savedScene)];
  const dissolve = (ms, sceneSignal, half) => motionAnimate(sceneRoot,
    half === "out" ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }],
    { duration: ms, easing: "ease-in-out" }, { signal: sceneSignal, reducedMotion: reduced, isPaused });

  player = episodePlayerRun(episode, startId, {
    root: sceneRoot,
    wait: (ms, sceneSignal) => motionWait(ms, { signal: sceneSignal, reducedMotion: reduced, isPaused }),
    dissolve,
    setPaused,
    stepMode: () => stepMode,
    onPage: (sceneIndex, beat, beats) => {
      const scene = episode.scenes[sceneIndex];
      if (chrome) chrome.setPage(sceneIndex, beat, beats, (scene.beats[beat] && scene.beats[beat].more) || scene.more);
    },
    onWaiting: (waiting) => {
      appEl.dataset.waiting = waiting ? "true" : "false";
      if (chrome) chrome.setWaiting(waiting);
    },
    onSceneStart: (sceneId, index) => {
      app.saveProgress(progressMarkScene(app.progress, episode.id, sceneId));
      chrome.setScene(index, episode.scenes[index].title);
    },
    onSceneEnter: (scene) => {
      reduced = app.reducedMotion();
      appEl.dataset.reducedMotion = reduced ? "true" : "false";
      appEl.dataset.freeze = scene.kind === "decision" ? "true" : "false";
      sceneRoot.style.opacity = "1";
      caption.clear();
    },
    onSceneLeave: () => {
      appEl.dataset.freeze = "false";
      sceneRoot.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    },
    onEpisodeEnd: () => {
      ended = true;
      app.saveProgress(progressMarkStudied(app.progress, episode.id));
      chrome.destroy();
      chrome = null;
      caption.clear();
      appEl.dataset.freeze = "false";
      sceneRoot.style.opacity = "1";
      const card = endCardRender({
        layer: sceneRoot, episode, env: env(), animate: motionAnimate,
        onChoose: (id) => app.go(id === "quiz" ? routeQuiz(episode.id) : id === "sheet" ? routeSheet(episode.id) : routeShelf()),
      });
      card.arrive().catch(mainCardFailure);
    },
    sceneDeps: {
      // Read at each scene start, so the toggle takes effect from the following scene.
      get reducedMotion() { return reduced; },
      auto: route.auto,
      wait: (ms) => motionWait(ms, env()),
      showCaption: (text) => caption.setCaption(text),
      showHint: (text, ms) => caption.hint(text, ms),
      isPaused: () => paused,
      createContext: (made) => sceneContextCreate({ ...made, isPaused }),
      // `mode.fast` rebuilds a page: the widget answers for itself at once.
      ask: (interaction, sceneSignal, mode = {}) => widgetAsk(interaction, {
        svg, animate: motionAnimate,
        env: { signal: sceneSignal, reducedMotion: reduced || Boolean(mode.fast), fast: Boolean(mode.fast) },
        auto: route.auto || Boolean(mode.auto),
        hint: (text, ms) => caption.hint(text, ms),
        onActive: (active) => {
          appEl.dataset.interacting = active ? "true" : "false";
          if (chrome) chrome.setInteracting(active);
        },
      }),
      onFinished: () => caption.setCaption(""),
    },
  });
  await player.finished;
  // The film was left: stop its controls and keys at once, before the next screen arrives.
  // At the end card the controls are already gone and its tabs keep their focus.
  if (!ended) controller.abort();
}
