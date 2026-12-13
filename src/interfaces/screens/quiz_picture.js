/**
 * quiz_picture.js — draws a question's optional picture on a soft panel to the
 * right of the answer area, and says where the answer area goes instead. Only
 * the formats with room for it (numeric, choice, multiSelect) show a picture;
 * the others keep their full width and ignore it.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { quizPictureLayout } from "../../domain/quiz_picture.js";

/** The answer area's narrower lane, per format, when a picture is shown. */
const quizPictureLanes = {
  numeric: { x: 200 },
  choice: { x: 110, width: 860 },
  multiSelect: { x: 110, width: 860 },
};

/**
 * Where the picture goes for this question, or null when it shows none.
 *
 * @param {Object} question The question.
 * @param {number} promptLines How many lines the prompt took.
 * @returns {{box: {x: number, y: number, width: number, height: number}, lane: Object}|null}
 */
export function quizPicturePlace(question, promptLines) {
  if (!question.picture || !quizPictureLanes[question.format]) return null;
  const top = promptLines >= 3 ? 300 : 264;
  return { box: { x: 1020, y: top, width: 480, height: 716 - top }, lane: quizPictureLanes[question.format] };
}

/**
 * Draw the picture inside its box, on a panel a little larger than the box.
 *
 * @param {SVGGElement} parent The question's group.
 * @param {Object} picture The description.
 * @param {{x: number, y: number, width: number, height: number}} box Where to draw.
 * @returns {SVGGElement} The picture.
 */
export function quizPictureDraw(parent, picture, box) {
  const group = svgEl("g", { class: "quiz-picture", "aria-hidden": "true" }, parent);
  const primitives = quizPictureLayout(picture, box);
  // The panel hugs the drawing rather than filling the whole box.
  const bottom = Math.max(box.y + 120, ...primitives.map(quizPictureBottom));
  svgEl("rect", { class: "quiz-pic-panel", x: box.x - 24, y: box.y - 16, width: box.width + 48, height: Math.min(box.height, bottom - box.y) + 40, rx: 18 }, group);
  for (const primitive of primitives) {
    if (primitive.el === "text") svgText(primitive.text, primitive.attrs, group);
    else svgEl(primitive.el, primitive.attrs, group);
  }
  return group;
}

/** The lowest point a primitive reaches, text counted to its baseline plus a little. @param {Object} primitive @returns {number} */
function quizPictureBottom(primitive) {
  const a = primitive.attrs;
  if (primitive.el === "rect") return a.y + a.height;
  if (primitive.el === "line") return Math.max(a.y1, a.y2);
  if (primitive.el === "circle") return a.cy + a.r;
  return a.y + 8;
}
