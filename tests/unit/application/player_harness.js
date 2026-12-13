/**
 * player_harness.js — the fake root, the fake scene and the harness the player
 * tests share. Plain fake objects only: no browser, no timers of the scene's own.
 */

import { playerPlayScene } from "../../../src/application/player.js";
import { sceneContextCreate } from "../../../src/application/scene_context.js";

/**
 * A stand-in for the scene's `<g>`: the player empties it before `setup`.
 *
 * @param {number} [children] How many children it starts with.
 * @returns {Object} A node-like object that records what was removed.
 */
export function fakeRoot(children = 0) {
  const root = { removed: 0 };
  root.firstChild = children ? {} : null;
  root.removeChild = () => {
    root.removed += 1;
    root.firstChild = null;
    return root;
  };
  return root;
}

/**
 * The harness a player test drives: a fake signal, the log of everything the
 * player asked for, and the dependencies `playerPlayScene` takes.
 *
 * @param {Object} [options]
 * @param {boolean} [options.auto] Answer every interaction for the learner.
 * @param {boolean} [options.paused] Start paused.
 * @returns {Object} `{ deps, log, abort, waits, scene }`.
 */
export function harness(options = {}) {
  const log = [];
  const waits = [];
  const signal = {
    aborted: false,
    abort() {
      this.aborted = true;
    },
  };
  const root = fakeRoot(3);
  // The context the player hands a scene: its `ask` is the one the player
  // passes in, so a test can see the difference between a widget and an answer.
  const ctx = { root, signal, reducedMotion: Boolean(options.reducedMotion) };

  const deps = {
    root,
    signal,
    reducedMotion: Boolean(options.reducedMotion),
    auto: Boolean(options.auto),
    paused: Boolean(options.paused),
    wait: async (ms) => {
      waits.push(ms);
      if (signal.aborted) throw Object.assign(new Error("aborted"), { name: "AbortError" });
    },
    showCaption: (text) => log.push(["caption", text]),
    showHint: (text, ms) => log.push(["hint", text, ms]),
    isPaused: () => Boolean(deps.paused),
    createContext: (made) => ({ ...ctx, ask: made.ask }),
    ask: async (interaction) => {
      log.push(["ask", interaction.prompt]);
      return interaction.answer;
    },
    onFinished: () => log.push(["finished"]),
  };

  return { deps, log, waits, ctx, signal, root };
}

/**
 * A three-beat scene that records the order it was run in.
 *
 * @param {Array<string>} log Where to record.
 * @returns {Object} A scene.
 */
export function fakeScene(log) {
  return {
    id: "demo-s1",
    title: "The sale and the unknown cost",
    setup() {
      log.push(["setup"]);
    },
    beats: [
      { caption: "First line.", run: async () => { log.push(["run", 1]); } },
      { caption: "Second line.", run: async () => { log.push(["run", 2]); } },
      { caption: "Third line.", run: async () => { log.push(["run", 3]); } },
    ],
  };
}
