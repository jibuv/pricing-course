/**
 * sheet.js — episode 1's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep01SheetLines = [
  { parts: [{ text: "Exposure = months insured ÷ 12, in " }, { text: "car-years", tone: "teal" }], note: "One car for a full year is 1 car-year." },
  { parts: [{ text: "Frequency = " }, { text: "claims", tone: "ember" }, { text: " ÷ " }, { text: "exposure", tone: "teal" }], note: "Unit: claims per car-year." },
  { parts: [{ text: "Severity = " }, { text: "cost", tone: "amber" }, { text: " ÷ " }, { text: "claims", tone: "ember" }], note: "Unit: euros per claim." },
  { parts: [{ text: "Pure premium = frequency × severity = " }, { text: "cost ÷ exposure", tone: "lime" }], note: "Claims only: no running costs, no profit." },
  { parts: [{ text: "Add tops and bottoms first, " }, { text: "then divide", tone: "plum" }], note: "Never average ratios: weight by exposure." },
  { parts: [{ text: "Loss ratio = " }, { text: "claims ÷ premium", tone: "amber" }], note: "The quickest health check of a price." },
];

/** The glossary terms on the sheet. */
export const ep01SheetTerms = [
  { term: "Exposure", definition: "time at risk, measured in car-years." },
  { term: "Frequency", definition: "claims per car-year of exposure." },
  { term: "Severity", definition: "the average cost of one claim." },
  { term: "Pure premium", definition: "expected claims cost per car-year; also loss cost or burning cost." },
  { term: "Loss ratio", definition: "claims paid divided by premium collected." },
  { term: "Tariff", definition: "a price list: a base price times rating factors." },
];
