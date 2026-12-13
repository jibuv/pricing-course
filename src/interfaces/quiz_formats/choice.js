/**
 * choice.js — the choice and multiSelect formats: the options as wide paper
 * tabs stacked on the stage. Choice selects one; multiSelect marks a small
 * square on each tab and only lets the learner commit once the number asked
 * for is selected. After locking in, the right options are outlined in lime
 * gold and nothing can be changed.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { quizTabDraw } from "../screens/quiz_tabs.js";
import { textWrapLines } from "../../domain/text_wrap.js";

const quizChoiceX = 260;
const quizChoiceWidth = 1080;
const quizChoiceTop = 264;
/** Where the options start after a prompt of three lines or more. */
const quizChoiceTopAfterLong = 296;
const quizChoiceHeight = 84;
const quizChoiceGap = 14;
const quizChoiceFontSize = 26;
/** Georgia's average advance as a share of size, only for measuring wraps. */
const quizChoiceAdvance = 0.5;

/**
 * Draw the options working area.
 *
 * @param {Object} question The choice or multiSelect Question.
 * @param {Object} deps `{ group, signal, onCommit, onDirty, promptLines, lane? }`; `lane`
 *   `{ x, width }` narrows the options beside a picture.
 * @returns {{value: () => (string|string[]|null), autoValue: () => *,
 *   reveal: (answer: *, mark: Object) => void, focus: () => void,
 *   destroy: () => void}} The area's controls.
 */
export function quizFormatChoice(question, deps) {
  const { group, signal, onCommit, onDirty } = deps;
  const multi = question.format === "multiSelect";
  const wanted = multi ? question.answer.length : 1;
  const selected = new Set();
  let locked = false;

  const top = (deps.promptLines || 0) >= 3 ? quizChoiceTopAfterLong : quizChoiceTop;
  // Beside a picture the options take a narrower lane on the left.
  const laneX = deps.lane ? deps.lane.x : quizChoiceX;
  const laneWidth = deps.lane ? deps.lane.width : quizChoiceWidth;
  const height = Math.min(quizChoiceHeight,
    (460 - quizChoiceGap * (question.options.length - 1)) / question.options.length);
  const tabs = question.options.map((option, index) => {
    const tab = quizTabDraw({
      parent: group, x: laneX, y: top + index * (height + quizChoiceGap),
      width: laneWidth, height, label: option.text,
      onChoose: () => pick(option.id),
    });
    tab.classList.add("quiz-option");
    tab.setAttribute("aria-pressed", "false");
    if (multi) {
      svgEl("rect", {
        class: "quiz-option-marker", x: 22, y: height / 2 - 11, width: 22, height: 22, rx: 3,
      }, tab);
    }
    // Long options wrap onto up to three lines inside the tab.
    const label = tab.querySelector(".quiz-tab-label");
    const textX = multi ? 66 : 34;
    const room = laneWidth - textX - 30;
    const lines = textWrapLines(option.text, room,
      (text) => text.length * quizChoiceAdvance * quizChoiceFontSize).slice(0, 3);
    label.remove();
    const lineHeight = height < 80 ? 26 : 30;
    const firstY = height / 2 + 9 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, lineIndex) => {
      svgText(line, {
        class: "quiz-tab-label", x: textX, y: firstY + lineIndex * lineHeight,
        "text-anchor": "start",
      }, tab);
    });
    return { tab, id: option.id };
  });

  const pick = (id) => {
    if (locked) return;
    if (multi) {
      if (selected.has(id)) selected.delete(id);
      else if (selected.size < wanted) selected.add(id);
      else { selected.delete([...selected][0]); selected.add(id); }
    } else {
      selected.clear();
      selected.add(id);
    }
    for (const entry of tabs) {
      const on = selected.has(entry.id);
      entry.tab.classList.toggle("quiz-option-selected", on);
      entry.tab.setAttribute("aria-pressed", on ? "true" : "false");
    }
    onDirty(selected.size === wanted);
  };

  const onKey = (event) => {
    if (event.key === "Enter" && selected.size === wanted) {
      event.preventDefault();
      onCommit();
    }
  };
  group.addEventListener("keydown", onKey);
  const onAbort = () => group.removeEventListener("keydown", onKey);
  if (signal) signal.addEventListener("abort", onAbort, { once: true });

  return {
    value: () => {
      if (selected.size !== wanted) return null;
      return multi ? [...selected] : [...selected][0];
    },
    autoValue: () => (multi ? question.answer.slice() : question.answer),
    reveal: (answer, mark) => {
      locked = true;
      const right = new Set(multi ? question.answer : [question.answer]);
      for (const entry of tabs) {
        entry.tab.setAttribute("aria-disabled", "true");
        entry.tab.classList.remove("quiz-option-selected");
        if (right.has(entry.id)) entry.tab.classList.add("quiz-option-right");
        else if (selected.has(entry.id)) entry.tab.classList.add("quiz-option-wrong");
        else entry.tab.classList.add("quiz-option-faded");
      }
      void mark;
    },
    focus: () => tabs[0].tab.focus(),
    destroy: () => {
      group.removeEventListener("keydown", onKey);
      if (signal) signal.removeEventListener("abort", onAbort);
    },
  };
}