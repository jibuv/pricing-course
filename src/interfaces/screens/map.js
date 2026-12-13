/**
 * map.js — the home screen: the journey map. Lines of light with a station per
 * episode; a token rests on the line at the last station visited. Choosing
 * a station zooms into it. Same contract as the old shelf (shelf.js):
 * `{ arrive, takeDown, badFile, teardown }`, so main_shelf.js can swap them.
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";
import { mapSignsDraw } from "./map_signs.js";
import { mapStationDraw } from "./map_station.js";
import { shelfActionsDraw } from "./shelf_actions.js";
import { shelfHoverLine } from "./shelf_marks.js";
import { progressGet } from "../../domain/progress.js";
import { mapLines, mapStations, mapLegend } from "../../content/course/stations.js";
import { courseTitle, courseSubtitle } from "../../content/course/course_info.js";

/**
 * The station the prompt rests at: the highest-numbered one with progress, or
 * the first open one.
 *
 * @returns {Object} An episode.
 */
function mapRestingEpisode(episodes, progress) {
  const visited = episodes.filter((e) => e.available && progress && progressGet(progress, e.id).state !== "notStarted");
  return visited.length ? visited[visited.length - 1] : episodes.find((e) => e.available) || episodes[0];
}

/**
 * Draw the map.
 *
 * @param {Object} options `{ layer, episodes, env, animate, progress, sceneIdsOf, onChoose, onExport, onImport }`.
 * @returns {{arrive: function(): Promise<void>, takeDown: function(Object): Promise<void>, badFile: function(): void, teardown: function(): void}}
 */
export function mapRender(options) {
  const { layer, episodes, env, animate, onChoose } = options;
  const progress = options.progress || null;
  const sceneIdsOf = options.sceneIdsOf || (() => []);
  svgClear(layer);
  const room = svgEl("g", { class: "shelf map" }, layer);
  svgEl("rect", { class: "map-sky", x: 0, y: 0, width: 1600, height: 900 }, room);
  svgText(courseTitle, { class: "map-heading", x: 80, y: 96 }, room);
  svgText(courseSubtitle, { class: "map-subheading", x: 80, y: 138 }, room);
  const hoverLine = svgText("", { class: "map-hover", x: 1544, y: 60, "text-anchor": "end" }, room);

  const tracks = mapLines.map((line) => svgEl("polyline", {
    class: `map-track map-track-${line.tone}`, points: line.points.map((p) => p.join(",")).join(" "), pathLength: 1,
  }, room));
  const layerStations = svgEl("g", { class: "map-stations" }, room);
  const stations = episodes.map((episode) => mapStationDraw(episode, mapStations[episode.number], layerStations, progress, {
    onOpen: (chosen) => onChoose(chosen),
    onHover: (hovered) => {
      hoverLine.textContent = hovered ? shelfHoverLine(hovered, progress, sceneIdsOf(hovered.id)).replace("not yet released", "not yet open") : "";
    },
  }));

  const resting = mapStations[mapRestingEpisode(episodes, progress).number];
  const token = svgEl("g", { class: "map-token", transform: `translate(${resting.x - 52} ${resting.y})` }, room);
  svgEl("rect", { x: -20, y: -9, width: 40, height: 18, rx: 9 }, token);

  const legend = svgEl("g", { class: "map-legend" }, room);
  mapLegend.forEach(([tone, text], i) => {
    const x = 80 + i * 250;  // one row along the bottom, above the signs
    svgEl("line", { class: `map-track map-track-${tone}`, x1: x, y1: 740, x2: x + 36, y2: 740 }, legend);
    svgText(text, { class: "map-legend-text", x: x + 48, y: 747 }, legend);
  });
  mapSignsDraw(room, options.onPlace || (() => {}), (line) => { hoverLine.textContent = line; });
  const actions = shelfActionsDraw({ room, onExport: options.onExport || (() => {}), onImport: options.onImport || (() => {}) });

  return {
    badFile() { actions.badFile(); },
    async arrive() {
      await Promise.all(tracks.map((track, i) => animate(track, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { duration: 900, delay: i * 120, easing: "ease-in-out", fill: "backwards" }, env)));
      await Promise.all(stations.map((station, i) => animate(station.node, [{ opacity: 0 }, { opacity: 1 }],
        { duration: 300, delay: i * 30, fill: "backwards" }, env)));
    },
    async takeDown(episode) {
      const at = mapStations[episode.number];
      room.style.transformOrigin = `${at.x}px ${at.y}px`;
      await animate(token, [{ transform: `translate(${resting.x - 52}px, ${resting.y}px)` }, { transform: `translate(${at.x}px, ${at.y}px)` }],
        { duration: 700, easing: "ease-in-out", fill: "forwards" }, env);
      await animate(room, [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(2.6)", opacity: 0 }],
        { duration: 800, easing: "ease-in", fill: "forwards" }, env);
    },
    teardown() { svgClear(layer); },
  };
}
