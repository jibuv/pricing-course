import { test } from "node:test";
import assert from "node:assert/strict";
import { quizPictureLayout, quizPictureKinds } from "../../../src/domain/quiz_picture.js";

const box = { x: 1020, y: 260, width: 480, height: 420 };
const samples = {
  bars: { kind: "bars", title: "Next token", rows: [{ label: "mat", value: 0.651, text: "65.1%" }, { label: "rug", value: 0.347, tone: "sky" }] },
  vector: { kind: "vector", values: [0.9, -0.2, 0.05, 0.4], labels: ["animal", "place", "action", "grammar"] },
  line: { kind: "line", min: -1, max: 1, ticks: [-1, 0, 1], marks: [{ value: 0.27, label: "w" }, { value: 0.37, label: "rounded", tone: "sky" }] },
  table: { kind: "table", header: ["quant", "GB"], rows: [["fp16", "16"], ["Q4_K_M", "4.85"]] },
};

/** Every anchor point a primitive has. */
function points(primitive) {
  const a = primitive.attrs;
  if (primitive.el === "line") return [[a.x1, a.y1], [a.x2, a.y2]];
  if (primitive.el === "circle") return [[a.cx, a.cy]];
  if (primitive.el === "rect") return [[a.x, a.y], [a.x + a.width, a.y + a.height]];
  return [[a.x, a.y]];
}

test("every kind lays out inside its box", () => {
  for (const kind of quizPictureKinds) {
    const out = quizPictureLayout(samples[kind], box);
    assert.ok(out.length > 2, kind);
    for (const primitive of out) {
      for (const [x, y] of points(primitive)) {
        assert.ok(Number.isFinite(x) && Number.isFinite(y), `${kind}: ${JSON.stringify(primitive)}`);
        assert.ok(x >= box.x - 1 && x <= box.x + box.width + 1, `${kind} x ${x}`);
        assert.ok(y >= box.y - 1 && y <= box.y + box.height + 1, `${kind} y ${y}`);
      }
    }
  }
});

test("bars are as long as their share of the largest value, and show their text", () => {
  const out = quizPictureLayout(samples.bars, box);
  const bars = out.filter((p) => p.attrs.class === "quiz-pic-bar");
  assert.equal(bars.length, 2);
  assert.ok(Math.abs(bars[1].attrs.width / bars[0].attrs.width - 0.347 / 0.651) < 1e-9);
  assert.ok(out.some((p) => p.text === "65.1%"));
  assert.ok(out.some((p) => p.text === "0.35"));
  assert.match(bars[1].attrs.style, /--tone-sky/);
});

test("a vector shows each value to its places, negatives in the cool tone", () => {
  const out = quizPictureLayout({ ...samples.vector, places: 1 }, box);
  assert.deepEqual(out.filter((p) => p.attrs.class === "quiz-pic-cell-value").map((p) => p.text), ["0.9", "−0.2", "0.1", "0.4"]);
  assert.match(out.filter((p) => p.attrs.class === "quiz-pic-cell")[1].attrs.style, /--tone-sky/);
});

test("a title pushes the drawing down; an unknown kind draws nothing", () => {
  const titled = quizPictureLayout(samples.bars, box);
  assert.equal(titled[0].text, "Next token");
  assert.deepEqual(quizPictureLayout({ kind: "pie" }, box), []);
  assert.deepEqual(quizPictureLayout(undefined, box), []);
});
