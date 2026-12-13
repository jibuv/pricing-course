/**
 * forum.js — The Forum: the case bank, in case files of rising difficulty, and
 * the capstone. A case file is an episode with no scenes, only a quiz whose
 * questions quote a real source (`question.source = { label, url }`); the
 * explanation is the model answer. The capstone is a playable episode.
 * Each carries `kicker`, `blurb` and `quizHeading`; case files may set
 * `quizLine` (the opening card's line, e.g. "Real pages, quoted. Pass mark: 80%.").
 *
 * Cases must be real: quote only text read on the page, short, with a link.
 */

/** The case files, easiest first. */
export const forumCaseFiles = [];

/** The capstone episode, or null until it is built. */
export const forumCapstone = null;
