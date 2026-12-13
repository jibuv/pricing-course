/**
 * episode_player_pages.test.js — pages (scene.beat), step mode and fast
 * rebuilding of an earlier page, with the real scene player.
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { episodePlayerRun } from "../../../src/application/episode_player.js";
import { playerPlayScene } from "../../../src/application/player.js";

const pagesTick = (n = 1) => new Promise((resolve) => setTimeout(resolve, n));

/** Two scenes of three beats; each beat logs whether it ran fast. */
function pagesHarness({ step = true } = {}) {
  const log = [];
  const pages = [];
  const waiting = [];
  const root = { firstChild: null, removeChild() {} };
  const scene = (id) => ({
    id, title: id, kind: "film", setup: () => log.push(["setup", id]),
    beats: [0, 1, 2].map((n) => ({ caption: `${id} ${n}`, run: async (ctx) => { log.push(["beat", id, n, ctx.fast()]); } })),
  });
  const episode = { id: "demo", scenes: [scene("demo-s1"), scene("demo-s2")] };
  const abortable = (signal) => new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, 1);
    signal.addEventListener("abort", () => { clearTimeout(timer); reject(Object.assign(new Error("left"), { name: "AbortError" })); }, { once: true });
  });
  const deps = {
    root,
    wait: (ms, signal) => abortable(signal),
    dissolve: (ms, signal) => abortable(signal),
    setPaused: () => {},
    onSceneStart: () => {},
    onEpisodeEnd: () => log.push(["end"]),
    stepMode: () => step,
    onPage: (scene, beat) => pages.push(`${scene + 1}.${beat + 1}`),
    onWaiting: (value) => waiting.push(value),
    playScene: playerPlayScene,
    sceneDeps: {
      showCaption: () => {}, isPaused: () => false, auto: false, reducedMotion: false,
      createContext: (made) => ({ root, signal: made.signal, ask: made.ask, fast: made.isFast }),
      ask: () => Promise.resolve("ok"),
    },
  };
  return { episode, deps, log, pages, waiting };
}

test("in step mode each page waits; next moves one page and on into the following scene", async () => {
  const { episode, deps, pages, log } = pagesHarness();
  const player = episodePlayerRun(episode, null, deps);
  await pagesTick(20);
  assert.deepEqual(pages, ["1.1"], "the first page waits for the learner");
  for (let n = 0; n < 3; n += 1) {
    player.command({ type: "nextPage" });
    await pagesTick(20);
  }
  assert.deepEqual(pages, ["1.1", "1.2", "1.3", "2.1"]);
  assert.equal(log.filter((entry) => entry[0] === "setup" && entry[1] === "demo-s1").length, 1, "moving on needs no rebuild");
  player.command({ type: "leave" });
  await player.finished;
});

test("previous rebuilds the earlier page, replaying the beats before it fast", async () => {
  const { episode, deps, pages, log } = pagesHarness();
  const player = episodePlayerRun(episode, null, deps);
  await pagesTick(20);
  player.command({ type: "nextPage" });
  await pagesTick(20);
  player.command({ type: "nextPage" });
  await pagesTick(20);
  log.length = 0;
  player.command({ type: "previousPage" });
  await pagesTick(20);
  assert.equal(pages.at(-1), "1.2");
  assert.deepEqual(log, [["setup", "demo-s1"], ["beat", "demo-s1", 0, true], ["beat", "demo-s1", 1, false]]);
  assert.deepEqual(player.currentPage(), { index: 0, beat: 1 });
  player.command({ type: "leave" });
  await player.finished;
});

test("previous on a scene's first page goes to the end of the scene before", async () => {
  const { episode, deps, pages } = pagesHarness();
  const player = episodePlayerRun(episode, "demo-s2", deps);
  await pagesTick(20);
  player.command({ type: "previousPage" });
  await pagesTick(20);
  assert.deepEqual(pages, ["2.1", "1.3"]);
  player.command({ type: "leave" });
  await player.finished;
});

test("a burst of presses moves once per press", async () => {
  const { episode, deps, pages } = pagesHarness();
  const player = episodePlayerRun(episode, null, deps);
  await pagesTick(20);
  player.command({ type: "previousPage" });
  player.command({ type: "nextPage" });
  player.command({ type: "nextPage" });
  player.command({ type: "nextPage" });
  await pagesTick(30);
  // From 1.1: previous stays on 1.1 (there is nothing before it), then three steps on.
  assert.equal(pages.at(-1), "2.1");
  player.command({ type: "leave" });
  await player.finished;
});

test("without step mode the film plays on by itself to the end", async () => {
  const { episode, deps, pages, log, waiting } = pagesHarness({ step: false });
  const player = episodePlayerRun(episode, null, deps);
  await player.finished;
  assert.deepEqual(pages, ["1.1", "1.2", "1.3", "2.1", "2.2", "2.3"]);
  assert.deepEqual(log.at(-1), ["end"]);
  assert.deepEqual(waiting, []);
});
