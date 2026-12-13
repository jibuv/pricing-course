/**
 * episode.js — episode 8, "Splitting the claim" (The Salvage Yard).
 */

import { ep08Scene1, ep08Scene2 } from "./scenes_a.js";
import { ep08Scene3, ep08Decision1 } from "./scenes_b.js";
import { ep08Scene4, ep08Scene5 } from "./scenes_c.js";
import { ep08Scene6, ep08Decision2, ep08Scene7 } from "./scenes_d.js";
import { ep08Scene8, ep08Decision3 } from "./scenes_e.js";
import { ep08Scene9, ep08Decision4 } from "./scenes_f.js";
import { ep08QuizGenerators } from "./questions_b.js";
import { ep08SheetLines, ep08SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep08Episode = {
  id: "ep08",
  number: 8,
  title: "Splitting the claim",
  world: "ep08",
  background: "#2F3A1E",
  scenes: [ep08Scene1, ep08Scene2, ep08Scene3, ep08Decision1, ep08Scene4, ep08Scene5, ep08Scene6, ep08Decision2,
    ep08Scene7, ep08Scene8, ep08Decision3, ep08Scene9, ep08Decision4],
  quiz: ep08QuizGenerators,
  sheet: { lines: ep08SheetLines, terms: ep08SheetTerms },
};
