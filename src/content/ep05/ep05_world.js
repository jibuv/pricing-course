/**
 * ep05_world.js — pictures episode 5 shares: a balance scale that tilts by
 * actual against predicted claims, a smooth tween for moving geometry, and the
 * Tiny Motor Book's log-likelihood hill with a tangent line that can slide.
 * Everything draws through ctx, so any page can be rebuilt by `setup`.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";
import { motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum } from "../shared/motor_format.js";

const ep05Book = bibleFigures.ep05.book;

/**
 * Move a number smoothly from one value to another, calling `fn` on every frame
 * (instant in fast mode). Uses countTo on a hidden node, so it pauses and aborts
 * with the film.
 *
 * @returns {Promise<void>}
 */
export function ep05Tween(ctx, from, to, ms, fn) {
  const dummy = ctx.el("text", { x: -100, y: -100, style: "opacity: 0" });
  return ctx.countTo(dummy, from, to, ms, (v) => { fn(v); return ""; }).then(() => dummy.remove());
}

/** How far a scale tips for a gap between actual (left) and predicted (right), in degrees. */
function ep05ScaleAngle(left, right) {
  const share = (right - left) / Math.max(left, 1);
  return Math.max(-18, Math.min(18, share * 90));
}

/**
 * A balance scale with its base on y: actual claims in the left pan, predicted
 * claims in the right pan. `set(left, right)` redraws at once; `tilt` animates.
 *
 * @param {{label?: string, scale?: number, places?: number, hideText?: boolean}} [opts] Options.
 * @returns {{group: Element, set: function(number, number): void, tilt: function(Object, number, number, number=): Promise<void>, now: function(): number[]}} The scale.
 */
export function ep05Scale(ctx, parent, x, y, opts = {}) {
  const k = opts.scale || 1;
  const places = opts.places ?? 1;
  const group = ctx.el("g", { class: "ep05-scale", transform: `translate(${x} ${y}) scale(${k})` }, parent);
  const post = "fill: rgba(251,241,220,0.75)";
  ctx.el("rect", { x: -70, y: -10, width: 140, height: 14, rx: 7, style: post }, group);
  ctx.el("rect", { x: -6, y: -172, width: 12, height: 166, rx: 5, style: post }, group);
  const beam = ctx.el("line", { x1: -125, y1: -170, x2: 125, y2: -170, style: "stroke: var(--tone-paper); stroke-width: 9; stroke-linecap: round" }, group);
  const cap = ctx.el("circle", { cx: 0, cy: -170, r: 13, style: "fill: var(--tone-cost); stroke: #2A160A; stroke-width: 3" }, group);
  const pan = (tone) => {
    const g = ctx.el("g", {}, group);
    const s1 = ctx.el("line", { x1: 0, y1: 0, x2: -66, y2: 58, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, g);
    const s2 = ctx.el("line", { x1: 0, y1: 0, x2: 66, y2: 58, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, g);
    ctx.el("path", { d: "M -76 58 Q 0 142 76 58 Z", style: `fill: var(--tone-${tone}); fill-opacity: 0.45; stroke: var(--tone-${tone}); stroke-width: 4` }, g);
    const text = sceneText(ctx, g, "", 0, 88, { anchor: "middle", tone: "paper", size: 27 });
    return { g, text, s1, s2 };
  };
  const left = pan("claims");
  const right = pan("model");
  if (opts.label) sceneText(ctx, group, opts.label, 0, 42, { anchor: "middle", size: 28 });
  let state = [0, 0];
  const draw = (l, r) => {
    state = [l, r];
    const a = (ep05ScaleAngle(l, r) * Math.PI) / 180;
    const dx = 125 * Math.cos(a);
    const dy = 125 * Math.sin(a);
    beam.setAttribute("x1", -dx); beam.setAttribute("y1", -170 - dy);
    beam.setAttribute("x2", dx); beam.setAttribute("y2", -170 + dy);
    left.g.setAttribute("transform", `translate(${-dx} ${-170 - dy})`);
    right.g.setAttribute("transform", `translate(${dx} ${-170 + dy})`);
    const blank = opts.hideText || (l === 0 && r === 0);
    left.text.textContent = blank ? "" : motorNum(l, Number.isInteger(l) ? 0 : places);
    right.text.textContent = blank ? "" : motorNum(r, places);
    const level = !(l === 0 && r === 0) && Math.abs(l - r) < 0.05;
    cap.style.fill = level ? "var(--tone-right)" : "var(--tone-cost)";
  };
  draw(0, 0);
  return {
    group,
    set: draw,
    now: () => state.slice(),
    tilt: (c, l, r, ms = 1200) => {
      const [l0, r0] = state;
      return ep05Tween(c, 0, 1, ms, (t) => {
        const e = 1 - (1 - t) ** 3;
        draw(t >= 1 ? l : l0 + (l - l0) * e, t >= 1 ? r : r0 + (r - r0) * e);
      });
    },
  };
}

/** The log-likelihood ℓ(λ) = N ln λ − λE of the whole Tiny Motor Book. */
export function ep05LogLik(lam) {
  return ep05Book.claims * Math.log(lam) - lam * ep05Book.exposure;
}

/** The slope of ℓ at λ: N/λ − E. */
export function ep05Slope(lam) {
  return ep05Book.claims / lam - ep05Book.exposure;
}

/**
 * The log-likelihood hill: axes, the curve (hidden until `drawCurve`), a point
 * and a tangent line that `at(λ)` moves.
 *
 * @param {{x?: number, y?: number, width?: number, height?: number}} [spec] Layout (bottom-left corner).
 * @returns {Object} `{ group, axes, curve, at, drawCurve, tangent, dot, readout }`.
 */
export function ep05Hill(ctx, parent, spec = {}) {
  const group = ctx.el("g", { class: "ep05-hill" }, parent);
  const axes = motorAxes(ctx, group, {
    x: spec.x ?? 300, y: spec.y ?? 560, width: spec.width ?? 1000, height: spec.height ?? 420,
    xmin: 0.06, xmax: 0.15, ymin: -1230, ymax: -1175,
    xticks: [0.06, 0.08, 0.1, 0.12, 0.14].map((v) => ({ v, t: motorNum(v, 2) })),
    yticks: [-1220, -1200, -1180].map((v) => ({ v, t: motorNum(v) })),
    xlabel: "λ, claims per car-year", ylabel: "log-likelihood ℓ(λ)",
  });
  const points = ep05Book.curve.map((p) => [axes.sx(p.lam), axes.sy(p.ll)]);
  const curve = motorPolyline(ctx, group, points, "cost", 6);
  const length = points.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) : 0), 0);
  curve.style.strokeDasharray = `${length}`;
  curve.style.strokeDashoffset = `${length}`;
  const tangent = ctx.el("line", { x1: 800, y1: 400, x2: 800, y2: 400, style: "stroke: var(--tone-premium); stroke-width: 5; stroke-linecap: round; opacity: 0" }, group);
  const dot = ctx.el("circle", { cx: 800, cy: 400, r: 11, style: "fill: var(--tone-premium); stroke: #2A160A; stroke-width: 3; opacity: 0" }, group);
  const bottom = spec.y ?? 560;
  const height = spec.height ?? 420;
  const readout = sceneText(ctx, group, "", axes.sx(0.105), bottom - height * 0.2, { anchor: "middle", tone: "premium", size: 34 });
  const yTop = -1181;
  const yBottom = -1229;
  const at = (lam, label = true) => {
    const ll = ep05LogLik(lam);
    const m = ep05Slope(lam);
    const ends = [-1, 1].map((side) => {
      let half = 0.016;
      const ok = (h) => {
        const v = ll + side * m * h;
        const x = lam + side * h;
        return v <= yTop && v >= yBottom && x >= 0.0605 && x <= 0.1495;
      };
      while (half > 0.001 && !ok(half)) half -= 0.0005;
      return half;
    });
    tangent.setAttribute("x1", axes.sx(lam - ends[0])); tangent.setAttribute("y1", axes.sy(ll - m * ends[0]));
    tangent.setAttribute("x2", axes.sx(lam + ends[1])); tangent.setAttribute("y2", axes.sy(ll + m * ends[1]));
    dot.setAttribute("cx", axes.sx(lam)); dot.setAttribute("cy", axes.sy(ll));
    tangent.style.opacity = "1";
    dot.style.opacity = "1";
    if (label) {
      const rounded = Math.round(m);
      readout.textContent = `slope ${rounded > 0 ? "+" : ""}${motorNum(rounded)}`;
    }
  };
  const drawCurve = (ms = 1600) => ep05Tween(ctx, 0, 1, ms, (t) => {
    curve.style.strokeDashoffset = `${length * (1 - t)}`;
  });
  const showCurve = () => { curve.style.strokeDashoffset = "0"; };
  return { group, axes, curve, at, drawCurve, showCurve, tangent, dot, readout };
}

/**
 * Put a hat (ˆ) over one part of a drawn formula, e.g. λ → λ̂ for "the best
 * estimate"; a combining accent does not lay out reliably in SVG text.
 *
 * @returns {void}
 */
export function ep05HatOver(ctx, drawing, id) {
  const part = drawing.parts.get(id);
  if (!part) return;
  const box = part.getBBox();
  const top = box.y + box.height * 0.12;
  const mid = box.x + box.width * 0.58;
  const half = Math.max(7, box.width * 0.32);
  ctx.el("path", {
    d: `M ${mid - half} ${top + 2} L ${mid} ${top - box.height * 0.13} L ${mid + half} ${top + 2}`,
    style: "fill: none; stroke: var(--tone-model); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round",
  }, part);
}
