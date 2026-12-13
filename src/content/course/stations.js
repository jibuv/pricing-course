/**
 * stations.js — the journey map: Rohan's quote travels a winding road with one
 * station per episode. Data only, in stage units (1600 × 900). Every label sits
 * above its station; the legend runs in one row at y = 730, above the signs.
 */

const R1 = 280;
const R2 = 460;
const R3 = 640;

/** The lines, each a polyline through stage points, in drawing order. Tones: main, factory, critics, engine, outer, repair. */
export const mapLines = [
  { id: "foundations", name: "Foundations", tone: "main", points: [[150, R1], [410, R1], [670, R1], [930, R1]] },
  { id: "glm", name: "The GLM", tone: "engine", points: [[670, R1], [930, R1], [1190, R1]] },
  { id: "modelling", name: "Modelling", tone: "factory", points: [[1190, R1], [1450, R1], [1575, R1 + 45], [1575, R2 - 45], [1450, R2], [1190, R2]] },
  { id: "checking", name: "Checking", tone: "critics", points: [[1190, R2], [930, R2], [670, R2]] },
  { id: "factors", name: "Better factors", tone: "outer", points: [[670, R2], [410, R2], [150, R2]] },
  { id: "price", name: "From model to price", tone: "main", points: [[150, R2], [150, R2 + 90], [410, R3], [670, R3], [930, R3]] },
  { id: "beyond", name: "Beyond", tone: "repair", points: [[930, R3], [1190, R3], [1450, R3]] },
];

/** The legend under the map: [tone, what that line means]. */
export const mapLegend = [
  ["main", "foundations, pricing"],
  ["engine", "the GLM"],
  ["factory", "modelling"],
  ["critics", "checking"],
  ["outer", "better factors"],
  ["repair", "beyond and traps"],
];

/**
 * Stations by episode number: x, y, the place's name, its line, and which side
 * its label goes ("above", "below", "left", "right").
 */
export const mapStations = {
  1: { x: 150, y: R1, name: "The Quote Desk", line: "main", side: "above" },
  2: { x: 410, y: R1, name: "The Records Room", line: "main", side: "above" },
  3: { x: 670, y: R1, name: "The Dice Hall", line: "main", side: "above" },
  4: { x: 930, y: R1, name: "The Translator", line: "engine", side: "above" },
  5: { x: 1190, y: R1, name: "The Balance Scales", line: "engine", side: "above" },
  6: { x: 1450, y: R1, name: "Frequency Street", line: "factory", side: "above" },
  7: { x: 1450, y: R2, name: "The Severity Garage", line: "factory", side: "above" },
  8: { x: 1190, y: R2, name: "The Salvage Yard", line: "factory", side: "above" },
  9: { x: 930, y: R2, name: "The Test Track", line: "critics", side: "above" },
  10: { x: 670, y: R2, name: "The Inspection Bay", line: "critics", side: "above" },
  11: { x: 410, y: R2, name: "The Tuning Shop", line: "outer", side: "above" },
  12: { x: 150, y: R2, name: "The Desert Crossing", line: "outer", side: "above" },
  13: { x: 410, y: R3, name: "The Mixing Room", line: "main", side: "above" },
  14: { x: 670, y: R3, name: "The Price Tag Office", line: "main", side: "above" },
  15: { x: 930, y: R3, name: "The Regulator's Gate", line: "main", side: "above" },
  16: { x: 1190, y: R3, name: "The Research Lab", line: "repair", side: "above" },
  17: { x: 1450, y: R3, name: "The Crash Museum", line: "repair", side: "above" },
};
