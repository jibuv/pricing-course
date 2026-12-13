/**
 * episode.js — episode 6, "The frequency model" (Frequency Street).
 */

import { ep06Scene1, ep06Scene2 } from "./scenes_a.js";
import { ep06Decision1, ep06Scene3 } from "./scenes_b.js";
import { ep06Scene4, ep06Decision2 } from "./scenes_c.js";
import { ep06Scene5, ep06Decision3 } from "./scenes_d.js";
import { ep06Scene6, ep06Decision4 } from "./scenes_e.js";
import { ep06Scene7, ep06Scene8 } from "./scenes_f.js";
import { ep06QuizGenerators } from "./questions_b.js";
import { ep06SheetLines, ep06SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep06Episode = {
  id: "ep06",
  number: 6,
  title: "The frequency model",
  world: "ep06",
  background: "#12424F",
  scenes: [ep06Scene1, ep06Scene2, ep06Decision1, ep06Scene3, ep06Scene4, ep06Decision2, ep06Scene5, ep06Decision3,
    ep06Scene6, ep06Decision4, ep06Scene7, ep06Scene8],
  quiz: ep06QuizGenerators,
  sheet: { lines: ep06SheetLines, terms: ep06SheetTerms },
};
