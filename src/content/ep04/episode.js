/**
 * episode.js — episode 4, "From regression to GLM" (The Translator).
 */

import { ep04Scene1, ep04Scene2, ep04Decision1 } from "./scenes_a.js";
import { ep04Scene3, ep04Scene4 } from "./scenes_b.js";
import { ep04Scene5, ep04Decision2, ep04Scene6 } from "./scenes_c.js";
import { ep04Scene7, ep04Decision3 } from "./scenes_d.js";
import { ep04Scene8, ep04Scene9 } from "./scenes_e.js";
import { ep04QuizGenerators } from "./questions_b.js";
import { ep04SheetLines, ep04SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep04Episode = {
  id: "ep04",
  number: 4,
  title: "From regression to GLM",
  world: "ep04",
  background: "#0F4A3C",
  scenes: [ep04Scene1, ep04Scene2, ep04Decision1, ep04Scene3, ep04Scene4, ep04Scene5, ep04Decision2, ep04Scene6, ep04Scene7, ep04Decision3, ep04Scene8, ep04Scene9],
  quiz: ep04QuizGenerators,
  sheet: { lines: ep04SheetLines, terms: ep04SheetTerms },
};
