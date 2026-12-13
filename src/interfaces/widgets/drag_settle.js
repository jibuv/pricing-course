/**
 * drag_settle.js — the automatic answer of a drag-to-slot interaction: every
 * token still loose is snapped into its own slot so the picture shows the
 * result the film goes on from. With `multi`, several tokens share a slot and
 * fill it from the right.
 */

/**
 * Snap every loose token home. Does nothing once the learner has placed everything.
 *
 * @param {Array<Object>} tokens Token handles.
 * @param {Object<string, string>} pairs Token id to slot id.
 * @param {Array<Object>} slots Slot handles.
 * @param {Function} animate Animate one node and resolve when it ends.
 * @param {Object} env Motion environment.
 * @param {boolean} [multi] Several tokens may share a slot.
 * @returns {Promise<void>}
 */
export async function dragSettleAll(tokens, pairs, slots, animate, env, multi = false) {
  for (const token of tokens) {
    if (token.isPlaced()) continue;
    const slot = slots.find((candidate) => candidate.id === pairs[token.id]);
    if (!slot) continue;
    const dock = slot.dock(token.width);
    token.moveTo(dock.x, dock.y);
    token.settle();
    if (multi || !slot.isFilled()) await slot.fill();
    await animate(token.lift, [
      { transform: "scale(1.18)" },
      { transform: "scale(1)" },
    ], { duration: 260, easing: "ease-out" }, env);
  }
}
