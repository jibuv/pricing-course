/**
 * episode.js — episode 2, "Data and exposure" (The Records Room).
 */

import { ep02Scene1, ep02Decision1 } from "./scenes_a.js";
import { ep02Scene2 } from "./scenes_a2.js";
import { ep02Scene3, ep02Decision2 } from "./scenes_b.js";
import { ep02Scene4, ep02Decision3 } from "./scenes_c.js";
import { ep02Scene5, ep02Decision4 } from "./scenes_d.js";
import { ep02Scene6 } from "./scenes_d2.js";
import { ep02Scene7 } from "./scenes_e.js";
import { ep02Scene8 } from "./scenes_e2.js";
import { ep02QuizGenerators } from "./questions_b.js";
import { ep02SheetLines, ep02SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep02Episode = {
  id: "ep02",
  number: 2,
  title: "Data and exposure",
  world: "ep02",
  background: "#2B2F4A",
  scenes: [ep02Scene1, ep02Decision1, ep02Scene2, ep02Scene3, ep02Decision2, ep02Scene4, ep02Decision3,
    ep02Scene5, ep02Decision4, ep02Scene6, ep02Scene7, ep02Scene8],
  quiz: ep02QuizGenerators,
  sheet: { lines: ep02SheetLines, terms: ep02SheetTerms },
};
