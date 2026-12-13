/**
 * cheat_sheet.js — the demo cheat sheet: three lines and three glossary terms.
 * Each line's `parts` split the sentence into spans; a `tone` colours a span
 * with one of the sheet's keyed colours (teal, ember, plum, lime, amber).
 */

/** The cheat-sheet lines. `note` is optional and may be "". */
export const demoCheatLines = [
  { parts: [
    { text: "A square has " }, { text: "four", tone: "teal" }, { text: " equal sides." },
  ], note: "" },
  { parts: [
    { text: "A triangle has " }, { text: "three", tone: "amber" }, { text: " sides." },
  ], note: "" },
  { parts: [
    { text: "Perimeter = " }, { text: "the sides added up", tone: "teal" }, { text: "." },
  ], note: "Count every side once, going round the shape." },
];

/** The glossary terms, shown down the right of the sheet. */
export const demoGlossaryTerms = [
  { term: "Side", definition: "one straight edge of a shape." },
  { term: "Corner", definition: "a point where two sides meet." },
  { term: "Perimeter", definition: "the distance all the way round a shape." },
];
