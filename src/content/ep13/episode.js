/**
 * episode.js — episode 13, "Pure premium and Tweedie" (The Mixing Room).
 */

import { ep13Scene1, ep13Scene2 } from "./scenes_a.js";
import { ep13Decision1, ep13Scene3 } from "./scenes_b.js";
import { ep13Scene4, ep13Scene5 } from "./scenes_c.js";
import { ep13Decision2, ep13Scene6 } from "./scenes_d.js";
import { ep13Scene7, ep13Decision3 } from "./scenes_e.js";
import { ep13Decision4, ep13Scene8 } from "./scenes_f.js";
import { ep13QuizGenerators } from "./questions_b.js";
import { ep13SheetLines, ep13SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep13Episode = {
  id: "ep13",
  number: 13,
  title: "Pure premium and Tweedie",
  world: "ep13",
  background: "#2A1E4A",
  scenes: [ep13Scene1, ep13Scene2, ep13Decision1, ep13Scene3, ep13Scene4, ep13Scene5, ep13Decision2, ep13Scene6,
    ep13Scene7, ep13Decision3, ep13Decision4, ep13Scene8],
  quiz: ep13QuizGenerators,
  sheet: { lines: ep13SheetLines, terms: ep13SheetTerms },
};
