/**
 * quiz_entry.js — the figure entry: an HTML input laid over the stage in the
 * episode's own look (transparent, paper, an amber underline, tabular
 * numerals), so a figure is typed on the picture rather than in a web form.
 *
 * Only digits, a decimal point, thousands commas and a leading minus (hyphen
 * or "−") can be entered; reading what was typed is `numberEntryParse`'s job.
 */

const quizEntryAllowed = /[0-9.,\-−]/;

/**
 * Lay one figure entry over a rectangle of the stage.
 *
 * @param {Object} options
 * @param {HTMLElement} options.layers The stage's HTML layer stack.
 * @param {{x: number, y: number, width: number, height: number}} options.box
 *   Where the entry sits, in stage units.
 * @param {number} [options.size] Figure size in stage units; 64 by default.
 * @param {string} [options.label] What the entry asks for, for screen readers.
 * @param {AbortSignal} options.signal Removes the entry when the screen is left.
 * @returns {{node: HTMLInputElement, value: () => string,
 *   setValue: (text: string) => void, lock: () => void, focus: () => void,
 *   destroy: () => void}} The entry and its controls.
 */
export function quizEntryCreate(options) {
  const { layers, box, signal } = options;
  const size = options.size || 64;
  const unit = "calc(min(100vw, 177.7778vh) / 1600)";
  const across = "calc((100vw - min(100vw, 177.7778vh)) / 2)";
  const down = "calc((100vh - min(100vh, 56.25vw)) / 2)";

  const node = document.createElement("input");
  node.type = "text";
  node.className = "quiz-entry";
  node.setAttribute("inputmode", "decimal");
  node.setAttribute("autocomplete", "off");
  node.setAttribute("spellcheck", "false");
  node.setAttribute("aria-label", options.label || "Your figure");
  node.style.left = `calc(${across} + ${box.x} * ${unit})`;
  node.style.top = `calc(${down} + ${box.y} * ${unit})`;
  node.style.width = `calc(${box.width} * ${unit})`;
  node.style.height = `calc(${box.height} * ${unit})`;
  node.style.fontSize = `calc(${size} * ${unit})`;
  layers.appendChild(node);

  // Keep only the characters a figure may hold, so letters never reach the box.
  node.addEventListener("beforeinput", (event) => {
    if (event.data && [...event.data].some((ch) => !quizEntryAllowed.test(ch))) {
      event.preventDefault();
    }
  });
  node.addEventListener("input", () => {
    if (lockedValue !== null) { node.value = lockedValue; return; }
    const clean = [...node.value].filter((ch) => quizEntryAllowed.test(ch)).join("");
    if (clean !== node.value) node.value = clean;
  });

  const onAbort = () => node.remove();
  if (signal) {
    if (signal.aborted) node.remove();
    else signal.addEventListener("abort", onAbort, { once: true });
  }

  let lockedValue = null;

  return {
    node,
    /** @returns {string} What the entry holds; frozen once locked. */
    value: () => (lockedValue === null ? node.value : lockedValue),
    /** @param {string} text Put a figure in the entry. @returns {void} */
    setValue: (text) => { node.value = text; },
    /** Freeze the entry: nothing typed can change a locked answer. @returns {void} */
    lock: () => {
      // A locked answer cannot change: the entry stops taking input and the
      // committed figure is kept even if the node's value is set by script.
      lockedValue = node.value;
      node.readOnly = true;
      node.setAttribute("value", lockedValue);
      node.classList.add("quiz-entry-locked");
      node.tabIndex = -1;
    },
    /** Give the entry the keyboard. @returns {void} */
    focus: () => node.focus(),
    /** Take the entry off the stage. @returns {void} */
    destroy: () => {
      if (signal) signal.removeEventListener("abort", onAbort);
      node.remove();
    },
  };
}