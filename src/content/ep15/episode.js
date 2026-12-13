/**
 * episode.js — episode 15, "Impact and regulation" (The Regulator's Gate).
 */

import { ep15Scene1, ep15Scene2, ep15Decision1 } from "./scenes_a.js";
import { ep15Scene3, ep15Decision2 } from "./scenes_b.js";
import { ep15Scene4, ep15Scene5 } from "./scenes_c.js";
import { ep15Decision3, ep15Scene6 } from "./scenes_d.js";
import { ep15Scene7, ep15Decision4 } from "./scenes_e.js";
import { ep15Scene8 } from "./scenes_f.js";
import { ep15QuizGenerators } from "./questions_b.js";
import { ep15SheetLines, ep15SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep15Episode = {
  id: "ep15",
  number: 15,
  title: "Impact and regulation",
  world: "ep15",
  background: "#33283F",
  scenes: [ep15Scene1, ep15Scene2, ep15Decision1, ep15Scene3, ep15Decision2, ep15Scene4, ep15Scene5, ep15Decision3,
    ep15Scene6, ep15Scene7, ep15Decision4, ep15Scene8],
  quiz: ep15QuizGenerators,
  sheet: { lines: ep15SheetLines, terms: ep15SheetTerms },
};
