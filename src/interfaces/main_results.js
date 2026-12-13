/**
 * main_results.js — Results and spaced review: the page of scores and weak
 * topics, the review sitting of due questions, and the rule that every
 * finished check feeds both.
 */

import { mainAppEl, mainStage, mainRouter, mainProgressNow, mainSaveProgress, mainReportFailure } from "./main_state.js";
import { resultsScreenRender } from "./screens/results_screen.js";
import { quizScreenRun } from "./screens/quiz_screen.js";
import { motionAnimate, motionWait } from "./stage/motion.js";
import { routeResults, routeReview, routePlay, routeQuiz } from "../domain/route.js";
import { progressGet } from "../domain/progress.js";
import { reviewApply, reviewDay, reviewDue, reviewWeakTopics } from "../domain/review.js";
import { reviewRegistryGenerators } from "../application/review_registry.js";
import { coursePlayableEpisodes } from "../content/course/catalogue.js";
import { practiceEpisodes } from "../content/practice/practice.js";
import { forumCaseFiles, forumCapstone } from "../content/forum/forum.js";

/** Everything with a quiz, for finding generators again. @returns {Object[]} */
function mainResultsSources() {
  return [...coursePlayableEpisodes, ...practiceEpisodes, ...forumCaseFiles, ...(forumCapstone ? [forumCapstone] : [])];
}

/** Fold a finished sitting into spaced review and the topic tally. @param {Object} summary @returns {void} */
export function mainResultsRecord(summary) {
  mainSaveProgress(reviewApply(mainProgressNow(), summary, reviewDay(Date.now())));
}

/** Where to go back to for a topic's episode. @param {string} episodeId @returns {{href: string, where: string}} */
function mainResultsWhere(episodeId) {
  const source = mainResultsSources().find((candidate) => candidate.id === episodeId);
  if (!source) return { href: routeResults(), where: "" };
  if (!source.scenes || !source.scenes.length) return { href: routeQuiz(source.id), where: `Retry ${source.kicker || source.title}` };
  return { href: routePlay(source.id), where: `Watch ${source.kicker || `episode ${source.number}`} again` };
}

/** The Results page. @returns {void} */
export function mainShowResults() {
  mainAppEl.dataset.screen = "page";
  const progress = mainProgressNow();
  const today = reviewDay(Date.now());
  const entries = Object.values(progress.review || {});
  const waiting = entries.filter((entry) => entry.due > today);
  const rows = [...coursePlayableEpisodes.filter((episode) => episode.id !== "demo"), ...practiceEpisodes, ...forumCaseFiles,
    ...(forumCapstone ? [forumCapstone] : [])].map((source) => {
    const entry = progressGet(progress, source.id);
    const playable = source.scenes && source.scenes.length;
    return {
      label: source.kicker || `Episode ${source.number}`, title: source.title, state: entry.state, best: entry.bestScore,
      href: playable ? routePlay(source.id) : routeQuiz(source.id),
    };
  });
  resultsScreenRender({
    appEl: mainAppEl, rows,
    review: {
      due: reviewDue(progress.review, today).length, waiting: waiting.length,
      nextInDays: waiting.length ? Math.min(...waiting.map((entry) => entry.due)) - today : null,
    },
    weak: reviewWeakTopics(progress.concepts).slice(0, 8).map((row) => ({ ...row, ...mainResultsWhere(row.episodeId) })),
  });
}

/** A sitting of the questions due today. @param {Object} route `{ auto }` @returns {void} */
export function mainShowReview(route) {
  const due = reviewDue(mainProgressNow().review, reviewDay(Date.now()));
  const generators = reviewRegistryGenerators(mainResultsSources(), due);
  if (!generators.length) {
    mainRouter.go(routeResults());
    return;
  }
  const sitting = {
    id: "review", title: "Questions you missed", kicker: "Spaced review", quizHeading: "Spaced review",
    world: "results", background: "#22303C", quiz: generators,
  };
  mainAppEl.dataset.screen = "quiz";
  mainAppEl.dataset.world = sitting.world;
  const env = { signal: mainRouter.controller.signal, reducedMotion: mainRouter.reducedMotion() };
  quizScreenRun({
    stage: mainStage, episode: sitting, generators, route, env,
    animate: motionAnimate,
    wait: (ms) => motionWait(ms, env),
    onFinished: (summary) => mainResultsRecord(summary),
    onChoose: (id) => mainRouter.go(id === "again" ? routeReview() : routeResults()),
  }).catch(mainReportFailure("the review"));
}
