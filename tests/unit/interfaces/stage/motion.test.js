/**
 * motion.test.js — the movement helpers under abort and pause. A fake node
 * stands in for an element: its animation's `finished` rejects on cancel, as
 * the Web Animations API does. Nothing here needs a browser.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { motionAnimate, motionWait } from "../../../../src/interfaces/stage/motion.js";
import { motionCountTo } from "../../../../src/interfaces/stage/motion_count.js";

/**
 * A fake element whose animations never end on their own.
 *
 * @returns {{animate: Function, made: Array}} The node and the animations it made.
 */
function motionFakeNode() {
  const made = [];
  return {
    made,
    animate() {
      let resolve = () => {};
      let reject = () => {};
      const finished = new Promise((res, rej) => { resolve = res; reject = rej; });
      const animation = {
        paused: false,
        finished,
        pause() { this.paused = true; },
        play() { this.paused = false; },
        finish() { resolve(); },
        cancel() { reject(Object.assign(new Error("cancelled"), { name: "AbortError" })); },
      };
      made.push(animation);
      return animation;
    },
  };
}

/** Let pending rejections be reported before the test looks at them. */
const motionSettleTick = () => new Promise((resolve) => setTimeout(resolve, 30));

test("an aborted, never-awaited movement ends without an unhandled rejection", async () => {
  const unhandled = [];
  const onUnhandled = (error) => unhandled.push(error);
  process.on("unhandledRejection", onUnhandled);
  try {
    const controller = new AbortController();
    const node = motionFakeNode();
    // Scene code often starts a movement and does not await it.
    motionAnimate(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 5000 }, { signal: controller.signal });
    motionAnimate(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 5000, iterations: Infinity }, { signal: controller.signal });
    motionWait(5000, { signal: controller.signal });
    controller.abort();
    await motionSettleTick();
    assert.deepEqual(unhandled, []);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});

test("a movement started on an already aborted signal rejects for the awaiting caller only", async () => {
  const unhandled = [];
  const onUnhandled = (error) => unhandled.push(error);
  process.on("unhandledRejection", onUnhandled);
  try {
    const controller = new AbortController();
    controller.abort();
    const node = motionFakeNode();
    motionAnimate(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }, { signal: controller.signal });
    await assert.rejects(motionAnimate(node, [{ opacity: 0 }], {}, { signal: controller.signal }), { name: "AbortError" });
    await motionSettleTick();
    assert.deepEqual(unhandled, []);
  } finally {
    process.off("unhandledRejection", onUnhandled);
  }
});

test("an awaited wait still rejects with an AbortError when the scene is left", async () => {
  const controller = new AbortController();
  const waiting = motionWait(5000, { signal: controller.signal });
  setTimeout(() => controller.abort(), 10);
  await assert.rejects(waiting, { name: "AbortError" });
});

test("a paused film holds a wait: the time does not count down until it resumes", async () => {
  const controller = new AbortController();
  let paused = true;
  const started = performance.now();
  const waiting = motionWait(300, { signal: controller.signal, isPaused: () => paused }).then(() => performance.now() - started);
  await new Promise((resolve) => setTimeout(resolve, 450));
  paused = false;
  const elapsed = await waiting;
  assert.ok(elapsed >= 450 + 250, `the wait resumed with its time left, took ${elapsed} ms`);
});

test("a wait started while the film runs completes on time", async () => {
  const started = performance.now();
  await motionWait(200, { isPaused: () => false });
  const elapsed = performance.now() - started;
  assert.ok(elapsed >= 190 && elapsed < 600, `took ${elapsed} ms`);
});

test("an animation created during a pause starts paused", () => {
  const node = motionFakeNode();
  motionAnimate(node, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 }, { isPaused: () => true });
  assert.equal(node.made[0].paused, true);
});

test("a count holds while paused and finishes on its final value", async () => {
  // Node has no animation frames; a timer stands in for one.
  const hadFrames = "requestAnimationFrame" in globalThis;
  const frames = globalThis.requestAnimationFrame;
  const cancels = globalThis.cancelAnimationFrame;
  globalThis.requestAnimationFrame = (callback) => setTimeout(() => callback(performance.now()), 16);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  try {
    const text = { textContent: "" };
    let paused = true;
    const counting = motionCountTo(text, 0, 60, 100, undefined, { isPaused: () => paused });
    await new Promise((resolve) => setTimeout(resolve, 150));
    assert.notEqual(text.textContent, "60", "nothing counted while paused");
    paused = false;
    await counting;
    assert.equal(text.textContent, "60");
  } finally {
    if (hadFrames) globalThis.requestAnimationFrame = frames;
    else delete globalThis.requestAnimationFrame;
    globalThis.cancelAnimationFrame = cancels;
  }
});
