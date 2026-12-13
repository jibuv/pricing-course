/**
 * glossary_screen.js — The Index: every term, searchable, each linked to the
 * episode that introduces it. Typing filters the list as you go and keeps the
 * search in the address, so a link can open the glossary at one term.
 */

import { pageLayerOpen, pageEl, pageHeader } from "./page_layer.js";

/**
 * Does an entry match the search? Term and aliases match anywhere; the
 * definition counts too, so "memory" finds VRAM.
 *
 * @param {Object} entry A glossary entry.
 * @param {string} needle Lower-case search text.
 * @returns {number} 0 for no match, 2 for a term match, 1 for a definition match.
 */
export function glossaryScreenMatch(entry, needle) {
  if (!needle) return 2;
  const names = [entry.term, ...(entry.aliases || [])].map((name) => name.toLowerCase());
  if (names.some((name) => name.includes(needle))) return 2;
  return entry.definition.toLowerCase().includes(needle) ? 1 : 0;
}

/**
 * Draw the glossary.
 *
 * @param {Object} options
 * @param {HTMLElement} options.appEl The app element.
 * @param {Object[]} options.entries Every entry, sorted.
 * @param {string} options.asOf When the glossary was brought up to date.
 * @param {(n: number) => string} options.episodeTitle The title of episode n.
 * @param {string} [options.query] Search to start with.
 * @param {(query: string) => void} options.onSearch Keep the search in the address.
 * @returns {HTMLElement} The page body.
 */
export function glossaryScreenRender(options) {
  const body = pageLayerOpen(options.appEl, "index");
  pageHeader(body, "The Index", "Off the map");
  pageEl("p", { className: "page-muted", text: `${options.entries.length} terms, each linked to the episode that explains it. As of ${options.asOf}.` }, body);
  const label = pageEl("label", { className: "glossary-label", for: "glossary-search", text: "Search the terms" }, body);
  label.style.display = "block";
  const input = pageEl("input", { id: "glossary-search", className: "glossary-search", type: "search", autocomplete: "off", spellcheck: "false" }, body);
  input.value = options.query || "";
  const count = pageEl("p", { className: "page-muted", "aria-live": "polite" }, body);
  const list = pageEl("dl", { className: "glossary-list" }, body);

  const draw = () => {
    const needle = input.value.trim().toLowerCase();
    const scored = options.entries
      .map((entry) => ({ entry, score: glossaryScreenMatch(entry, needle) }))
      .filter((row) => row.score > 0)
      .sort((a, b) => b.score - a.score || a.entry.term.localeCompare(b.entry.term, "en", { sensitivity: "base" }));
    list.replaceChildren();
    count.textContent = needle ? `${scored.length} found` : "";
    for (const { entry } of scored) {
      const term = pageEl("dt", { className: "glossary-term", text: entry.term }, list);
      if (entry.aliases && entry.aliases.length) pageEl("span", { className: "glossary-aliases", text: ` · also ${entry.aliases.join(", ")}` }, term);
      const definition = pageEl("dd", { className: "glossary-definition", text: entry.definition }, list);
      if (entry.episode) {
        const link = pageEl("a", { className: "glossary-episode", href: `#play=ep${String(entry.episode).padStart(2, "0")}` }, definition);
        link.textContent = ` Episode ${entry.episode}: ${options.episodeTitle(entry.episode)} →`;
      }
    }
  };
  input.addEventListener("input", () => {
    draw();
    options.onSearch(input.value.trim());
  });
  draw();
  input.focus();
  return body;
}
