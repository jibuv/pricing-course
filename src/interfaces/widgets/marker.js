/**
 * marker.js — a marker the learner drags along a track and drops on a stop.
 * It snaps to the nearest stop; a small "Set" pill appears above it, and the
 * ask resolves with the stop's id when the pill is pressed or Enter is. Left
 * and Right step between stops for the keyboard. Under `auto` it goes to
 * `interaction.answer`.
 */

import { svgEl, svgText, svgLocalPoint } from "../stage/svg.js";
import { widgetNearestStopByX, widgetClamp } from "../../domain/widget_math.js";
import { widgetBegin, widgetPointerDrag, widgetFocusRing, widgetActive, widgetAutoDelayMs } from "./widget_base.js";

const markerTrackPad = 40;

/**
 * Draw the track, its labelled stops and the marker, and drive them.
 *
 * @param {Object} interaction `{ root, y, stops: [{id, x, label}], value, answer, prompt }`.
 * @param {Object} deps `{ svg, animate, env, auto, onActive }`.
 * @returns {Promise<string>} The chosen stop's id.
 */
export function markerAsk(interaction, deps) {
  return widgetBegin(interaction, deps, ({ resolve, on, aborted, later }) => {
    const { root, y, stops } = interaction;
    const group = svgEl("g", { class: "widget-marker" }, root);
    const left = Math.min(...stops.map((stop) => stop.x)) - markerTrackPad;
    const right = Math.max(...stops.map((stop) => stop.x)) + markerTrackPad;
    svgEl("line", { class: "widget-track", x1: left, y1: y, x2: right, y2: y }, group);
    for (const stop of stops) {
      svgEl("line", { class: "widget-stop-tick", x1: stop.x, y1: y - 14, x2: stop.x, y2: y + 14 }, group);
      svgText(stop.label, { class: "widget-stop-label", x: stop.x, y: y + 50, "text-anchor": "middle" }, group);
    }

    const marker = svgEl("g", {
      class: "widget-marker-pin", tabindex: "0", role: "slider",
      "aria-label": interaction.prompt || "Move the marker to a stop, then press Set",
      "aria-valuemin": 0, "aria-valuemax": stops.length - 1,
    }, group);
    widgetFocusRing(marker, marker, { x: -26, y: -64, width: 52, height: 76, rx: 12 }, on);
    svgEl("path", { class: "widget-marker-body", d: "M0 0L-20 -30A24 24 0 1 1 20 -30Z" }, marker);
    svgEl("circle", { class: "widget-marker-dot", cx: 0, cy: -44, r: 7 }, marker);

    const pill = svgEl("g", {
      class: "widget-set-pill", tabindex: "0", role: "button", "aria-label": "Set the marker here",
    }, marker);
    svgEl("rect", { class: "widget-set-plate", x: -44, y: -126, width: 88, height: 44, rx: 22 }, pill);
    svgText("Set", { class: "widget-set-text", x: 0, y: -96, "text-anchor": "middle" }, pill);

    const initial = stops.find((stop) => stop.id === interaction.value) || stops[0];
    let current = initial;
    let dropped = false;

    const place = (x) => marker.setAttribute("transform", `translate(${x} ${y})`);
    // The live value: the id of the stop the marker is over, announced when it changes.
    let announced = null;
    const announce = (stop) => {
      if (stop === announced) return;
      announced = stop;
      if (interaction.onChange) interaction.onChange(stop.id);
    };
    const snap = (stop, showPill) => {
      current = stop;
      announce(stop);
      place(stop.x);
      dropped = showPill;
      pill.classList.toggle("widget-set-visible", showPill);
      pill.setAttribute("tabindex", showPill ? "0" : "-1");
      marker.setAttribute("aria-valuenow", stops.indexOf(stop));
      marker.setAttribute("aria-valuetext", stop.label);
    };
    snap(initial, false);

    const confirm = () => {
      if (!dropped || aborted()) return;
      pill.classList.add("widget-set-done");
      resolve(current.id);
    };
    const stepTo = (direction) => {
      const index = widgetClamp(stops.indexOf(current) + direction, 0, stops.length - 1);
      snap(stops[index], true);
    };

    widgetPointerDrag(marker, deps.svg, () => ({ x: current.x, y }), (point) => {
      place(widgetClamp(point.x, left, right));
      pill.classList.remove("widget-set-visible");
    }, (point) => {
      snap(widgetNearestStopByX(point.x, stops), true);
      widgetActive(deps, false);
    }, on);
    /* While the learner drags, the live value follows the nearest stop. */
    on(marker, "pointermove", (event) => {
      if (!event.buttons) return;
      announce(widgetNearestStopByX(svgLocalPoint(deps.svg, event.clientX, event.clientY).x, stops));
    });
    on(marker, "pointerdown", () => { dropped = false; widgetActive(deps, true); });
    on(pill, "pointerdown", (event) => { event.stopPropagation(); event.preventDefault(); });
    on(pill, "click", (event) => { event.stopPropagation(); confirm(); });
    on(pill, "keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
      event.preventDefault();
      event.stopPropagation();
      confirm();
    });
    on(marker, "keydown", (event) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        event.stopPropagation();
        if (dropped) confirm();
        else snap(current, true);
        return;
      }
      const direction = event.key === "ArrowLeft" || event.key === "ArrowDown" ? -1
        : event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : 0;
      if (!direction) return;
      event.preventDefault();
      event.stopPropagation();
      stepTo(direction);
    });
    on(marker, "focus", () => widgetActive(deps, true));
    on(marker, "blur", () => widgetActive(deps, false));

    if (deps.auto) {
      return later(widgetAutoDelayMs).then(() => {
        const answer = stops.find((stop) => stop.id === interaction.answer) || stops[0];
        return deps.animate(marker, [
          { transform: `translate(${current.x}px, ${y}px)` },
          { transform: `translate(${answer.x}px, ${y}px)` },
        ], { duration: 420, easing: "ease-in-out" }, deps.env).then(() => {
          snap(answer, true);
          return later(300);
        }).then(confirm);
      });
    }
    return undefined;
  });
}
