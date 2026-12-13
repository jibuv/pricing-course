/**
 * practice.js — The Lab: build-from-scratch exercises that play like episodes
 * (ids `lab1` ...) and hands-on guides.
 *
 * Exercise: a playable episode plus `kicker` ("Exercise 1"), `blurb` (one
 * sentence for its card) and `quizHeading` ("The check").
 * Guide: `{ id, title, blurb, asOf, blocks: [{ kind: "h"|"p"|"steps"|"code"|"expect"|"note", text?, items? }] }`.
 */

import { guideList } from "./guides.js";
import { labExercises } from "./exercises.js";

/** The build-from-scratch exercises, in order. */
export const practiceEpisodes = labExercises;

/** The hands-on guides, in order (guides.js). */
export const practiceGuides = guideList;
