/**
 * route.test.js — the hash is the course's only navigation state, so reading and
 * writing it is the whole of `src/domain/route.js`.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  routeParse, routeShelf, routePlay, routeQuiz, routeSheet, routeWidgets,
  routeGlossary, routeResults, routeReview, routeLab, routeForum, routeGuide,
} from "../../../src/domain/route.js";

test("no hash at all is the shelf", () => {
  assert.deepEqual(routeParse(""), { view: "shelf", auto: false });
  assert.deepEqual(routeParse(undefined), { view: "shelf", auto: false });
  assert.deepEqual(routeParse("#"), { view: "shelf", auto: false });
});

test("`#shelf` is the shelf", () => {
  assert.deepEqual(routeParse("#shelf"), { view: "shelf", auto: false });
});

test("`#play=demo-s1` opens a scene of its episode", () => {
  assert.deepEqual(routeParse("#play=demo-s1"), {
    view: "play", episodeId: "demo", sceneId: "demo-s1", auto: false,
  });
  assert.deepEqual(routeParse("#play=demo-d1"), {
    view: "play", episodeId: "demo", sceneId: "demo-d1", auto: false,
  });
  assert.deepEqual(routeParse("#play=demo-s0"), {
    view: "play", episodeId: "demo", sceneId: "demo-s0", auto: false,
  });
});

test("`#play=demo` opens the episode, with no scene named", () => {
  assert.deepEqual(routeParse("#play=demo"), { view: "play", episodeId: "demo", auto: false });
  assert.deepEqual(routeParse("#play=m15&auto=1"), { view: "play", episodeId: "m15", auto: true });
});

test("`#quiz=demo` and `#sheet=demo` name an episode", () => {
  assert.deepEqual(routeParse("#quiz=demo"), { view: "quiz", episodeId: "demo", auto: false });
  assert.deepEqual(routeParse("#sheet=demo&auto=1"), { view: "sheet", episodeId: "demo", auto: true });
  assert.deepEqual(routeParse("#quiz="), { view: "shelf", auto: false });
  assert.deepEqual(routeParse("#sheet=demo-s1"), { view: "shelf", auto: false });
});

test("`#widgets` is the developer's bench", () => {
  assert.deepEqual(routeParse("#widgets"), { view: "widgets", auto: false });
  assert.deepEqual(routeParse("#widgets&auto=1"), { view: "widgets", auto: true });
  assert.equal(routeWidgets(), "#widgets");
});

test("`&auto=1` asks for the film to answer for the learner", () => {
  assert.deepEqual(routeParse("#play=demo-s1&auto=1"), {
    view: "play", episodeId: "demo", sceneId: "demo-s1", auto: true,
  });
});

test("auto on its own is still recognised", () => {
  assert.deepEqual(routeParse("#auto=1"), { view: "shelf", auto: true });
});

test("a play with no scene id falls back to the shelf", () => {
  assert.deepEqual(routeParse("#play="), { view: "shelf", auto: false });
  assert.deepEqual(routeParse("#play=  "), { view: "shelf", auto: false });
});

test("anything unrecognised falls back to the shelf", () => {
  assert.deepEqual(routeParse("#nonsense"), { view: "shelf", auto: false });
  assert.deepEqual(routeParse("#play=Whatever"), { view: "shelf", auto: false });
  assert.deepEqual(routeParse("#play=Demo-s1"), { view: "shelf", auto: false });
  assert.deepEqual(routeParse("#play=demo-s"), { view: "shelf", auto: false });
  assert.deepEqual(routeParse("#play=demo-x"), { view: "shelf", auto: false });
  assert.deepEqual(routeParse("play=demo-s1"), {
    view: "play", episodeId: "demo", sceneId: "demo-s1", auto: false,
  });
});

test("the hash the router writes is the hash it reads back", () => {
  assert.equal(routeShelf(), "#shelf");
  assert.deepEqual(routeParse(routeShelf()), { view: "shelf", auto: false });

  const play = routePlay("demo-s1");
  assert.equal(play, "#play=demo-s1");
  assert.deepEqual(routeParse(play), { view: "play", episodeId: "demo", sceneId: "demo-s1", auto: false });

  const auto = routePlay("demo-s1", true);
  assert.equal(auto, "#play=demo-s1&auto=1");
  assert.deepEqual(routeParse(auto), { view: "play", episodeId: "demo", sceneId: "demo-s1", auto: true });

  assert.equal(routePlay("demo"), "#play=demo");
  assert.deepEqual(routeParse(routePlay("demo")), { view: "play", episodeId: "demo", auto: false });

  assert.equal(routeQuiz("demo"), "#quiz=demo");
  assert.deepEqual(routeParse(routeQuiz("demo", true)), { view: "quiz", episodeId: "demo", auto: true });
  assert.equal(routeSheet("demo"), "#sheet=demo");
  assert.deepEqual(routeParse(routeSheet("demo")), { view: "sheet", episodeId: "demo", auto: false });
});

test("`&auto=wrong` answers for the learner, wrongly", () => {
  assert.deepEqual(routeParse("#quiz=demo&auto=wrong"), {
    view: "quiz", episodeId: "demo", auto: true, autoWrong: true,
  });
  assert.deepEqual(routeParse("#play=demo&auto=wrong"), {
    view: "play", episodeId: "demo", auto: true, autoWrong: true,
  });
  assert.equal(routeParse("#quiz=demo&auto=1").autoWrong, undefined);
  assert.equal(routeParse("#quiz=demo").autoWrong, undefined);
});

test("the places off the map have their own views", () => {
  for (const view of ["results", "review", "lab", "forum", "glossary"]) {
    assert.deepEqual(routeParse(`#${view}`), { view, auto: false });
  }
});

test("the glossary carries its search, encoded both ways", () => {
  assert.equal(routeGlossary("KV cache"), "#glossary&q=KV%20cache");
  assert.deepEqual(routeParse(routeGlossary("KV cache")), { view: "glossary", query: "KV cache", auto: false });
  assert.equal(routeParse("#glossary&q=%E0%A4%A").query, "%E0%A4%A");
});

test("a guide names its id; a bad id falls back to the shelf", () => {
  assert.deepEqual(routeParse(routeGuide("guide1")), { view: "guide", guideId: "guide1", auto: false });
  assert.equal(routeParse("#guide=Bad Id").view, "shelf");
  assert.equal(routeResults(), "#results");
  assert.equal(routeReview(), "#review");
  assert.equal(routeLab(), "#lab");
  assert.equal(routeForum(), "#forum");
});
