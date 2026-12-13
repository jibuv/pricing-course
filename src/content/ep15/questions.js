/**
 * questions.js — episode 15's finale, questions 1–6: price changes, the steps
 * of a tariff review, years to the target, capping as a clamp, revenue given
 * up, and a premium band. Answers use the rounded figures shown.
 */

import { motorEur, motorNum, motorDec, motorPct } from "../shared/motor_format.js";

export const ep15Q = (n, concept, format, rest) => ({ id: `ep15-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 15, format, ...rest });
export const ep15r = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

/** The clamp: max(old(1 − c), min(old(1 + c), new)), from rounded limits. */
export function ep15Clamp(old, target, c) {
  const lo = ep15r(old * (1 - c), 2);
  const hi = ep15r(old * (1 + c), 2);
  return { lo, hi, charged: Math.max(lo, Math.min(hi, target)) };
}

export function ep15Q01(rng) {
  const old = rng.pick([320, 380, 450, 520, 600]);
  const target = ep15r(old * (1 + rng.pick([-0.18, -0.09, 0.04, 0.13, 0.27, 0.36])) + rng.int(-3, 3), 2);
  const ratio = ep15r(target / old, 4);
  const pct = ep15r((target / old - 1) * 100, 1);
  return ep15Q(1, "Dislocation: one customer's change", "numeric", {
    prompt: `A customer paid ${motorEur(old)} under the old tariff. The new tariff asks ${motorEur(target, 2)}. What is the price change, in %? (1 decimal; a fall is negative)`,
    answer: pct, tolerance: 0.051, unit: "%",
    explain: `Change = new ÷ old − 1 = ${motorDec(target, 2)} ÷ ${motorNum(old)} − 1 = ${motorDec(ratio, 4)} − 1, which is ${motorDec(pct, 1)}%. A dislocation analysis does this for every customer and charts the spread.`,
  });
}

export function ep15Q02(rng) {
  const items = [
    { id: "model", text: "Fit the new frequency and severity models" },
    { id: "base", text: "Set the base so the total premium balances (off-balance)" },
    { id: "dis", text: "Chart the dislocation: every customer's % change" },
    { id: "cap", text: "Decide a cap on changes and the revenue it gives up" },
    { id: "file", text: "Send the rate filing to the regulator" },
  ];
  return ep15Q(2, "The order of a tariff review", "order", {
    prompt: "Put the steps of bringing a new tariff to market in order (first at the top).",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Models first; then the base that keeps the total right; then look at who moves and by how much; then soften the big moves with a cap; finally the filing, which reports all of it.",
  });
}

export function ep15Q03(rng) {
  for (;;) {
    const old = rng.pick([400, 450, 504, 560, 620]);
    const up = rng.pick([0.18, 0.24, 0.3, 0.37, 0.45, 0.55]);
    const c = rng.pick([0.05, 0.1, 0.15]);
    const target = ep15r(old * (1 + up), 2);
    const ratio = ep15r(target / old, 4);
    const lnR = ep15r(Math.log(ratio), 4);
    const lnS = ep15r(Math.log(1 + c), 4);
    const q = lnR / lnS;
    const frac = q - Math.floor(q);
    if (frac < 0.05 || frac > 0.95) continue;
    const n = Math.ceil(q);
    return ep15Q(3, "Years to reach the target", "numeric", {
      prompt: `A price of ${motorEur(old)} should become ${motorEur(target, 2)}, but may rise at most ${motorPct(c, 0)} a year. Using ln(${motorDec(ratio, 4)}) = ${motorDec(lnR, 4)} and ln(${motorDec(1 + c, 2)}) = ${motorDec(lnS, 4)}, how many years does it take?`,
      answer: n, tolerance: 0, unit: " years",
      explain: `n = ⌈ln(target ÷ old) ÷ ln(1 + c)⌉. Target ÷ old = ${motorDec(ratio, 4)}. ${motorDec(lnR, 4)} ÷ ${motorDec(lnS, 4)} = ${motorDec(q, 3)}; round up to ${n}, because ${Math.floor(q)} full rises are not enough.`,
    });
  }
}

export function ep15Q04(rng) {
  const c = rng.pick([0.1, 0.15, 0.2]);
  const rows = [
    { id: "a", old: rng.pick([400, 500, 600]), ch: rng.pick([-0.3, -0.25]) },
    { id: "b", old: rng.pick([350, 450, 550]), ch: rng.pick([0.02, 0.05, -0.04]) },
    { id: "c", old: rng.pick([300, 420, 480]), ch: rng.pick([0.3, 0.4]) },
  ].map((r) => ({ ...r, target: ep15r(r.old * (1 + r.ch), 2) }));
  const answer = {};
  for (const r of rows) answer[r.id] = ep15Clamp(r.old, r.target, c).charged;
  return ep15Q(4, "Price capping as a clamp", "table", {
    prompt: `No price may move more than ${motorPct(c, 0)} in a year. Fill in the price charged to each customer (2 decimals).`,
    rows: rows.map((r, i) => ({ id: r.id, label: `Customer ${i + 1}: old ${motorEur(r.old)}, new ${motorEur(r.target, 2)}` })),
    answer, tolerance: 0.01,
    explain: rows.map((r, i) => {
      const k = ep15Clamp(r.old, r.target, c);
      return `Customer ${i + 1}: limits ${motorDec(k.lo, 2)} to ${motorDec(k.hi, 2)}; max(${motorDec(k.lo, 2)}, min(${motorDec(k.hi, 2)}, ${motorDec(r.target, 2)})) = ${motorDec(k.charged, 2)}.`;
    }).join(" ") + " A new price inside the limits passes unchanged.",
  });
}

export function ep15Q05(rng) {
  const c = rng.pick([0.1, 0.15]);
  const people = [
    { old: rng.pick([500, 560, 600]), ch: rng.pick([0.3, 0.35, 0.4]) },
    { old: rng.pick([400, 440, 480]), ch: rng.pick([0.2, 0.25]) },
    { old: rng.pick([450, 520]), ch: rng.pick([-0.25, -0.3]) },
  ].map((p) => ({ ...p, target: ep15r(p.old * (1 + p.ch), 2) }));
  let up = 0;
  let down = 0;
  for (const p of people) {
    const k = ep15Clamp(p.old, p.target, c).charged;
    if (p.target > k) up += p.target - k;
    else down += k - p.target;
  }
  up = ep15r(up, 2);
  down = ep15r(down, 2);
  const net = ep15r(up - down, 2);
  return ep15Q(5, "Revenue given up by capping", "numeric", {
    prompt: `Three customers' old prices and new-tariff prices are shown. With a cap of ${motorPct(c, 0)}, how much revenue does capping give up in total (rises held back minus falls held back), in euros?`,
    answer: net, tolerance: 0.05, unit: "",
    picture: { kind: "table", title: "Old and new prices", header: ["Customer", "Old", "New tariff"],
      rows: people.map((p, i) => [`${i + 1}`, motorEur(p.old), motorEur(p.target, 2)]) },
    explain: `Clamp each price, then compare with the new tariff. Rises held back: ${motorEur(up, 2)}. Falls held back (extra collected): ${motorEur(down, 2)}. Given up: ${motorDec(up, 2)} − ${motorDec(down, 2)} = ${motorEur(net, 2)}.`,
  });
}

export function ep15Q06(rng) {
  const value = rng.pick([18000, 24000, 30000, 40000]);
  const floor = rng.pick([250, 300, 350]);
  const pct = rng.pick([0.04, 0.05, 0.06]);
  const cap = ep15r(value * pct, 2);
  const t = rng.next() < 0.2 ? ep15r(floor * 0.8, 2) : ep15r(rng.pick([0.7, 0.9, 1.3, 1.6]) * cap, 2);
  const charged = Math.min(Math.max(t, floor), cap);
  return ep15Q(6, "Pricing inside a premium band", "numeric", {
    prompt: `Illustration: a band allows at least ${motorEur(floor)} and at most ${motorPct(pct, 0)} of the car's value. The car is worth ${motorEur(value)} and the technical price is ${motorEur(t, 2)}. What is charged, in euros?`,
    answer: ep15r(charged, 2), tolerance: 0.01, unit: "",
    explain: `Cap = ${motorPct(pct, 0)} × ${motorNum(value)} = ${motorEur(cap, 2)}. Charged = min(max(${motorDec(t, 2)}, ${motorNum(floor)}), ${motorDec(cap, 2)}) = ${motorEur(charged, 2)}. ${t > cap ? "Above the cap, so the cap applies." : t < floor ? "Below the floor, so the floor applies." : "Inside the band, so the technical price stands."}`,
  });
}
