/**
 * questions_b.js — episode 6's own quiz, questions 7–12: a rebasing slip,
 * one-way relativities by hand, confounding, Simpson's paradox, ranking cars
 * by expected claims, and what to check before trusting a one-way table.
 * The list of all twelve is at the end.
 */

import { bibleFigures } from "../bible/figures.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep06Q01, ep06Q02, ep06Q03, ep06Q04, ep06Q05, ep06Q06, ep06QLevels, ep06QRel } from "./questions.js";

const ep06QbModel = bibleFigures.small.od_frequency.model;
const ep06Qb = (n, concept, format, rest) => ({ id: `ep06-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 6, format, ...rest });
const ep06Qr3 = (v) => Math.round(v * 1000) / 1000;
const ep06Qr4 = (v) => Math.round(v * 10000) / 10000;

export function ep06Q07(rng) {
  const [label, key] = rng.pick([["hatchback", "body=hatchback"], ["SUV", "body=suv"]]);
  const k = ep06QRel(key);
  const sports = ep06QRel("body=sports");
  const base = ep06QbModel.base_frequency;
  const baseWrong = rng.next() < 0.5;
  const lines = [
    { id: "l1", text: `Sedan is the base: ${label} ${motorDec(k, 3)}, sports ${motorDec(sports, 3)}, base frequency ${motorDec(base, 4)}` },
    { id: "l2", text: `Make ${label} the base: its relativity becomes ${motorDec(k, 3)} ÷ ${motorDec(k, 3)} = 1` },
    baseWrong
      ? { id: "l3", text: `New base frequency: ${motorDec(base, 4)} ÷ ${motorDec(k, 3)} = ${motorDec(base / k, 5)}` }
      : { id: "l3", text: `New base frequency: ${motorDec(base, 4)} × ${motorDec(k, 3)} = ${motorDec(base * k, 5)}` },
    baseWrong
      ? { id: "l4", text: `Sports: ${motorDec(sports, 3)} ÷ ${motorDec(k, 3)} = ${motorDec(sports / k, 3)}` }
      : { id: "l4", text: `Sports: ${motorDec(sports, 3)} × ${motorDec(k, 3)} = ${motorDec(sports * k, 3)}` },
  ];
  return ep06Qb(7, "Rebasing without changing predictions", "spotError", {
    prompt: `An analyst rebases body type so that ${label} is the base level. Select the first line that goes wrong.`,
    lines, answer: baseWrong ? "l3" : "l4",
    explain: `Rebasing divides every relativity of the factor by ${motorDec(k, 3)} and multiplies the base frequency by ${motorDec(k, 3)}, so the two changes cancel in every prediction. ${baseWrong ? "Line c divides the base instead of multiplying it." : "Line d multiplies the sports relativity instead of dividing it."}`,
  });
}

export function ep06Q08(rng) {
  const e = [rng.pick([1500, 2000, 2500]), rng.pick([300, 400, 500]), rng.pick([400, 500, 600]), rng.pick([300, 400])];
  const f = [rng.pick([0.07, 0.08]), rng.pick([0.1, 0.11]), rng.pick([0.11, 0.12]), rng.pick([0.17, 0.19])];
  const n = e.map((x, i) => Math.round(x * f[i]));
  const eo = e[0] + e[1];
  const ey = e[2] + e[3];
  const fo = ep06Qr4((n[0] + n[1]) / eo);
  const fy = ep06Qr4((n[2] + n[3]) / ey);
  const rel = ep06Qr3(fy / fo);
  return ep06Qb(8, "A one-way table by hand", "table", {
    prompt: `Older drivers: standard cars ${motorNum(e[0])} car-years, ${n[0]} claims; sports cars ${motorNum(e[1])} car-years, ${n[1]} claims. Young drivers: standard ${motorNum(e[2])} car-years, ${n[2]} claims; sports ${motorNum(e[3])} car-years, ${n[3]} claims. Fill in the one-way table for driver age (frequencies to 4 decimals, relativity to 3, older = base).`,
    rows: [{ id: "older", label: "Older drivers' frequency" }, { id: "young", label: "Young drivers' frequency" }, { id: "rel", label: "One-way young relativity" }],
    answer: { older: fo, young: fy, rel }, tolerance: 0.0006,
    explain: `Add tops and bottoms within each age: older (${n[0]} + ${n[1]}) ÷ ${motorNum(eo)} = ${motorDec(fo, 4)}; young (${n[2]} + ${n[3]}) ÷ ${motorNum(ey)} = ${motorDec(fy, 4)}. One-way relativity ${motorDec(fy, 4)} ÷ ${motorDec(fo, 4)} = ${motorDec(rel, 3)}. It ignores body type, so if the young own more sports cars it also carries part of the sports effect.`,
  });
}

export function ep06Q09(rng) {
  return ep06Qb(9, "Confounding in one-way tables", "multiSelect", {
    prompt: "In a book, young drivers own a far higher share of sports cars than older drivers do, and sports cars do crash more often. Which statements are true? Select all that apply.",
    options: rng.shuffle([
      { id: "carry", text: "The one-way relativity for young drivers partly includes the sports-car effect", why: "True: the young group holds more sports cars, so its frequency is pushed up by them too." },
      { id: "double", text: "Multiplying the one-way age and body factors overcharges young drivers in sports cars", why: "True: the shared part is counted once in each factor, so twice in the product." },
      { id: "model", text: "A model with both factors compares young and older drivers in the same kind of car", why: "True: fitting every factor together sorts out which factor deserves which part." },
      { id: "big", text: "With enough data, one-way tables stop being misleading", why: "False: more data makes the one-way figure more precise, but it is still a mix of two effects." },
      { id: "same", text: "The model's relativities will equal the one-way relativities", why: "False: they agree only when the factors are unrelated in the book." },
    ]),
    answer: ["carry", "double", "model"],
    explain: "When two factors travel together, a one-way table hands the shared effect to whichever factor it looks at: confounding. A model with both factors avoids it.",
  });
}

export function ep06Q10(rng) {
  const ay = rng.pick([700, 800]);
  const by = rng.pick([200, 300]);
  const fy = [rng.pick([0.14, 0.15]), 0.16];
  const fo = [rng.pick([0.06, 0.07]), 0.075];
  const a = { young: [ay, Math.round(ay * fy[0])], older: [1000 - ay, Math.round((1000 - ay) * fo[0])] };
  const b = { young: [by, Math.round(by * fy[1])], older: [1000 - by, Math.round((1000 - by) * fo[1])] };
  const fa = ep06Qr4((a.young[1] + a.older[1]) / 1000);
  const fb = ep06Qr4((b.young[1] + b.older[1]) / 1000);
  const answer = ep06Qr3(fa / fb);
  return ep06Qb(10, "Simpson's paradox", "numeric", {
    prompt: `Car A: young drivers ${a.young[0]} car-years with ${a.young[1]} claims, older ${a.older[0]} with ${a.older[1]}. Car B: young ${b.young[0]} with ${b.young[1]}, older ${b.older[0]} with ${b.older[1]}. What is A's overall frequency divided by B's? (3 decimals)`,
    answer, tolerance: 0.0015, unit: "",
    picture: { kind: "bars", title: "Car-years by driver group", rows: [
      { label: "A, young", value: a.young[0], text: motorNum(a.young[0]), tone: "exposure" },
      { label: "A, older", value: a.older[0], text: motorNum(a.older[0]), tone: "exposure" },
      { label: "B, young", value: b.young[0], text: motorNum(b.young[0]), tone: "exposure" },
      { label: "B, older", value: b.older[0], text: motorNum(b.older[0]), tone: "exposure" },
    ] },
    explain: `A: ${a.young[1] + a.older[1]} ÷ 1,000 = ${motorDec(fa, 4)}. B: ${b.young[1] + b.older[1]} ÷ 1,000 = ${motorDec(fb, 4)}. Ratio ${motorDec(answer, 3)}: A looks worse overall, yet within each age group A's frequency is lower. A has far more young drivers. That reversal is Simpson's paradox.`,
  });
}

export function ep06Q11(rng) {
  const describe = (picks) => picks.map(([, [label]]) => label).join(", ");
  let cars;
  for (;;) {
    cars = ["c1", "c2", "c3"].map((id) => {
      const picks = Object.keys(ep06QLevels).map((f) => [f, rng.pick(ep06QLevels[f])]);
      const months = rng.pick([3, 6, 9, 12]);
      const rate = picks.reduce((p, [, [, key]]) => p * ep06QRel(key), ep06QbModel.base_frequency);
      return { id, text: `${describe(picks)}; insured ${months} months`, value: (months / 12) * rate };
    });
    const v = cars.map((c) => c.value).sort((x, y) => x - y);
    if (v[1] - v[0] > 0.003 && v[2] - v[1] > 0.003) break;
  }
  const answer = [...cars].sort((x, y) => y.value - x.value).map((c) => c.id);
  return ep06Qb(11, "Ranking cars by expected claims", "order", {
    prompt: `Rank these cars by expected own-damage claims, highest first. Base frequency ${motorDec(ep06QbModel.base_frequency, 4)}; relativities: 18–24 ${motorDec(ep06QRel("driver_age=18-24"), 3)}, 40–59 ${motorDec(ep06QRel("driver_age=40-59"), 3)}, 60+ ${motorDec(ep06QRel("driver_age=60+"), 3)}, hatchback ${motorDec(ep06QRel("body=hatchback"), 3)}, SUV ${motorDec(ep06QRel("body=suv"), 3)}, sports ${motorDec(ep06QRel("body=sports"), 3)}, metro ${motorDec(ep06QRel("location=metro"), 3)}, rural ${motorDec(ep06QRel("location=rural"), 3)}, 0–2 years ${motorDec(ep06QRel("vehicle_age=0-2"), 3)}, 8+ years ${motorDec(ep06QRel("vehicle_age=8+"), 3)}; other levels are the base (× 1).`,
    items: cars.map((c) => ({ id: c.id, text: c.text })), answer,
    explain: `Expected claims = months ÷ 12 × base × relativities: ${[...cars].sort((x, y) => y.value - x.value).map((c) => motorDec(c.value, 4)).join(", ")}. Time at risk matters as much as the factors: a short policy expects fewer claims.`,
  });
}

export function ep06Q12(rng) {
  const metro = rng.pick([1.35, 1.42, 1.5]);
  const rural = rng.pick([0.72, 0.78, 0.82]);
  return ep06Qb(12, "What else would you need to know?", "choice", {
    prompt: `A one-way table puts metro at ${motorDec(metro, 2)} times other urban areas. Before putting ${motorDec(metro, 2)} in the tariff, what do you most need to know?`,
    answer: "mix",
    picture: { kind: "bars", title: "One-way relativities by location", rows: [
      { label: "Metro", value: metro, text: motorDec(metro, 2), tone: "claims" },
      { label: "Other urban", value: 1, text: "1.00", tone: "claims" },
      { label: "Rural", value: rural, text: motorDec(rural, 2), tone: "claims" },
    ] },
    options: rng.shuffle([
      { id: "mix", text: "Whether metro drivers differ from others in age or car type", why: "Right: if metro holds more young drivers or sports cars, the one-way figure carries their effects too. Fit the factors together." },
      { id: "cost", text: "Whether metro claims cost more to repair", why: "That is severity. This table counts claims per car-year." },
      { id: "biggest", text: "Whether metro has the most car-years", why: "Size tells you how sure to be, not whether other factors are mixed in." },
    ]),
    explain: "A one-way table ignores every other factor. Before trusting it, check whether the level's drivers and cars differ in other ways (confounding); a model with all factors at once sorts this out.",
  });
}

/** Episode 6's own questions, in the order the sitting asks them. */
export const ep06QuizGenerators = [
  ep06Q01, ep06Q02, ep06Q03, ep06Q04, ep06Q05, ep06Q06,
  ep06Q07, ep06Q08, ep06Q09, ep06Q10, ep06Q11, ep06Q12,
];
