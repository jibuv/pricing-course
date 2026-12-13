/**
 * catalogue.js — every playable episode, and the lookup the router uses. The
 * places off the map (practice exercises, case files, the capstone) are found
 * here too, so `#play=` and `#quiz=` reach them.
 */

import { ep01Episode } from "../ep01/episode.js";
import { ep06Episode } from "../ep06/episode.js";
import { practiceEpisodes } from "../practice/practice.js";
import { forumCaseFiles, forumCapstone } from "../forum/forum.js";

/** The episodes in course order: register each new one here. */
export const coursePlayableEpisodes = [ep01Episode, ep06Episode];

/**
 * Look a playable episode up by its id.
 *
 * @param {string} id e.g. `"demo"`.
 * @returns {Object|null} The episode, or null when it cannot be played.
 */
export function courseEpisodeById(id) {
  const offMap = [...practiceEpisodes, ...forumCaseFiles, ...(forumCapstone ? [forumCapstone] : [])];
  return [...coursePlayableEpisodes, ...offMap].find((episode) => episode.id === id) || null;
}
