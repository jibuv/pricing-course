/**
 * quiz_screen.js — the finale on the stage: it gives `quizSessionRun` a screen
 * built from the opening card, the question frame, one renderer per format and
 * the result card, and owns the automatic run (`&auto=1` answers everything
 * rightly, `&auto=wrong` wrongly, 400 ms between steps).
 */

import { quizSessionRun, quizSessionWrongAnswer } from "../../application/quiz_session.js";
import { motionAbortError } from "../stage/motion.js";
import { numberEntryParse, numberEntryFormat } from "../../domain/number_entry.js";
import { quizOpeningRender } from "./quiz_opening.js";
import { quizFrameRender } from "./quiz_frame.js";
import { quizResultRender } from "./quiz_result.js";
import { quizPicturePlace, quizPictureDraw } from "./quiz_picture.js";
import { quizFormatNumeric } from "../quiz_formats/numeric.js";
import { quizFormatChart } from "../quiz_formats/chart.js";
import { quizFormatChoice } from "../quiz_formats/choice.js";
import { quizFormatOrder } from "../quiz_formats/order.js";
import { quizFormatTable } from "../quiz_formats/table.js";
import { quizFormatSpotError } from "../quiz_formats/spot_error.js";

const quizAutoStepMs = 400;

const quizFormatRenderers = {
  numeric: quizFormatNumeric,
  chart: quizFormatChart,
  choice: quizFormatChoice,
  multiSelect: quizFormatChoice,
  order: quizFormatOrder,
  table: quizFormatTable,
  spotError: quizFormatSpotError,
};

/**
 * Run the finale for one episode.
 *
 * @param {Object} options
 * @param {Object} options.stage The stage from `stageCreate`.
 * @param {Object} options.episode The playable episode.
 * @param {Array<Function>} options.generators The episode's question generators.
 * @param {Object} options.route `{ auto, autoWrong }`.
 * @param {{signal: AbortSignal, reducedMotion: boolean}} options.env
 * @param {Function} options.animate Animate one node and resolve when it ends.
 * @param {(ms: number) => Promise<void>} options.wait Pause, cut short on abort.
 * @param {(id: "again"|"sheet"|"shelf") => void} options.onChoose A result tab was taken.
 * @param {(summary: Object) => void} options.onFinished The sitting ended.
 * @returns {Promise<Object>} The sitting's summary.
 */
export function quizScreenRun(options) {
  const { stage, episode, generators, route, env, animate, wait, onChoose, onFinished } = options;
  const { signal } = env;

  // The question on screen right now: its frame, its working area and the
  // promise "Carry on" resolves. Only one question is ever asked at a time.
  let current = null;
  const onAbort = () => {
    const error = motionAbortError();
    if (current) { current.reject(error); current = null; }
    if (opening) { opening.reject(error); opening = null; }
  };
  let opening = null;
  if (signal.aborted) return Promise.reject(motionAbortError());
  signal.addEventListener("abort", onAbort, { once: true });

  /** Ask one question and resolve with the committed answer. */
  const askQuestion = (question, index, total, marks) => new Promise((resolve, reject) => {
    let area = null;
    let done = false;
    const commit = () => {
      if (done || !area) return;
      const answer = area.value();
      if (answer === null || answer === undefined) return;
      done = true;
      resolve(answer);
    };
    const frame = quizFrameRender({
      layer: stage.sceneRoot, episode, question, index, total, marks, onCommit: commit,
    });
    const renderer = quizFormatRenderers[question.format];
    const place = quizPicturePlace(question, frame.promptLines);
    if (place) quizPictureDraw(frame.group, question.picture, place.box);
    area = renderer(question, {
      group: frame.group, layers: stage.layers, svg: stage.svg, signal, promptLines: frame.promptLines,
      lane: place ? place.lane : null,
      onCommit: commit, onDirty: (ready) => frame.setReady(ready), parse: numberEntryParse,
    });
    current = {
      frame, area, reject,
      carry: new Promise((resolveCarry) => {
        frame.onCarryOn(() => { area.destroy(); frame.destroy(); resolveCarry(); });
      }),
    };
    area.focus();
    if (route.auto) {
      (async () => {
        await wait(quizAutoStepMs);
        const answer = route.autoWrong ? quizSessionWrongAnswer(question) : question.answer;
        quizAutoFill(question, area, answer);
        await wait(quizAutoStepMs);
        commit();
      })().catch(() => {});
    }
  });

  const sitting = quizSessionRun({
    generators, seed: Date.now() % 2147483647,
    screen: {
      showOpening: () => new Promise((resolve, reject) => {
        opening = { reject };
        quizOpeningRender({ layer: stage.sceneRoot, episode, signal })
          .then((begun) => { opening = null; resolve(begun); }, reject);
        if (route.auto) wait(quizAutoStepMs).then(() => quizAutoBegin(stage)).catch(() => {});
      }),
      askQuestion,
      showFeedback: async (question, index, total, marks, mark, answer) => {
        const { frame, area, carry } = current;
        area.reveal(answer, mark);
        frame.setPip(index, mark.correct);
        frame.showFeedback(mark.feedback);
        if (route.auto) {
          await wait(quizAutoStepMs);
          quizAutoCarry(stage);
        }
        await carry;
      },
      showResult: async (summary) => {
        current = null;
        onFinished(summary);
        const card = quizResultRender({
          layer: stage.sceneRoot, episode, summary, env, animate, onChoose,
        });
        await card.arrive();
      },
    },
  });
  return sitting.finally(() => signal.removeEventListener("abort", onAbort));
}

/** Press Begin for the automatic run. @returns {void} */
function quizAutoBegin(stage) {
  const tab = stage.sceneRoot.querySelector(".quiz-opening .quiz-tab");
  if (tab) tab.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

/** Put an answer into the working area for the automatic run. @returns {void} */
function quizAutoFill(question, area, answer) {
  if (question.format === "numeric" || question.format === "chart" || question.format === "table") {
    const inputs = document.querySelectorAll(".quiz-entry");
    const cells = question.format === "table" ? Object.entries(answer) : [["one", answer]];
    inputs.forEach((input, index) => {
      const value = question.format === "table" ? cells[index][1] : answer;
      input.value = numberEntryFormat(value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    return;
  }
  if (question.format === "order") { area.apply(answer); return; }
  const wanted = question.format === "multiSelect" ? answer : [answer];
  const options = question.options || question.lines || [];
  const tabs = document.querySelectorAll(".quiz-option, .quiz-spot-row");
  wanted.forEach((id) => {
    const position = options.findIndex((option) => option.id === id);
    if (tabs[position]) tabs[position].dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

/** Press Carry on for the automatic run. @returns {void} */
function quizAutoCarry(stage) {
  const tab = stage.sceneRoot.querySelector(".quiz-carry");
  if (tab) tab.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}