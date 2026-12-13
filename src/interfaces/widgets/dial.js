/**
 * dial.js — a rotary control sweeping 270 degrees, with tick marks and the
 * value in its centre. The learner turns it by dragging around the centre or
 * with the arrow keys (one step) and Page Up / Page Down (ten). With `target`
 * and `tolerance` the ask resolves on release; otherwise the shared range
 * state's `until` rule applies.
 */

import { svgEl, svgText } from "../stage/svg.js";
import {
  widgetPointBearing, widgetAngleToValue, widgetValueToAngle, widgetDialPoint, widgetDialSweepDeg, widgetDialStartDeg,
} from "../../domain/widget_math.js";
import { widgetBegin, widgetPointerDrag, widgetFocusRing, widgetActive } from "./widget_base.js";
import { rangeControlCreate } from "./range_control.js";

const dialTickCount = 10;

/**
 * The arc of the dial's sweep, from its start bearing to its end.
 *
 * @param {number} cx Centre x.
 * @param {number} cy Centre y.
 * @param {number} r Radius.
 * @returns {string} A path description.
 */
function dialArcPath(cx, cy, r) {
  const start = widgetDialPoint(cx, cy, r, widgetDialStartDeg);
  const end = widgetDialPoint(cx, cy, r, widgetDialStartDeg + widgetDialSweepDeg);
  return `M${start.x} ${start.y}A${r} ${r} 0 1 1 ${end.x} ${end.y}`;
}

/**
 * Draw the dial and drive it.
 *
 * @param {Object} interaction `{ root, cx, cy, r, min, max, step, value, format, onChange, until, target, tolerance }`.
 * @param {Object} deps `{ svg, animate, env, auto, onActive }`.
 * @returns {Promise<number>} The value the learner released on.
 */
export function dialAsk(interaction, deps) {
  return widgetBegin(interaction, deps, ({ resolve, on, aborted, later }) => {
    const { root, cx, cy, r } = interaction;
    const group = svgEl("g", { class: "widget-dial" }, root);
    const face = svgEl("g", {
      class: "widget-dial-face", tabindex: "0", role: "slider",
      "aria-label": interaction.prompt || "Turn to a value",
      "aria-valuemin": interaction.min, "aria-valuemax": interaction.max,
    }, group);
    widgetFocusRing(face, face, { x: cx - r - 14, y: cy - r - 14, width: (r + 14) * 2, height: (r + 14) * 2, rx: r }, on);
    svgEl("circle", { class: "widget-dial-plate", cx, cy, r: r + 10 }, face);
    svgEl("path", { class: "widget-dial-arc", d: dialArcPath(cx, cy, r) }, face);
    for (let index = 0; index <= dialTickCount; index += 1) {
      const bearing = widgetDialStartDeg + (index / dialTickCount) * widgetDialSweepDeg;
      const outer = widgetDialPoint(cx, cy, r, bearing);
      const inner = widgetDialPoint(cx, cy, r - (index % 5 === 0 ? 22 : 12), bearing);
      svgEl("line", { class: "widget-dial-tick", x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y }, face);
    }
    const needle = svgEl("g", { class: "widget-dial-needle" }, face);
    svgEl("line", { class: "widget-dial-pointer", x1: cx, y1: cy - r * 0.42, x2: cx, y2: cy - r + 6 }, needle);
    svgEl("circle", { class: "widget-dial-knob", cx, cy: cy - r + 6, r: 14 }, needle);
    svgEl("circle", { class: "widget-dial-hub", cx, cy, r: 9 }, face);
    const readout = svgText("", { class: "widget-dial-value", x: cx, y: cy + r + 52, "text-anchor": "middle" }, face);  // below the dial, clear of the needle at any value

    const place = (value) => {
      const bearing = widgetValueToAngle(value, interaction.min, interaction.max);
      needle.setAttribute("transform", `rotate(${bearing} ${cx} ${cy})`);
      readout.textContent = control.text(value);
      face.setAttribute("aria-valuenow", value);
      face.setAttribute("aria-valuetext", control.text(value));
    };
    const control = rangeControlCreate(interaction, { draw: place, resolve, later, aborted });
    place(control.value());

    const turnTo = (point) => {
      const bearing = widgetPointBearing(point.x - cx, point.y - cy);
      control.set(widgetAngleToValue(bearing, interaction.min, interaction.max));
    };
    // The whole face is the grab area. The knob is grabbed where it sits, so
    // the dial does not jump under the pointer; the bearing is what counts.
    widgetPointerDrag(face, deps.svg, () =>
      widgetDialPoint(cx, cy, r - 6, widgetValueToAngle(control.value(), interaction.min, interaction.max)),
    (point) => turnTo(point), () => {
      control.release();
      widgetActive(deps, false);
    }, on);
    on(face, "pointerdown", () => { control.grab(); widgetActive(deps, true); });

    on(face, "keydown", (event) => {
      const moves = {
        ArrowLeft: () => control.nudge(-1), ArrowDown: () => control.nudge(-1),
        ArrowRight: () => control.nudge(1), ArrowUp: () => control.nudge(1),
        PageDown: () => control.nudge(-1, 10), PageUp: () => control.nudge(1, 10),
        Home: () => control.jump("min"), End: () => control.jump("max"),
      };
      const move = moves[event.key];
      if (!move) return;
      event.preventDefault();
      event.stopPropagation();
      control.key(move);
    });
    on(face, "focus", () => widgetActive(deps, true));
    on(face, "blur", () => widgetActive(deps, false));

    if (deps.auto) return control.autoTour();
    return undefined;
  });
}
