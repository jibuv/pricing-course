import { test } from "node:test";
import assert from "node:assert/strict";
import { formulaLayout, formulaAtomsAbsolute } from "../../../../src/domain/formula/formula_layout.js";
import {
  fNum, fVar, fOp, fRow, fFrac, fSup, fSub, fSqrt, fParen, fMatrix, fBigOp, formulaIds,
} from "../../../../src/domain/formula/formula_nodes.js";

const env = { size: 40, measure: (text, size) => text.length * size * 0.5 };

test("a row places its items side by side with no overlap", () => {
  const box = formulaLayout(fRow([fVar("a"), fOp("+"), fNum("12")]), env);
  const [a, plus, twelve] = box.children;
  assert.equal(plus.x, a.x + a.w);
  assert.equal(twelve.x, plus.x + plus.w);
  assert.equal(box.w, a.w + plus.w + twelve.w);
});

test("operators get space either side; numbers do not", () => {
  assert.ok(formulaLayout(fOp("+"), env).w > formulaLayout(fNum("+"), env).w);
});

test("a fraction is as wide as its wider part, with the top above the bar and the bottom below", () => {
  const box = formulaLayout(fFrac(fNum("0.82"), fNum("0.911 × 0.927")), env);
  const [top, bottom] = box.children;
  assert.ok(box.w >= Math.max(top.w, bottom.w));
  const bar = box.atoms.find((atom) => atom.type === "line");
  assert.ok(top.y + top.d <= bar.y1);
  assert.ok(bottom.y - bottom.a >= bar.y1);
});

test("a superscript is raised and smaller; a subscript is lowered", () => {
  const sup = formulaLayout(fSup(fVar("a"), fNum("2")), env);
  const sub = formulaLayout(fSub(fVar("a"), fNum("1")), env);
  assert.ok(sup.children[1].y < 0);
  assert.ok(sub.children[1].y > 0);
  assert.ok(sup.children[1].atoms[0].size < env.size);
});

test("a square root draws its sign over the whole content", () => {
  const box = formulaLayout(fSqrt(fRow([fNum("0.81"), fOp("+"), fNum("0.01")])), env);
  const inner = box.children[0];
  assert.ok(box.w > inner.x + inner.w);
  assert.ok(box.a > inner.a);
});

test("brackets grow with a tall content", () => {
  const flat = formulaLayout(fParen(fNum("1")), env);
  const tall = formulaLayout(fParen(fFrac(fNum("1"), fNum("2"))), env);
  assert.ok(tall.a + tall.d > flat.a + flat.d);
});

test("a matrix lines its cells up in columns and rows", () => {
  const box = formulaLayout(fMatrix([[fNum("1"), fNum("22")], [fNum("333"), fNum("4")]]), env);
  const [c00, c01, c10, c11] = box.children;
  assert.equal(c00.y, c01.y);
  assert.equal(c10.y, c11.y);
  assert.ok(c10.y > c00.y);
  assert.ok(c01.x > c10.x + c10.w);
  assert.equal(box.atoms.length, 2);
});

test("a large operator puts its limits below and above", () => {
  const box = formulaLayout(fBigOp("Σ", fNum("i=1"), fNum("4"), fVar("x")), env);
  const below = box.children.find((c) => c.node.text === "i=1");
  const above = box.children.find((c) => c.node.text === "4");
  assert.ok(below.y > 0 && above.y < 0);
});

test("ids and tones reach the atoms they contain", () => {
  const formula = fRow([fVar("a", { id: "left", tone: "animal" }), fOp("·"), fVar("b", { id: "right" })], { tone: "paper" });
  assert.deepEqual(formulaIds(formula), ["left", "right"]);
  const atoms = formulaAtomsAbsolute(formulaLayout(formula, env));
  assert.deepEqual(atoms.map((atom) => atom.ids), [["left"], [], ["right"]]);
  assert.deepEqual(atoms.map((atom) => atom.tone), ["animal", "paper", "paper"]);
});

test("an unknown node kind is an error", () => {
  assert.throws(() => formulaLayout({ kind: "nope" }, env), /unknown formula node/);
});
