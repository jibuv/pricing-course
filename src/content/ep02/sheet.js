/**
 * sheet.js — episode 2's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep02SheetLines = [
  { parts: [{ text: "Join claims to policies: " }, { text: "one row per policy", tone: "teal" }], note: "Keep claim-free policies as 0 claims; check rows, exposure and claims." },
  { parts: [{ text: "Earned exposure = " }, { text: "days in the period ÷ 365", tone: "teal" }], note: "Sold 1 October: 92 ÷ 365 earned that year. Leap years: say which rule." },
  { parts: [{ text: "Trend factor = " }, { text: "(1 + i) to the power t", tone: "amber" }], note: "1.06 to the power 1.5 = 1.06 × √1.06; t from data middle to average accident date." },
  { parts: [{ text: "Ultimate = incurred × " }, { text: "chained development factors", tone: "plum" }], note: "Factors: add tops and bottoms. IBNR = ultimate − incurred." },
  { parts: [{ text: "Capped claim = " }, { text: "min(claim, cap)", tone: "ember" }], note: "Trend first, then cap. Loading = total ÷ capped total." },
  { parts: [{ text: "On-level premium = premium × " }, { text: "product of (1 + rate change)", tone: "lime" }], note: "Restates past premium at today's rates." },
];

/** The glossary terms on the sheet. */
export const ep02SheetTerms = [
  { term: "Earned exposure", definition: "the part of a policy's time at risk inside the period, days ÷ 365." },
  { term: "Earned premium", definition: "the part of written premium that pays for cover already given." },
  { term: "Trend factor", definition: "(1 + i) to the power t: restates past claims in future money." },
  { term: "Incurred", definition: "claims paid so far plus estimates on open claims." },
  { term: "IBNR", definition: "the gap between incurred today and the ultimate cost." },
  { term: "On-levelling", definition: "restating past premium at today's rates." },
];
