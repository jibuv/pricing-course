/**
 * formula_draw.js — draw a laid-out formula into the stage, measuring text
 * with the browser's own fonts, and return a handle to every part that has an
 * id so a scene can reveal, colour or move it.
 *
 * Tones become `style="fill: var(--tone-NAME)"`: each colour world defines its
 * `--tone-*` properties (see styles/formula.css). Parts with an id get an extra
 * inner group, so animating its transform never disturbs its position.
 */

import { svgEl } from "../stage/svg.js";
import { formulaLayout } from "../../domain/formula/formula_layout.js";

const formulaWidthCache = new Map();

/**
 * A measurer that asks the browser how wide a piece of formula text is.
 *
 * @param {Element} host An SVG element in the document to measure inside.
 * @returns {function(string, number, boolean): number} measure(text, size, italic).
 */
export function formulaMeasurer(host) {
  return (text, size, italic) => {
    const key = `${text}|${italic ? 1 : 0}`;
    if (!formulaWidthCache.has(key)) {
      const probe = svgEl("text", { class: `formula-glyph${italic ? " formula-italic" : ""}`, style: "font-size: 100px", opacity: 0 }, host);
      probe.textContent = text;
      const width = probe.getComputedTextLength();
      probe.remove();
      formulaWidthCache.set(key, width > 0 ? width : text.length * 55);
    }
    return (formulaWidthCache.get(key) * size) / 100;
  };
}

/**
 * Colour style for a tone name.
 *
 * @param {string|null} tone e.g. "animal".
 * @param {string} property "fill" or "stroke".
 * @returns {string|undefined} A style attribute value.
 */
function formulaToneStyle(tone, property, size) {
  const colour = tone ? `${property}: var(--tone-${tone}, var(--colour-paper))` : "";
  const font = size ? `font-size: ${size}px` : "";
  return [colour, font].filter(Boolean).join("; ") || undefined;
}

/**
 * Draw a formula.
 *
 * @param {Object} ctx The scene context (uses `ctx.root` unless `opts.parent` is given).
 * @param {Object} formula A formula tree.
 * @param {{x: number, y: number, size?: number, align?: "left"|"centre"|"right", parent?: Element}} opts
 *   Position of the baseline; `align` says which end of the formula sits at x.
 * @returns {{group: Element, parts: Map<string, Element>, box: Object}} The drawing.
 */
export function formulaDraw(ctx, formula, opts) {
  const parent = opts.parent || ctx.root;
  const size = opts.size || 44;
  const box = formulaLayout(formula, { size, measure: formulaMeasurer(parent) });
  const shift = opts.align === "centre" ? box.w / 2 : opts.align === "right" ? box.w : 0;
  const group = svgEl("g", { class: "formula", transform: `translate(${opts.x - shift} ${opts.y})` }, parent);
  const parts = new Map();
  formulaDrawBox(box, group, parts);
  return { group, parts, box };
}

/**
 * Draw one placed box and its children.
 *
 * @returns {void}
 */
function formulaDrawBox(box, parent, parts) {
  const outer = svgEl("g", { transform: `translate(${box.x} ${box.y})` }, parent);
  let host = outer;
  if (box.node.id) {
    host = svgEl("g", { class: "formula-part", "data-part": box.node.id }, outer);
    parts.set(box.node.id, host);
  }
  for (const atom of box.atoms) {
    if (atom.type === "text") {
      const text = svgEl("text", {
        class: `formula-glyph${atom.italic ? " formula-italic" : ""}`, x: atom.x, y: atom.y,
        style: formulaToneStyle(atom.tone, "fill", atom.size),
      }, host);
      text.textContent = atom.text;
    } else if (atom.type === "line") {
      svgEl("line", {
        class: "formula-stroke", x1: atom.x1, y1: atom.y1, x2: atom.x2, y2: atom.y2,
        "stroke-width": atom.width, style: formulaToneStyle(atom.tone, "stroke"),
      }, host);
    } else {
      svgEl("path", {
        class: "formula-stroke", d: atom.d, "stroke-width": atom.width, style: formulaToneStyle(atom.tone, "stroke"),
      }, host);
    }
  }
  for (const child of box.children) formulaDrawBox(child, host, parts);
}

/**
 * Hide the named parts, then reveal them one after another (the formula
 * "builds" term by term). Each part fades in and settles from slightly below.
 *
 * @param {Object} ctx The scene context.
 * @param {{parts: Map<string, Element>}} drawing From formulaDraw.
 * @param {string[]} ids Parts in the order they appear.
 * @param {{each?: number, gap?: number}} [timing] Milliseconds per part and between parts.
 * @returns {Promise<void>}
 */
export async function formulaBuild(ctx, drawing, ids, timing = {}) {
  formulaHide(drawing, ids);
  for (const id of ids) {
    await formulaReveal(ctx, drawing, id, timing.each || 450);
    if (timing.gap) await ctx.wait(timing.gap);
  }
}

/**
 * Hide parts without animation (for a formula that will build later).
 *
 * @param {{parts: Map<string, Element>}} drawing From formulaDraw.
 * @param {string[]} ids The parts.
 * @returns {void}
 */
export function formulaHide(drawing, ids) {
  for (const id of ids) {
    const part = drawing.parts.get(id);
    if (part) part.style.opacity = "0";
  }
}

/**
 * Reveal one part.
 *
 * @returns {Promise<void>}
 */
export async function formulaReveal(ctx, drawing, id, ms = 450) {
  const part = drawing.parts.get(id);
  if (!part) throw new Error(`formula has no part "${id}"`);
  await ctx.animate(part, [
    { opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" },
  ], { duration: ms, easing: "ease-out" });
  part.style.opacity = "1";
}
