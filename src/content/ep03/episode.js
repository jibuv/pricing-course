/**
 * episode.js — episode 3, "The probability you need" (The Dice Hall).
 */

import { ep03Scene1, ep03Decision1 } from "./scenes_a.js";
import { ep03Scene2, ep03Scene3 } from "./scenes_b.js";
import { ep03Scene4, ep03Decision2, ep03Scene5 } from "./scenes_c.js";
import { ep03Scene6, ep03Decision3 } from "./scenes_d.js";
import { ep03Scene7 } from "./scenes_e.js";
import { ep03Scene8, ep03Decision4 } from "./scenes_f.js";
import { ep03QuizGenerators } from "./questions_b.js";
import { ep03SheetLines, ep03SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep03Episode = {
  id: "ep03",
  number: 3,
  title: "The probability you need",
  world: "ep03",
  background: "#3B1F4A",
  scenes: [ep03Scene1, ep03Decision1, ep03Scene2, ep03Scene3, ep03Scene4, ep03Decision2, ep03Scene5, ep03Scene6, ep03Decision3, ep03Scene7, ep03Scene8, ep03Decision4],
  quiz: ep03QuizGenerators,
  sheet: { lines: ep03SheetLines, terms: ep03SheetTerms },
};
