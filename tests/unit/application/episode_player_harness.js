/**
 * episode_player_harness.js — the fake scenes, the fake deps and the harness the
 * episode player tests share. Plain fakes only: no browser, no real timers
 * except a single-tick wait.
 */

import { playerPlayScene } from "../../../src/application/player.js";

export const episodeTick = () => new Promise((resolve) => setTimeout(resolve, 0));

/**
 * A fake scene. With `hang`, its second beat never finishes until aborted.
 *
 * @param {string} id Scene id.
 * @param {Array} log Where to record.
 * @param {Object} [options] `{ hang, ask }`.
 * @returns {Object} A scene.
 */
export function episodeFakeScene(id, log, options = {}) {
  return {
    id, title: id, kind: options.kind || "film",
    setup() { log.push(["setup", id]); },
    beats: [
      { caption: `${id} first`, run: async () => { log.push(["beat", id, 1]); } },
      {
        caption: `${id} second`,
        run: async (ctx) => {
          log.push(["beat", id, 2]);
          if (options.ask) await ctx.ask({ type: "choice", prompt: "Choose", answer: "a" });
          if (options.hang) await new Promise((unused, reject) => {
            ctx.signal.addEventListener("abort", () => reject(Object.assign(new Error("left"), { name: "AbortError" })), { once: true });
          });
        },
      },
    ],
  };
}

/**
 * The harness: real AbortControllers, a root that counts removals, a log.
 *
 * @param {Object} [options] `{ scenes: [{id, hang, ask}], realPlayer }`.
 * @returns {Object} `{ episode, deps, log, waits, dissolves, run }`.
 */
export function episodeHarness(options = {}) {
  const log = [];
  const waits = [];
  const dissolves = [];
  const root = { firstChild: null, removeChild() { this.firstChild = null; log.push(["clear"]); } };
  const specs = options.scenes || [{ id: "demo-s1" }, { id: "demo-s2" }, { id: "demo-d1" }];
  const episode = { id: "demo", scenes: specs.map((spec) => episodeFakeScene(spec.id, log, spec)) };
  let paused = false;
  const deps = {
    root,
    wait: async (ms, signal) => {
      waits.push(ms);
      if (signal.aborted) throw Object.assign(new Error("left"), { name: "AbortError" });
    },
    dissolve: async (ms, signal, half) => {
      dissolves.push([ms, half]);
      if (signal.aborted) throw Object.assign(new Error("left"), { name: "AbortError" });
    },
    setPaused: (value) => { paused = value; log.push(["paused", value]); },
    onSceneStart: (id, index, total) => log.push(["start", id, index, total]),
    onSceneEnter: (scene) => log.push(["enter", scene.id, scene.kind]),
    onSceneLeave: (scene) => log.push(["leave", scene.id]),
    onEpisodeEnd: () => log.push(["end"]),
    onLeave: () => log.push(["left"]),
    sceneDeps: {
      showCaption: () => {}, isPaused: () => paused, auto: false, reducedMotion: false,
      wait: async (ms) => { waits.push(ms); },
      createContext: (made) => ({ root, signal: made.signal, ask: made.ask }),
      ask: () => new Promise(() => {}),
    },
  };
  if (options.realPlayer) {
    deps.playScene = playerPlayScene;
    deps.sceneDeps.wait = async (ms) => {
      waits.push(ms);
      await episodeTick();
    };
    deps.sceneDeps.createContext = (made) => ({
      root, signal: made.signal, reducedMotion: false, ask: made.ask,
    });
  } else {
    // A stand-in that runs the beats and honours the signal, like the real one.
    deps.playScene = async (scene, sceneDeps) => {
      if (sceneDeps.signal.aborted) throw Object.assign(new Error("left"), { name: "AbortError" });
      const ctx = deps.sceneDeps.createContext({ signal: sceneDeps.signal, ask: sceneDeps.ask });
      scene.setup(ctx);
      for (const beat of scene.beats) {
        await beat.run(ctx);
        await sceneDeps.wait(2500);
      }
      if (sceneDeps.endHold !== false) await sceneDeps.wait(3000);
    };
  }
  return { episode, deps, log, waits, dissolves, root };
}
