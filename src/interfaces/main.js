/**
 * main.js — the router, the entry point. The URL hash is the only navigation
 * state: `#shelf`, `#play=demo` (resumes at the saved scene), `#play=demo-s1`,
 * `#quiz=demo` (the finale), `#sheet=demo` (the cheat sheet), `#widgets`, and
 * the places off the map (`main_hubs.js`): `#glossary`, `#lab`, `#forum`, `#guide=id`;
 * and Results (`main_results.js`): `#results`, `#review`.
 * `&auto=1` answers every interaction for the learner; `&auto=wrong` answers
 * wrongly. The film's keys live in the chrome; the router owns Escape elsewhere.
 * The screens themselves are in `main_shelf.js`, `main_screens.js` and
 * `main_player.js`; their shared state is in `main_state.js`.
 */

import { mainAppEl, mainStage, mainCaption, mainRouter, mainReset, mainReportFailure } from "./main_state.js";
import { mainShowShelf } from "./main_shelf.js";
import { mainShowQuiz, mainShowSheet, mainShowWidgets } from "./main_screens.js";
import { mainPlayEpisode } from "./main_player.js";
import { mainShowGlossary, mainShowLab, mainShowForum, mainShowGuide } from "./main_hubs.js";
import { mainShowResults, mainShowReview } from "./main_results.js";
import { routeParse, routeShelf } from "../domain/route.js";
import { courseEpisodeById } from "../content/course/catalogue.js";

/** Read the hash and show what it asks for. @returns {void} */
function mainRoute() {
  if (mainRouter.controller) mainRouter.controller.abort();
  mainRouter.controller = new AbortController();
  mainReset();
  const route = routeParse(window.location.hash);
  mainRouter.auto = route.auto;
  const env = { signal: mainRouter.controller.signal, reducedMotion: mainRouter.reducedMotion() };
  if (route.view === "play") {
    const episode = courseEpisodeById(route.episodeId);
    if (!episode) {
      mainRouter.go(routeShelf());
      return;
    }
    mainPlayEpisode(mainStage, mainCaption, episode, route, mainRouter)
      .catch(mainReportFailure(`the film ${route.episodeId}`));
    return;
  }
  if (route.view === "quiz" || route.view === "sheet") {
    const episode = courseEpisodeById(route.episodeId);
    if (!episode) {
      mainRouter.go(routeShelf());
      return;
    }
    if (route.view === "quiz") mainShowQuiz(route, episode);
    else mainShowSheet(episode);
    return;
  }
  if (route.view === "glossary") return mainShowGlossary(route);
  if (route.view === "results") return mainShowResults();
  if (route.view === "review") return mainShowReview(route);
  if (route.view === "lab") return mainShowLab();
  if (route.view === "forum") return mainShowForum();
  if (route.view === "guide") return mainShowGuide(route, () => mainRouter.go(routeShelf()));
  if (route.view === "widgets") {
    mainShowWidgets(route, env);
    return;
  }
  mainShowShelf().catch(mainReportFailure("the shelf"));
}

mainRouter.route = mainRoute;
window.addEventListener("hashchange", mainRoute);
window.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const screen = mainAppEl.dataset.screen;
  if (screen === "play") return; // the film's own keys own Escape there
  if (screen && screen !== "shelf") mainRouter.go(routeShelf());
});

mainRoute();
