/**
 * formula_layout.js — place every part of a formula. Pure: text widths come
 * from `env.measure(text, size, italic)`, which the browser answers with real
 * font measurements and tests answer with a table.
 *
 * A placed box: `{ node, x, y, w, a, d, atoms, children }`. `x` and `y` place the
 * box's baseline-left origin inside its parent; `a` and `d` are its height above
 * and depth below the baseline. Atoms (`text`, `line`, `path`) are relative to
 * the box's own origin. The maths axis (where fraction bars sit) is 0.28 × size
 * above the baseline.
 */

import { formulaPlaceParen, formulaPlaceMatrix, formulaPlaceBigOp } from "./formula_layout_parts.js";

/**
 * Lay out a formula.
 *
 * @param {Object} node The formula (see formula_nodes.js).
 * @param {{size: number, measure: function(string, number, boolean): number}} env Font size and measurer.
 * @returns {Object} The placed root box.
 */
export function formulaLayout(node, env) {
  return formulaPlace(node, env.size, node.tone || null, env.measure);
}

/**
 * Place one node at a size, with the tone it inherits.
 *
 * @returns {Object} A placed box.
 */
function formulaPlace(node, size, inherited, measure) {
  const tone = node.tone || inherited;
  const place = (child, childSize) => formulaPlace(child, childSize, tone, measure);
  const box = { node, x: 0, y: 0, w: 0, a: size * 0.75, d: size * 0.25, atoms: [], children: [], tone };
  const axis = -size * 0.28;
  switch (node.kind) {
    case "num": case "var": case "op": case "text": {
      const italic = node.kind === "var";
      const pad = node.kind === "op" ? size * 0.22 : 0;
      box.w = measure(node.text, size, italic) + 2 * pad;
      box.atoms.push({ type: "text", text: node.text, x: pad, y: 0, size, italic, tone });
      return box;
    }
    case "row": {
      let cursor = 0;
      box.a = 0; box.d = 0;
      for (const item of node.items) {
        const child = place(item, size);
        child.x = cursor;
        cursor += child.w;
        box.a = Math.max(box.a, child.a);
        box.d = Math.max(box.d, child.d);
        box.children.push(child);
      }
      box.w = cursor;
      if (!node.items.length) { box.a = size * 0.75; box.d = size * 0.25; }
      return box;
    }
    case "frac": {
      const top = place(node.top, size * 0.9);
      const bottom = place(node.bottom, size * 0.9);
      const gap = size * 0.14;
      box.w = Math.max(top.w, bottom.w) + size * 0.3;
      top.x = (box.w - top.w) / 2;
      top.y = axis - gap - top.d;
      bottom.x = (box.w - bottom.w) / 2;
      bottom.y = axis + gap + bottom.a;
      box.a = -top.y + top.a;
      box.d = bottom.y + bottom.d;
      box.children.push(top, bottom);
      box.atoms.push({ type: "line", x1: size * 0.08, y1: axis, x2: box.w - size * 0.08, y2: axis, width: size * 0.05, tone });
      return box;
    }
    case "sup": case "sub": {
      const base = place(node.base, size);
      const script = place(node.script, size * 0.62);
      script.x = base.w + size * 0.03;
      script.y = node.kind === "sup" ? -size * 0.42 : size * 0.22;
      box.w = script.x + script.w;
      box.a = Math.max(base.a, script.a - script.y);
      box.d = Math.max(base.d, script.d + script.y);
      box.children.push(base, script);
      return box;
    }
    case "sqrt": {
      const inner = place(node.inner, size);
      const tick = size * 0.55;
      const topY = -(inner.a + size * 0.12);
      inner.x = tick + size * 0.06;
      box.w = inner.x + inner.w + size * 0.08;
      box.a = -topY + size * 0.06;
      box.d = inner.d + size * 0.04;
      box.children.push(inner);
      box.atoms.push({
        type: "path", width: size * 0.05, tone,
        d: `M ${size * 0.04} ${-size * 0.3} L ${size * 0.17} ${-size * 0.37} L ${size * 0.32} ${inner.d} L ${tick} ${topY} L ${box.w} ${topY}`,
      });
      return box;
    }
    case "paren": return formulaPlaceParen(box, place(node.inner, size), node.open, size);
    case "matrix": return formulaPlaceMatrix(box, node, size, place, axis);
    case "bigop": return formulaPlaceBigOp(box, node, size, place, measure, tone);
    default: throw new Error(`unknown formula node "${node.kind}"`);
  }
}

/**
 * Every atom with absolute coordinates (origin = the root's baseline-left),
 * and the ids of the boxes that contain it. Used by tests and hit checks.
 *
 * @param {Object} placed The root box.
 * @returns {Object[]} Atoms with `ax`, `ay` and `ids`.
 */
export function formulaAtomsAbsolute(placed) {
  const out = [];
  const walk = (box, ox, oy, ids) => {
    const x = ox + box.x;
    const y = oy + box.y;
    const here = box.node.id ? [...ids, box.node.id] : ids;
    for (const atom of box.atoms) out.push({ ...atom, ax: x, ay: y, ids: here });
    for (const child of box.children) walk(child, x, y, here);
  };
  walk(placed, 0, 0, []);
  return out;
}
