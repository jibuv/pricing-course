/**
 * episode.js — episode 11, "Better rating factors" (The Tuning Shop).
 */

import { ep11Scene1, ep11Decision1 } from "./scenes_a.js";
import { ep11Scene2 } from "./scenes_b.js";
import { ep11Scene3, ep11Decision2, ep11Scene4 } from "./scenes_c.js";
import { ep11Scene5 } from "./scenes_d.js";
import { ep11Scene6, ep11Decision3 } from "./scenes_e.js";
import { ep11Scene7, ep11Scene8, ep11Decision4 } from "./scenes_f.js";
import { ep11QuizGenerators } from "./questions_b.js";
import { ep11SheetLines, ep11SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep11Episode = {
  id: "ep11",
  number: 11,
  title: "Better rating factors",
  world: "ep11",
  background: "#1C3D35",
  scenes: [ep11Scene1, ep11Decision1, ep11Scene2, ep11Scene3, ep11Decision2, ep11Scene4, ep11Scene5,
    ep11Scene6, ep11Decision3, ep11Scene7, ep11Scene8, ep11Decision4],
  quiz: ep11QuizGenerators,
  sheet: { lines: ep11SheetLines, terms: ep11SheetTerms },
};
