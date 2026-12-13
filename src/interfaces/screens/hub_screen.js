/**
 * hub_screen.js — a page of cards, one per thing to open: The Lab (exercises
 * and guides) and The Forum (case files and the capstone).
 */

import { pageLayerOpen, pageEl, pageHeader } from "./page_layer.js";

/**
 * @typedef {Object} HubCard
 * @property {string} href Where the card goes, e.g. `"#play=lab1"`.
 * @property {string} kicker Small line, e.g. `"Exercise 1"`.
 * @property {string} title The card's title.
 * @property {string} blurb One sentence on what it holds.
 * @property {string} [mark] e.g. `"Passed · best 87%"`.
 */

/**
 * Draw a hub page.
 *
 * @param {Object} options
 * @param {HTMLElement} options.appEl The app element.
 * @param {string} options.world `"lab"` or `"forum"`.
 * @param {string} options.title The page title.
 * @param {string} options.intro One paragraph under the title.
 * @param {{heading: string, note?: string, cards: HubCard[]}[]} options.sections The groups of cards.
 * @returns {HTMLElement} The page body.
 */
export function hubScreenRender(options) {
  const body = pageLayerOpen(options.appEl, options.world);
  pageHeader(body, options.title, "Off the map");
  pageEl("p", { text: options.intro }, body);
  for (const section of options.sections) {
    pageEl("h2", { text: section.heading }, body);
    if (section.note) pageEl("p", { className: "page-muted", text: section.note }, body);
    if (!section.cards.length) {
      pageEl("p", { className: "page-muted", text: "Being prepared." }, body);
      continue;
    }
    const list = pageEl("ul", { className: "page-cards" }, body);
    for (const card of section.cards) {
      const item = pageEl("li", {}, list);
      const link = pageEl("a", { className: "page-card", href: card.href }, item);
      pageEl("span", { className: "page-card-kicker", text: card.kicker }, link);
      pageEl("span", { className: "page-card-title", text: card.title }, link);
      pageEl("span", { className: "page-card-blurb", text: card.blurb }, link);
      if (card.mark) pageEl("span", { className: "page-card-mark", text: card.mark }, link);
    }
  }
  body.querySelector("a")?.focus();
  return body;
}
