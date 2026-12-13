/**
 * glossary.js — every term the course teaches, linked to the episode that
 * introduces it, plus extra terms a reader meets in the field. Dated: real
 * names and current practice are as of `glossaryAsOf`.
 *
 * Entry: `{ term, definition, episode: number|null, aliases?: string[] }`.
 * Build it from each episode's sheet.js glossary list, sorted by term.
 */

/** When the glossary was last brought up to date. */
export const glossaryAsOf = "YYYY-MM";

/** Every entry, sorted by term. */
export const glossaryEntries = [];
