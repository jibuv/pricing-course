/**
 * sheet.js — episode 14's cheat sheet: six lines and six terms.
 */

import { bibleFigures } from "../bible/figures.js";

const ep14SG = bibleFigures.ep14.gross;
const ep14SIndia = bibleFigures.ep14.ncb.india.slice(1).map((d) => Math.round(d * 100)).join(", ");
const ep14SV = (v) => `${Math.round(v * 100)}%`;

/** The cheat-sheet lines. */
export const ep14SheetLines = [
  { parts: [{ text: "New base = old base × " }, { text: "Σ E·old ÷ Σ E·new", tone: "teal" }], note: "The off-balance factor: new relativities must not change the rate level by accident." },
  { parts: [{ text: "Then a rate change on top: base × " }, { text: "(1 + change)", tone: "amber" }], note: "Rebalance first, then change the rate level on purpose." },
  { parts: [{ text: "G = " }, { text: "(PP + F)", tone: "ember" }, { text: " ÷ " }, { text: "(1 − v − p)", tone: "plum" }], note: "From G = PP + F + vG + pG. Divide; never add the percentages on top." },
  { parts: [{ text: "Permissible loss ratio = " }, { text: "1 − v − p", tone: "plum" }], note: "The share of each premium euro left for claims and fixed costs." },
  { parts: [{ text: "Price after NCB = G × " }, { text: "(1 − discount)", tone: "lime" }], note: `India: ${ep14SIndia}% after 1–5 claim-free years. Watch for double counting with past-claims factors.` },
  { parts: [{ text: "Points ≠ per cent: " }, { text: `${ep14SV(ep14SG.variable)} → ${ep14SV(ep14SG.up_v)}`, tone: "amber" }, { text: ` is ${ep14SG.up_points} points, +${ep14SV(ep14SG.up_variable_pct)}` }], note: "Always say which one you mean." },
];

/** The glossary terms on the sheet. */
export const ep14SheetTerms = [
  { term: "Off-balance", definition: "the change in the overall rate level caused only by new relativities; removed by rescaling the base rate." },
  { term: "Gross premium", definition: "the full price charged: pure premium plus expense and profit loadings." },
  { term: "Fixed / variable expense", definition: "euros per policy / a percentage of the premium charged (commission, premium tax)." },
  { term: "Permissible loss ratio", definition: "1 − v − p: the share of premium the price allows for claims and fixed costs." },
  { term: "No-claim bonus (NCB)", definition: "a discount for claim-free years, applied as a multiplier at the end." },
  { term: "Technical price", definition: "what a policy costs on the insurer's own numbers: claims, expenses, profit, less the NCB." },
];
