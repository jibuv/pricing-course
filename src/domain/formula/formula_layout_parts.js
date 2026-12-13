/**
 * formula_layout_parts.js — placing the larger formula parts: brackets, grids
 * of cells and large operators such as Σ. Called by formula_layout.js, which
 * passes `place` so these helpers never import it back. Pure.
 */

/**
 * Brackets drawn as paths, as tall as their content.
 *
 * @returns {Object} The box, filled in.
 */
export function formulaPlaceParen(box, inner, open, size) {
  const bw = open === "|" ? size * 0.12 : size * 0.28;
  const top = -(inner.a + size * 0.05);
  const bottom = inner.d + size * 0.05;
  inner.x = bw + size * 0.06;
  box.w = inner.x + inner.w + size * 0.06 + bw;
  box.a = -top;
  box.d = bottom;
  box.children.push(inner);
  const right = box.w;
  const mid = (top + bottom) / 2;
  const shapes = {
    "(": [`M ${bw} ${top} Q 0 ${mid} ${bw} ${bottom}`, `M ${right - bw} ${top} Q ${right} ${mid} ${right - bw} ${bottom}`],
    "[": [`M ${bw} ${top} L ${size * 0.04} ${top} L ${size * 0.04} ${bottom} L ${bw} ${bottom}`,
      `M ${right - bw} ${top} L ${right - size * 0.04} ${top} L ${right - size * 0.04} ${bottom} L ${right - bw} ${bottom}`],
    "|": [`M ${bw / 2} ${top} L ${bw / 2} ${bottom}`, `M ${right - bw / 2} ${top} L ${right - bw / 2} ${bottom}`],
  };
  for (const d of shapes[open] || shapes["("]) box.atoms.push({ type: "path", d, width: size * 0.05, tone: box.tone });
  return box;
}

/**
 * A grid of cells between square brackets, centred on the maths axis.
 *
 * @returns {Object} The box, filled in.
 */
export function formulaPlaceMatrix(box, node, size, place, axis) {
  const cells = node.rows.map((row) => row.map((cell) => place(cell, size)));
  const columns = Math.max(...cells.map((row) => row.length));
  const colW = Array.from({ length: columns }, (_, j) => Math.max(...cells.map((row) => (row[j] ? row[j].w : 0))));
  const rowA = cells.map((row) => Math.max(...row.map((c) => c.a)));
  const rowD = cells.map((row) => Math.max(...row.map((c) => c.d)));
  const gapX = size * 0.6;
  const gapY = size * 0.22;
  const bw = size * 0.3;
  const height = rowA.reduce((s, v, i) => s + v + rowD[i], 0) + gapY * (cells.length - 1);
  const top = axis - height / 2;
  let y = top;
  cells.forEach((row, i) => {
    y += rowA[i];
    let x = bw + size * 0.15;
    row.forEach((cell, j) => {
      cell.x = x + (colW[j] - cell.w) / 2;
      cell.y = y;
      box.children.push(cell);
      x += colW[j] + gapX;
    });
    y += rowD[i] + gapY;
  });
  box.w = bw * 2 + size * 0.3 + colW.reduce((s, v) => s + v, 0) + gapX * (columns - 1);
  box.a = -top + size * 0.06;
  box.d = top + height + size * 0.06;
  return formulaPlaceParenAtoms(box, size, -box.a, box.d, bw);
}

/**
 * Square brackets around an already sized box.
 *
 * @returns {Object} The box.
 */
function formulaPlaceParenAtoms(box, size, top, bottom, bw) {
  const right = box.w;
  const inset = size * 0.04;
  box.atoms.push({ type: "path", width: size * 0.05, tone: box.tone, d: `M ${bw} ${top} L ${inset} ${top} L ${inset} ${bottom} L ${bw} ${bottom}` });
  box.atoms.push({ type: "path", width: size * 0.05, tone: box.tone, d: `M ${right - bw} ${top} L ${right - inset} ${top} L ${right - inset} ${bottom} L ${right - bw} ${bottom}` });
  return box;
}

/**
 * A large operator such as Σ with its limits, followed by its body.
 *
 * @returns {Object} The box, filled in.
 */
export function formulaPlaceBigOp(box, node, size, place, measure, tone) {
  const big = size * 1.4;
  const symW = measure(node.symbol, big, false);
  const below = node.below ? place(node.below, size * 0.55) : null;
  const above = node.above ? place(node.above, size * 0.55) : null;
  const opW = Math.max(symW, below ? below.w : 0, above ? above.w : 0);
  const symBase = size * 0.2;
  const symTop = symBase - big * 0.72;
  box.atoms.push({ type: "text", text: node.symbol, x: (opW - symW) / 2, y: symBase, size: big, italic: false, tone });
  box.a = -symTop;
  box.d = symBase + big * 0.08;
  if (below) {
    below.x = (opW - below.w) / 2;
    below.y = box.d + size * 0.06 + below.a;
    box.d = below.y + below.d;
    box.children.push(below);
  }
  if (above) {
    above.x = (opW - above.w) / 2;
    above.y = symTop - size * 0.08 - above.d;
    box.a = -above.y + above.a;
    box.children.push(above);
  }
  const body = place(node.body, size);
  body.x = opW + size * 0.15;
  box.children.push(body);
  box.w = body.x + body.w;
  box.a = Math.max(box.a, body.a);
  box.d = Math.max(box.d, body.d);
  return box;
}

