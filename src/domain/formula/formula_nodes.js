/**
 * formula_nodes.js — the building blocks of a formula, as plain objects.
 * A formula is a tree; every node may carry `id` (so a scene can reveal or
 * move it) and `tone` (a colour name, inherited by everything inside it).
 * Pure data: no layout and no drawing here.
 */

/** @typedef {{kind: string, id?: string, tone?: string}} FormulaNode */

/**
 * Attach the optional id and tone to a node.
 *
 * @param {Object} node A node.
 * @param {{id?: string, tone?: string}} [opts] Options.
 * @returns {Object} The same node.
 */
function formulaWith(node, opts) {
  if (opts && opts.id) node.id = opts.id;
  if (opts && opts.tone) node.tone = opts.tone;
  return node;
}

/** A number, upright: `fNum("0.82")`. */
export function fNum(text, opts) { return formulaWith({ kind: "num", text: String(text) }, opts); }

/** A letter standing for a quantity, italic: `fVar("a")`. */
export function fVar(text, opts) { return formulaWith({ kind: "var", text: String(text) }, opts); }

/** An operator with space either side: `fOp("+")`, `fOp("=")`, `fOp("×")`. */
export function fOp(text, opts) { return formulaWith({ kind: "op", text: String(text) }, opts); }

/** Upright text with no extra space, e.g. a function name: `fText("cos")`. */
export function fText(text, opts) { return formulaWith({ kind: "text", text: String(text) }, opts); }

/** Items side by side. */
export function fRow(items, opts) { return formulaWith({ kind: "row", items }, opts); }

/** A fraction: numerator over denominator with a bar. */
export function fFrac(top, bottom, opts) { return formulaWith({ kind: "frac", top, bottom }, opts); }

/** A superscript: `fSup(fVar("a"), fNum("2"))` is a². */
export function fSup(base, script, opts) { return formulaWith({ kind: "sup", base, script }, opts); }

/** A subscript: `fSub(fVar("a"), fNum("1"))` is a₁. */
export function fSub(base, script, opts) { return formulaWith({ kind: "sub", base, script }, opts); }

/** A square root over its content. */
export function fSqrt(inner, opts) { return formulaWith({ kind: "sqrt", inner }, opts); }

/** Brackets that grow with their content: `open` is "(", "[" or "|". */
export function fParen(inner, open = "(", opts) { return formulaWith({ kind: "paren", inner, open }, opts); }

/** A grid of cells (rows of nodes) between square brackets. */
export function fMatrix(rows, opts) { return formulaWith({ kind: "matrix", rows }, opts); }

/** A large operator (Σ) with limits below and above, then its body. */
export function fBigOp(symbol, below, above, body, opts) {
  return formulaWith({ kind: "bigop", symbol, below, above, body }, opts);
}

/**
 * Collect every id in a formula, in reading order.
 *
 * @param {Object} node A formula node.
 * @returns {string[]} The ids.
 */
export function formulaIds(node) {
  const out = [];
  const visit = (n) => {
    if (!n) return;
    if (n.id) out.push(n.id);
    for (const key of ["items", "top", "bottom", "base", "script", "inner", "below", "above", "body"]) {
      const value = n[key];
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value === "object") visit(value);
    }
    if (n.rows) n.rows.forEach((row) => row.forEach(visit));
  };
  visit(node);
  return out;
}
