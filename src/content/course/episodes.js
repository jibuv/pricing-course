/**
 * episodes.js — the course's episodes, in order: number, id, title, the colour
 * of its world and a bright accent, and whether it can be opened yet. The
 * journey map places them (stations.js); the catalogue holds the playable ones.
 *
 * To add an episode: add a row here, a station in stations.js, its folder in
 * src/content/epNN/, register it in catalogue.js and list its id in courseBuiltIds.
 */

/**
 * @typedef {Object} Episode
 * @property {number} number Counted from 1.
 * @property {string} id e.g. `"ep02"`.
 * @property {string} title The episode's title.
 * @property {string} colour Its colour world's background.
 * @property {string} accent A bright detail colour in that world.
 * @property {string} text Text colour on its background.
 * @property {boolean} available False until the episode is built.
 * @property {number} height Kept for the old shelf (unused by the map).
 */

/** [number, id, title, background, accent]. Placeholders: replace with your own. */
const courseEpisodeRows = [
  [1, "demo", "The engine demo", "#1B2F6B", "#7FC8FF"],
  [2, "ep02", "Your second episode", "#0F4A3C", "#FF7A59"],
  [3, "ep03", "Your third episode", "#5A1748", "#FFC23D"],
];

/** Episodes that have been built and can be played. */
export const courseBuiltIds = ["demo"];

/** @type {Episode[]} */
export const courseEpisodes = courseEpisodeRows.map(([number, id, title, colour, accent]) => (
  { number, id, title, colour, accent, text: "#FBF1DC", available: courseBuiltIds.includes(id), height: 460 }
));
