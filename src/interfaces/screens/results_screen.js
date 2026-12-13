/**
 * results_screen.js — Results: what is due for spaced review, the weakest
 * topics, and every episode's state and best score.
 */

import { pageLayerOpen, pageEl, pageHeader } from "./page_layer.js";

const resultsStateWords = { notStarted: "Not started", studied: "Watched", quizPassed: "Passed" };

/**
 * Draw the results.
 *
 * @param {Object} options
 * @param {HTMLElement} options.appEl The app element.
 * @param {{due: number, waiting: number, nextInDays: number|null}} options.review Spaced-review counts.
 * @param {{concept: string, right: number, wrong: number, href: string, where: string}[]} options.weak Weakest topics first.
 * @param {{label: string, title: string, state: string, best: number|null, href: string}[]} options.rows One per episode or exercise.
 * @returns {HTMLElement} The page body.
 */
export function resultsScreenRender(options) {
  const { review, weak, rows } = options;
  const body = pageLayerOpen(options.appEl, "results");
  pageHeader(body, "Results", "Off the map");

  pageEl("h2", { text: "Spaced review" }, body);
  const box = pageEl("div", { className: "results-review" }, body);
  if (review.due > 0) {
    pageEl("p", { text: `${review.due} missed ${review.due === 1 ? "question is" : "questions are"} due again today. They come back with fresh numbers.` }, box);
    pageEl("a", { className: "results-button", href: "#review", text: `Start the review (${Math.min(review.due, 15)} questions)` }, box);
  } else if (review.waiting > 0) {
    pageEl("p", { text: `Nothing due today. ${review.waiting} ${review.waiting === 1 ? "question is" : "questions are"} waiting; the next comes back in ${review.nextInDays} ${review.nextInDays === 1 ? "day" : "days"}.` }, box);
  } else {
    pageEl("p", { text: "Nothing to review yet. A question you miss in any check comes back here a week later, then a month later." }, box);
  }

  pageEl("h2", { text: "Weakest topics" }, body);
  if (!weak.length) {
    pageEl("p", { className: "page-muted", text: "Topics appear here once you have answered them at least twice." }, body);
  } else {
    const list = pageEl("ul", { className: "results-weak" }, body);
    for (const row of weak) {
      const item = pageEl("li", {}, list);
      pageEl("span", { className: "results-weak-name", text: row.concept }, item);
      pageEl("span", { className: "results-weak-count", text: ` ${row.right} of ${row.right + row.wrong} right · ` }, item);
      pageEl("a", { href: row.href, text: row.where }, item);
    }
  }

  pageEl("h2", { text: "Episodes and practice" }, body);
  const table = pageEl("table", { className: "results-table" }, body);
  const head = pageEl("tr", {}, pageEl("thead", {}, table));
  for (const label of ["", "Title", "State", "Best check"]) pageEl("th", { text: label, scope: "col" }, head);
  const tbody = pageEl("tbody", {}, table);
  for (const row of rows) {
    const tr = pageEl("tr", {}, tbody);
    pageEl("td", { className: "results-label", text: row.label }, tr);
    pageEl("a", { href: row.href, text: row.title }, pageEl("td", {}, tr));
    pageEl("td", { text: resultsStateWords[row.state] || row.state }, tr);
    const cell = pageEl("td", { className: "results-best" }, tr);
    if (row.best === null) {
      cell.textContent = "—";
      continue;
    }
    const bar = pageEl("span", { className: "results-bar", "aria-hidden": "true" }, cell);
    pageEl("span", { className: row.best >= 0.8 ? "results-bar-fill results-pass" : "results-bar-fill" }, bar).style.width = `${Math.round(row.best * 100)}%`;
    pageEl("span", { text: ` ${Math.round(row.best * 100)}%` }, cell);
  }
  return body;
}
