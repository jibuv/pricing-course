/**
 * episode_nav.js — where an episode player may move to, from where it is.
 *
 * Pure: a list of scene ids and an index, nothing else. Indices are clamped to
 * the list; an empty list has no first or last scene and index -1.
 */

/**
 * The index kept inside the list.
 *
 * @param {string[]} sceneIds Scene ids in play order.
 * @param {number} index Any index.
 * @returns {number} An index from 0 to the last, or -1 for an empty list.
 */
export function episodeNavClamp(sceneIds, index) {
  if (!sceneIds.length) return -1;
  if (!Number.isFinite(index)) return 0;
  return Math.min(sceneIds.length - 1, Math.max(0, Math.trunc(index)));
}

/**
 * The scene after the current one, or the current one at the end.
 *
 * @param {string[]} sceneIds Scene ids in play order.
 * @param {number} index Current index.
 * @returns {number} The following index.
 */
export function episodeNavNext(sceneIds, index) {
  return episodeNavClamp(sceneIds, episodeNavClamp(sceneIds, index) + 1);
}

/**
 * The scene before the current one, or the current one at the start.
 *
 * @param {string[]} sceneIds Scene ids in play order.
 * @param {number} index Current index.
 * @returns {number} The previous index.
 */
export function episodeNavPrevious(sceneIds, index) {
  return episodeNavClamp(sceneIds, episodeNavClamp(sceneIds, index) - 1);
}

/**
 * The index of a scene id, or -1 when the list does not hold it.
 *
 * @param {string[]} sceneIds Scene ids in play order.
 * @param {string} sceneId e.g. `"demo-d1"`.
 * @returns {number} Its index, or -1.
 */
export function episodeNavIndexOf(sceneIds, sceneId) {
  return sceneIds.indexOf(sceneId);
}

/**
 * True when the current scene is the first.
 *
 * @param {string[]} sceneIds Scene ids in play order.
 * @param {number} index Current index.
 * @returns {boolean}
 */
export function episodeNavIsFirst(sceneIds, index) {
  return sceneIds.length > 0 && episodeNavClamp(sceneIds, index) === 0;
}

/**
 * True when the current scene is the last.
 *
 * @param {string[]} sceneIds Scene ids in play order.
 * @param {number} index Current index.
 * @returns {boolean}
 */
export function episodeNavIsLast(sceneIds, index) {
  return sceneIds.length > 0 && episodeNavClamp(sceneIds, index) === sceneIds.length - 1;
}

/**
 * Where a film opens: the learner's last scene when it is still in the
 * episode, otherwise the first.
 *
 * @param {string[]} sceneIds Scene ids in play order.
 * @param {string|null} [lastSceneId] Scene the learner was last on.
 * @returns {number} The index to start at.
 */
export function episodeNavStartIndex(sceneIds, lastSceneId) {
  const index = lastSceneId ? episodeNavIndexOf(sceneIds, lastSceneId) : -1;
  return index >= 0 ? index : episodeNavClamp(sceneIds, 0);
}
