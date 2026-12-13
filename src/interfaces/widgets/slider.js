/**
 * slider.js — a horizontal track with a round handle the learner drags, or
 * moves with Left and Right (one step or one stop), Home and End. A value
 * bubble rides above the handle; stops carry labels under the track. The
 * shared range state decides when the ask is answered.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { widgetPositionToValue, widgetValueToPosition, widgetStopValues } from "../../domain/widget_math.js";
import { widgetBegin, widgetPointerDrag, widgetFocusRing, widgetActive } from "./widget_base.js";
import { rangeControlCreate } from "./range_control.js";

const sliderHandleRadius = 22;

/**
 * Draw the track, its stops and the handle, and drive them.
 *
 * @param {Object} interaction `{ root, x1, x2, y, min, max, step, value, stops, format, onChange, until }`.
 * @param {Object} deps `{ svg, animate, env, auto, onActive }`.
 * @returns {Promise<number>} The final value.
 */
export function sliderAsk(interaction, deps) {
  return widgetBegin(interaction, deps, ({ resolve, on, aborted, later }) => {
    const { root, x1, x2, y } = interaction;
    const group = svgEl("g", { class: "widget-slider" }, root);
    svgEl("line", { class: "widget-track", x1, y1: y, x2, y2: y }, group);
    const from = Math.min(x1, x2);
    const to = Math.max(x1, x2);

    const ticks = widgetStopValues(interaction.stops).map((value) => {
      const stop = (interaction.stops || []).find((candidate) =>
        (typeof candidate === "number" ? candidate : candidate.value) === value);
      const label = stop && typeof stop === "object" ? stop.label : "";
      const x = widgetValueToPosition(value, from, to, interaction.min, interaction.max);
      const tick = svgEl("line", { class: "widget-stop-tick", x1: x, y1: y - 12, x2: x, y2: y + 12 }, group);
      if (label) svgText(label, { class: "widget-stop-label", x, y: y + 48, "text-anchor": "middle" }, group);
      return { value, tick };
    });

    const handle = svgEl("g", {
      class: "widget-handle", tabindex: "0", role: "slider",
      "aria-label": interaction.prompt || "Move to a value",
      "aria-valuemin": interaction.min, "aria-valuemax": interaction.max,
    }, group);
    widgetFocusRing(handle, handle, {
      x: -sliderHandleRadius, y: -sliderHandleRadius, width: sliderHandleRadius * 2, height: sliderHandleRadius * 2,
      rx: sliderHandleRadius,
    }, on);
    svgEl("circle", { class: "widget-handle-disc", cx: 0, cy: 0, r: sliderHandleRadius }, handle);
    svgEl("circle", { class: "widget-handle-dot", cx: 0, cy: 0, r: 6 }, handle);
    const bubble = svgEl("g", { class: "widget-bubble" }, handle);
    const plate = svgEl("rect", { class: "widget-bubble-plate", x: -70, y: -84, width: 140, height: 46, rx: 12 }, bubble);
    const bubbleText = svgText("", { class: "widget-bubble-text", x: 0, y: -52, "text-anchor": "middle" }, bubble);

    const place = (value) => {
      const x = widgetValueToPosition(value, from, to, interaction.min, interaction.max);
      handle.setAttribute("transform", `translate(${x} ${y})`);
      handle.setAttribute("aria-valuenow", value);
      bubbleText.textContent = control.text(value);
      // The plate grows to fit its text ("1000 GB/s" is wider than "n = 30").
      let textWidth = bubbleText.textContent.length * 15;
      try {
        if (typeof bubbleText.getComputedTextLength === "function") textWidth = bubbleText.getComputedTextLength() || textWidth;
      } catch {
        // not yet laid out: keep the estimate
      }
      const plateWidth = Math.max(140, Math.ceil(textWidth) + 32);
      plate.setAttribute("x", String(-plateWidth / 2));
      plate.setAttribute("width", String(plateWidth));
      handle.setAttribute("aria-valuetext", control.text(value));
      for (const { value: stop, tick } of ticks) tick.classList.toggle("widget-stop-reached", control.visited.has(stop));
    };
    const control = rangeControlCreate(interaction, { draw: place, resolve, later, aborted });
    place(control.value());

    const moveHandle = (x) => control.set(widgetPositionToValue(x, from, to, interaction.min, interaction.max));
    widgetPointerDrag(handle, deps.svg, () => ({
      x: widgetValueToPosition(control.value(), from, to, interaction.min, interaction.max), y,
    }), (point) => moveHandle(point.x), () => {
      control.release();
      widgetActive(deps, false);
    }, on);
    on(handle, "pointerdown", () => { control.grab(); widgetActive(deps, true); });

    on(handle, "keydown", (event) => {
      const moves = {
        ArrowLeft: () => control.nudge(-1), ArrowDown: () => control.nudge(-1),
        ArrowRight: () => control.nudge(1), ArrowUp: () => control.nudge(1),
        Home: () => control.jump("min"), End: () => control.jump("max"),
        PageDown: () => control.nudge(-1, 10), PageUp: () => control.nudge(1, 10),
      };
      const move = moves[event.key];
      if (!move) return;
      event.preventDefault();
      event.stopPropagation();
      widgetActive(deps, true);
      control.key(move);
      widgetActive(deps, false);
    });
    on(handle, "focus", () => widgetActive(deps, true));
    on(handle, "blur", () => widgetActive(deps, false));

    if (deps.auto) return control.autoTour();
    return undefined;
  });
}
