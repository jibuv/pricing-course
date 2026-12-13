/**
 * episode_player.test.js — the episode player with fake scenes and fake deps:
 * scenes in order, commands that abort the running scene and start another,
 * the dissolve between scenes, and the hooks a later task saves progress on.
 * No browser: a wait resolves at once unless a test holds it.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { episodePlayerRun } from "../../../src/application/episode_player.js";
import { episodeTick, episodeHarness } from "./episode_player_harness.js";

test("scenes run in order, each from setup, with a dissolve between them", async () => {
  const { episode, deps, log, dissolves } = episodeHarness();
  await episodePlayerRun(episode, null, deps).finished;
  assert.deepEqual(log.filter((entry) => entry[0] === "setup").map((entry) => entry[1]), ["demo-s1", "demo-s2", "demo-d1"]);
  assert.deepEqual(dissolves, [[200, "out"], [200, "in"], [200, "out"], [200, "in"]]);
  assert.deepEqual(log.at(-1), ["end"]);
});

test("onSceneStart fires for every scene with its index and total; onEpisodeEnd once, after the last", async () => {
  const { episode, deps, log } = episodeHarness();
  await episodePlayerRun(episode, "demo-s2", deps).finished;
  assert.deepEqual(log.filter((entry) => entry[0] === "start"), [["start", "demo-s2", 1, 3], ["start", "demo-d1", 2, 3]]);
  assert.equal(log.filter((entry) => entry[0] === "end").length, 1);
  assert.deepEqual(log.at(-1), ["end"]);
});

test("only the last scene keeps its end hold; the freeze-frame hooks see the decision kind", async () => {
  const { episode, deps, log, waits } = episodeHarness({ realPlayer: true });
  episode.scenes[2].kind = "decision";
  await episodePlayerRun(episode, null, deps).finished;
  assert.equal(waits.filter((ms) => ms === 3000).length, 1, "one end hold, on the last scene");
  assert.deepEqual(log.filter((entry) => entry[0] === "enter"), [
    ["enter", "demo-s1", "film"], ["enter", "demo-s2", "film"], ["enter", "demo-d1", "decision"],
  ]);
});

test("a command during a pending ask aborts it without an unhandled rejection", async () => {
  const unhandled = [];
  const onUnhandled = (error) => unhandled.push(error);
  process.on("unhandledRejection", onUnhandled);
  const { episode, deps, log } = episodeHarness({ scenes: [{ id: "demo-s1", ask: true }, { id: "demo-s2" }] });
  deps.sceneDeps.ask = (interaction) => new Promise((resolve, reject) => {
    // Like a real widget: rejects when the scene is left.
    deps.currentSignal.addEventListener("abort", () => reject(Object.assign(new Error("left"), { name: "AbortError" })), { once: true });
  });
  const playScene = deps.playScene;
  deps.playScene = (scene, sceneDeps) => {
    deps.currentSignal = sceneDeps.signal;
    return playScene(scene, { ...sceneDeps, ask: deps.sceneDeps.ask });
  };
  const player = episodePlayerRun(episode, null, deps);
  await episodeTick();
  assert.deepEqual(log.at(-1), ["beat", "demo-s1", 2], "the scene is waiting on the learner");
  assert.equal(player.command({ type: "following" }), true);
  await player.finished;
  await episodeTick();
  process.off("unhandledRejection", onUnhandled);
  assert.deepEqual(unhandled, []);
  assert.deepEqual(log.filter((entry) => entry[0] === "setup").map((entry) => entry[1]), ["demo-s1", "demo-s2"]);
  assert.deepEqual(log.at(-1), ["end"]);
});

test("following and previous abort the running scene and start the target from setup", async () => {
  const { episode, deps, log } = episodeHarness({ scenes: [{ id: "demo-s1", hang: true }, { id: "demo-s2", hang: true }, { id: "demo-s3", hang: true }] });
  const player = episodePlayerRun(episode, null, deps);
  await episodeTick();
  assert.equal(player.currentSceneId(), "demo-s1");
  player.command({ type: "following" });
  await episodeTick();
  assert.equal(player.currentSceneId(), "demo-s2");
  player.command({ type: "following" });
  await episodeTick();
  player.command({ type: "previous" });
  await episodeTick();
  assert.equal(player.currentSceneId(), "demo-s2");
  player.command({ type: "leave" });
  await player.finished;
  await episodeTick();
  assert.deepEqual(log.filter((entry) => entry[0] === "setup").map((entry) => entry[1]), ["demo-s1", "demo-s2", "demo-s3", "demo-s2"]);
  assert.deepEqual(log.filter((entry) => entry[0] === "leave").map((entry) => entry[1]), ["demo-s1", "demo-s2", "demo-s3", "demo-s2"]);
  assert.ok(log.some((entry) => entry[0] === "left"), "the learner was told the episode was left");
  assert.equal(log.some((entry) => entry[0] === "end"), false);
  assert.equal(log.filter((entry) => entry[0] === "start").length, 4, "nothing started after leaving");
});

test("replay restarts the same scene; goto jumps by id; unknown commands are refused", async () => {
  const { episode, deps, log } = episodeHarness({ scenes: [{ id: "demo-s1", hang: true }, { id: "demo-d1", hang: true }] });
  const player = episodePlayerRun(episode, "demo-d1", deps);
  await episodeTick();
  assert.equal(player.command({ type: "replay" }), true);
  await episodeTick();
  assert.equal(player.command({ type: "goto", sceneId: "demo-s1" }), true);
  await episodeTick();
  assert.equal(player.command({ type: "goto", sceneId: "demo-s9" }), false);
  assert.equal(player.command({ type: "nonsense" }), false);
  player.command({ type: "leave" });
  await player.finished;
  assert.deepEqual(log.filter((entry) => entry[0] === "setup").map((entry) => entry[1]), ["demo-d1", "demo-d1", "demo-s1"]);
});

test("pause and resume go to setPaused; commands after the end are refused", async () => {
  const { episode, deps, log } = episodeHarness();
  const player = episodePlayerRun(episode, null, deps);
  player.command({ type: "pause" });
  player.command({ type: "resume" });
  await player.finished;
  assert.deepEqual(log.filter((entry) => entry[0] === "paused"), [["paused", true], ["paused", false]]);
  assert.equal(player.command({ type: "replay" }), false);
  assert.equal(player.currentSceneId(), null);
});
