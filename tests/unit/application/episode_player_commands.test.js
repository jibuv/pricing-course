/**
 * episode_player_commands.test.js — rapid command sequences against the episode
 * player, with the real scene player and the real motion helpers. Scenes start
 * movements they never await, as scene code does; leaving a scene must end them
 * quietly. Every sequence ends with a check that no promise was left unhandled.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { episodePlayerRun } from "../../../src/application/episode_player.js";
import { playerPlayScene } from "../../../src/application/player.js";
import { motionAnimate, motionWait } from "../../../src/interfaces/stage/motion.js";

const commandsTick = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms));

/** A node whose animations end only when cancelled, as a real element's would. */
function commandsNode() {
  return {
    animate() {
      let reject = () => {};
      const finished = new Promise((unused, rej) => { reject = rej; });
      return {
        finished,
        pause() {},
        play() {},
        cancel() { reject(Object.assign(new Error("cancelled"), { name: "AbortError" })); },
      };
    },
  };
}

/**
 * A scene whose first beat starts a long movement without awaiting it, then
 * waits for the reading time; its second beat is a long wait.
 *
 * @param {string} id
 * @param {Array} log
 * @returns {Object}
 */
function commandsScene(id, log) {
  return {
    id, title: id, kind: "film",
    setup() { log.push(["setup", id]); },
    beats: [
      {
        caption: `${id} one`,
        run: async (ctx) => {
          ctx.animate(commandsNode(), [{ opacity: 0 }, { opacity: 1 }], { duration: 60000 });
          ctx.animate(commandsNode(), [{ opacity: 0 }, { opacity: 1 }], { duration: 60000, iterations: Infinity });
          await ctx.wait(60000);
        },
      },
      { caption: `${id} two`, run: async (ctx) => { await ctx.wait(60000); } },
    ],
  };
}

/**
 * The harness: the real scene player, real motion helpers, a root that
 * records its clears, and a list of unhandled rejections.
 *
 * @param {string[]} ids Scene ids in order.
 * @returns {Object} `{ episode, deps, log, unhandled, stop }`.
 */
function commandsHarness(ids) {
  const log = [];
  const unhandled = [];
  const onUnhandled = (error) => unhandled.push(error);
  process.on("unhandledRejection", onUnhandled);
  const root = { firstChild: null, removeChild() { log.push(["clear"]); } };
  const episode = { id: "demo", scenes: ids.map((id) => commandsScene(id, log)) };
  let paused = false;
  const deps = {
    root,
    wait: (ms, signal) => motionWait(ms, { signal }),
    dissolve: (ms, signal) => motionAnimate(commandsNode(), [{ opacity: 1 }, { opacity: 0 }], { duration: ms }, { signal }),
    setPaused: (value) => { paused = value; log.push(["paused", value]); },
    onSceneStart: (id) => log.push(["start", id]),
    onSceneLeave: (scene) => log.push(["leave", scene.id]),
    onEpisodeEnd: () => log.push(["end"]),
    onLeave: () => log.push(["left"]),
    playScene: playerPlayScene,
    sceneDeps: {
      showCaption: () => {},
      isPaused: () => paused,
      auto: false,
      reducedMotion: false,
      wait: (ms) => motionWait(ms, {}),
      createContext: (made) => ({
        root,
        signal: made.signal,
        reducedMotion: false,
        ask: made.ask,
        animate: (node, keyframes, options) => motionAnimate(node, keyframes, options, { signal: made.signal }),
        wait: (ms) => motionWait(ms, { signal: made.signal, isPaused: () => paused }),
      }),
      // Like a real widget: it ends when the scene's own signal aborts.
      ask: (interaction, signal) => new Promise((unused, reject) => {
        signal.addEventListener("abort", () => reject(Object.assign(new Error("left"), { name: "AbortError" })), { once: true });
      }),
    },
  };
  return { episode, deps, log, unhandled, stop: () => process.off("unhandledRejection", onUnhandled) };
}

test("a rapid burst of following and previous steps leaves no unhandled rejection", async () => {
  const { episode, deps, log, unhandled, stop } = commandsHarness(["demo-s1", "demo-s2", "demo-s3", "demo-s4"]);
  try {
    const player = episodePlayerRun(episode, null, deps);
    await commandsTick(5);
    for (let step = 0; step < 6; step += 1) {
      player.command({ type: "following" });
      await commandsTick(1);
    }
    player.command({ type: "previous" });
    player.command({ type: "previous" });
    player.command({ type: "following" });
    await commandsTick(20);
    player.command({ type: "leave" });
    await player.finished;
    await commandsTick(30);
    assert.deepEqual(unhandled, []);
    assert.equal(player.currentSceneId(), "demo-s3");
    assert.ok(log.some((entry) => entry[0] === "left"), "the learner was told the episode was left");
    assert.equal(log.some((entry) => entry[0] === "end"), false);
  } finally {
    stop();
  }
});

test("a burst that mixes replay, goto and pause with steps leaves no unhandled rejection", async () => {
  const { episode, deps, log, unhandled, stop } = commandsHarness(["demo-s1", "demo-s2", "demo-s3"]);
  try {
    const player = episodePlayerRun(episode, null, deps);
    await commandsTick(5);
    player.command({ type: "following" });
    player.command({ type: "replay" });
    player.command({ type: "goto", sceneId: "demo-s3" });
    player.command({ type: "pause" });
    player.command({ type: "previous" });
    player.command({ type: "resume" });
    player.command({ type: "goto", sceneId: "demo-s2" });
    player.command({ type: "replay" });
    await commandsTick(20);
    player.command({ type: "leave" });
    await player.finished;
    await commandsTick(30);
    assert.deepEqual(unhandled, []);
    assert.equal(player.currentSceneId(), "demo-s2");
    const setups = log.filter((entry) => entry[0] === "start").map((entry) => entry[1]);
    assert.equal(setups.at(-1), "demo-s2");
  } finally {
    stop();
  }
});

test("commands sent during the dissolve between scenes are taken without a rejection", async () => {
  const { episode, deps, unhandled, stop } = commandsHarness(["demo-s1", "demo-s2"]);
  try {
    const player = episodePlayerRun(episode, null, deps);
    await commandsTick(5);
    // Leave the first scene's wait at once, then send commands while the dissolve runs.
    player.command({ type: "following" });
    await commandsTick(1);
    player.command({ type: "following" });
    player.command({ type: "previous" });
    await commandsTick(10);
    player.command({ type: "leave" });
    await player.finished;
    await commandsTick(30);
    assert.deepEqual(unhandled, []);
  } finally {
    stop();
  }
});

test("a scene waiting on an interaction is left by a step command, and the next scene starts", async () => {
  const { episode, deps, log, unhandled, stop } = commandsHarness(["demo-s1", "demo-s2"]);
  try {
    // The first scene's only beat is an open interaction, as a drag is.
    episode.scenes[0].beats = [{ caption: "Place it.", run: async (ctx) => { await ctx.ask({ type: "drag" }); } }];
    const player = episodePlayerRun(episode, null, deps);
    await commandsTick(20);
    assert.equal(player.currentSceneId(), "demo-s1", "the learner is still on the interaction");
    assert.equal(player.command({ type: "following" }), true);
    await commandsTick(20);
    assert.equal(player.currentSceneId(), "demo-s2", "following ended the open interaction");
    player.command({ type: "leave" });
    await player.finished;
    await commandsTick(30);
    assert.deepEqual(unhandled, []);
  } finally {
    stop();
  }
});
