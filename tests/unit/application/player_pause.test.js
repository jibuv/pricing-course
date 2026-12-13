/**
 * player_pause.test.js — a pause holds the reading-time wait between beats,
 * with the real wait helper: the time a caption is read does not run down
 * while the film is paused, and it carries on from where it stopped.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { playerPlayScene } from "../../../src/application/player.js";
import { motionWait } from "../../../src/interfaces/stage/motion.js";

test("a pause during the reading time holds it; the rest is read after resume", async () => {
  const controller = new AbortController();
  const signal = controller.signal;
  const root = { firstChild: null, removeChild() {} };
  let paused = false;
  const finishedAt = [];
  const started = performance.now();
  const scene = {
    id: "demo-s1", title: "Pause test", setup() {},
    // Three words: the reading time is the 2.5 s minimum.
    beats: [{ caption: "Three short words.", run: async () => {} }],
  };
  const deps = {
    root,
    signal,
    reducedMotion: false,
    auto: false,
    endHold: false,
    wait: (ms) => motionWait(ms, { signal, isPaused: () => paused }),
    showCaption: () => {},
    isPaused: () => paused,
    ask: async () => undefined,
    createContext: (made) => ({ root, signal: made.signal, reducedMotion: false, ask: made.ask }),
    onFinished: () => finishedAt.push(performance.now() - started),
  };

  const played = playerPlayScene(scene, deps);
  await new Promise((resolve) => setTimeout(resolve, 500));
  paused = true;
  await new Promise((resolve) => setTimeout(resolve, 1500));
  assert.deepEqual(finishedAt, [], "the caption was not finished while the film was paused");
  paused = false;
  await played;

  assert.equal(finishedAt.length, 1);
  // 500 ms read before the pause, 2000 ms still to read after resume at about 2000 ms: done near 4000 ms.
  assert.ok(finishedAt[0] >= 3900 && finishedAt[0] < 4600, `finished at ${finishedAt[0]} ms, expected about 4000 ms`);
});
