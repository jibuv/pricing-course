/**
 * review_mix.js — adds review questions to every episode's finale: about a third of each
 * quiz comes from earlier episodes (COURSE-DESIGN.md). For episode n the review questions
 * are taken from the episodes just before it, most recent first, and spread through the
 * quiz; the choice is fixed per episode, so a sitting's figures still vary but its
 * questions are stable. A reviewed question keeps its own `fromEpisode`, so feedback
 * names the episode it came from.
 */

/** How many review questions each episode after the first gets. */
export const reviewCount = 5;

/**
 * Pick the review generators for the episode at `index`.
 *
 * @param {Object[]} episodes The episodes in course order, each with its own `quiz`.
 * @param {number} index Position of the episode in that list.
 * @returns {Function[]} Review generators from earlier episodes.
 */
export function reviewPick(episodes, index) {
  const picked = [];
  const taken = new Array(index).fill(0);
  for (let j = 0; picked.length < reviewCount && j < reviewCount * 40 && index > 0; j += 1) {
    const back = j % index;
    const source = episodes[index - 1 - back];
    const k = (episodes[index].number * 7 + taken[back]) % source.quiz.length;
    taken[back] += 1;
    if (!picked.includes(source.quiz[k])) picked.push(source.quiz[k]);
  }
  return picked;
}

/**
 * Every episode with its review questions woven in (one after every few of its own).
 *
 * @param {Object[]} episodes The episodes in course order.
 * @returns {Object[]} New episode objects; the originals are left untouched.
 */
export function reviewMix(unsorted) {
  const episodes = [...unsorted].sort((a, b) => a.number - b.number);
  return episodes.map((episode, index) => {
    const review = reviewPick(episodes, index);
    if (!review.length) return episode;
    const step = Math.max(1, Math.floor(episode.quiz.length / review.length));
    const quiz = [];
    episode.quiz.forEach((generate, i) => {
      quiz.push(generate);
      if ((i + 1) % step === 0 && review.length) quiz.push(review.shift());
    });
    return { ...episode, quiz: [...quiz, ...review] };
  });
}
