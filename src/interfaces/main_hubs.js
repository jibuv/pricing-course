/**
 * main_hubs.js — the places off the map: The Index (glossary), The Lab
 * (exercises and guides) and The Forum (case files and the capstone).
 */

import { mainAppEl, mainProgressNow } from "./main_state.js";
import { hubScreenRender } from "./screens/hub_screen.js";
import { guideScreenRender } from "./screens/guide_screen.js";
import { glossaryScreenRender } from "./screens/glossary_screen.js";
import { routeGlossary, routeGuide, routePlay, routeQuiz } from "../domain/route.js";
import { progressGet } from "../domain/progress.js";
import { glossaryEntries, glossaryAsOf } from "../content/glossary/glossary.js";
import { practiceEpisodes, practiceGuides } from "../content/practice/practice.js";
import { forumCaseFiles, forumCapstone } from "../content/forum/forum.js";
import { courseEpisodes } from "../content/course/episodes.js";

/** A card's progress line. @param {string} id @returns {string|undefined} */
function mainHubMark(id) {
  const entry = progressGet(mainProgressNow(), id);
  if (entry.bestScore !== null) return `${entry.state === "quizPassed" ? "Passed" : "Tried"} · best ${Math.round(entry.bestScore * 100)}%`;
  return entry.state === "studied" ? "Watched" : undefined;
}

/** The Index. @param {Object} route `{ query }` @returns {void} */
export function mainShowGlossary(route) {
  mainAppEl.dataset.screen = "page";
  glossaryScreenRender({
    appEl: mainAppEl, entries: glossaryEntries, asOf: glossaryAsOf, query: route.query,
    episodeTitle: (n) => (courseEpisodes.find((episode) => episode.number === n) || { title: "" }).title,
    // Replace, not push: changing the hash would redraw the page under the learner's typing.
    onSearch: (query) => window.history.replaceState(null, "", routeGlossary(query)),
  });
}

/** The Lab. @returns {void} */
export function mainShowLab() {
  mainAppEl.dataset.screen = "page";
  hubScreenRender({
    appEl: mainAppEl, world: "lab", title: "The Lab",
    intro: "Build the pieces yourself, then try them for real.",
    sections: [
      {
        heading: "Build from scratch", note: "Inside the course, on the running example. Each ends with a short check.",
        cards: practiceEpisodes.map((episode) => ({ href: routePlay(episode.id), kicker: episode.kicker, title: episode.title, blurb: episode.blurb, mark: mainHubMark(episode.id) })),
      },
      {
        heading: "Hands-on guides", note: "Step-by-step guides with what you should see.",
        cards: practiceGuides.map((guide, index) => ({ href: routeGuide(guide.id), kicker: `Guide ${index + 1}`, title: guide.title, blurb: guide.blurb })),
      },
    ],
  });
}

/** The Forum. @returns {void} */
export function mainShowForum() {
  mainAppEl.dataset.screen = "page";
  hubScreenRender({
    appEl: mainAppEl, world: "forum", title: "The Forum",
    intro: "Real documents from the field, read the way this course taught you.",
    sections: [
      {
        heading: "Case files", note: "Easiest first. Each answer explains the reasoning, like a model answer.",
        cards: forumCaseFiles.map((file) => ({ href: routeQuiz(file.id), kicker: file.kicker, title: file.title, blurb: file.blurb, mark: mainHubMark(file.id) })),
      },
      {
        heading: "Capstone",
        cards: forumCapstone ? [{ href: routePlay(forumCapstone.id), kicker: forumCapstone.kicker, title: forumCapstone.title, blurb: forumCapstone.blurb, mark: mainHubMark(forumCapstone.id) }] : [],
      },
    ],
  });
}

/** One guide. @param {Object} route `{ guideId }` @param {() => void} onMissing @returns {void} */
export function mainShowGuide(route, onMissing) {
  const guide = practiceGuides.find((candidate) => candidate.id === route.guideId);
  if (!guide) {
    onMissing();
    return;
  }
  mainAppEl.dataset.screen = "page";
  guideScreenRender({ appEl: mainAppEl, guide });
}
