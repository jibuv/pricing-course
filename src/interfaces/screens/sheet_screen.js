/**
 * sheet_screen.js — the cheat sheet: one sheet of paper lying on the
 * deep water, slightly tilted, headed "Episode 1 · Shapes and numbers". The lines
 * run down the left, colour-keyed with the episode's meanings; the glossary
 * terms down the right. It fits one screen at 1600 x 900 without
 * scrolling. "Print" prints just the sheet; the tabs go back or to the finale.
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";
import { quizTabRow, quizTabDraw } from "./quiz_tabs.js";
import { textWrapLines } from "../../domain/text_wrap.js";

const sheetPaper = { x: 70, y: 36, width: 1460, height: 724, tilt: -0.8 };
const sheetLeftX = 120;
const sheetLeftWidth = 700;
const sheetRightX = 880;
const sheetRightWidth = 630;
const sheetBodySize = 22;
/** Georgia's average advance as a share of size, only for measuring wraps. */
const sheetAdvance = 0.5;

/**
 * Write one wrapped paragraph and return the y after it.
 *
 * @param {SVGGElement} parent Where to write.
 * @param {Array<{text: string, tone?: string}>|string} content Spans or words.
 * @param {number} x Left edge.
 * @param {number} y Baseline of the first line.
 * @param {number} width Width the text may take.
 * @param {string} className The text's class.
 * @returns {number} The y the next paragraph may start from.
 */
function sheetParagraph(parent, content, x, y, width, className, leading = 28) {
  const spans = typeof content === "string" ? [{ text: content }] : content;
  const whole = spans.map((span) => span.text).join("").replace(/\s+/g, " ").trim();
  const lines = textWrapLines(whole, width, (text) => text.length * sheetAdvance * sheetBodySize);
  // One tone per character of the normalised text, so a span may break across
  // lines without losing its colour. Runs of spaces collapse to one.
  const tones = [];
  let lastWasSpace = true;
  for (const span of spans) {
    for (const ch of span.text.replace(/\s+/g, " ")) {
      if (ch === " ") {
        if (lastWasSpace) continue;
        lastWasSpace = true;
      } else {
        lastWasSpace = false;
      }
      tones.push(span.tone || null);
    }
  }
  while (tones.length > whole.length) tones.pop();
  const node = svgText("", { class: className, x, y }, parent);
  let at = 0;
  lines.forEach((line, lineIndex) => {
    const row = svgEl("tspan", { x, dy: lineIndex === 0 ? 0 : leading }, node);
    let piece = null;
    let pieceTone;
    for (const ch of line) {
      const tone = tones[at] || null;
      if (!piece || tone !== pieceTone) {
        piece = svgEl("tspan", tone ? { class: `sheet-tone-${tone}` } : {}, row);
        pieceTone = tone;
      }
      piece.textContent += ch;
      at += 1;
    }
    // Keep the space the wrap dropped at the end of the line, so the text
    // reads back as the design wrote it; SVG folds it away when drawn.
    if (lineIndex < lines.length - 1 && piece) {
      piece.textContent += " ";
      at += 1;
    }
  });
  return y + lines.length * leading;
}

/**
 * Draw the cheat sheet.
 *
 * @param {Object} options
 * @param {SVGGElement} options.layer The scene layer, emptied first.
 * @param {Object} options.episode `{ number, title, background }`.
 * @param {Array<Object>} options.lines The cheat-sheet lines.
 * @param {Array<Object>} options.terms The glossary terms.
 * @param {(id: "shelf"|"quiz") => void} options.onChoose A tab was taken.
 * @param {() => void} [options.onPrint] Prints the sheet; defaults to window.print.
 * @returns {void}
 */
export function sheetScreenRender(options) {
  const { layer, episode, lines, terms, onChoose } = options;
  svgClear(layer);
  const scene = svgEl("g", { class: "sheet-screen" }, layer);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, style: `fill:${episode.background}` }, scene);

  const tilted = svgEl("g", {
    class: "sheet-tilt",
    transform: `rotate(${sheetPaper.tilt} 800 400)`,
  }, scene);
  svgEl("rect", {
    class: "sheet-shadow", x: sheetPaper.x + 14, y: sheetPaper.y + 18,
    width: sheetPaper.width, height: sheetPaper.height, rx: 6,
  }, tilted);
  svgEl("rect", {
    class: "sheet-paper", x: sheetPaper.x, y: sheetPaper.y,
    width: sheetPaper.width, height: sheetPaper.height, rx: 6,
  }, tilted);
  svgText(episode.kicker || `Episode ${episode.number} · ${episode.title}`, {
    class: "sheet-heading", x: sheetLeftX, y: 116,
  }, tilted);
  svgEl("line", { class: "sheet-rule", x1: sheetLeftX, y1: 140, x2: 1480, y2: 140 }, tilted);
  svgEl("line", { class: "sheet-fold", x1: 850, y1: 160, x2: 850, y2: 740 }, tilted);

  let y = 186;
  for (const line of lines) {
    // Copy the spans: wrapping consumes them.
    const parts = line.parts.map((part) => ({ ...part }));
    y = sheetParagraph(tilted, parts, sheetLeftX, y, sheetLeftWidth, "sheet-line");
    if (line.note) {
      y = sheetParagraph(tilted, line.note, sheetLeftX + 24, y - 2, sheetLeftWidth - 24, "sheet-note");
    }
    y += 14;
  }

  let termY = 180;
  for (const entry of terms) {
    svgText(entry.term, { class: "sheet-term", x: sheetRightX, y: termY }, tilted);
    termY = sheetParagraph(tilted, entry.definition, sheetRightX, termY + 26,
      sheetRightWidth, "sheet-definition", 25) + 6;
  }

  quizTabDraw({
    parent: scene, x: 1360, y: 794, width: 170, height: 76, label: "Print",
    onChoose: () => (options.onPrint || (() => window.print()))(),
  });
  quizTabRow(scene, [
    { label: "Back to the shelf", onChoose: () => onChoose("shelf") },
    { label: "Take the finale", onChoose: () => onChoose("quiz") },
  ], 794, 380);
}