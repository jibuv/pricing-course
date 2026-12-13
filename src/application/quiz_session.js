/**
 * quiz_session.js — one sitting of the finale (brief section 6).
 *
 * Pure of any DOM: it builds the questions from the episode's generators with
 * a seed taken when the sitting begins, asks them one at a time through a
 * screen interface passed in, marks each committed answer and summarises the
 * sitting. The screen it talks to provides:
 *
 *   showOpening()            -> Promise<"begin">   the opening card
 *   askQuestion(question, i, total, marks) -> Promise<answer>
 *   showFeedback(question, i, total, marks, mark, answer) -> Promise<void>
 *   showResult(summary)      -> Promise<void>
 *
 * `marks` holds one `{correct}` per question already answered, in order.
 */

import { quizBuild, quizMark, quizSummarise } from "../domain/quiz.js";

/**
 * Run one sitting from the opening card to the result card.
 *
 * @param {Object} options
 * @param {Array<Function>} options.generators One pure generator per question.
 * @param {number} options.seed Taken from the clock when the sitting begins.
 * @param {Object} options.screen The screen interface described above.
 * @returns {Promise<Object>} The summary from `quizSummarise`.
 */
export async function quizSessionRun(options) {
  const { generators, seed, screen } = options;
  await screen.showOpening();
  const questions = quizBuild(generators, seed);
  const marks = [];
  for (let index = 0; index < questions.length; index += 1) {
    const question = questions[index];
    const answer = await screen.askQuestion(question, index, questions.length, marks);
    const mark = quizMark(question, answer);
    marks.push(mark);
    await screen.showFeedback(question, index, questions.length, marks, mark, answer);
  }
  const summary = quizSummarise(questions, marks);
  await screen.showResult(summary);
  return summary;
}

/**
 * An answer that is certainly wrong, shaped for the question's format. Used by
 * `&auto=wrong` and by nothing a learner can reach.
 *
 * @param {Object} question The question being answered.
 * @returns {*} A wrong answer of the right shape.
 */
export function quizSessionWrongAnswer(question) {
  switch (question.format) {
    case "numeric":
    case "chart":
      return question.answer + Math.max(1, (question.tolerance || 0) * 2 + 1);
    case "choice":
    case "spotError": {
      const options = question.options || question.lines || [];
      const other = options.find((option) => option.id !== question.answer);
      return other ? other.id : "none";
    }
    case "multiSelect": {
      const wrong = (question.options || [])
        .filter((option) => !question.answer.includes(option.id))
        .slice(0, question.answer.length)
        .map((option) => option.id);
      return wrong.length === question.answer.length ? wrong : [];
    }
    case "order": {
      const reversed = question.answer.slice().reverse();
      return reversed.some((id, index) => id !== question.answer[index])
        ? reversed : question.answer.slice(1).concat(question.answer[0]);
    }
    case "table": {
      const cells = {};
      for (const [cell, value] of Object.entries(question.answer)) {
        cells[cell] = value + Math.max(1, (question.tolerance || 0) * 2 + 1);
      }
      return cells;
    }
    default:
      return null;
  }
}