/**
 * chrome_keys.js — the film's keyboard: Space pauses or resumes, Left and
 * Right step one page back or on, R replays the scene, I opens "More info",
 * Escape closes that panel or else goes to the shelf. A focused
 * control owns Space and Enter; a focused widget owns the arrows it uses.
 * Listeners are registered against a signal so nothing outlives the screen.
 */

/** Keys a widget handles itself when it has focus. */
const chromeWidgetKeys = new Set([
  "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown", "Enter", " ", "Spacebar",
]);

/**
 * True when the event's target is a control or a widget that owns this key.
 *
 * @param {Event} event The key event.
 * @returns {boolean}
 */
function chromeKeyOwned(event) {
  const target = event.target;
  if (!target || typeof target.closest !== "function") return false;
  if (target.closest("button, input, select, textarea, a[href]")) return true;
  const widget = target.closest("[role=slider], [role=button], .drag-token, .drag-slot");
  if (!widget) return false;
  if (event.key === "Escape") return Boolean(widget.closest(".drag-slot")); // cancels a held token
  // Space on a tab or token activates it; on a slider or dial it still pauses the film.
  if ((event.key === " " || event.key === "Spacebar") && widget.matches("[role=slider]")) return false;
  return chromeWidgetKeys.has(event.key);
}

/**
 * Bind the film's keys.
 *
 * @param {Object} hooks
 * @param {() => void} hooks.togglePause
 * @param {() => void} hooks.previous
 * @param {() => void} hooks.following
 * @param {() => void} hooks.replay
 * @param {() => void} [hooks.info] Open or close "More info".
 * @param {() => boolean} [hooks.escape] Handle Escape first; true when it did.
 * @param {() => void} hooks.leave
 * @param {() => void} hooks.wake Show the controls.
 * @param {AbortSignal} signal Removes the listeners when the screen is left.
 * @returns {void}
 */
export function chromeKeysBind(hooks, signal) {
  const onKey = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    hooks.wake();
    if (event.key === "Escape") {
      if (hooks.escape && hooks.escape()) {
        event.preventDefault();
        return;
      }
      if (chromeKeyOwned(event)) return;
      event.preventDefault();
      hooks.leave();
      return;
    }
    if (chromeKeyOwned(event)) return;
    switch (event.key) {
      case " ":
      case "Spacebar":
        event.preventDefault();
        hooks.togglePause();
        break;
      case "ArrowLeft":
        event.preventDefault();
        hooks.previous();
        break;
      case "ArrowRight":
        event.preventDefault();
        hooks.following();
        break;
      case "r":
      case "R":
        event.preventDefault();
        hooks.replay();
        break;
      case "i":
      case "I":
        if (!hooks.info) break;
        event.preventDefault();
        hooks.info();
        break;
      default:
    }
  };
  window.addEventListener("keydown", onKey, { signal });
}
