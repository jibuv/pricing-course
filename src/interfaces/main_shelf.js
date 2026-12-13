/**
 * main_shelf.js — the shelf as the router shows it: drawing it, the
 * paper tabs a file offers once its film is under way, taking a file down into
 * its film, and importing a saved record from a file.
 */

import { mainAppEl, mainStage, mainRouter, mainSaveProgress, mainProgressNow } from "./main_state.js";
import { mapRender } from "./screens/map.js";
import { shelfChoicesShow, shelfImportChooser } from "./screens/shelf_actions.js";
import { motionAnimate } from "./stage/motion.js";
import { progressGet } from "../domain/progress.js";
import { routePlay, routeQuiz, routeSheet } from "../domain/route.js";
import { courseEpisodes } from "../content/course/episodes.js";
import { courseEpisodeById } from "../content/course/catalogue.js";
import { progressStoreExport } from "../infrastructure/progress_store.js";

/** A file was imported: keep a valid record, or say the file could not be read. */
export const mainImport = shelfImportChooser((verdict) => {
  if (verdict.ok) {
    mainSaveProgress(verdict.progress);
    mainRouter.reducedMotionOverride = mainProgressNow().settings.reducedMotion;
    if (mainAppEl.dataset.screen === "shelf") mainRouter.route();
  } else if (mainRouter.shelf) {
    mainRouter.shelf.badFile();
  }
});

/**
 * Show the shelf.
 *
 * @returns {Promise<void>}
 */
export async function mainShowShelf() {
  mainAppEl.dataset.screen = "shelf";
  mainRouter.shelf = mapRender({
    layer: mainStage.shelfLayer,
    defs: mainStage.defs,
    episodes: courseEpisodes,
    env: { signal: mainRouter.controller.signal, reducedMotion: mainRouter.reducedMotion() },
    animate: motionAnimate,
    progress: mainProgressNow(),
    sceneIdsOf: (id) => {
      const episode = courseEpisodeById(id);
      return episode ? episode.scenes.map((scene) => scene.id) : [];
    },
    onChoose: (episode) => mainChooseFile(episode.id),
    onPlace: (hash) => mainRouter.go(hash),
    onExport: () => progressStoreExport(mainProgressNow()),
    onImport: () => mainImport.open(),
  });
  await mainRouter.shelf.arrive();
}

/**
 * A file was chosen: paper tabs when its film is under way, otherwise the file
 * comes straight down.
 *
 * @param {string} episodeId
 * @returns {Promise<void>}
 */
export async function mainChooseFile(episodeId) {
  const episode = courseEpisodeById(episodeId);
  const shelf = mainRouter.shelf;
  if (!episode || !shelf) {
    mainRouter.go(routePlay(episodeId, mainRouter.auto));
    return;
  }
  const entry = progressGet(mainProgressNow(), episodeId);
  if (entry.state !== "notStarted" || entry.lastSceneId) {
    const choice = await shelfChoicesShow({
      room: mainStage.shelfLayer.querySelector(".shelf"),
      watched: entry.state !== "notStarted",
      signal: mainRouter.controller.signal,
    });
    if (mainRouter.controller.signal.aborted) return;
    if (choice === "quiz") { mainRouter.go(routeQuiz(episodeId)); return; }
    if (choice === "sheet") { mainRouter.go(routeSheet(episodeId)); return; }
  }
  const spec = courseEpisodes.find((candidate) => candidate.id === episodeId);
  await shelf.takeDown(spec);
  mainRouter.go(routePlay(episodeId, mainRouter.auto));
}
