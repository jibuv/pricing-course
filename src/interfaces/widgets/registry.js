/**
 * registry.js — the one door every interaction goes through. `widgetAsk`
 * dispatches on `interaction.type` and returns the promise of the learner's
 * result; a type no widget knows rejects at once rather than hanging the film.
 */

import { dragToSlotAsk } from "./drag_to_slot.js";
import { sliderAsk } from "./slider.js";
import { dialAsk } from "./dial.js";
import { markerAsk } from "./marker.js";
import { choiceAsk } from "./choice.js";
import { vectorAsk } from "./vector.js";

/** Widget type to the function that draws and answers it. */
const widgetRegistry = {
  drag: dragToSlotAsk,
  slider: sliderAsk,
  dial: dialAsk,
  marker: markerAsk,
  choice: choiceAsk,
  vector: vectorAsk,
};

/**
 * Hand an interaction to its widget.
 *
 * @param {Object} interaction The interaction a scene asked for; `type` names the widget.
 * @param {Object} deps `{ svg, animate, env: { signal, reducedMotion }, hint, auto, onActive }`.
 * @returns {Promise<*>} The learner's result; rejects with an abort error when the scene is left.
 */
export function widgetAsk(interaction, deps) {
  const widget = widgetRegistry[interaction.type];
  if (!widget) return Promise.reject(new Error(`no widget for interaction type "${interaction.type}"`));
  return widget(interaction, deps);
}
