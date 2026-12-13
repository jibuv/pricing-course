/**
 * sheet.js — episode 15's cheat sheet: six lines and six terms.
 */

/** The cheat-sheet lines. */
export const ep15SheetLines = [
  { parts: [{ text: "Change = " }, { text: "new ÷ old − 1", tone: "teal" }], note: "Dislocation: the spread of changes across customers." },
  { parts: [{ text: "Charged = " }, { text: "max(old(1 − c), min(old(1 + c), new))", tone: "amber" }], note: "Price capping: a clamp on each year's change." },
  { parts: [{ text: "Years to target n = " }, { text: "⌈ln(target ÷ old) ÷ ln(1 + c)⌉", tone: "plum" }], note: "Round up: a part-year still needs a whole rise." },
  { parts: [{ text: "In a band: " }, { text: "min(max(price, floor), cap)", tone: "ember" }], note: "The gap above the cap is paid by others: a cross-subsidy." },
  { parts: [{ text: "Fairness checks: " }, { text: "average premium by group; correlation with the protected variable", tone: "lime" }], note: "A strong link with little risk reason suggests a proxy." },
  { parts: [{ text: "P(renew) = " }, { text: "1 ÷ (1 + e^−η)", tone: "teal" }, { text: "; elasticity = % change in buyers ÷ % change in price" }], note: "Price optimisation is restricted in many markets." },
];

/** The glossary terms on the sheet. */
export const ep15SheetTerms = [
  { term: "Dislocation", definition: "the pattern of price changes customers see when a new tariff replaces the old." },
  { term: "Price capping", definition: "limiting each customer's change in a year to a share c of the old price." },
  { term: "Premium band", definition: "a floor and a cap set by a regulator that a price must lie between." },
  { term: "Cross-subsidy", definition: "some customers paying more than their cost so that others can pay less." },
  { term: "Proxy discrimination", definition: "prices differing by a protected group through a factor that stands in for it." },
  { term: "Elasticity", definition: "the % change in customers who buy for each 1% change in price." },
];
