/**
 * player.test.js — the player runs a scene: caption, movement, reading time,
 * next beat. Plain fake objects only: no browser, no timers of the scene's own.
 *
 * The reading-time rule itself is tested in `tests/unit/domain/reading_time.test.js`.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { playerPlayScene } from "../../../src/application/player.js";
import { fakeRoot, harness, fakeScene } from "./player_harness.js";

test("the root is cleared and setup runs before the first beat", async () => {
  const { deps, root } = harness();
  const log = [];
  await playerPlayScene(fakeScene(log), deps);
  assert.equal(root.removed, 1, "the scene root was emptied");
  assert.equal(log[0][0], "setup", "setup runs first");
});

test("the beats run in order, each caption shown before its movement", async () => {
  const { deps, log } = harness();
  await playerPlayScene(fakeScene(log), deps);
  assert.deepEqual(log.filter((entry) => entry[0] !== "finished"), [
    ["setup"],
    ["caption", "First line."],
    ["run", 1],
    ["caption", "Second line."],
    ["run", 2],
    ["caption", "Third line."],
    ["run", 3],
  ]);
});

test("every caption is held for its reading time, then the end is held", async () => {
  const { deps, waits } = harness();
  const log = [];
  await playerPlayScene(fakeScene(log), deps);
  // Three short captions at the 2.5 s floor, then the 3 s hold on the last frame.
  assert.deepEqual(waits, [2500, 2500, 2500, 3000]);
});

test("a longer caption is held for 0.4 s per word", async () => {
  const { deps, waits } = harness();
  const scene = {
    id: "demo-s1",
    title: "t",
    setup() {},
    beats: [{ caption: "one two three four five six seven eight", run: async () => {} }],
  };
  await playerPlayScene(scene, deps);
  assert.deepEqual(waits, [3200, 3000], "8 words x 400 ms, then the end hold");
});

test("the player finishes once the last beat has been read", async () => {
  const { deps, log } = harness();
  await playerPlayScene(fakeScene(log), deps);
  assert.deepEqual(log.at(-1), ["finished"]);
});

test("aborting stops the run where it is", async () => {
  const { deps, signal, log } = harness();
  const scene = fakeScene(log);
  // The second beat leaves the scene: the hold after it must not run.
  scene.beats[1].run = async () => {
    log.push(["run", 2]);
    signal.abort();
  };
  await assert.rejects(
    playerPlayScene(scene, deps),
    (error) => error.name === "AbortError",
  );
  assert.deepEqual(log, [
    ["setup"],
    ["caption", "First line."],
    ["run", 1],
    ["caption", "Second line."],
    ["run", 2],
  ], "no third beat, and nothing after the abort");
});

test("an already aborted signal runs nothing at all", async () => {
  const { deps, signal, log } = harness();
  signal.abort();
  await assert.rejects(
    playerPlayScene(fakeScene(log), deps),
    (error) => error.name === "AbortError",
  );
  assert.deepEqual(log, [], "not even setup");
});

test("a paused film holds until it is resumed", async () => {
  const { deps, log } = harness();
  deps.paused = true;
  let polls = 0;
  const wait = deps.wait;
  deps.wait = async (ms) => {
    polls += 1;
    if (polls === 2) deps.paused = false;
    return wait(ms);
  };
  await playerPlayScene(fakeScene(log), deps);
  assert.equal(polls >= 2, true, "the pause was polled before the first beat");
  assert.deepEqual(log[1], ["caption", "First line."]);
});

test("under auto, a drag interaction still goes to its widget", async () => {
  const { deps, log } = harness({ auto: true });
  const scene = {
    id: "demo-s1",
    title: "t",
    setup() {},
    beats: [{
      caption: "Place each amount where it belongs.",
      run: async (ctx) => {
        const answer = await ctx.ask({
          type: "drag", prompt: "Place each amount.", answer: { a: 1 },
        });
        log.push(["answered", answer]);
      },
    }],
  };
  const asked = [];
  deps.ask = async (interaction) => {
    asked.push(interaction.type);
    return interaction.answer;
  };
  await playerPlayScene(scene, deps);
  assert.deepEqual(asked, ["drag"], "the widget drew and answered the picture");
  assert.deepEqual(log.at(-2), ["answered", { a: 1 }]);
});

test("under auto, an interaction with no widget is answered correctly", async () => {
  const { deps, log, waits } = harness({ auto: true });
  const scene = {
    id: "demo-s1",
    title: "t",
    setup() {},
    beats: [{
      caption: "Say yes or no.",
      run: async (ctx) => {
        const answer = await ctx.ask({ type: "confirm", prompt: "Carry on?", answer: true });
        log.push(["answered", answer]);
      },
    }],
  };
  deps.ask = async () => {
    throw new Error("no widget knows this type: auto must answer it");
  };
  await playerPlayScene(scene, deps);
  assert.deepEqual(log.at(-2), ["answered", true]);
  assert.ok(waits.includes(600), "the automatic answer waited a moment first");
});

test("the end hold is skipped when the episode player turns it off", async () => {
  const { deps, waits, log } = harness();
  deps.endHold = false;
  await playerPlayScene(fakeScene(log), deps);
  assert.deepEqual(waits, [2500, 2500, 2500], "reading times only, no 3 s hold");
  assert.deepEqual(log.at(-1), ["finished"]);
});
