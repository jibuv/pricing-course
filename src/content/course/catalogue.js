/**
 * catalogue.js — every playable episode, and the lookup the router uses. The
 * places off the map (practice exercises, case files, the capstone) are found
 * here too, so `#play=` and `#quiz=` reach them.
 */

import { reviewMix } from "./review_mix.js";
import { ep01Episode } from "../ep01/episode.js";
import { ep02Episode } from "../ep02/episode.js";
import { ep03Episode } from "../ep03/episode.js";
import { ep04Episode } from "../ep04/episode.js";
import { ep05Episode } from "../ep05/episode.js";
import { ep06Episode } from "../ep06/episode.js";
import { ep07Episode } from "../ep07/episode.js";
import { ep08Episode } from "../ep08/episode.js";
import { ep09Episode } from "../ep09/episode.js";
import { ep10Episode } from "../ep10/episode.js";
import { ep11Episode } from "../ep11/episode.js";
import { ep12Episode } from "../ep12/episode.js";
import { ep13Episode } from "../ep13/episode.js";
import { ep14Episode } from "../ep14/episode.js";
import { ep15Episode } from "../ep15/episode.js";
import { ep16Episode } from "../ep16/episode.js";
import { ep17Episode } from "../ep17/episode.js";
import { practiceEpisodes } from "../practice/practice.js";
import { forumCaseFiles, forumCapstone } from "../forum/forum.js";

/** The episodes in course order, as built (each with only its own questions). */
const courseOwnEpisodes = [ep01Episode, ep02Episode, ep03Episode, ep04Episode, ep05Episode, ep06Episode, ep07Episode, ep08Episode, ep09Episode, ep10Episode, ep11Episode, ep12Episode, ep13Episode, ep14Episode, ep15Episode, ep16Episode, ep17Episode];

/** The episodes in course order, each finale with review questions from earlier episodes. */
export const coursePlayableEpisodes = reviewMix(courseOwnEpisodes);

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
