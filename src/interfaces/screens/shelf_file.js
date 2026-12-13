/**
 * shelf_file.js — one episode file on the shelf, and the way it behaves.
 *
 * The file lives in a group translated to its place on the plank, so every
 * drawing inside is relative to the spine's bottom-left corner and the only
 * transform that ever animates is the inner lift group. The spine's art is
 * drawn by `shelf_spine.js`.
 */

import { svgEl } from "../stage/svg.js";
import { shelfSpineDraw } from "./shelf_spine.js";
import { shelfMarksDraw, shelfHoverLine } from "./shelf_marks.js";

const shelfPlankY = 760;

/**
 * Create one file on the shelf.
 *
 * @param {Object} episode The episode this file stands for.
 * @param {number} x Left edge of the spine, in stage units.
 * @param {SVGGElement} row The row of files.
 * @param {Object} hooks
 * @param {(line: string|null) => void} hooks.onHover Show or clear the line above the row.
 * @param {(episode: Object) => void} hooks.onOpen A released file was chosen.
 * @param {{signal: AbortSignal, reducedMotion: boolean}} hooks.env Motion environment.
 * @param {Function} hooks.animate Animate one node and resolve when it ends.
 * @param {Object} [hooks.progress] The saved record, for the spine's marks.
 * @param {string[]} [hooks.sceneIds] The episode's scene ids, for the hover line.
 * @returns {{node: SVGGElement, lift: SVGGElement, arrive: (index: number) => Promise<void>, taken: () => Promise<void>}}
 *   The file, and the two movements the shelf plays on it.
 */
export function shelfFileCreate(episode, x, row, hooks) {
  const node = svgEl("g", {
    class: "shelf-file",
    transform: `translate(${x} ${shelfPlankY})`,
    tabindex: "0",
    role: "button",
    "data-available": episode.available ? "true" : "false",
    "aria-label": `Episode ${episode.number}: ${episode.title}. ` +
      (episode.available ? "Available." : "Not yet released."),
  }, row);

  svgEl("ellipse", {
    class: "shelf-file-shadow", cx: 44, cy: 0, rx: 42, ry: 7,
  }, node);

  const lift = svgEl("g", { class: "shelf-file-lift" }, node);
  shelfSpineDraw(episode, lift);
  shelfMarksDraw(episode, hooks.progress || null, lift);

  // An available file rises out of the row; a sealed one barely stirs.
  const rise = episode.available ? -22 : -6;
  const line = shelfHoverLine(episode, hooks.progress || null, hooks.sceneIds || []);

  const enter = () => {
    lift.classList.add("shelf-file-hover");
    lift.style.transform = `translateY(${rise}px)`;
    hooks.onHover(line);
  };
  const leave = () => {
    lift.classList.remove("shelf-file-hover");
    lift.style.transform = "";
    hooks.onHover(null);
  };
  node.addEventListener("pointerenter", enter);
  node.addEventListener("pointerleave", leave);
  node.addEventListener("focus", enter);
  node.addEventListener("blur", leave);

  const choose = (event) => {
    if (event) event.preventDefault();
    if (!episode.available) return;
    hooks.onOpen(episode);
  };
  node.addEventListener("click", choose);
  node.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") choose(event);
  });

  return {
    episode,
    node,
    lift,
    /**
     * Rise into place from below the plank on arrival.
     *
     * @param {number} index Position in the row, for the stagger.
     * @returns {Promise<void>}
     */
    arrive(index) {
      return hooks.animate(lift, [
        { transform: `translateY(${episode.height + 24}px)`, opacity: 0 },
        { transform: "translateY(0px)", opacity: 1 },
      ], {
        duration: 420,
        delay: index * 40,
        easing: "cubic-bezier(0.16, 0.84, 0.34, 1)",
      }, hooks.env);
    },
    /**
     * Slide the file up and out of the row when it is taken down.
     *
     * @returns {Promise<void>}
     */
    taken() {
      if (document.activeElement === node) node.blur();
      return hooks.animate(lift, [
        { transform: "translateY(0px)", opacity: 1 },
        { transform: "translateY(-360px) rotate(-4deg)", opacity: 0 },
      ], { duration: 500, easing: "cubic-bezier(0.5, 0, 0.75, 0.3)" }, hooks.env);
    },
  };
}
