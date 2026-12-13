/**
 * table.js — the table format: a small table on the stage, one row per item.
 * Given values are set as figures; each missing cell is a figure entry like
 * the numeric one. After locking in, the right figure is written under a wrong
 * entry and nothing can be typed.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { quizEntryCreate } from "../screens/quiz_entry.js";
import { numberEntryFormat } from "../../domain/number_entry.js";
import { formatThousands } from "../../domain/format.js";

const quizTableX = 380;
const quizTableWidth = 840;
const quizTableTop = 280;
const quizTableRowHeight = 92;
const quizTableCellX = 900;
const quizTableCellWidth = 280;

/**
 * Draw the table working area.
 *
 * @param {Object} question The table Question.
 * @param {Object} deps `{ group, layers, signal, onCommit, onDirty, parse }`.
 * @returns {{value: () => (Object|null), autoValue: () => Object,
 *   reveal: (answer: *, mark: Object) => void, focus: () => void,
 *   destroy: () => void}} The area's controls.
 */
export function quizFormatTable(question, deps) {
  const { group, layers, signal, onCommit, onDirty } = deps;
  const entries = new Map();
  const height = question.rows.length * quizTableRowHeight;

  svgEl("rect", {
    class: "quiz-table-paper", x: quizTableX, y: quizTableTop - 16,
    width: quizTableWidth, height: height + 16, rx: 8,
  }, group);

  const refresh = () => {
    const full = [...entries.values()].every((entry) => deps.parse(entry.value()).ok);
    onDirty(full);
  };

  question.rows.forEach((row, index) => {
    const y = quizTableTop + index * quizTableRowHeight;
    if (index > 0) {
      svgEl("line", {
        class: "quiz-table-rule", x1: quizTableX + 20, y1: y - 8,
        x2: quizTableX + quizTableWidth - 20, y2: y - 8,
      }, group);
    }
    svgText(row.label, { class: "quiz-table-label", x: quizTableX + 36, y: y + 46 }, group);
    if (row.value !== null && row.value !== undefined) {
      svgText(formatThousands(row.value), {
        class: "quiz-table-value", x: quizTableCellX + quizTableCellWidth, y: y + 46,
        "text-anchor": "end",
      }, group);
      return;
    }
    const entry = quizEntryCreate({
      layers, signal, size: 44, label: row.label,
      box: { x: quizTableCellX, y: y - 4, width: quizTableCellWidth, height: 64 },
    });
    entry.node.classList.add("quiz-entry-cell");
    entry.node.addEventListener("input", refresh);
    entry.node.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        onCommit();
      }
    });
    entries.set(row.id, entry);
  });

  return {
    value: () => {
      const cells = {};
      for (const [id, entry] of entries) {
        const parsed = deps.parse(entry.value());
        if (!parsed.ok) return null;
        cells[id] = parsed.value;
      }
      return cells;
    },
    autoValue: () => ({ ...question.answer }),
    reveal: (answer, mark) => {
      for (const [id, entry] of entries) {
        entry.lock();
        const parsed = deps.parse(entry.value());
        const right = parsed.ok &&
          Math.abs(parsed.value - question.answer[id]) <= (question.tolerance || 0);
        entry.node.classList.add(right ? "quiz-entry-right" : "quiz-entry-wrong");
        if (!right) {
          const row = question.rows.findIndex((candidate) => candidate.id === id);
          svgText(`= ${numberEntryFormat(question.answer[id])}`, {
            class: "quiz-table-right quiz-after-lock", x: quizTableCellX + quizTableCellWidth,
            y: quizTableTop + row * quizTableRowHeight + 80, "text-anchor": "end",
          }, group);
        }
      }
      void answer; void mark;
    },
    focus: () => { const first = [...entries.values()][0]; if (first) first.focus(); },
    destroy: () => entries.forEach((entry) => entry.destroy()),
  };
}