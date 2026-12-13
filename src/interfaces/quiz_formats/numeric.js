/**
 * numeric.js — the numeric format: one large figure entry in the middle of the
 * stage, its unit beside it, and after locking in the right figure shown next
 * to a wrong entry.
 */

import { svgText } from "../stage/svg.js";
import { quizEntryCreate } from "../screens/quiz_entry.js";
import { numberEntryFormat } from "../../domain/number_entry.js";

const quizNumericBox = { x: 560, y: 400, width: 480, height: 110 };

/**
 * Draw the numeric working area.
 *
 * @param {Object} question The numeric Question.
 * @param {Object} deps `{ group, layers, signal, onCommit, onDirty, lane? }`; `lane.x` moves
 *   the entry left beside a picture.
 * @returns {{value: () => (number|null), autoValue: () => string,
 *   reveal: (answer: *, mark: Object) => void, focus: () => void,
 *   destroy: () => void}} The area's controls.
 */
export function quizFormatNumeric(question, deps) {
  const { group, layers, signal, onCommit, onDirty } = deps;
  // Beside a picture the entry moves left, out of the picture's way.
  const box = deps.lane ? { ...quizNumericBox, x: deps.lane.x } : quizNumericBox;
  const entry = quizEntryCreate({
    layers, box, signal, label: "Your figure",
  });
  const unitX = box.x + box.width + 24;
  if (question.unit) {
    svgText(question.unit, { class: "quiz-unit", x: unitX, y: box.y + 78 }, group);
  }
  entry.node.addEventListener("input", () => onDirty(Boolean(entry.value().trim())));
  entry.node.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onCommit();
    }
  });
  return {
    value: () => {
      const parsed = deps.parse(entry.value());
      return parsed.ok ? parsed.value : null;
    },
    autoValue: () => String(question.answer),
    reveal: (answer, mark) => {
      entry.lock();
      entry.node.classList.add(mark.correct ? "quiz-entry-right" : "quiz-entry-wrong");
      if (!mark.correct) {
        svgText(`= ${numberEntryFormat(question.answer)}${question.unit || ""}`, {
          class: "quiz-right-figure quiz-after-lock", x: unitX, y: box.y + 190,
        }, group);
      }
    },
    focus: () => entry.focus(),
    destroy: () => entry.destroy(),
  };
}