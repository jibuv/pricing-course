/**
 * lab2.js — Exercise 2, "Fit the Tiny Motor Book by Bailey" (skills from
 * episode 5): the playable exercise and its check, five generators on fresh
 * two-by-two books.
 */

import { motorNum, motorDec } from "../shared/motor_format.js";
import { lab2Scene1, lab2Decision1, lab2Decision2, lab2Scene2 } from "./lab2_scenes.js";

const lab2Q = (n, concept, format, rest) => ({ id: `lab2-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 5, format, ...rest });
const lab2Qr = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

/** A fresh two-by-two book: rows older/young, columns standard/sports. */
function lab2QBook(rng) {
  const e = [[rng.pick([1500, 2000, 2500]), rng.pick([400, 500, 600])], [rng.pick([500, 600, 800]), rng.pick([300, 400, 500])]];
  const f = [[rng.pick([0.07, 0.08]), rng.pick([0.1, 0.11])], [rng.pick([0.12, 0.13]), rng.pick([0.18, 0.2])]];
  const n = e.map((row, a) => row.map((x, b) => Math.round(x * f[a][b])));
  return { e, n, rows: [n[0][0] + n[0][1], n[1][0] + n[1][1]], cols: [n[0][0] + n[1][0], n[0][1] + n[1][1]] };
}

/** The book as a picture table. */
function lab2QTable(book) {
  return { kind: "table", title: "Car-years and claims", header: ["", "Standard", "Sports"], rows: [
    ["Older", `${motorNum(book.e[0][0])} · ${book.n[0][0]}`, `${motorNum(book.e[0][1])} · ${book.n[0][1]}`],
    ["Young", `${motorNum(book.e[1][0])} · ${book.n[1][0]}`, `${motorNum(book.e[1][1])} · ${book.n[1][1]}`],
  ] };
}

export function lab2Q01(rng) {
  const book = lab2QBook(rng);
  const a = rng.int(0, 1);
  const name = a ? "young" : "older";
  const ex = book.e[a][0] + book.e[a][1];
  const answer = lab2Qr(book.rows[a] / ex, 5);
  return lab2Q(1, "Bailey's age step, round 1", "numeric", {
    prompt: `Bailey's method on this book (car-years · claims), both car factors starting at 1. What is the ${name} frequency after the first age step? (5 decimals)`,
    answer, tolerance: 0.000006, unit: "", picture: lab2QTable(book),
    explain: `With car factors at 1: ${name} claims ÷ ${name} car-years = (${book.n[a][0]} + ${book.n[a][1]}) ÷ (${motorNum(book.e[a][0])} + ${motorNum(book.e[a][1])}) = ${book.rows[a]} ÷ ${motorNum(ex)} = ${motorDec(answer, 5)}.`,
  });
}

export function lab2Q02(rng) {
  const book = lab2QBook(rng);
  const fo = lab2Qr(book.rows[0] / (book.e[0][0] + book.e[0][1]), 5);
  const fy = lab2Qr(book.rows[1] / (book.e[1][0] + book.e[1][1]), 5);
  const den = lab2Qr(book.e[0][1] * fo + book.e[1][1] * fy, 2);
  const answer = lab2Qr(book.cols[1] / den, 4);
  return lab2Q(2, "Bailey's car step", "numeric", {
    prompt: `After the first age step the older frequency is ${motorDec(fo, 5)} and the young frequency ${motorDec(fy, 5)}. What sports factor balances the sports column? (4 decimals)`,
    answer, tolerance: 0.0003, unit: "", picture: lab2QTable(book),
    explain: `Sports claims ÷ (older sports car-years × older frequency + young sports car-years × young frequency) = ${book.cols[1]} ÷ (${motorNum(book.e[0][1])} × ${motorDec(fo, 5)} + ${motorNum(book.e[1][1])} × ${motorDec(fy, 5)}) = ${book.cols[1]} ÷ ${motorNum(den, 2)} = ${motorDec(answer, 4)}.`,
  });
}

export function lab2Q03(rng) {
  const book = lab2QBook(rng);
  const a = rng.int(0, 1);
  const name = a ? "young" : "older";
  return lab2Q(3, "The balance property", "numeric", {
    prompt: `Bailey's method has run until nothing changes on this book (car-years · claims). Add the fitted claims of the two ${name} cells. What total do you get?`,
    answer: book.rows[a], tolerance: 0.05, unit: " claims", picture: lab2QTable(book),
    explain: `No arithmetic needed: at convergence every row and column balances, so the ${name} fitted claims add up to the ${name} actual claims, ${book.n[a][0]} + ${book.n[a][1]} = ${book.rows[a]}.`,
  });
}

export function lab2Q04(rng) {
  return lab2Q(4, "What Bailey's fit guarantees", "multiSelect", {
    prompt: "Bailey's method has converged on a two-by-two book. Which statements are true? Select all that apply.",
    options: rng.shuffle([
      { id: "rows", text: "Fitted claims add up to actual claims along each row", why: "True: the age step makes each row balance, and at convergence it stays balanced." },
      { id: "cols", text: "Fitted claims add up to actual claims down each column", why: "True: the car step makes each column balance." },
      { id: "glm", text: "The relativities equal those of a Poisson model with a log link", why: "True: both solve the same balance equations." },
      { id: "cells", text: "Each cell's fitted claims equal its actual claims", why: "False: three numbers cannot match four cells; only totals balance." },
      { id: "one", text: "One age step and one car step are always enough", why: "False: each step unbalances the other factor a little, so rounds repeat until nothing moves." },
    ]),
    answer: ["rows", "cols", "glm"],
    explain: "Bailey's minimum bias method balances every level of every factor: rows and columns, not single cells. Its answer is the Poisson maximum likelihood answer.",
  });
}

export function lab2Q05(rng) {
  const items = [
    { id: "start", text: "Set every car factor to 1" },
    { id: "age", text: "Age step: each age frequency = row claims ÷ Σ exposure × car factor" },
    { id: "car", text: "Car step: each car factor = column claims ÷ Σ exposure × age frequency" },
    { id: "repeat", text: "Repeat both steps until the factors stop changing" },
    { id: "tariff", text: "Read off the base and relativities, and check every total balances" },
  ];
  return lab2Q(5, "Bailey's recipe", "order", {
    prompt: "Put the steps of Bailey's method in order (first at the top).",
    items: rng.shuffle(items.slice()), answer: items.map((i) => i.id),
    explain: "Start the car factors at 1, then alternate age and car steps until nothing moves; the base is the older frequency × the standard factor, and each relativity is a ratio to its base level.",
  });
}

/** Exercise 2. */
export const lab2Exercise = {
  id: "lab2",
  number: 0,
  title: "Fit the Tiny Motor Book by Bailey",
  kicker: "Exercise 2",
  blurb: "Balance rows and columns by hand, round after round, until the factors stop moving.",
  quizHeading: "The check",
  quizLine: "Fresh books every sitting. Pass mark: 80%.",
  world: "lab",
  background: "#233A2E",
  scenes: [lab2Scene1, lab2Decision1, lab2Decision2, lab2Scene2],
  quiz: [lab2Q01, lab2Q02, lab2Q03, lab2Q04, lab2Q05],
  sheet: { lines: [], terms: [] },
};
