/**
 * course_episodes.test.js — every registered episode is well formed: scene ids
 * are unique and follow the pattern, captions are short with no banned words,
 * every question builds from many seeds, repeats for one seed, marks its own
 * answer right, and the cheat sheet has at most six terms.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { coursePlayableEpisodes } from "../../../src/content/course/catalogue.js";
import { rngCreate } from "../../../src/domain/rng.js";
import { quizMark } from "../../../src/domain/quiz.js";

const formats = ["numeric", "choice", "multiSelect", "order", "table", "chart", "spotError"];
const banned = /\b(module|lesson|slide)\b|\bnext (episode|scene|lesson|slide|module|stop)\b/i;

test("scene ids are unique, well formed and in order", () => {
  const seen = new Set();
  for (const episode of coursePlayableEpisodes) {
    for (const scene of episode.scenes) {
      assert.match(scene.id, new RegExp(`^${episode.id}-[sd]\\d+$`), scene.id);
      assert.ok(!seen.has(scene.id), `duplicate ${scene.id}`);
      seen.add(scene.id);
      assert.equal(typeof scene.setup, "function", scene.id);
      assert.ok(scene.beats.length > 0, scene.id);
    }
    assert.ok(episode.scenes.filter((s) => s.kind === "decision").length >= 3, `${episode.id} has three decisions`);
  }
});

test("captions are at most 32 words, plain text, with no banned words", () => {
  for (const episode of coursePlayableEpisodes) {
    for (const scene of episode.scenes) {
      for (const [i, beat] of scene.beats.entries()) {
        const where = `${scene.id} beat ${i + 1}`;
        assert.equal(typeof beat.caption, "string", where);
        assert.ok(beat.caption.split(/\s+/).length <= 32, `${where}: ${beat.caption.split(/\s+/).length} words`);
        assert.ok(!/undefined|NaN|\[object/.test(beat.caption), `${where}: broken "${beat.caption}"`);
        assert.ok(!banned.test(beat.caption), `${where}: banned word`);
        assert.equal(typeof beat.run, "function", where);
      }
    }
  }
});

test("every question builds, repeats for one seed and marks its own answer right", () => {
  for (const episode of coursePlayableEpisodes) {
    assert.ok(episode.quiz.length >= 12, `${episode.id} has a full quiz`);
    for (let seed = 1; seed <= 40; seed += 1) {
      for (const generate of episode.quiz) {
        const q = generate(rngCreate(seed));
        assert.deepEqual(q, generate(rngCreate(seed)), `${q.id} repeats`);
        assert.ok(formats.includes(q.format), `${q.id} format`);
        assert.equal(typeof q.prompt, "string");
        assert.ok(q.explain && !/undefined|NaN/.test(q.explain + q.prompt), `${q.id} text`);
        if (q.format === "choice") assert.ok(q.options.some((o) => o.id === q.answer), `${q.id} answer in options`);
        if (q.format === "numeric") assert.ok(Number.isFinite(q.answer), `${q.id} numeric answer`);
        assert.equal(quizMark(q, q.answer).correct, true, `${q.id} seed ${seed} marks its own answer`);
      }
    }
  }
});

test("cheat sheets have lines and at most six terms", () => {
  for (const episode of coursePlayableEpisodes) {
    assert.ok(episode.sheet.lines.length >= 1 && episode.sheet.lines.length <= 6, episode.id);
    assert.ok(episode.sheet.terms.length >= 1 && episode.sheet.terms.length <= 6, episode.id);
  }
});

test("every finale after the first has five review questions from earlier episodes", () => {
  for (const episode of coursePlayableEpisodes) {
    const questions = episode.quiz.map((generate) => generate(rngCreate(7)));
    const review = questions.filter((q) => q.fromEpisode < episode.number);
    assert.equal(review.length, episode.number === 1 ? 0 : 5, `${episode.id} review count`);
    assert.equal(new Set(questions.map((q) => q.id)).size, questions.length, `${episode.id} no repeats`);
  }
});
