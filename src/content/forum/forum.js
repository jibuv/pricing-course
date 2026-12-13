/**
 * forum.js — The Forum: modelling exercises in rising difficulty, then the capstone.
 * This course's owner chose exercises instead of quoted real cases: the learner does a
 * set piece of modelling and enters numbers, checked within a tolerance; the explanation
 * is the worked solution. A case file is an episode with no scenes, only a quiz.
 */

import { forumLevel1 } from "./forum_level1.js";
import { forumLevel23 } from "./forum_level23.js";
import { forumCapstoneEpisode } from "./capstone.js";

/** The exercises, easiest first. */
export const forumCaseFiles = [...forumLevel1, ...forumLevel23];

/** The capstone episode. */
export const forumCapstone = forumCapstoneEpisode;
