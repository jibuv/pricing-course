/**
 * widget_bench_specs.js — what the developer's bench asks for: one interaction
 * of every widget type, on the episode 1 background. Data only; nothing here
 * draws. Each entry's `make` is handed the group that widget draws into, which
 * the bench has already put on the stage.
 *
 * Geometry is in stage units on the 1600 x 900 drawing and kept above y = 780:
 * the caption layer owns the bottom 130 units. Nothing overlaps: the slider
 * across the top left, the free slider under it, the two dials top right, the
 * marker across the middle left, the choice tabs middle right, the sorting
 * tray along the bottom.
 */

/**
 * Where each widget's label and live readout sit, in stage units. A label sits
 * clear of its widget's own drawing: above the sliders, left of the dials,
 * above the marker and the tabs, above the tokens.
 */
export const benchPositions = {
  slider: [120, 150],
  free: [120, 340],
  dial: [780, 200],
  target: [1160, 400],
  marker: [120, 500],
  choice: [860, 430],
  drag: [120, 670],
};

/** How far to the right of a label its readout is drawn. */
export const benchReadoutOffset = 220;

/**
 * The interactions on the bench.
 *
 * @returns {Array<{type: string, label: string, make: (group: SVGGElement) => Object}>}
 *   One entry per widget; `make` is given the group that widget draws into.
 */
export function benchInteractions() {
  return [
    {
      type: "slider", label: "Slider",
      make: (group) => ({
        type: "slider", root: group, x1: 120, x2: 640, y: 250, min: 0, max: 100, step: 5, value: 50,
        stops: [{ value: 0, label: "none" }, { value: 50, label: "half" }, { value: 100, label: "all" }],
        format: (value) => `${value}%`, until: (value, visited) => visited.size >= 3, answer: 100,
      }),
    },
    {
      type: "free", label: "Free slider",
      make: (group) => ({
        type: "slider", root: group, x1: 120, x2: 640, y: 445, min: 0, max: 12, step: 1, value: 6,
        format: (value) => `${value} months`, until: (value, visited) => visited.has(0) && visited.has(12),
        answer: 12,
      }),
    },
    {
      type: "dial", label: "Dial",
      make: (group) => ({
        type: "dial", root: group, cx: 1060, cy: 225, r: 110, min: 0, max: 8, step: 0.5, value: 3,
        format: (value) => `${value.toFixed(1)}%`, until: (value, visited) => visited.has(0) && visited.has(8),
        answer: 8,
      }),
    },
    {
      type: "target", label: "Dial (target)",
      make: (group) => ({
        type: "dial", root: group, cx: 1440, cy: 225, r: 110, min: 0, max: 8, step: 0.5, value: 3,
        format: (value) => `${value.toFixed(1)}%`, target: 4, tolerance: 0.5, answer: 4,
      }),
    },
    {
      type: "marker", label: "Marker",
      make: (group) => ({
        type: "marker", root: group, y: 590, answer: "jul",
        format: (id) => ({ mar: "Start", jul: "Middle", nov: "End" })[id],
        stops: [
          { id: "mar", x: 160, label: "Start" },
          { id: "jul", x: 400, label: "Middle" },
          { id: "nov", x: 640, label: "End" },
        ],
      }),
    },
    {
      type: "choice", label: "Choice",
      make: (group) => ({
        type: "choice", root: group, answer: "b",
        options: [
          { id: "a", label: "Option A", x: 860, y: 450, width: 300, height: 90 },
          { id: "b", label: "Option B", x: 1200, y: 450, width: 300, height: 90 },
        ],
      }),
    },
    {
      type: "drag", label: "Drag (sorting)",
      make: (group) => ({
        type: "drag", root: group, multi: true, answer: { "t-5": "first", "t-3": "second", "t-2": "third" },
        items: [
          { id: "t-5", label: "5", x: 200, y: 730, width: 110, height: 54 },
          { id: "t-3", label: "3", x: 340, y: 730, width: 110, height: 54 },
          { id: "t-2", label: "2", x: 480, y: 730, width: 110, height: 54 },
        ],
        targets: [
          { id: "first", label: "First", colour: "var(--colour-ember)", x: 860, y: 590, width: 640, height: 60 },
          { id: "second", label: "Second", colour: "var(--colour-plum)", x: 860, y: 655, width: 640, height: 60 },
          { id: "third", label: "Third", colour: "var(--colour-lime-gold)", x: 860, y: 720, width: 640, height: 60 },
        ],
        pairs: { "t-5": "first", "t-3": "second", "t-2": "third" },
      }),
    },
  ];
}
