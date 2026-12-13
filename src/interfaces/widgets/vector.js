/**
 * vector.js — a vector the learner can edit: one vertical bar per number, in
 * its dimension's colour, on a track with a zero line. Drag a bar, or focus it
 * and press Up / Down (one step) or Page Up / Page Down (five steps). A "Done"
 * plate ends the ask; it resolves with the values. Under `auto` the bars move
 * to `interaction.answer` (or stay put) and Done is pressed.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { vectorSnap } from "../../domain/vector_math.js";
import { widgetBegin, widgetPointerDrag, widgetFocusRing, widgetActive, widgetAutoDelayMs } from "./widget_base.js";

/**
 * Ask for a vector.
 *
 * @param {Object} interaction `{ root, x, y, values, labels, tones, min?, max?, step?, height?, gap?,
 *   barWidth?, onChange?, doneLabel?, answer? }`. `x, y` is the bottom-left of the first track.
 * @param {Object} deps `{ svg, animate, env, auto, onActive }`.
 * @returns {Promise<number[]>} The values when Done is pressed.
 */
export function vectorAsk(interaction, deps) {
  return widgetBegin(interaction, deps, ({ resolve, on, aborted, later }) => {
    const min = interaction.min ?? -1;
    const max = interaction.max ?? 1;
    const step = interaction.step ?? 0.1;
    const height = interaction.height ?? 300;
    const gap = interaction.gap ?? 110;
    const barWidth = interaction.barWidth ?? 56;
    const values = interaction.values.slice();
    const toY = (value) => interaction.y - ((value - min) / (max - min)) * height;
    const fromY = (y) => min + ((interaction.y - y) / height) * (max - min);
    const zeroY = toY(0);
    const group = svgEl("g", { class: "widget-vector" }, interaction.root);

    const bars = values.map((value, index) => {
      const left = interaction.x + index * gap;
      const node = svgEl("g", {
        class: "widget-vector-bar", tabindex: "0", role: "slider",
        "aria-label": interaction.labels[index], "aria-valuemin": min, "aria-valuemax": max,
      }, group);
      widgetFocusRing(node, node, { x: left - 10, y: interaction.y - height - 10, width: barWidth + 20, height: height + 20, rx: 12 }, on);
      svgEl("rect", { class: "widget-vector-track", x: left, y: interaction.y - height, width: barWidth, height, rx: 10 }, node);
      svgEl("line", { class: "widget-vector-zero", x1: left - 6, y1: zeroY, x2: left + barWidth + 6, y2: zeroY }, node);
      const fill = svgEl("rect", {
        class: "widget-vector-fill", x: left + 6, width: barWidth - 12, rx: 6,
        style: `fill: var(--tone-${interaction.tones[index]})`,
      }, node);
      const readout = svgText("", { class: "widget-vector-value", x: left + barWidth / 2, "text-anchor": "middle" }, node);
      svgText(interaction.labels[index], {
        class: "widget-vector-label", x: left + barWidth / 2, y: interaction.y + 34, "text-anchor": "middle",
        style: `fill: var(--tone-${interaction.tones[index]})`,
      }, node);
      return { node, fill, readout, index };
    });

    const draw = (bar) => {
      const value = values[bar.index];
      const top = Math.min(zeroY, toY(value));
      bar.fill.setAttribute("y", top);
      bar.fill.setAttribute("height", Math.max(2, Math.abs(toY(value) - zeroY)));
      bar.readout.setAttribute("y", Math.min(top, zeroY) - 14);
      bar.readout.textContent = value.toFixed(1);
      bar.node.setAttribute("aria-valuenow", value);
    };
    const set = (bar, raw) => {
      const value = vectorSnap(raw, min, max, step);
      if (value === values[bar.index]) return;
      values[bar.index] = value;
      draw(bar);
      if (interaction.onChange) interaction.onChange(values.slice());
    };
    bars.forEach(draw);

    for (const bar of bars) {
      widgetPointerDrag(bar.node, deps.svg, () => ({ x: 0, y: toY(values[bar.index]) }),
        (point) => set(bar, fromY(point.y)), () => {}, on);
      on(bar.node, "keydown", (event) => {
        const moves = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 };
        if (!(event.key in moves)) return;
        event.preventDefault();
        event.stopPropagation();
        set(bar, values[bar.index] + moves[event.key] * step);
      });
      on(bar.node, "focus", () => widgetActive(deps, true));
      on(bar.node, "blur", () => widgetActive(deps, false));
    }

    const doneX = interaction.x + values.length * gap + 20;
    const done = svgEl("g", { class: "widget-choice-tab widget-vector-done", tabindex: "0", role: "button" }, group);
    widgetFocusRing(done, done, { x: doneX, y: zeroY - 36, width: 150, height: 72, rx: 18 }, on);
    svgEl("rect", { class: "widget-choice-plate", x: doneX, y: zeroY - 36, width: 150, height: 72, rx: 18 }, done);
    svgText(interaction.doneLabel || "Done", { class: "widget-choice-label", x: doneX + 75, y: zeroY + 10, "text-anchor": "middle" }, done);
    const finish = () => {
      if (aborted()) return;
      done.setAttribute("tabindex", "-1");
      resolve(values.slice());
    };
    on(done, "click", finish);
    on(done, "keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        event.stopPropagation();
        finish();
      }
    });

    if (deps.auto) {
      return later(widgetAutoDelayMs).then(() => {
        (interaction.answer || values).forEach((value, index) => set(bars[index], value));
        return later(widgetAutoDelayMs).then(finish);
      });
    }
    return undefined;
  });
}
