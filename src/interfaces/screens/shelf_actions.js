/**
 * shelf_actions.js — the choices over the shelf: when episode 1 is chosen and its
 * film is in progress or finished, three paper tabs ("Continue the film" or
 * "Watch again", "Take the finale", "Cheat sheet"); and at the far right of the
 * plank, two small text controls in the label font, "Export progress" and
 * "Import progress". A bad import shows one line for four seconds.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { quizTabDraw } from "./quiz_tabs.js";
import { progressStoreImport } from "../../infrastructure/progress_store.js";
import { failureReport } from "../../application/failure.js";

const shelfActionsBadFileMs = 4000;

/**
 * The one hidden file chooser the import control opens. A chosen file is read
 * and validated by the progress store; the verdict reaches `onVerdict`.
 *
 * @param {(verdict: Object) => void} onVerdict What to do with the import.
 * @returns {{open: () => void}} Opens the chooser.
 */
export function shelfImportChooser(onVerdict) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.style.display = "none";
  document.body.appendChild(input);
  input.addEventListener("change", async () => {
    const file = input.files && input.files[0];
    input.value = "";
    if (!file) return;
    const verdict = await progressStoreImport(file).catch((error) => {
      failureReport(error, "the progress import");
      return { ok: false };
    });
    onVerdict(verdict);
  });
  return { open: () => input.click() };
}

/**
 * Show the three paper tabs over the shelf and wait for one to be taken.
 *
 * @param {Object} options
 * @param {SVGGElement} options.room The shelf's own group.
 * @param {boolean} options.watched True when the film has been finished.
 * @param {AbortSignal} options.signal Removes the tabs when the shelf is left.
 * @returns {Promise<"film"|"quiz"|"sheet">} The tab taken.
 */
export function shelfChoicesShow(options) {
  const { room, watched, signal } = options;
  const strip = svgEl("g", { class: "shelf-choices" }, room);
  return new Promise((resolve) => {
    const take = (id) => {
      strip.remove();
      resolve(id);
    };
    const tabs = [
      { id: "film", label: watched ? "Watch again" : "Continue the film" },
      { id: "quiz", label: "Take the finale" },
      { id: "sheet", label: "Cheat sheet" },
    ];
    const width = 360;
    const gap = 40;
    const left = (1600 - (width * 3 + gap * 2)) / 2;
    tabs.forEach((tab, index) => {
      quizTabDraw({
        parent: strip, x: left + index * (width + gap), y: 540, width,
        label: tab.label, onChoose: () => take(tab.id),
      });
    });
    const first = strip.querySelector(".quiz-tab");
    if (first) first.focus();
    const onAbort = () => strip.remove();
    if (signal.aborted) onAbort();
    else signal.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Draw the export and import controls at the far right of the plank.
 *
 * @param {Object} options
 * @param {SVGGElement} options.room The shelf's own group.
 * @param {() => void} options.onExport Export was pressed.
 * @param {() => void} options.onImport Import was pressed; opens a file chooser.
 * @returns {{badFile: () => void}} Show the bad-file line for four seconds.
 */
export function shelfActionsDraw(options) {
  const { room, onExport, onImport } = options;
  const controls = svgEl("g", { class: "shelf-actions" }, room);
  const control = (label, x, run) => {
    const node = svgText(label, {
      class: "shelf-action", x, y: 848, "text-anchor": "end",
      tabindex: "0", role: "button", "aria-label": label,
    }, controls);
    const choose = (event) => {
      if (event) event.preventDefault();
      run();
    };
    node.addEventListener("click", choose);
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") choose(event);
    });
    return node;
  };
  control("Export progress", 1330, onExport);
  control("Import progress", 1544, onImport);

  let line = null;
  let timer = 0;
  return {
    /** "That file could not be read." for four seconds. @returns {void} */
    badFile() {
      clearTimeout(timer);
      if (line) line.remove();
      line = svgText("That file could not be read.", {
        class: "shelf-action-error", x: 1544, y: 806, "text-anchor": "end", role: "status",
      }, controls);
      timer = setTimeout(() => { if (line) { line.remove(); line = null; } }, shelfActionsBadFileMs);
    },
  };
}