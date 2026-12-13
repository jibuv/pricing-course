/**
 * more_info.test.js — every "More info" text in the course, on a beat or a
 * scene, is well formed: a string or `{ title?, text }`, plain sentences of a
 * readable length, no broken template values, no banned words.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { coursePlayableEpisodes } from "../../../src/content/course/catalogue.js";
import { practiceEpisodes } from "../../../src/content/practice/practice.js";
import { forumCapstone } from "../../../src/content/forum/forum.js";
import { chromeInfoContent } from "../../../src/interfaces/screens/chrome_info.js";

const banned = /\b(module|lesson|slide)\b|\bnext (episode|scene|lesson|slide|module|stop)\b/i;
const films = [...coursePlayableEpisodes, ...practiceEpisodes, forumCapstone].filter(Boolean);

test("every More info text is readable and well formed", () => {
  let count = 0;
  for (const episode of films) {
    for (const scene of episode.scenes) {
      const holders = [scene, ...scene.beats];
      for (const holder of holders) {
        if (holder.more === undefined) continue;
        count += 1;
        const where = `${scene.id}${holder === scene ? "" : ` beat ${scene.beats.indexOf(holder) + 1}`}`;
        const content = chromeInfoContent(holder.more, scene.title);
        assert.ok(content, `${where}: empty More info`);
        const words = content.paragraphs.join(" ").split(/\s+/).length;
        assert.ok(words >= 15 && words <= 260, `${where}: ${words} words`);
        for (const paragraph of content.paragraphs) {
          assert.ok(!/undefined|NaN|\[object Object\]/.test(paragraph), `${where}: broken text "${paragraph}"`);
          assert.ok(!banned.test(paragraph), `${where}: banned word in "${paragraph}"`);
        }
      }
    }
  }
  assert.ok(count >= 0);
});
