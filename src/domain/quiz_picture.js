/**
 * quiz_picture.js — pure layout for a question's optional picture. A question
 * may carry `picture`, a small description; this turns it into drawing
 * primitives inside a box, so the screen only has to draw them.
 *
 * Kinds:
 *   { kind: "bars", rows: [{ label, value, text?, tone? }], max?, title? }
 *   { kind: "vector", values: [number], labels?: [string], places?, title? }
 *   { kind: "line", min, max, ticks: [number], marks?: [{ value, label, tone? }], places?, title? }
 *   { kind: "table", header: [string], rows: [[string|number]], title? }
 *
 * A primitive is `{ el: "rect"|"line"|"circle"|"text", attrs, text? }`; a tone
 * becomes `style: "fill: var(--tone-NAME)"` (or stroke for lines).
 */

import { formatFixed } from "./format.js";

/** The kinds this layout knows. */
export const quizPictureKinds = ["bars", "vector", "line", "table"];

const quizPictureTitleGap = 46;

/** A fill style for a tone. @param {string} tone @returns {string} */
function quizPictureFill(tone) {
  return `fill: var(--tone-${tone || "sun"})`;
}

/** Text primitive. @returns {Object} */
function quizPictureText(text, x, y, cls, anchor = "start", extra = {}) {
  return { el: "text", text: String(text), attrs: { x, y, class: cls, "text-anchor": anchor, ...extra } };
}

/** Horizontal bars, one row per label. @returns {Object[]} */
function quizPictureBars(picture, box) {
  const out = [];
  const rows = picture.rows;
  const step = Math.min(64, box.height / rows.length);
  const labelWidth = Math.round(box.width * 0.3);
  const barX = box.x + labelWidth;
  const barWidth = box.width - labelWidth - 96;
  const max = picture.max || Math.max(...rows.map((row) => Math.abs(row.value)), 1e-9);
  rows.forEach((row, index) => {
    const mid = box.y + index * step + step / 2;
    const length = Math.max(2, (Math.abs(row.value) / max) * barWidth);
    out.push(quizPictureText(row.label, barX - 14, mid + 8, "quiz-pic-label", "end"));
    out.push({ el: "rect", attrs: { x: barX, y: mid - 14, width: barWidth, height: 28, rx: 7, class: "quiz-pic-track" } });
    out.push({ el: "rect", attrs: { x: barX, y: mid - 14, width: length, height: 28, rx: 7, class: "quiz-pic-bar", style: quizPictureFill(row.tone) } });
    out.push(quizPictureText(row.text !== undefined ? row.text : formatFixed(row.value, 2), barX + barWidth + 12, mid + 8, "quiz-pic-value"));
  });
  return out;
}

/** A strip of cells, one per number, shaded by size and sign. @returns {Object[]} */
function quizPictureVector(picture, box) {
  const out = [];
  const values = picture.values;
  const cell = Math.min(104, box.width / values.length);
  const left = box.x + (box.width - cell * values.length) / 2;
  const top = box.y + 20;
  const max = Math.max(...values.map((value) => Math.abs(value)), 1e-9);
  values.forEach((value, index) => {
    const x = left + index * cell;
    const strength = 0.25 + 0.75 * (Math.abs(value) / max);
    out.push({ el: "rect", attrs: { x: x + 4, y: top, width: cell - 8, height: 84, rx: 10, class: "quiz-pic-cell",
      style: `${quizPictureFill(value < 0 ? "sky" : "sun")}; fill-opacity: ${formatFixed(strength, 2)}` } });
    out.push(quizPictureText(formatFixed(value, picture.places === undefined ? 2 : picture.places), x + cell / 2, top + 52, "quiz-pic-cell-value", "middle"));
    if (picture.labels && picture.labels[index] !== undefined) {
      out.push(quizPictureText(picture.labels[index], x + cell / 2, top + 120, "quiz-pic-label", "middle"));
    }
  });
  return out;
}

/** A number line with ticks and marked points. @returns {Object[]} */
function quizPictureLine(picture, box) {
  const out = [];
  const axisY = box.y + Math.min(box.height / 2, 150);
  const span = picture.max - picture.min || 1;
  const at = (value) => box.x + 20 + ((value - picture.min) / span) * (box.width - 40);
  const places = picture.places === undefined ? 2 : picture.places;
  out.push({ el: "line", attrs: { x1: at(picture.min), y1: axisY, x2: at(picture.max), y2: axisY, class: "quiz-pic-axis" } });
  for (const tick of picture.ticks) {
    out.push({ el: "line", attrs: { x1: at(tick), y1: axisY - 12, x2: at(tick), y2: axisY + 12, class: "quiz-pic-tick" } });
    out.push(quizPictureText(formatFixed(tick, places), at(tick), axisY + 44, "quiz-pic-label", "middle"));
  }
  (picture.marks || []).forEach((mark, index) => {
    const lift = 40 + (index % 2) * 44;
    out.push({ el: "circle", attrs: { cx: at(mark.value), cy: axisY, r: 11, class: "quiz-pic-mark", style: quizPictureFill(mark.tone) } });
    out.push(quizPictureText(mark.label, at(mark.value), axisY - lift, "quiz-pic-value", "middle", { style: quizPictureFill(mark.tone) }));
  });
  return out;
}

/** A small table with a header row. @returns {Object[]} */
function quizPictureTable(picture, box) {
  const out = [];
  const columns = picture.header.length;
  const width = box.width / columns;
  const rowHeight = Math.min(52, box.height / (picture.rows.length + 1));
  picture.header.forEach((head, column) => {
    out.push(quizPictureText(head, box.x + column * width + width / 2, box.y + rowHeight / 2 + 8, "quiz-pic-head", "middle"));
  });
  out.push({ el: "line", attrs: { x1: box.x, y1: box.y + rowHeight, x2: box.x + box.width, y2: box.y + rowHeight, class: "quiz-pic-rule" } });
  picture.rows.forEach((row, index) => {
    const y = box.y + (index + 1) * rowHeight + rowHeight / 2 + 8;
    row.forEach((value, column) => {
      out.push(quizPictureText(value, box.x + column * width + width / 2, y, "quiz-pic-value", "middle"));
    });
  });
  return out;
}

const quizPictureLayouts = { bars: quizPictureBars, vector: quizPictureVector, line: quizPictureLine, table: quizPictureTable };

/**
 * Lay a picture out inside a box.
 *
 * @param {Object} picture The question's picture description.
 * @param {{x: number, y: number, width: number, height: number}} box Where it may draw.
 * @returns {Object[]} Primitives, all inside the box; empty for an unknown kind.
 */
export function quizPictureLayout(picture, box) {
  const layout = picture && quizPictureLayouts[picture.kind];
  if (!layout) return [];
  const out = [];
  let inner = box;
  if (picture.title) {
    out.push(quizPictureText(picture.title, box.x, box.y + 26, "quiz-pic-title"));
    inner = { ...box, y: box.y + quizPictureTitleGap, height: box.height - quizPictureTitleGap };
  }
  return out.concat(layout(picture, inner));
}
