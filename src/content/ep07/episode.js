/**
 * episode.js — episode 7, "Severity and large losses" (The Severity Garage).
 */

import { ep07Scene1, ep07Scene2 } from "./scenes_a.js";
import { ep07Decision1, ep07Scene3 } from "./scenes_b.js";
import { ep07Scene4, ep07Decision2 } from "./scenes_c.js";
import { ep07Scene5, ep07Decision3 } from "./scenes_d.js";
import { ep07Scene6, ep07Decision4 } from "./scenes_e.js";
import { ep07Scene7 } from "./scenes_f.js";
import { ep07QuizGenerators } from "./questions_b.js";
import { ep07SheetLines, ep07SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep07Episode = {
  id: "ep07",
  number: 7,
  title: "Severity and large losses",
  world: "ep07",
  background: "#3A2340",
  scenes: [ep07Scene1, ep07Scene2, ep07Decision1, ep07Scene3, ep07Scene4, ep07Decision2, ep07Scene5, ep07Decision3, ep07Scene6, ep07Decision4, ep07Scene7],
  quiz: ep07QuizGenerators,
  sheet: { lines: ep07SheetLines, terms: ep07SheetTerms },
};
