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

/** [number, id, title, background, accent]; the backgrounds match styles/worlds.css. */
const courseEpisodeRows = [
  [1, "ep01", "What insurance pricing is", "#16365C", "#FFC23D"],
  [2, "ep02", "Data and exposure", "#2B2F4A", "#7FC8FF"],
  [3, "ep03", "The probability you need", "#3B1F4A", "#FF8FB1"],
  [4, "ep04", "From regression to GLM", "#0F4A3C", "#3DDBB5"],
  [5, "ep05", "Fitting by maximum likelihood", "#4A2A12", "#FFC23D"],
  [6, "ep06", "The frequency model", "#12424F", "#FF7A59"],
  [7, "ep07", "Severity and large losses", "#3A2340", "#FFB03B"],
  [8, "ep08", "Splitting the claim", "#2F3A1E", "#C8F25A"],
  [9, "ep09", "Goodness of fit", "#1E2B44", "#7FE7FF"],
  [10, "ep10", "Diagnostics", "#422020", "#FFC23D"],
  [11, "ep11", "Better rating factors", "#1C3D35", "#B79CFF"],
  [12, "ep12", "Thin data: bodily injury", "#4A3A1A", "#FFD27F"],
  [13, "ep13", "Pure premium and Tweedie", "#2A1E4A", "#3DDBB5"],
  [14, "ep14", "From model to tariff", "#13404A", "#FFC23D"],
  [15, "ep15", "Impact and regulation", "#33283F", "#7FC8FF"],
  [16, "ep16", "Beyond GLMs", "#102A3A", "#7FE7FF"],
  [17, "ep17", "Traps and failures", "#3A1414", "#FF4F6D"],
];

/** Episodes that have been built and can be played. */
export const courseBuiltIds = ["ep01", "ep02", "ep03", "ep04", "ep05", "ep06", "ep07", "ep08", "ep09", "ep10", "ep11", "ep12", "ep13", "ep14", "ep15", "ep16", "ep17"];

/** @type {Episode[]} */
export const courseEpisodes = courseEpisodeRows.map(([number, id, title, colour, accent]) => (
  { number, id, title, colour, accent, text: "#FBF1DC", available: courseBuiltIds.includes(id), height: 460 }
));
