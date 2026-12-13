/**
 * episode.js — episode 5, "Fitting by maximum likelihood" (The Balance Scales).
 */

import { ep05Scene1, ep05Scene2, ep05Decision1 } from "./scenes_a.js";
import { ep05Scene3 } from "./scenes_b.js";
import { ep05Scene4 } from "./scenes_c.js";
import { ep05Decision2, ep05Scene5 } from "./scenes_d.js";
import { ep05Scene6 } from "./scenes_e.js";
import { ep05Decision3, ep05Scene7 } from "./scenes_f.js";
import { ep05Decision4 } from "./scenes_g.js";
import { ep05Scene8 } from "./scenes_h.js";
import { ep05QuizGenerators } from "./questions_b.js";
import { ep05SheetLines, ep05SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep05Episode = {
  id: "ep05",
  number: 5,
  title: "Fitting by maximum likelihood",
  world: "ep05",
  background: "#4A2A12",
  scenes: [
    ep05Scene1, ep05Scene2, ep05Decision1, ep05Scene3, ep05Scene4, ep05Decision2,
    ep05Scene5, ep05Scene6, ep05Decision3, ep05Scene7, ep05Decision4, ep05Scene8,
  ],
  quiz: ep05QuizGenerators,
  sheet: { lines: ep05SheetLines, terms: ep05SheetTerms },
};
