/**
 * drag_pieces.js — the two pieces a drag-to-slot interaction is made of: the
 * slot the learner aims at and the token the learner carries.
 *
 * Both are placed by a wrapping `transform="translate(x y)"` group, so the only
 * transform that ever animates belongs to the inner element. Colours come from
 * CSS tokens through the `style` attribute, never a presentation attribute.
 */

import { svgEl, svgText } from "../stage/svg.js";

/** Gap between a docked token's right edge and the slot's right edge. */
const dragDockInset = 14;
/** Gap between two tokens sharing a sorting slot. */
const dragDockGap = 10;

/**
 * Let go of a node's animations before it is placed by its attribute. A
 * finished movement made with `fill: "forwards"` keeps its last keyframe and
 * would hide every later `transform` the widget sets; cancelling them hands the
 * position back to the attribute.
 *
 * @param {Element} node The token's outer group.
 * @returns {void}
 */
export function dragReleaseAnimations(node) {
  if (typeof node.getAnimations !== "function") return;
  for (const animation of node.getAnimations()) animation.cancel();
}

/**
 * Draw one slot: a dashed outline in its own colour, pulsing gently, carrying
 * the label that says what belongs in it.
 *
 * @param {Object} target `{id, label, colour, x, y, width, height}`.
 * @param {SVGGElement} parent Group to draw into; it must not be transformed.
 * @param {{signal: AbortSignal, reducedMotion: boolean}} env Motion environment.
 * @param {Function} animate Animate one node and resolve when it ends.
 * @returns {Object} The slot's handle.
 */
export function dragSlotCreate(target, parent, env, animate) {
  const node = svgEl("g", {
    class: "drag-slot",
    transform: `translate(${target.x} ${target.y})`,
    tabindex: "0",
    role: "button",
    "aria-label": `${target.label}: drop here`,
  }, parent);

  const plate = svgEl("rect", {
    class: "drag-slot-plate",
    x: 0, y: 0, width: target.width, height: target.height, rx: 14,
    style: `fill:${target.colour};fill-opacity:0;stroke:${target.colour}`,
  }, node);
  svgText(target.label, { class: "drag-slot-label", x: 24, y: target.height / 2 + 9 }, node);

  if (!env.reducedMotion) {
    animate(plate, [
      { strokeOpacity: 0.4, strokeDashoffset: 0 },
      { strokeOpacity: 1, strokeDashoffset: -36 },
    ], { duration: 2600, iterations: Infinity, easing: "ease-in-out" }, env);
  }

  let filled = false;
  let occupants = 0;
  return {
    id: target.id,
    node,
    /** The slot's rectangle in stage units. @returns {Object} */
    bounds() {
      return {
        left: target.x, right: target.x + target.width,
        top: target.y, bottom: target.y + target.height,
      };
    },
    /** Where a token settles inside the slot. @returns {{x: number, y: number}} */
    centre() {
      return { x: target.x + target.width / 2, y: target.y + target.height / 2 };
    },
    /**
     * Where a token of this width docks once placed: at the right-hand end of
     * the slot, so the label on the left stays fully readable. Each token
     * already in the slot pushes the newcomer one place to the left.
     *
     * @param {number} tokenWidth The token's width in stage units.
     * @returns {{x: number, y: number}} The token's centre.
     */
    dock(tokenWidth) {
      return {
        x: target.x + target.width - dragDockInset - tokenWidth / 2 - occupants * (tokenWidth + dragDockGap),
        y: target.y + target.height / 2,
      };
    },
    /** True once something belongs here. @returns {boolean} */
    isFilled() {
      return filled;
    },
    /**
     * The outline goes solid and the slot takes on its colour at 25%.
     *
     * @returns {Promise<void>}
     */
    fill() {
      filled = true;
      occupants += 1;
      node.classList.add("drag-slot-filled");
      return animate(plate, [
        { fillOpacity: 0, strokeDasharray: "14 10", strokeWidth: 3 },
        { fillOpacity: 0.25, strokeDasharray: "0 0", strokeWidth: 4 },
      ], { duration: 340, easing: "ease-out" }, env);
    },
  };
}

/**
 * Draw one token: a paper pill carrying its figure.
 *
 * @param {Object} item `{id, label, x, y, width, height}`; `x`/`y` is its centre.
 * @param {SVGGElement} parent Group to draw into; it must not be transformed.
 * @returns {Object} The token's handle.
 */
export function dragTokenCreate(item, parent) {
  const node = svgEl("g", {
    class: "drag-token",
    transform: `translate(${item.x} ${item.y})`,
    tabindex: "0",
    role: "button",
    "aria-label": `${item.label}. Pick up, then choose where it belongs.`,
  }, parent);

  const lift = svgEl("g", { class: "drag-token-lift" }, node);
  const halfWidth = item.width / 2;
  const halfHeight = item.height / 2;
  svgEl("rect", {
    class: "drag-token-shadow",
    x: -halfWidth + 4, y: -halfHeight + 8,
    width: item.width, height: item.height, rx: halfHeight,
  }, lift);
  svgEl("rect", {
    class: "drag-token-pill",
    x: -halfWidth, y: -halfHeight, width: item.width, height: item.height, rx: halfHeight,
  }, lift);
  svgText(item.label, { class: "drag-token-label", x: 0, y: 14, "text-anchor": "middle" }, lift);

  let placed = false;
  const place = (x, y) => node.setAttribute("transform", `translate(${x} ${y})`);
  const at = () => {
    const match = /translate\(([-\d.]+)[ ,]([-\d.]+)\)/.exec(node.getAttribute("transform") || "");
    return match ? { x: Number(match[1]), y: Number(match[2]) } : { x: item.x, y: item.y };
  };

  return {
    id: item.id,
    label: item.label,
    width: item.width,
    node,
    lift,
    /** Where the token started. @returns {{x: number, y: number}} */
    home() {
      return { x: item.x, y: item.y };
    },
    /** Where the token is now. @returns {{x: number, y: number}} */
    at,
    /**
     * Move the token. @param {number} x Stage x. @param {number} y Stage y. @returns {void}
     */
    moveTo(x, y) {
      dragReleaseAnimations(node);
      place(x, y);
    },
    /** True once it is in its slot. @returns {boolean} */
    isPlaced() {
      return placed;
    },
    /**
     * Take the token out of play: it now belongs to its slot.
     *
     * @returns {void}
     */
    settle() {
      placed = true;
      node.classList.add("drag-token-settled");
      node.setAttribute("tabindex", "-1");
      node.setAttribute("aria-disabled", "true");
    },
  };
}
