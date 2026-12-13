/**
 * svg.js — the only place the course creates SVG nodes.
 *
 * Two helpers, used by the stage, the shelf, the widgets and every scene.
 * Colours that come from a CSS token must be set through `attrs.style` or a
 * class: `fill="var(--colour-amber)"` as a presentation attribute is not
 * resolved by every browser.
 */

const svgNamespace = "http://www.w3.org/2000/svg";

/**
 * Create an SVG element in the SVG namespace.
 *
 * @param {string} tag Element name, e.g. `"rect"`.
 * @param {Object<string, string|number>} [attrs] Attributes to set.
 * @param {Element} [parent] Parent to append to.
 * @returns {Element} The new element.
 */
export function svgEl(tag, attrs = {}, parent) {
  const node = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === undefined || value === null) continue;
    node.setAttribute(name, String(value));
  }
  if (parent) parent.appendChild(node);
  return node;
}

/**
 * Create an SVG text element carrying `content`.
 *
 * @param {string} content The text to show.
 * @param {Object<string, string|number>} [attrs] Attributes to set.
 * @param {Element} [parent] Parent to append to.
 * @returns {Element} The new text element.
 */
export function svgText(content, attrs = {}, parent) {
  const node = svgEl("text", attrs, parent);
  node.textContent = content;
  return node;
}

/**
 * Remove every child of a node, so a scene can be drawn again from nothing.
 *
 * @param {Element} node The node to empty.
 * @returns {void}
 */
export function svgClear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

/**
 * Convert a pointer position into stage units, so dragging is correct at any
 * window size and on any device.
 *
 * @param {SVGSVGElement} svg The stage.
 * @param {number} clientX Pointer x in window coordinates.
 * @param {number} clientY Pointer y in window coordinates.
 * @returns {{x: number, y: number}} The same point in stage units.
 */
export function svgLocalPoint(svg, clientX, clientY) {
  const matrix = svg.getScreenCTM();
  if (!matrix) return { x: 0, y: 0 };
  const point = typeof DOMPoint === "function"
    ? new DOMPoint(clientX, clientY)
    : svg.createSVGPoint();
  if (!(typeof DOMPoint === "function")) {
    point.x = clientX;
    point.y = clientY;
  }
  const local = point.matrixTransform(matrix.inverse());
  return { x: local.x, y: local.y };
}
