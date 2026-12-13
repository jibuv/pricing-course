import { test } from "node:test";
import assert from "node:assert/strict";
import { quizBuild } from "../../../src/domain/quiz.js";
import { quizPictureLayout, quizPictureKinds } from "../../../src/domain/quiz_picture.js";
import { formatFixed } from "../../../src/domain/format.js";
import { coursePlayableEpisodes } from "../../../src/content/course/catalogue.js";

const box = { x: 1020, y: 264, width: 480, height: 452 };
const shown = new Set(["numeric", "choice", "multiSelect"]);
const episodes = coursePlayableEpisodes.filter((episode) => /^ep\d\d$/.test(episode.id));

test("every episode pictures at least two of its own questions", () => {
  for (const episode of episodes) {
    const own = new Set();
    for (let seed = 1; seed <= 5; seed += 1) {
      for (const q of quizBuild(episode.quiz, seed)) if (q.picture && q.fromEpisode === episode.number) own.add(q.id);
    }
    assert.ok(own.size >= 2, `${episode.id}: ${own.size} pictured`);
  }
});

test("pictures are well formed, fit their panel and never print the answer", () => {
  for (const episode of episodes) {
    for (let seed = 1; seed <= 60; seed += 1) {
      for (const q of quizBuild(episode.quiz, seed)) {
        if (!q.picture) continue;
        assert.ok(quizPictureKinds.includes(q.picture.kind), `${q.id}: ${q.picture.kind}`);
        assert.ok(shown.has(q.format), `${q.id}: a ${q.format} question shows no picture`);
        const out = quizPictureLayout(q.picture, box);
        for (const p of out) {
          const x = p.attrs.x ?? p.attrs.cx ?? p.attrs.x1;
          const y = p.attrs.y ?? p.attrs.cy ?? p.attrs.y1;
          assert.ok(x >= box.x - 1 && x <= box.x + box.width + 1 && y >= box.y - 1 && y <= box.y + box.height + 1, `${q.id} seed ${seed}: ${JSON.stringify(p)}`);
          if (p.text !== undefined) assert.ok(!/undefined|NaN/.test(p.text), `${q.id}: ${p.text}`);
        }
        if (q.format === "numeric") {
          // Figures the prompt already gives are inputs, even when one equals the answer by chance.
          const texts = out.filter((p) => p.el === "text").map((p) => p.text).filter((text) => !q.prompt.includes(text));
          const answers = [String(q.answer), formatFixed(q.answer, 1), formatFixed(q.answer, 2), formatFixed(q.answer, 3)];
          // A whole-number answer may honestly appear as an input (e.g. 8 bits a byte); only flag decimals.
          if (!Number.isInteger(q.answer)) {
            for (const answer of answers) assert.ok(!texts.includes(answer), `${q.id} seed ${seed} shows its answer ${answer}`);
          }
        }
      }
    }
  }
});
