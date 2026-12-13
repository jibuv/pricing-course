/**
 * episode.js — episode 9, "Goodness of fit" (The Test Track).
 */

import { ep09Scene1, ep09Scene2 } from "./scenes_a.js";
import { ep09Scene3, ep09Scene4 } from "./scenes_b.js";
import { ep09Decision1, ep09Scene5 } from "./scenes_c.js";
import { ep09Decision2, ep09Scene6 } from "./scenes_d.js";
import { ep09Scene7, ep09Decision3 } from "./scenes_e.js";
import { ep09Decision4, ep09Scene8 } from "./scenes_f.js";
import { ep09QuizGenerators } from "./questions_b.js";
import { ep09SheetLines, ep09SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep09Episode = {
  id: "ep09",
  number: 9,
  title: "Goodness of fit",
  world: "ep09",
  background: "#1E2B44",
  scenes: [ep09Scene1, ep09Scene2, ep09Scene3, ep09Scene4, ep09Decision1, ep09Scene5, ep09Decision2,
    ep09Scene6, ep09Scene7, ep09Decision3, ep09Decision4, ep09Scene8],
  quiz: ep09QuizGenerators,
  sheet: { lines: ep09SheetLines, terms: ep09SheetTerms },
};
