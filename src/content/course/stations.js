/**
 * stations.js — the journey map: where each episode's station sits, its name
 * in the story, which line it is on, and how the lines run. Data only, in
 * stage units (1600 × 900). Keep artwork above y = 640 (the legend, the signs
 * and the export buttons sit below). Placeholders: design your own map.
 */

/** The lines, each a polyline through stage points, in drawing order. Tones: main, factory, critics, engine, outer, repair. */
export const mapLines = [
  { id: "main", name: "The main line", tone: "main", points: [[200, 300], [1200, 300]] },
];

/** The legend under the map: [tone, what that line means]. */
export const mapLegend = [
  ["main", "the main journey"],
];

/**
 * Stations by episode number: x, y, the place's name, its line, and which side
 * its label goes ("above", "below", "left", "right").
 */
export const mapStations = {
  1: { x: 200, y: 300, name: "The First Stop", line: "main", side: "above" },
  2: { x: 700, y: 300, name: "The Second Stop", line: "main", side: "above" },
  3: { x: 1200, y: 300, name: "The Third Stop", line: "main", side: "above" },
};
