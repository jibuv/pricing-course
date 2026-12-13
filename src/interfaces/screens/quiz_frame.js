/**
 * quiz_frame.js — the frame every question of the finale is asked in: a strip
 * of 15 pips along the top (the current one bright, answered ones lime gold or
 * ember), the concept small in the label font, the prompt in the caption font
 * at 36, the working area large in the centre and one paper tab beneath it —
 * "Lock in" until the answer is committed, then "Carry on".
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";
import { quizTabDraw } from "./quiz_tabs.js";
import { textWrapLines } from "../../domain/text_wrap.js";

const quizFramePipGap = 36;
const quizFramePromptSize = 36;
/** Georgia's average advance as a share of size, only for measuring wraps.
 * 0.55 leaves room for wide letters, so three lines never reach the options. */
const quizFrameAdvance = 0.55;

/**
 * Draw the frame for one question.
 *
 * @param {Object} options
 * @param {SVGGElement} options.layer The scene layer, emptied first.
 * @param {Object} options.episode `{ background }`.
 * @param {Object} options.question The question being asked.
 * @param {number} options.index Which question, from 0.
 * @param {number} options.total Questions in the sitting.
 * @param {Array<{correct: boolean}>} options.marks Verdicts so far, in order.
 * @param {() => void} options.onCommit The learner locked in.
 * @returns {{group: SVGGElement, setPip: (index: number, correct: boolean) => void,
 *   setReady: (ready: boolean) => void, showFeedback: (text: string) => void,
 *   onCarryOn: (run: () => void) => void, destroy: () => void}} The frame.
 */
export function quizFrameRender(options) {
  const { layer, episode, question, index, total, marks, onCommit } = options;
  svgClear(layer);
  const frame = svgEl("g", { class: "quiz-frame" }, layer);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, style: `fill:${episode.background}` }, frame);

  const pips = [];
  const startX = 800 - ((total - 1) * quizFramePipGap) / 2;
  for (let pip = 0; pip < total; pip += 1) {
    const node = svgEl("circle", {
      class: "quiz-pip", cx: startX + pip * quizFramePipGap, cy: 56, r: 9,
    }, frame);
    if (marks[pip]) node.classList.add(marks[pip].correct ? "quiz-pip-right" : "quiz-pip-wrong");
    if (pip === index) node.classList.add("quiz-pip-current");
    pips.push(node);
  }

  svgText(question.concept, { class: "quiz-concept", x: 110, y: 124 }, frame);
  if (question.source) {
    // A case quotes a real page: name it, and link to it in a new tab.
    const link = svgEl("a", { href: question.source.url, target: "_blank", rel: "noopener", class: "quiz-source" }, frame);
    svgText(`Source: ${question.source.label} ↗`, { x: 1490, y: 124, "text-anchor": "end" }, link);
  }
  const lines = textWrapLines(question.prompt, 1380,
    (text) => text.length * quizFrameAdvance * quizFramePromptSize);
  lines.forEach((line, lineIndex) => {
    svgText(line, { class: "quiz-prompt", x: 110, y: 176 + lineIndex * 46 }, frame);
  });

  const group = svgEl("g", { class: "quiz-area" }, frame);
  let carryOn = null;
  let committed = false;
  const tab = quizTabDraw({
    parent: frame, x: 660, y: 760, width: 280, height: 84, label: "Lock in",
    onChoose: () => {
      if (committed || tab.getAttribute("aria-disabled") === "true") return;
      committed = true;
      onCommit();
    },
  });
  tab.setAttribute("aria-disabled", "true");
  let feedbackLine = null;

  return {
    group,
    /** How many lines the prompt takes; a renderer starts its working area below them. */
    promptLines: lines.length,
    /** Turn one pip lime gold or ember. @returns {void} */
    setPip: (pip, correct) => {
      pips[pip].classList.remove("quiz-pip-current");
      pips[pip].classList.add(correct ? "quiz-pip-right" : "quiz-pip-wrong");
    },
    /** Let the learner commit only when an answer of the right shape is in. @returns {void} */
    setReady: (ready) => tab.setAttribute("aria-disabled", ready ? "false" : "true"),
    /** Show the marking's words in the caption area and offer "Carry on". @returns {void} */
    showFeedback: (text) => {
      frame.classList.add("quiz-frame-locked");
      tab.remove();
      if (feedbackLine) feedbackLine.remove();
      feedbackLine = svgEl("text", {
        class: "quiz-feedback", x: 110, y: 782, role: "status", "aria-live": "polite",
      }, frame);
      const feedbackLines = textWrapLines(text, 1080,
        (candidate) => candidate.length * quizFrameAdvance * 26);
      feedbackLines.forEach((line, lineIndex) => {
        svgEl("tspan", { x: 110, dy: lineIndex === 0 ? 0 : 32 }, feedbackLine).textContent = line;
      });
      const carry = quizTabDraw({
        parent: frame, x: 1270, y: 760, width: 260, height: 84, label: "Carry on",
        onChoose: () => { if (carryOn) { const run = carryOn; carryOn = null; run(); } },
      });
      carry.classList.add("quiz-carry");
      carry.focus();
    },
    /** Register what "Carry on" does; until then it does nothing. @returns {void} */
    onCarryOn: (run) => { carryOn = run; },
    /** Nothing beyond the layer survives the next draw. @returns {void} */
    destroy: () => { carryOn = null; },
  };
}