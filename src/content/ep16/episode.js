/**
 * episode.js — episode 16, "Beyond GLMs" (The Research Lab).
 */

import { ep16Scene1, ep16Scene2 } from "./scenes_a.js";
import { ep16Decision1, ep16Scene3 } from "./scenes_b.js";
import { ep16Decision2, ep16Scene4 } from "./scenes_c.js";
import { ep16Decision3, ep16Scene5 } from "./scenes_d.js";
import { ep16Scene6, ep16Scene7 } from "./scenes_e.js";
import { ep16Decision4, ep16Scene8 } from "./scenes_f.js";
import { ep16QuizGenerators } from "./questions_b.js";
import { ep16SheetLines, ep16SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep16Episode = {
  id: "ep16",
  number: 16,
  title: "Beyond GLMs",
  world: "ep16",
  background: "#102A3A",
  scenes: [ep16Scene1, ep16Scene2, ep16Decision1, ep16Scene3, ep16Decision2, ep16Scene4, ep16Decision3, ep16Scene5, ep16Scene6, ep16Scene7, ep16Decision4, ep16Scene8],
  quiz: ep16QuizGenerators,
  sheet: { lines: ep16SheetLines, terms: ep16SheetTerms },
};
