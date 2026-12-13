/**
 * spot_error.js — the spotError format: the lines of working as table rows on
 * the stage. The learner selects the line where the working first goes wrong;
 * after locking in, that line is outlined in lime gold and a wrong pick in
 * ember, and nothing can be changed.
 */

import { svgEl, svgText } from "../stage/svg.js";

const quizSpotX = 300;
const quizSpotWidth = 1000;
const quizSpotTop = 270;
const quizSpotRowHeight = 78;

/**
 * Draw the lines-of-working area.
 *
 * @param {Object} question The spotError Question.
 * @param {Object} deps `{ group, signal, onCommit, onDirty }`.
 * @returns {{value: () => (string|null), autoValue: () => string,
 *   reveal: (answer: *, mark: Object) => void, focus: () => void,
 *   destroy: () => void}} The area's controls.
 */
export function quizFormatSpotError(question, deps) {
  const { group, signal, onCommit, onDirty } = deps;
  let picked = null;
  let locked = false;
  const rows = question.lines.map((line, index) => {
    const y = quizSpotTop + index * quizSpotRowHeight;
    const row = svgEl("g", {
      class: "quiz-spot-row", transform: `translate(${quizSpotX} ${y})`,
      tabindex: "0", role: "button", "aria-pressed": "false", "aria-label": line.text,
    }, group);
    svgEl("rect", { class: "quiz-spot-plate", x: 0, y: 0, width: quizSpotWidth, height: quizSpotRowHeight - 12, rx: 8 }, row);
    svgText(String.fromCharCode(97 + index), {
      class: "quiz-spot-letter", x: 34, y: (quizSpotRowHeight - 12) / 2 + 9,
    }, row);
    svgText(line.text, {
      class: "quiz-spot-text", x: 76, y: (quizSpotRowHeight - 12) / 2 + 9,
    }, row);
    const pick = (event) => {
      if (event) event.preventDefault();
      if (locked) return;
      picked = line.id;
      for (const entry of rows) {
        const on = entry.id === picked;
        entry.row.classList.toggle("quiz-spot-selected", on);
        entry.row.setAttribute("aria-pressed", on ? "true" : "false");
      }
      onDirty(true);
    };
    row.addEventListener("click", pick);
    row.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Spacebar") pick(event);
      else if (event.key === "Enter" && picked) {
        event.preventDefault();
        onCommit();
      }
    });
    return { row, id: line.id };
  });

  return {
    value: () => picked,
    autoValue: () => question.answer,
    reveal: (answer, mark) => {
      locked = true;
      for (const entry of rows) {
        entry.row.setAttribute("aria-disabled", "true");
        entry.row.classList.remove("quiz-spot-selected");
        if (entry.id === question.answer) entry.row.classList.add("quiz-spot-right");
        else if (entry.id === picked) entry.row.classList.add("quiz-spot-wrong");
      }
      void answer; void mark;
    },
    focus: () => rows[0].row.focus(),
    destroy: () => { void signal; },
  };
}