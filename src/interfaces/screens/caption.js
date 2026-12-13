/**
 * caption.js — the subtitle layer: HTML over the stage, lower third, left
 * aligned, two lines at most, on a soft dark gradient that fades out upwards.
 *
 * Text changes with a short cross-fade, and a scene can replace the caption
 * with a one-line hint that goes back to the caption afterwards.
 */

const captionFadeMs = 220;

/**
 * Build the caption overlay inside the stage's HTML layer stack.
 *
 * @param {HTMLElement} layers The element captions and controls live in.
 * @returns {{setCaption: (text: string) => void, hint: (text: string, ms: number) => void, clear: () => void, node: HTMLElement}}
 *   The overlay's controls.
 */
export function captionCreate(layers) {
  const node = document.createElement("div");
  node.className = "caption caption-hidden";
  node.setAttribute("role", "status");
  node.setAttribute("aria-live", "polite");

  const line = document.createElement("span");
  line.className = "caption-line";
  node.appendChild(line);
  layers.appendChild(node);

  let shown = "";
  let shownHint = false;
  let lastCaption = "";
  let hintText = "";
  let hintTimer = 0;
  let fadeTimer = 0;

  /**
   * Write `text` into the line, fading out first so the change is a cross-fade.
   *
   * @param {string} text The line to show; empty takes the layer off screen.
   * @param {boolean} [isHint] True for a hint, which is set in a warmer voice.
   * @returns {void}
   */
  const write = (text, isHint = false) => {
    if (text === shown && isHint === shownHint) return;
    shown = text;
    shownHint = isHint;
    node.classList.toggle("caption-hint", isHint);
    clearTimeout(fadeTimer);
    if (text === "") {
      node.classList.remove("caption-in");
      node.classList.add("caption-hidden");
      line.textContent = "";
      return;
    }
    // Cross-fade: the line on screen fades out, the new one replaces it while
    // nothing is visible, and that fades back in.
    const visible = node.classList.contains("caption-in");
    node.classList.remove("caption-hidden");
    node.classList.remove("caption-in");
    fadeTimer = setTimeout(() => {
      line.textContent = text;
      node.classList.add("caption-in");
    }, visible ? captionFadeMs : 0);
  };

  return {
    node,
    /**
     * Show a beat's caption. A hint in progress wins until its time is up.
     *
     * @param {string} text The caption.
     * @returns {void}
     */
    setCaption(text) {
      lastCaption = text;
      if (hintText) return;
      write(text);
    },
    /**
     * Replace the caption with a one-line hint, then put the caption back.
     *
     * @param {string} text The hint.
     * @param {number} ms How long the hint stays.
     * @returns {void}
     */
    hint(text, ms) {
      hintText = text;
      clearTimeout(hintTimer);
      write(text, true);
      hintTimer = setTimeout(() => {
        hintText = "";
        write(lastCaption, false);
      }, ms);
    },
    /**
     * Clear the layer.
     *
     * @returns {void}
     */
    clear() {
      clearTimeout(hintTimer);
      clearTimeout(fadeTimer);
      hintText = "";
      lastCaption = "";
      shown = "";
      shownHint = false;
      line.textContent = "";
      node.classList.remove("caption-hint");
      node.classList.remove("caption-in");
      node.classList.add("caption-hidden");
    },
  };
}
