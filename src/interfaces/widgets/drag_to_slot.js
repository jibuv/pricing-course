/**
 * drag_to_slot.js — carry a token onto the slot it belongs in.
 *
 * Pointer events, so mouse and touch both work, and a keyboard alternative:
 * focus a token and press Enter or Space to pick it up, then focus a slot and
 * press Enter or Space to place it. A wrong drop shakes the token, glides it
 * home and puts a one-line hint on the caption for four seconds. The ask
 * resolves when every token is in its slot. With `multi`, several tokens may
 * share a slot: it is a sorting tray, filled from the right.
 */

import { svgLocalPoint } from "../stage/svg.js";
import { dragSlotCreate, dragTokenCreate } from "./drag_pieces.js";
import { dragSettleAll } from "./drag_settle.js";
import { widgetBegin, widgetActive } from "./widget_base.js";
import { pointerCaptureTake, pointerCaptureRelease } from "./pointer_capture.js";

const dragHintMs = 4000;
const dragAutoDelayMs = 600;
const dragShakeKeyframes = [
  { transform: "translateX(0px)" },
  { transform: "translateX(-14px)" },
  { transform: "translateX(12px)" },
  { transform: "translateX(-8px)" },
  { transform: "translateX(0px)" },
];

/**
 * Find the slot a point falls inside.
 *
 * @param {Array<Object>} slots Slot handles.
 * @param {{x: number, y: number}} point Stage coordinates.
 * @returns {Object|undefined} The slot, or nothing.
 */
function dragSlotAt(slots, point) {
  return slots.find((slot) => {
    const box = slot.bounds();
    return point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom;
  });
}

/**
 * Put a token at a stage position, on the node and in its own record.
 *
 * @param {Object} token Token handle.
 * @param {{x: number, y: number}} spot Its centre.
 * @returns {void}
 */
function dragPlaceAt(token, spot) {
  token.moveTo(spot.x, spot.y);
  token.node.setAttribute("transform", `translate(${spot.x} ${spot.y})`);
}

/**
 * Run a drag-to-slot interaction to the end.
 *
 * @param {Object} interaction
 * @param {SVGGElement} interaction.root Group to draw the slots and tokens into.
 * @param {Array<Object>} interaction.items Tokens: `{id, label, x, y, width, height}`.
 * @param {Array<Object>} interaction.targets Slots: `{id, label, colour, x, y, width, height}`.
 * @param {Object<string, string>} interaction.pairs Token id to the slot it belongs in.
 * @param {boolean} [interaction.multi] Several tokens may share a slot.
 * @param {*} interaction.answer The correct answer, for automated runs.
 * @param {(itemId: string) => string} [interaction.hintFor] One-line hint for a wrong drop.
 * @param {Object} deps `{ svg, animate, env, hint, auto, onActive }`.
 * @returns {Promise<*>} Resolves with `interaction.answer`.
 */
export function dragToSlotAsk(interaction, deps) {
  return widgetBegin(interaction, deps, ({ resolve, on, aborted, later }) => {
    const { root, items, targets, pairs } = interaction;
    const env = deps.env;
    const slots = targets.map((target) => dragSlotCreate(target, root, env, deps.animate));
    const tokens = items.map((item) => dragTokenCreate(item, root));
    let held = null;

    const finish = () => {
      widgetActive(deps, false);
      resolve(interaction.answer);
    };

    /** Shake a wrongly dropped token and glide it home. */
    const refuse = async (token) => {
      if (interaction.hintFor && deps.hint) deps.hint(interaction.hintFor(token.id), dragHintMs);
      const home = token.home();
      const from = token.at();
      await deps.animate(token.lift, dragShakeKeyframes, { duration: 320, easing: "ease-in-out" }, env);
      await deps.animate(token.node, [
        { transform: `translate(${from.x}px, ${from.y}px)` },
        { transform: `translate(${home.x}px, ${home.y}px)` },
      ], { duration: 380, easing: "cubic-bezier(0.33, 0, 0.2, 1)" }, env);
      dragPlaceAt(token, home);
      token.lift.classList.remove("drag-token-held");
    };

    /** Settle a token into the slot it belongs in, and resolve when all are in. */
    const accept = async (token, slot) => {
      dragPlaceAt(token, slot.dock(token.width));
      token.lift.classList.remove("drag-token-held");
      token.settle();
      await Promise.all([
        slot.fill(),
        deps.animate(token.lift, [
          { transform: "scale(1.16)" }, { transform: "scale(1)" },
        ], { duration: 280, easing: "ease-out" }, env),
      ]);
      if (tokens.every((candidate) => candidate.isPlaced())) finish();
    };

    const judge = async (token, point) => {
      const slot = dragSlotAt(slots, point);
      const targetId = slot ? pairs[token.id] : null;
      if (slot && slot.id === targetId && (interaction.multi || !slot.isFilled())) return accept(token, slot);
      return refuse(token);
    };

    for (const token of tokens) {
      on(token.node, "pointerdown", (event) => {
        if (token.isPlaced() || aborted()) return;
        event.preventDefault();
        widgetActive(deps, true);
        token.node.classList.add("drag-token-dragging");
        const start = svgLocalPoint(deps.svg, event.clientX, event.clientY);
        const from = token.at();
        const offsetX = from.x - start.x;
        const offsetY = from.y - start.y;
        // Move the token to the front first: re-parenting a node drops any pointer
        // capture it already holds, so the capture is taken after the move.
        root.appendChild(token.node);
        pointerCaptureTake(token.node, event.pointerId);

        const move = (moved) => {
          const point = svgLocalPoint(deps.svg, moved.clientX, moved.clientY);
          token.moveTo(point.x + offsetX, point.y + offsetY);
        };
        const up = async (ended) => {
          token.node.removeEventListener("pointermove", move);
          token.node.removeEventListener("pointerup", up);
          token.node.removeEventListener("pointercancel", up);
          token.node.classList.remove("drag-token-dragging");
          pointerCaptureRelease(token.node, ended.pointerId);
          widgetActive(deps, false);
          if (aborted()) return;
          await judge(token, svgLocalPoint(deps.svg, ended.clientX, ended.clientY)).catch(() => {});
        };
        token.node.addEventListener("pointermove", move);
        token.node.addEventListener("pointerup", up);
        token.node.addEventListener("pointercancel", up);
      });

      on(token.node, "keydown", (event) => {
        if (token.isPlaced() || aborted()) return;
        if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
        event.preventDefault();
        event.stopPropagation();
        held = token;
        token.lift.classList.add("drag-token-held");
      });
      on(token.node, "focus", () => widgetActive(deps, true));
      on(token.node, "blur", () => widgetActive(deps, false));
    }

    for (const slot of slots) {
      on(slot.node, "keydown", (event) => {
        if (!held || aborted()) return;
        if (event.key === "Escape") {
          held.lift.classList.remove("drag-token-held");
          held = null;
          return;
        }
        if (event.key !== "Enter" && event.key !== " " && event.key !== "Spacebar") return;
        event.preventDefault();
        event.stopPropagation();
        const token = held;
        held = null;
        judge(token, slot.centre()).catch(() => {});
      });
      on(slot.node, "focus", () => widgetActive(deps, true));
      on(slot.node, "blur", () => widgetActive(deps, false));
    }

    if (deps.auto) {
      // Answered for the learner: hold a moment, then snap every token home so
      // the picture still shows the result the film goes on from.
      return later(dragAutoDelayMs)
        .then(() => dragSettleAll(tokens, pairs, slots, deps.animate, env, Boolean(interaction.multi)))
        .then(finish);
    }
    return undefined;
  });
}
