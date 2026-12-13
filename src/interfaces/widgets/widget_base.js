/**
 * widget_base.js — what every interaction widget shares: the promise the scene
 * awaits, listeners that come off when the scene is left, pointer dragging in
 * stage units, a visible focus ring, and the automatic answer under `auto`.
 *
 * A widget draws into `interaction.root` with `svgEl`, takes its environment
 * from `deps.env = { signal, reducedMotion }`, and resolves with the learner's
 * result or rejects with an abort error. Nothing here knows any widget type.
 */

import { svgEl, svgLocalPoint } from "../stage/svg.js";
import { motionAbortError } from "../stage/motion.js";
import { pointerCaptureTake, pointerCaptureRelease } from "./pointer_capture.js";

/** How long an automatic answer waits before it acts for the learner. */
export const widgetAutoDelayMs = 600;

/**
 * Start an interaction. `run` receives the settlement handles and draws the
 * widget; it may return a promise, whose failure (other than an abort) rejects
 * the ask. Every listener added through `on` comes off on abort or finish.
 *
 * @param {Object} interaction The interaction a scene asked for.
 * @param {Object} deps `{ svg, animate, env, hint, auto }`.
 * @param {(handles: {resolve: Function, reject: Function, on: Function, aborted: () => boolean,
 *   later: (ms: number) => Promise<void>}) => (void|Promise<void>)} run Draws and drives the widget.
 * @returns {Promise<*>} The learner's result.
 */
export function widgetBegin(interaction, deps, run) {
  const signal = deps.env.signal;
  const removers = [];
  let settled = false;
  let resolveAsk = () => {};
  let rejectAsk = () => {};
  const ask = new Promise((resolve, reject) => {
    resolveAsk = resolve;
    rejectAsk = reject;
  });

  const cleanup = () => {
    for (const remove of removers) remove();
    removers.length = 0;
  };
  // A finished widget lets go: a tab clicked last keeps no focus, so Space and the
  // arrows reach the film again, and the controls stop showing it as in use.
  const release = () => {
    const active = typeof document !== "undefined" ? document.activeElement : null;
    if (active && interaction.root && typeof interaction.root.contains === "function" &&
        interaction.root.contains(active) && typeof active.blur === "function") active.blur();
    widgetActive(deps, false);
  };
  const finish = (value) => {
    if (settled) return;
    settled = true;
    cleanup();
    release();
    resolveAsk(value);
  };
  const fail = (error) => {
    if (settled) return;
    settled = true;
    cleanup();
    release();
    rejectAsk(error);
  };
  const on = (node, type, handler, options) => {
    node.addEventListener(type, handler, options);
    removers.push(() => node.removeEventListener(type, handler, options));
  };
  const later = (ms) => new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(motionAbortError());
      return;
    }
    if (deps.env.fast) {
      // Rebuilding a page: the widget answers at once.
      resolve();
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    const abort = () => {
      clearTimeout(timer);
      reject(motionAbortError());
    };
    signal.addEventListener("abort", abort, { once: true });
    removers.push(() => {
      clearTimeout(timer);
      signal.removeEventListener("abort", abort);
    });
  });

  on(signal, "abort", () => fail(motionAbortError()));
  if (signal.aborted) {
    fail(motionAbortError());
    return ask;
  }
  try {
    const running = run({ resolve: finish, reject: fail, on, aborted: () => settled || signal.aborted, later });
    if (running && typeof running.catch === "function") {
      running.catch(fail);
    }
  } catch (error) {
    fail(error);
  }
  return ask;
}

/**
 * Drag a node with pointer events, in stage units. `onMove` receives the point
 * under the pointer plus the offset from where the drag began; `onEnd` receives
 * the release point. The node keeps the pointer captured until release.
 *
 * @param {Element} node The element the pointer goes down on.
 * @param {SVGSVGElement} svg The stage.
 * @param {(event: PointerEvent) => {x: number, y: number}} origin Where the handle is when grabbed.
 * @param {(point: {x: number, y: number}, offset: {x: number, y: number}) => void} onMove
 * @param {(point: {x: number, y: number}) => void} onEnd
 * @param {(node: Element, type: string, handler: Function) => void} on Register a removable listener.
 * @returns {void}
 */
export function widgetPointerDrag(node, svg, origin, onMove, onEnd, on) {
  on(node, "pointerdown", (event) => {
    event.preventDefault();
    if (typeof node.focus === "function") node.focus();
    const start = svgLocalPoint(svg, event.clientX, event.clientY);
    const from = origin(event);
    const offset = { x: from.x - start.x, y: from.y - start.y };
    pointerCaptureTake(node, event.pointerId);
    node.classList.add("widget-dragging");
    const move = (moved) => {
      const point = svgLocalPoint(svg, moved.clientX, moved.clientY);
      onMove({ x: point.x + offset.x, y: point.y + offset.y }, offset);
    };
    const up = (ended) => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerup", up);
      node.removeEventListener("pointercancel", up);
      node.classList.remove("widget-dragging");
      pointerCaptureRelease(node, ended.pointerId);
      const point = svgLocalPoint(svg, ended.clientX, ended.clientY);
      onEnd({ x: point.x + offset.x, y: point.y + offset.y });
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerup", up);
    node.addEventListener("pointercancel", up);
  });
}

/**
 * A focus ring in signal white around a rectangle, shown while the node has
 * keyboard focus. SVG outlines are not drawn by every browser, so the ring is
 * a drawn rectangle.
 *
 * @param {Element} node The focusable element.
 * @param {Element} parent Where to draw the ring (same coordinates as the box).
 * @param {{x: number, y: number, width: number, height: number, rx?: number}} box The ring's box.
 * @param {(node: Element, type: string, handler: Function) => void} on Register a removable listener.
 * @returns {Element} The ring.
 */
export function widgetFocusRing(node, parent, box, on) {
  const pad = 8;
  const ring = svgEl("rect", {
    class: "widget-focus-ring",
    x: box.x - pad, y: box.y - pad, width: box.width + pad * 2, height: box.height + pad * 2,
    rx: (box.rx || 0) + pad,
  }, parent);
  on(node, "focus", () => ring.classList.add("widget-focus-on"));
  on(node, "blur", () => ring.classList.remove("widget-focus-on"));
  return ring;
}

/**
 * Tell the film controls a learner interaction is under way (they stay on
 * screen) and, when it ends, that it is over.
 *
 * @param {Object} deps Widget dependencies, with optional `onActive`.
 * @param {boolean} active True while the learner is acting.
 * @returns {void}
 */
export function widgetActive(deps, active) {
  if (deps.onActive) deps.onActive(active);
}
