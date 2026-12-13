/**
 * guide_screen.js — one hands-on lab guide: steps, the
 * commands to type, and what they should see.
 */

import { pageLayerOpen, pageEl, pageHeader } from "./page_layer.js";

const guideBlockTags = { h: "h2", p: "p", code: "pre", expect: "div", note: "div" };
const guideBlockClasses = { code: "page-code", expect: "page-expect", note: "page-note" };

/**
 * Draw a guide.
 *
 * @param {Object} options
 * @param {HTMLElement} options.appEl The app element.
 * @param {Object} options.guide `{ title, blurb, asOf, blocks }`, see content/practice/practice.js.
 * @returns {HTMLElement} The page body.
 */
export function guideScreenRender(options) {
  const { guide } = options;
  const body = pageLayerOpen(options.appEl, "lab");
  pageHeader(body, guide.title, "The Lab · hands-on guide");
  pageEl("p", { text: guide.blurb }, body);
  pageEl("p", { className: "page-muted", text: `Commands and versions as of ${guide.asOf}; check each tool's own page if something has changed.` }, body);
  for (const block of guide.blocks) {
    if (block.kind === "steps") {
      const list = pageEl("ol", { className: "page-steps" }, body);
      for (const item of block.items) pageEl("li", { text: item }, list);
      continue;
    }
    const node = pageEl(guideBlockTags[block.kind] || "p", { text: block.text }, body);
    if (guideBlockClasses[block.kind]) node.className = guideBlockClasses[block.kind];
    if (block.kind === "expect") node.prepend(pageEl("strong", { text: "What you should see: " }));
  }
  pageEl("a", { className: "page-back", href: "#lab", text: "← Back to The Lab" }, body);
  return body;
}
