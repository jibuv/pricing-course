/**
 * order.js — the order format: the items as numbered paper tabs in a column.
 * Drag a tab to a new place, or with the keyboard: focus it, Space picks it up,
 * the arrows move it, Space drops it. After locking in, the right order is
 * written beside the column and nothing moves.
 */

import { svgEl, svgText, svgLocalPoint } from "../stage/svg.js";
import { quizTabDraw } from "../screens/quiz_tabs.js";
import { pointerCaptureTake } from "../widgets/pointer_capture.js";

const quizOrderX = 340;
const quizOrderWidth = 920;
const quizOrderTop = 264;
const quizOrderHeight = 76;
const quizOrderGap = 14;
/** The reveal of the right order sits in the free column to the right of the rows. */
const quizOrderRevealX = quizOrderX + quizOrderWidth + 40;

/**
 * Draw the ordering working area.
 *
 * @param {Object} question The order Question.
 * @param {Object} deps `{ group, svg, signal, onCommit, onDirty }`.
 * @returns {{value: () => string[], autoValue: () => string[],
 *   reveal: (answer: *, mark: Object) => void, focus: () => void,
 *   destroy: () => void}} The area's controls.
 */
export function quizFormatOrder(question, deps) {
  const { group, svg, signal, onCommit, onDirty } = deps;
  const step = quizOrderHeight + quizOrderGap;
  const items = question.items.map((item) => ({ ...item }));
  let order = items.map((item) => item.id);
  let locked = false;
  let held = null;
  let dragging = null;

  const place = (animate) => {
    order.forEach((id, index) => {
      const row = rows.get(id);
      row.node.setAttribute("transform", `translate(${quizOrderX} ${quizOrderTop + index * step})`);
      row.position.textContent = String(index + 1);
      if (animate) row.tab.classList.add("quiz-order-settling");
    });
  };
  const slotAt = (y) => Math.max(0, Math.min(order.length - 1,
    Math.round((y - quizOrderTop - quizOrderHeight / 2) / step)));
  const moveTo = (id, slot) => {
    const from = order.indexOf(id);
    if (from === slot) return;
    order.splice(from, 1);
    order.splice(slot, 0, id);
    place(true);
    onDirty(true);
  };

  const rows = new Map();
  for (const item of items) {
    const node = svgEl("g", { class: "quiz-order-row" }, group);
    const tab = quizTabDraw({
      parent: node, x: 0, y: 0, width: quizOrderWidth, height: quizOrderHeight,
      label: item.text, onChoose: () => {},
    });
    tab.classList.add("quiz-order-tab");
    const label = tab.querySelector(".quiz-tab-label");
    label.setAttribute("text-anchor", "start");
    label.setAttribute("x", 90);
    const position = svgText("", { class: "quiz-order-position", x: 44, y: quizOrderHeight / 2 + 12, "text-anchor": "middle" }, tab);
    rows.set(item.id, { node, tab, position });

    tab.addEventListener("keydown", (event) => {
      if (locked) return;
      const slot = order.indexOf(item.id);
      if (event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        held = held === item.id ? null : item.id;
        tab.classList.toggle("quiz-order-held", held === item.id);
        tab.setAttribute("aria-label", held === item.id
          ? `${item.text}. Picked up: arrows move it, Space drops it.` : item.text);
      } else if (held === item.id && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
        event.preventDefault();
        moveTo(item.id, slot + (event.key === "ArrowUp" ? -1 : 1));
        tab.focus();
      } else if (event.key === "Enter" && held === null) {
        event.preventDefault();
        onCommit();
      }
    });
    tab.addEventListener("pointerdown", (event) => {
      if (locked) return;
      event.preventDefault();
      dragging = { id: item.id, pointerId: event.pointerId };
      tab.classList.add("quiz-order-held");
      pointerCaptureTake(tab, event.pointerId);
    });
    tab.addEventListener("pointermove", (event) => {
      if (!dragging || dragging.id !== item.id) return;
      moveTo(item.id, slotAt(svgLocalPoint(svg, event.clientX, event.clientY).y));
    });
    const drop = () => {
      if (!dragging || dragging.id !== item.id) return;
      dragging = null;
      tab.classList.remove("quiz-order-held");
      tab.focus();
    };
    tab.addEventListener("pointerup", drop);
    tab.addEventListener("pointercancel", drop);
  }
  place(false);
  svgText("The right order", {
    class: "quiz-order-right-heading quiz-after-lock", x: quizOrderRevealX,
    y: quizOrderTop + 24,
  }, group);

  return {
    value: () => order.slice(),
    autoValue: () => question.answer.slice(),
    /** Put a whole ordering in place, as the automatic run does. @param {string[]} wanted @returns {void} */
    apply: (wanted) => {
      order = wanted.slice();
      place(true);
      onDirty(true);
    },
    reveal: (answer, mark) => {
      locked = true;
      held = null;
      const texts = new Map(items.map((item) => [item.id, item.text]));
      question.answer.forEach((id, index) => {
        svgText(`${index + 1}. ${texts.get(id)}`, {
          class: "quiz-order-right quiz-after-lock", x: quizOrderRevealX,
          y: quizOrderTop + 64 + index * 32,
        }, group);
      });
      const misplaced = order.some((id, index) => id !== question.answer[index]);
      for (const row of rows.values()) {
        row.tab.classList.remove("quiz-order-held");
        row.tab.setAttribute("aria-disabled", "true");
        row.tab.classList.add(misplaced ? "quiz-option-faded" : "quiz-option-right");
      }
      void answer; void mark;
    },
    focus: () => rows.get(order[0]).tab.focus(),
    destroy: () => {},
  };
}