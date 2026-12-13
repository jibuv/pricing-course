/**
 * episode.js — episode 1, "What insurance pricing is" (The Quote Desk).
 */

import { ep01Scene1, ep01Scene2, ep01Decision1 } from "./scenes_a.js";
import { ep01Scene3, ep01Decision2, ep01Scene4 } from "./scenes_b.js";
import { ep01Scene5, ep01Decision3, ep01Scene6 } from "./scenes_c.js";
import { ep01Scene7 } from "./scenes_d.js";
import { ep01QuizGenerators } from "./questions_b.js";
import { ep01SheetLines, ep01SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep01Episode = {
  id: "ep01",
  number: 1,
  title: "What insurance pricing is",
  world: "ep01",
  background: "#16365C",
  scenes: [ep01Scene1, ep01Scene2, ep01Decision1, ep01Scene3, ep01Decision2, ep01Scene4, ep01Scene5, ep01Decision3, ep01Scene6, ep01Scene7],
  quiz: ep01QuizGenerators,
  sheet: { lines: ep01SheetLines, terms: ep01SheetTerms },
};
