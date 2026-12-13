import { test } from "node:test";
import assert from "node:assert/strict";
import { vectorDot, vectorLength, vectorCosine, vectorNearest, vectorSnap } from "../../../src/domain/vector_math.js";

const vectors = { a: [3, 4], b: [4, 3], c: [0, 1], d: [-3, -4] };

test("the dot product multiplies matching entries and adds them", () => {
  assert.equal(vectorDot(vectors.a, vectors.b), 3 * 4 + 4 * 3);
});

test("length is the square root of the sum of squares; cosine is dot over lengths", () => {
  assert.equal(vectorLength(vectors.a), 5);
  assert.equal(vectorCosine(vectors.a, vectors.b), 24 / 25);
  assert.equal(vectorCosine(vectors.a, vectors.d), -1);
});

test("a zero vector has no cosine", () => {
  assert.equal(vectorCosine([0, 0], vectors.a), null);
});

test("the nearest entry by cosine comes first", () => {
  const nearest = vectorNearest([0, 2], vectors);
  assert.equal(nearest[0].word, "c");
});

test("snapping keeps values on the step and inside the range", () => {
  assert.equal(vectorSnap(0.349, -1, 1, 0.1), 0.3);
  assert.equal(vectorSnap(7, -1, 1, 0.1), 1);
  assert.equal(Object.is(vectorSnap(-0.04, -1, 1, 0.1), 0), true);
});
