/**
 * glossary.js — every term the course teaches, linked to the episode that
 * introduces it (the concept spine, tools/checks/spine.py). Definitions live in
 * glossary_terms.js (episodes 1–9) and glossary_terms_b.js (10–17).
 *
 * Entry: `{ term, definition, episode: number|null, aliases?: string[] }`.
 */

import { glossaryTermsA } from "./glossary_terms.js";
import { glossaryTermsB } from "./glossary_terms_b.js";

/** When the glossary was last brought up to date. */
export const glossaryAsOf = "2026-12";

/** Every entry, sorted by term. */
export const glossaryEntries = [...glossaryTermsA, ...glossaryTermsB]
  .map(([term, episode, definition, aliases]) => (aliases ? { term, definition, episode, aliases } : { term, definition, episode }))
  .sort((a, b) => a.term.localeCompare(b.term));
