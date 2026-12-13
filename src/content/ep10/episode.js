/**
 * episode.js — episode 10, "Diagnostics" (The Inspection Bay).
 */

import { ep10Scene1, ep10Scene2 } from "./scenes_a.js";
import { ep10Decision1 } from "./scenes_a2.js";
import { ep10Scene3 } from "./scenes_b.js";
import { ep10Scene4 } from "./scenes_b2.js";
import { ep10Decision2, ep10Scene5 } from "./scenes_c.js";
import { ep10Scene6 } from "./scenes_d.js";
import { ep10Scene7 } from "./scenes_d2.js";
import { ep10Scene8 } from "./scenes_e.js";
import { ep10Decision3, ep10Scene9 } from "./scenes_f.js";
import { ep10QuizGenerators } from "./questions_b.js";
import { ep10SheetLines, ep10SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep10Episode = {
  id: "ep10",
  number: 10,
  title: "Diagnostics",
  world: "ep10",
  background: "#422020",
  scenes: [ep10Scene1, ep10Scene2, ep10Decision1, ep10Scene3, ep10Scene4, ep10Decision2, ep10Scene5,
    ep10Scene6, ep10Scene7, ep10Scene8, ep10Decision3, ep10Scene9],
  quiz: ep10QuizGenerators,
  sheet: { lines: ep10SheetLines, terms: ep10SheetTerms },
};
