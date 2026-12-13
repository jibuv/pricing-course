/**
 * quiz_result.js — the finale's result card: the score large, "Passed" in lime
 * gold or "Not yet" in ember with the pass line, each missed question's concept
 * and where it came from, and three paper tabs. On a pass a "Passed" stamp
 * thumps onto the card.
 */

import { svgEl, svgText, svgClear } from "../stage/svg.js";
import { quizTabRow } from "./quiz_tabs.js";
import { quizNeeded } from "../../domain/quiz.js";

/**
 * Draw the result card.
 *
 * @param {Object} options
 * @param {SVGGElement} options.layer The scene layer, emptied first.
 * @param {Object} options.episode `{ background }`.
 * @param {Object} options.summary From `quizSummarise`.
 * @param {(id: "again"|"sheet"|"results"|"shelf") => void} options.onChoose A tab was taken.
 * @param {{signal: AbortSignal, reducedMotion: boolean}} options.env
 * @param {Function} options.animate Animate one node and resolve when it ends.
 * @returns {{arrive: () => Promise<void>}} The card's entrance.
 */
export function quizResultRender(options) {
  const { layer, episode, summary, onChoose, env, animate } = options;
  svgClear(layer);
  const card = svgEl("g", { class: "quiz-result" }, layer);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, style: `fill:${episode.background}` }, card);
  svgText(episode.quizHeading || "The finale", { class: "quiz-kicker", x: 800, y: 150, "text-anchor": "middle" }, card);
  svgText(`${summary.correct} of ${summary.total}`, {
    class: "quiz-result-score", x: 800, y: 280, "text-anchor": "middle",
  }, card);
  svgText(summary.passed ? "Passed" : "Not yet", {
    class: summary.passed ? "quiz-result-verdict-pass" : "quiz-result-verdict-fail",
    x: 800, y: 360, "text-anchor": "middle",
  }, card);
  svgText(`${quizNeeded(summary.total)} are needed to pass.`, {
    class: "quiz-result-line", x: 800, y: 410, "text-anchor": "middle",
  }, card);

  // Missed concepts, two columns so all fifteen fit above the tabs.
  const columns = summary.missed.length > 7 ? 2 : 1;
  const perColumn = Math.ceil(summary.missed.length / columns);
  summary.missed.forEach((miss, index) => {
    const column = Math.floor(index / perColumn);
    const row = index % perColumn;
    const x = columns === 1 ? 800 : 180 + column * 720;
    svgText(miss.fromEpisode ? `${miss.concept} · from episode ${miss.fromEpisode}` : miss.concept, {
      class: "quiz-result-missed", x, y: 466 + row * 34,
      "text-anchor": columns === 1 ? "middle" : "start",
    }, card);
  });

  // A sitting with no cheat sheet (spaced review) offers the results page instead.
  quizTabRow(card, [
    { label: "Sit it again", onChoose: () => onChoose("again") },
    episode.sheet ? { label: "Cheat sheet", onChoose: () => onChoose("sheet") } : { label: "Results", onChoose: () => onChoose("results") },
    { label: "Back to the shelf", onChoose: () => onChoose("shelf") },
  ], 760, 380);

  const stampPlace = svgEl("g", { transform: "translate(1210 250)" }, card);
  const stamp = svgEl("g", { class: "quiz-stamp", opacity: 0 }, stampPlace);
  svgEl("circle", { class: "quiz-stamp-ring", cx: 0, cy: 0, r: 84 }, stamp);
  svgEl("circle", { class: "quiz-stamp-inner", cx: 0, cy: 0, r: 70 }, stamp);
  svgText("Passed", { class: "quiz-stamp-word", x: 0, y: 12, "text-anchor": "middle" }, stamp);

  return {
    /** Fade the card up; on a pass, thump the stamp onto it. @returns {Promise<void>} */
    async arrive() {
      await animate(card, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 }, env);
      if (!summary.passed) return;
      stamp.setAttribute("opacity", "1");
      await animate(stamp, [
        { transform: "scale(1.6) rotate(-9deg)", opacity: 0 },
        { transform: "scale(0.96) rotate(-3deg)", opacity: 1 },
        { transform: "scale(1) rotate(-4deg)", opacity: 1 },
      ], { duration: 260, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" }, env);
    },
  };
}