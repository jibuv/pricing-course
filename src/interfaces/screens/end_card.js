/**
 * end_card.js — the last frame of an episode, drawn on the stage in its
 * background colour: "End of file N", the episode title, and three paper tabs
 * the learner can take: the finale, the cheat sheet, or back to the shelf.
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";

const endCardTabs = [
  { id: "quiz", label: "Take the finale" },
  { id: "sheet", label: "Cheat sheet" },
  { id: "shelf", label: "Back to the shelf" },
];

/**
 * Draw the end card.
 *
 * @param {Object} options
 * @param {SVGGElement} options.layer The scene layer, emptied first.
 * @param {Object} options.episode `{ number, title, background }`.
 * @param {(id: "quiz"|"sheet"|"shelf") => void} options.onChoose A tab was taken.
 * @param {{signal: AbortSignal, reducedMotion: boolean}} options.env
 * @param {Function} options.animate Animate one node and resolve when it ends.
 * @returns {{arrive: () => Promise<void>}} The card's entrance.
 */
export function endCardRender(options) {
  const { layer, episode, onChoose, env, animate } = options;
  svgClear(layer);
  const card = svgEl("g", { class: "end-card" }, layer);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, style: `fill:${episode.background}` }, card);
  const heading = svgText(episode.kicker ? `End of ${episode.kicker}` : `End of episode ${episode.number}`, { class: "end-card-heading", x: 800, y: 300, "text-anchor": "middle" }, card);
  const title = svgText(episode.title, { class: "end-card-title", x: 800, y: 380, "text-anchor": "middle" }, card);

  const width = 380;
  const height = 120;
  const gap = 40;
  const left = (1600 - (width * 3 + gap * 2)) / 2;
  const tabs = endCardTabs.map((tab, index) => {
    const placed = svgEl("g", {
      class: "end-card-tab", transform: `translate(${left + index * (width + gap)} 520)`,
      tabindex: "0", role: "button", "aria-label": tab.label,
    }, card);
    const lift = svgEl("g", { class: "end-card-lift" }, placed);
    svgEl("rect", { class: "end-card-tab-shadow", x: 6, y: 10, width, height, rx: 18 }, lift);
    svgEl("rect", { class: "end-card-tab-plate", x: 0, y: 0, width, height, rx: 18 }, lift);
    svgText(tab.label, { class: "end-card-tab-label", x: width / 2, y: height / 2 + 12, "text-anchor": "middle" }, lift);
    const choose = (event) => {
      if (event) event.preventDefault();
      onChoose(tab.id);
    };
    placed.addEventListener("click", choose);
    placed.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") choose(event);
    });
    return lift;
  });

  return {
    /** Let the card fade up and the tabs rise into place. @returns {Promise<void>} */
    arrive() {
      const rising = tabs.map((lift, index) => animate(lift, [
        { transform: "translateY(30px)", opacity: 0 }, { transform: "translateY(0px)", opacity: 1 },
      ], { duration: 420, delay: 160 + index * 90, easing: "ease-out" }, env));
      return Promise.all([
        animate(heading, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 }, env),
        animate(title, [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 120 }, env),
        ...rising,
      ]).then(() => {});
    },
  };
}
