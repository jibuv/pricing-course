/**
 * pointer_capture.js — pointer capture for drags, taken only when the browser
 * allows it. Capture keeps a drag following the pointer outside its node; when
 * the pointer is not active (a replayed or synthetic event) the browser refuses,
 * and the drag still follows the events the node receives.
 */

/**
 * Take the pointer for a node, if the browser will give it.
 *
 * @param {Element} node
 * @param {number} pointerId
 * @returns {void}
 */
export function pointerCaptureTake(node, pointerId) {
  try {
    node.setPointerCapture(pointerId);
  } catch (error) {
    // No active pointer with that id: carry on without capture.
  }
}

/**
 * Give the pointer back, if the node holds it.
 *
 * @param {Element} node
 * @param {number} pointerId
 * @returns {void}
 */
export function pointerCaptureRelease(node, pointerId) {
  try {
    if (node.hasPointerCapture(pointerId)) node.releasePointerCapture(pointerId);
  } catch (error) {
    // The pointer has already gone: nothing to release.
  }
}
