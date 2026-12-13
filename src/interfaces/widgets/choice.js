/**
 * choice.js — two to four large paper tabs on the stage. The learner picks
 * one; the ask resolves with its id. Nothing is marked right or wrong here:
 * the scene plays the consequence. Under `auto` the tab named by
 * `interaction.answer` is pressed.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { widgetBegin, widgetFocusRing, widgetActive, widgetAutoDelayMs } from "./widget_base.js";

/**
 * Draw the tabs and wait for a choice.
 *
 * @param {Object} interaction `{ root, options: [{id, label, x, y, width, height}], answer, prompt }`.
 * @param {Object} deps `{ svg, animate, env, auto, onActive }`.
 * @returns {Promise<string>} The chosen option's id.
 */
export function choiceAsk(interaction, deps) {
  return widgetBegin(interaction, deps, ({ resolve, on, aborted, later }) => {
    const group = svgEl("g", { class: "widget-choice" }, interaction.root);
    const tabs = interaction.options.map((option) => {
      const tab = svgEl("g", {
        class: "widget-choice-tab", transform: `translate(${option.x} ${option.y})`,
        tabindex: "0", role: "button", "aria-label": option.label,
      }, group);
      const lift = svgEl("g", { class: "widget-choice-lift" }, tab);
      widgetFocusRing(tab, lift, { x: 0, y: 0, width: option.width, height: option.height, rx: 18 }, on);
      svgEl("rect", { class: "widget-choice-shadow", x: 6, y: 10, width: option.width, height: option.height, rx: 18 }, lift);
      svgEl("rect", { class: "widget-choice-plate", x: 0, y: 0, width: option.width, height: option.height, rx: 18 }, lift);
      svgText(option.label, {
        class: "widget-choice-label", x: option.width / 2, y: option.height / 2 + 12, "text-anchor": "middle",
      }, lift);
      return { option, tab, lift };
    });

    /**
     * Press a tab: it lifts, the others dim, and the ask resolves.
     *
     * @param {Object} chosen The tab handle.
     * @returns {Promise<void>}
     */
    const choose = async (chosen) => {
      if (aborted()) return;
      for (const candidate of tabs) {
        candidate.tab.setAttribute("tabindex", "-1");
        candidate.tab.classList.toggle("widget-choice-chosen", candidate === chosen);
        candidate.tab.classList.toggle("widget-choice-other", candidate !== chosen);
      }
      await deps.animate(chosen.lift, [
        { transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1.02)" },
      ], { duration: 320, easing: "ease-out" }, deps.env);
      resolve(chosen.option.id);
    };

    for (const candidate of tabs) {
      on(candidate.tab, "click", () => choose(candidate));
      on(candidate.tab, "keydown", (event) => {
        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          event.stopPropagation();
          choose(candidate);
          return;
        }
        const direction = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1
          : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
        if (!direction) return;
        event.preventDefault();
        event.stopPropagation();
        const index = (tabs.indexOf(candidate) + direction + tabs.length) % tabs.length;
        tabs[index].tab.focus();
      });
      on(candidate.tab, "pointerenter", () => candidate.tab.classList.add("widget-choice-hover"));
      on(candidate.tab, "pointerleave", () => candidate.tab.classList.remove("widget-choice-hover"));
      on(candidate.tab, "focus", () => widgetActive(deps, true));
      on(candidate.tab, "blur", () => widgetActive(deps, false));
    }

    if (deps.auto) {
      return later(widgetAutoDelayMs).then(() => {
        const answer = tabs.find((candidate) => candidate.option.id === interaction.answer) || tabs[0];
        return choose(answer);
      });
    }
    return undefined;
  });
}
