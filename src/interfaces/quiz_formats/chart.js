/**
 * chart.js — the chart format: the level drawn as a stepped amber area over
 * months 1 to 12, gridlines and a labelled scale at every step, a vertical line
 * at the month asked about, and a figure entry beneath it.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { quizEntryCreate } from "../screens/quiz_entry.js";
import { numberEntryFormat } from "../../domain/number_entry.js";
import { formatThousands } from "../../domain/format.js";

const quizChartPlot = { x: 150, y: 370, width: 740, height: 290 };
const quizChartEntry = { x: 1040, y: 420, width: 400, height: 100 };

/**
 * Draw the stepped area, its scale and the month marker.
 *
 * @param {Object} chart `{ points: [{month, value}], askMonth }`.
 * @param {SVGGElement} group Where the chart is drawn.
 * @returns {void}
 */
function quizChartDraw(chart, group) {
  const { x, y, width, height } = quizChartPlot;
  const { points, askMonth } = chart;
  const levels = [...new Set(points.map((point) => point.value))].sort((a, b) => a - b);
  const top = levels[levels.length - 1];
  const bottom = Math.min(0, levels[0]);
  const scale = (value) => y + height - ((value - bottom) / (top - bottom || 1)) * height;
  const monthX = (month) => x + (month / 12) * width;

  for (const level of levels.concat(bottom === levels[0] ? [] : [bottom])) {
    const lineY = scale(level);
    svgEl("line", { class: "quiz-chart-grid", x1: x, y1: lineY, x2: x + width, y2: lineY }, group);
    svgText(formatThousands(level), {
      class: "quiz-chart-scale", x: x - 16, y: lineY + 8, "text-anchor": "end",
    }, group);
  }
  svgEl("line", { class: "quiz-chart-axis", x1: x, y1: y + height, x2: x + width, y2: y + height }, group);

  // The stepped area: each month holds its value to the month's end.
  let path = `M${x} ${scale(points[0].value)}`;
  points.forEach((point, index) => {
    const end = monthX(point.month);
    path += `H${end}`;
    if (index < points.length - 1) path += `V${scale(points[index + 1].value)}`;
  });
  svgEl("path", { class: "quiz-chart-area", d: `${path}V${y + height}H${x}Z` }, group);
  svgEl("path", { class: "quiz-chart-line", d: path }, group);

  for (const month of [1, 3, 6, 9, 12]) {
    svgText(String(month), {
      class: "quiz-chart-month", x: monthX(month), y: y + height + 34, "text-anchor": "middle",
    }, group);
  }
  svgText("month", { class: "quiz-chart-month", x: x + width + 20, y: y + height + 34 }, group);

  const askX = monthX(askMonth);
  svgEl("line", { class: "quiz-chart-ask", x1: askX, y1: y - 14, x2: askX, y2: y + height }, group);
  svgText(`month ${askMonth}`, {
    class: "quiz-chart-ask-label", x: askX, y: y - 26, "text-anchor": "middle",
  }, group);
}

/**
 * Draw the chart working area.
 *
 * @param {Object} question The chart Question.
 * @param {Object} deps `{ group, layers, signal, onCommit, onDirty, parse }`.
 * @returns {Object} The same controls as the numeric area.
 */
export function quizFormatChart(question, deps) {
  const { group, layers, signal, onCommit, onDirty } = deps;
  quizChartDraw(question.chart, group);
  svgText("Level held at the end of", {
    class: "quiz-area-label", x: quizChartEntry.x, y: quizChartEntry.y - 56,
  }, group);
  svgText("the month asked about", {
    class: "quiz-area-label", x: quizChartEntry.x, y: quizChartEntry.y - 26,
  }, group);
  const entry = quizEntryCreate({
    layers, box: quizChartEntry, signal, label: "The level you read from the chart",
  });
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
        svgText(`= ${numberEntryFormat(question.answer)}`, {
          class: "quiz-right-figure quiz-after-lock", x: quizChartEntry.x, y: quizChartEntry.y + 160,
        }, group);
      }
    },
    focus: () => entry.focus(),
    destroy: () => entry.destroy(),
  };
}