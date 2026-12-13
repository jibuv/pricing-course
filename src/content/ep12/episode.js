/**
 * episode.js — episode 12, "Thin data: bodily injury" (The Desert Crossing).
 */

import { ep12Scene1, ep12Scene2 } from "./scenes_a.js";
import { ep12Decision1, ep12Scene3 } from "./scenes_b.js";
import { ep12Decision2, ep12Scene4 } from "./scenes_c.js";
import { ep12Scene5, ep12Decision3 } from "./scenes_d.js";
import { ep12Scene6, ep12Scene7 } from "./scenes_e.js";
import { ep12Decision4, ep12Scene8 } from "./scenes_f.js";
import { ep12Scene9 } from "./scenes_g.js";
import { ep12QuizGenerators } from "./questions_b.js";
import { ep12SheetLines, ep12SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep12Episode = {
  id: "ep12",
  number: 12,
  title: "Thin data: bodily injury",
  world: "ep12",
  background: "#4A3A1A",
  scenes: [ep12Scene1, ep12Scene2, ep12Decision1, ep12Scene3, ep12Decision2, ep12Scene4, ep12Scene5, ep12Decision3,
    ep12Scene6, ep12Scene7, ep12Decision4, ep12Scene8, ep12Scene9],
  quiz: ep12QuizGenerators,
  sheet: { lines: ep12SheetLines, terms: ep12SheetTerms },
};
