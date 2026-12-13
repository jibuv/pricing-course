/**
 * episode.js — episode 17, "Traps and failures" (The Crash Museum).
 */

import { ep17Scene1, ep17Decision1 } from "./scenes_a.js";
import { ep17Scene2, ep17Decision2 } from "./scenes_b.js";
import { ep17Scene3, ep17Decision3 } from "./scenes_c.js";
import { ep17Decision4, ep17Scene4 } from "./scenes_d.js";
import { ep17Decision5, ep17Scene5 } from "./scenes_e.js";
import { ep17Scene6, ep17Scene7 } from "./scenes_f.js";
import { ep17QuizGenerators } from "./questions_b.js";
import { ep17SheetLines, ep17SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep17Episode = {
  id: "ep17",
  number: 17,
  title: "Traps and failures",
  world: "ep17",
  background: "#3A1414",
  scenes: [ep17Scene1, ep17Decision1, ep17Scene2, ep17Decision2, ep17Scene3, ep17Decision3, ep17Decision4,
    ep17Scene4, ep17Decision5, ep17Scene5, ep17Scene6, ep17Scene7],
  quiz: ep17QuizGenerators,
  sheet: { lines: ep17SheetLines, terms: ep17SheetTerms },
};
