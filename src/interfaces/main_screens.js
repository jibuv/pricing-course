/**
 * main_screens.js — the screens the router draws besides the shelf and the
 * film: the finale, the cheat sheet and the widget bench. The finale's
 * questions and the sheet's lines come from the episode object itself. Each one
 * takes its stage and route from the shared state and hands its choices back to
 * the router.
 */

import {
  mainAppEl, mainCaption, mainStage, mainRouter, mainSaveProgress, mainProgressNow, mainReportFailure,
} from "./main_state.js";
import { quizScreenRun } from "./screens/quiz_screen.js";
import { sheetScreenRender } from "./screens/sheet_screen.js";
import { widgetBenchRender } from "./screens/widget_bench.js";
import { motionAnimate, motionWait } from "./stage/motion.js";
import { routeQuiz, routeSheet, routeShelf, routeResults } from "../domain/route.js";
import { progressRecordQuiz } from "../domain/progress.js";
import { mainResultsRecord } from "./main_results.js";

/**
 * Run the finale.
 *
 * @param {Object} route `{ episodeId, auto }`.
 * @param {Object} episode The episode the finale belongs to.
 * @returns {void}
 */
export function mainShowQuiz(route, episode) {
  mainAppEl.dataset.screen = "quiz";
  mainAppEl.dataset.world = episode.world;
  const env = { signal: mainRouter.controller.signal, reducedMotion: mainRouter.reducedMotion() };
  quizScreenRun({
    stage: mainStage, episode, generators: episode.quiz, route, env,
    animate: motionAnimate,
    wait: (ms) => motionWait(ms, env),
    onFinished: (summary) => {
      mainSaveProgress(progressRecordQuiz(mainProgressNow(), episode.id, summary.correct, summary.total));
      mainResultsRecord(summary);
    },
    onChoose: (id) => mainRouter.go(id === "again" ? routeQuiz(episode.id)
      : id === "sheet" ? routeSheet(episode.id) : id === "results" ? routeResults() : routeShelf()),
  }).catch(mainReportFailure("the finale"));
}

/**
 * Draw the cheat sheet.
 *
 * @param {Object} episode
 * @returns {void}
 */
export function mainShowSheet(episode) {
  mainAppEl.dataset.screen = "sheet";
  mainAppEl.dataset.world = episode.world;
  sheetScreenRender({
    layer: mainStage.sceneRoot, episode,
    lines: episode.sheet.lines, terms: episode.sheet.terms,
    onChoose: (id) => mainRouter.go(id === "quiz" ? routeQuiz(episode.id) : routeShelf()),
  });
}

/**
 * Draw the widget bench.
 *
 * @param {Object} route `{ auto }`.
 * @param {{signal: AbortSignal, reducedMotion: boolean}} env
 * @returns {void}
 */
export function mainShowWidgets(route, env) {
  mainAppEl.dataset.screen = "play";
  widgetBenchRender({
    layer: mainStage.sceneRoot,
    deps: { svg: mainStage.svg, animate: motionAnimate, env, auto: route.auto, hint: (text, ms) => mainCaption.hint(text, ms) },
  }).catch(mainReportFailure("the widget bench"));
}
