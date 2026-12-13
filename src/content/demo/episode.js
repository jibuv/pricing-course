/**
 * episode.js — the demo episode: its scenes in play order, the quiz its finale
 * asks and the cheat sheet it opens with. Its `world` names the colour world
 * on the app root; `background` is the stage colour behind the end card.
 */

import { demoScene1 } from "./scene_square.js";
import { demoScene2 } from "./scene_numbers.js";
import { demoDecision1 } from "./scene_choice.js";
import { demoQuizGenerators } from "./questions.js";
import { demoCheatLines, demoGlossaryTerms } from "./cheat_sheet.js";

/** The playable demo episode. */
export const demoEpisode = {
  id: "demo",
  number: 1,
  title: "Shapes and numbers",
  world: "demo",
  background: "#0E4A52",
  scenes: [demoScene1, demoScene2, demoDecision1],
  quiz: demoQuizGenerators,
  sheet: { lines: demoCheatLines, terms: demoGlossaryTerms },
};
