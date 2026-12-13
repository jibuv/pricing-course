import { test } from "node:test";
import assert from "node:assert/strict";
import { reviewRegistryBuild } from "../../../src/application/review_registry.js";
import { coursePlayableEpisodes } from "../../../src/content/course/catalogue.js";
import { rngCreate } from "../../../src/domain/rng.js";

test("every question id in the course maps to exactly one generator", () => {
  const map = reviewRegistryBuild(coursePlayableEpisodes);
  const ids = coursePlayableEpisodes.flatMap((episode) => episode.quiz.map((generate) => generate(rngCreate(99)).id));
  for (const id of ids) assert.ok(map.has(id), id);
  // a reused question (same generator in two quizzes) is one entry, not two
  assert.ok(map.size <= ids.length);
  assert.ok(map.size >= 1);
});
