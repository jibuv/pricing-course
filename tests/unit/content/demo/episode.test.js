/**
 * episode.test.js — the demo episode is well formed: its scenes come in order
 * with the shape the player expects, its quiz builds valid questions from any
 * seed, its cheat sheet has lines and terms, and the shelf's open spine plays.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { demoEpisode } from "../../../../src/content/demo/episode.js";
import { courseEpisodeById } from "../../../../src/content/course/catalogue.js";
import { courseEpisodes } from "../../../../src/content/course/episodes.js";
import { rngCreate } from "../../../../src/domain/rng.js";

const demoFormats = ["numeric", "choice", "multiSelect", "order", "table", "chart", "spotError"];

test("the demo episode has two films and one decision point, in order", () => {
  assert.deepEqual(demoEpisode.scenes.map((scene) => scene.id), ["demo-s1", "demo-s2", "demo-d1"]);
  assert.deepEqual(demoEpisode.scenes.map((scene) => scene.kind), ["film", "film", "decision"]);
  for (const scene of demoEpisode.scenes) {
    assert.equal(typeof scene.title, "string", `${scene.id} has a title`);
    assert.equal(typeof scene.setup, "function", `${scene.id} has setup`);
    assert.ok(scene.beats.length > 0, `${scene.id} has beats`);
    for (const beat of scene.beats) {
      assert.equal(typeof beat.caption, "string", `${scene.id} beat caption`);
      assert.equal(typeof beat.run, "function", `${scene.id} beat run`);
    }
  }
});

test("the demo quiz builds valid questions from any seed, and repeats for one seed", () => {
  assert.equal(demoEpisode.quiz.length, 3);
  for (const seed of [1, 2, 3]) {
    const first = demoEpisode.quiz.map((generate) => generate(rngCreate(seed)));
    const again = demoEpisode.quiz.map((generate) => generate(rngCreate(seed)));
    assert.deepEqual(first, again, `seed ${seed} repeats`);
    for (const question of first) {
      assert.ok(demoFormats.includes(question.format), `${question.id} format`);
      assert.equal(typeof question.prompt, "string");
      assert.equal(typeof question.explain, "string");
      assert.notEqual(question.answer, undefined, `${question.id} has an answer`);
      if (question.format === "choice") {
        assert.ok(question.options.some((option) => option.id === question.answer), `${question.id} answer is an option`);
      }
    }
  }
});

test("the demo cheat sheet has lines and glossary terms", () => {
  assert.ok(demoEpisode.sheet.lines.length >= 1);
  for (const line of demoEpisode.sheet.lines) assert.ok(Array.isArray(line.parts));
  assert.ok(demoEpisode.sheet.terms.length >= 1);
  for (const entry of demoEpisode.sheet.terms) assert.equal(typeof entry.definition, "string");
});

test("every open station has an episode behind it", () => {
  assert.equal(courseEpisodeById("demo"), null, "the demo is no longer on the map");
  const open = courseEpisodes.filter((episode) => episode.available).map((episode) => episode.id);
  for (const id of open) assert.ok(courseEpisodeById(id), `${id} can be played`);
  assert.equal(new Set(courseEpisodes.map((episode) => episode.id)).size, courseEpisodes.length);
});
