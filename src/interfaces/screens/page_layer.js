/**
 * page_layer.js — an HTML page laid over the stage, for screens that are mostly
 * reading: the glossary, the lab guides and the results. It scrolls, holds real
 * text boxes and links, and is removed by the next screen's reset.
 */

/**
 * Open an empty page over the stage, removing any page already open.
 *
 * @param {HTMLElement} appEl The app element.
 * @param {string} world The colour world, e.g. `"forum"`.
 * @returns {HTMLElement} The page's scrolling body, ready to fill.
 */
export function pageLayerOpen(appEl, world) {
  pageLayerClose(appEl);
  const page = document.createElement("div");
  page.className = "page-layer";
  page.dataset.world = world;
  const body = document.createElement("div");
  body.className = "page-body";
  page.append(body);
  appEl.append(page);
  return body;
}

/** Remove the page, if one is open. @param {HTMLElement} appEl @returns {void} */
export function pageLayerClose(appEl) {
  for (const page of appEl.querySelectorAll(".page-layer")) page.remove();
}

/**
 * Make an element of the page.
 *
 * @param {string} tag e.g. `"h1"`.
 * @param {Object} [props] `{ className, text, href, ... }`; `text` sets textContent.
 * @param {HTMLElement} [parent] Appended here when given.
 * @returns {HTMLElement} The element.
 */
export function pageEl(tag, props = {}, parent) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "text") node.textContent = value;
    else if (key === "className") node.className = value;
    else node.setAttribute(key, value);
  }
  if (parent) parent.append(node);
  return node;
}

/**
 * The bar every page starts with: a way back to the map and a title.
 *
 * @param {HTMLElement} body The page body.
 * @param {string} title The page's heading.
 * @param {string} [kicker] A small line above it.
 * @returns {HTMLElement} The header.
 */
export function pageHeader(body, title, kicker) {
  const header = pageEl("header", { className: "page-header" }, body);
  pageEl("a", { className: "page-back", href: "#shelf", text: "← Back to the map" }, header);
  if (kicker) pageEl("p", { className: "page-kicker", text: kicker }, header);
  pageEl("h1", { className: "page-title", text: title }, header);
  return header;
}
