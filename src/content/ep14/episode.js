/**
 * episode.js — episode 14, "From model to tariff" (The Price Tag Office).
 */

import { ep14Scene1, ep14Scene2 } from "./scenes_a.js";
import { ep14Decision1, ep14Scene3 } from "./scenes_b.js";
import { ep14Scene4, ep14Decision2 } from "./scenes_c.js";
import { ep14Scene5 } from "./scenes_d.js";
import { ep14Scene6, ep14Decision3 } from "./scenes_e.js";
import { ep14Scene7 } from "./scenes_f.js";
import { ep14Decision4, ep14Scene8 } from "./scenes_g.js";
import { ep14QuizGenerators } from "./questions_b.js";
import { ep14SheetLines, ep14SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep14Episode = {
  id: "ep14",
  number: 14,
  title: "From model to tariff",
  world: "ep14",
  background: "#13404A",
  scenes: [ep14Scene1, ep14Scene2, ep14Decision1, ep14Scene3, ep14Scene4, ep14Decision2, ep14Scene5,
    ep14Scene6, ep14Decision3, ep14Scene7, ep14Decision4, ep14Scene8],
  quiz: ep14QuizGenerators,
  sheet: { lines: ep14SheetLines, terms: ep14SheetTerms },
};
