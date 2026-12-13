/**
 * route.js — the URL hash is the only navigation state the course keeps.
 *
 * Pure: it reads and writes strings, never `window`. `#shelf` (or no hash) is
 * the shelf; `#play=demo` opens an episode at the learner's last scene, or its
 * first; `#play=demo-s3` opens one scene; `#quiz=demo` and `#sheet=demo` open the
 * finale and the cheat sheet; `#widgets` is the developer's bench. Off the map:
 * `#glossary` (optionally `&q=term`), `#results`, `#review`, `#lab`, `#forum`
 * and `#guide=<id>`, a lab guide page. Each may
 * carry `&auto=1`, which answers every learner interaction for itself, or
 * `&auto=wrong`, which answers every one of them wrongly.
 */

const routeShelfHash = "#shelf";
// An episode id is a short lower-case word such as `demo` or `episode2`; a
// scene id is its episode id, a hyphen and a letter with a number, e.g. `demo-s1`.
const routeEpisodeIdPattern = /^[a-z][a-z0-9]*$/;
const routeSceneIdPattern = /^[a-z][a-z0-9]*-[a-z][0-9]+$/;

/**
 * @typedef {Object} Route
 * @property {"shelf"|"play"|"quiz"|"sheet"|"widgets"|"glossary"|"results"|"review"|"lab"|"forum"|"guide"} view Which screen to show.
 * @property {string} [episodeId] Episode to open, when the view names one.
 * @property {string} [sceneId] Scene to start at, when the hash names one.
 * @property {string} [query] The glossary's search text, when the hash gives one.
 * @property {string} [guideId] The lab guide to open.
 * @property {boolean} auto True when the film should answer for the learner.
 * @property {boolean} [autoWrong] Present and true only under `&auto=wrong`:
 *   every answer given for the learner is a wrong one.
 */

/**
 * Read a `key=value` part of the hash.
 *
 * @param {string[]} parts The hash split on `&`.
 * @param {string} key e.g. `"play"`.
 * @returns {string|undefined} The trimmed value, or nothing.
 */
function routeValue(parts, key) {
  const part = parts.find((candidate) => candidate.startsWith(`${key}=`));
  if (!part) return undefined;
  const value = part.slice(key.length + 1).trim();
  return value || undefined;
}

/** Decode a hash value, keeping the raw text if it is malformed. @param {string} text @returns {string} */
function routeDecode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

/**
 * Parse a location hash into a route.
 *
 * @param {string} [hash] e.g. `"#play=demo-s1&auto=1"`.
 * @returns {Route} The route; anything unrecognised falls back to the shelf.
 */
export function routeParse(hash) {
  const raw = typeof hash === "string" ? hash.replace(/^#/, "") : "";
  const parts = raw.split("&").filter(Boolean);
  const autoWrong = parts.includes("auto=wrong");
  const auto = parts.includes("auto=1") || autoWrong;
  // The wrong-answer mode is only carried when it is on, so ordinary routes
  // keep exactly the shape they have always had.
  const flags = autoWrong ? { auto, autoWrong: true } : { auto };
  const shelf = { view: "shelf", ...flags };
  if (parts.includes("widgets")) return { view: "widgets", ...flags };
  if (parts.includes("glossary")) {
    const query = routeValue(parts, "q");
    return query ? { view: "glossary", query: routeDecode(query), ...flags } : { view: "glossary", ...flags };
  }
  for (const view of ["results", "review", "lab", "forum"]) if (parts.includes(view)) return { view, ...flags };
  const guide = routeValue(parts, "guide");
  if (guide) return routeEpisodeIdPattern.test(guide) ? { view: "guide", guideId: guide, ...flags } : shelf;
  const play = routeValue(parts, "play");
  if (play) {
    if (routeEpisodeIdPattern.test(play)) return { view: "play", episodeId: play, ...flags };
    if (routeSceneIdPattern.test(play)) {
      return { view: "play", episodeId: play.slice(0, play.lastIndexOf("-")), sceneId: play, ...flags };
    }
    return shelf;
  }
  for (const view of ["quiz", "sheet"]) {
    const id = routeValue(parts, view);
    if (id) return routeEpisodeIdPattern.test(id) ? { view, episodeId: id, ...flags } : shelf;
  }
  return shelf;
}

/**
 * The hash for the shelf.
 *
 * @returns {string} `"#shelf"`.
 */
export function routeShelf() {
  return routeShelfHash;
}

/**
 * The hash that plays an episode or one of its scenes.
 *
 * @param {string} target Episode id (`"demo"`) or scene id (`"demo-s1"`).
 * @param {boolean} [auto] Answer the learner's interactions automatically.
 * @returns {string} e.g. `"#play=demo-s1&auto=1"`.
 */
export function routePlay(target, auto = false) {
  return auto ? `#play=${target}&auto=1` : `#play=${target}`;
}

/**
 * The hash that opens an episode's finale quiz.
 *
 * @param {string} episodeId e.g. `"demo"`.
 * @param {boolean} [auto] Answer for the learner.
 * @returns {string} e.g. `"#quiz=demo"`.
 */
export function routeQuiz(episodeId, auto = false) {
  return auto ? `#quiz=${episodeId}&auto=1` : `#quiz=${episodeId}`;
}

/**
 * The hash that opens an episode's cheat sheet.
 *
 * @param {string} episodeId e.g. `"demo"`.
 * @param {boolean} [auto] Answer for the learner.
 * @returns {string} e.g. `"#sheet=demo"`.
 */
export function routeSheet(episodeId, auto = false) {
  return auto ? `#sheet=${episodeId}&auto=1` : `#sheet=${episodeId}`;
}

/**
 * The hash of the developer's widget bench. Not linked from anywhere.
 *
 * @returns {string} `"#widgets"`.
 */
export function routeWidgets() {
  return "#widgets";
}

/**
 * The glossary, optionally opened at a search.
 *
 * @param {string} [query] Text to search for.
 * @returns {string} e.g. `"#glossary"` or `"#glossary&q=KV%20cache"`.
 */
export function routeGlossary(query) {
  return query ? `#glossary&q=${encodeURIComponent(query)}` : "#glossary";
}

/** @returns {string} `"#results"`: scores and weak topics. */
export function routeResults() {
  return "#results";
}

/** @returns {string} `"#review"`: a sitting of the questions that are due again. */
export function routeReview() {
  return "#review";
}

/** @returns {string} `"#lab"`: practice. */
export function routeLab() {
  return "#lab";
}

/** @returns {string} `"#forum"`: the case bank and the capstone. */
export function routeForum() {
  return "#forum";
}

/**
 * One lab guide page.
 *
 * @param {string} guideId e.g. `"guide1"`.
 * @returns {string} e.g. `"#guide=guide1"`.
 */
export function routeGuide(guideId) {
  return `#guide=${guideId}`;
}
