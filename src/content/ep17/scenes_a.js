/**
 * scenes_a.js — episode 17, scene 1 and decision 1: the Crash Museum itself
 * (eleven plinths, a guide walking between them, how a visit works), then
 * Exhibit 1: a frequency of more than one claim per car-year, and the join
 * that lost every claim-free policy.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { motorArrow } from "../shared/motor_objects.js";
import { ep17Room, ep17Spot, ep17Plinth, ep17Wreck, ep17Guide, ep17Exhibit, ep17LineOptions, ep17Lines, ep17Stamp, ep17Choose, ep17Brass, ep17Count } from "./ep17_world.js";

const ep17Join = bibleFigures.ep02.join.book;

/* ------------------------------------------------------------ scene 1 */

const ep17s1State = { plinths: [], spots: [], guide: null, banner: null, steps: null };
const ep17s1Bodies = ["sedan", "hatchback", "suv", "sports", "sedan", "hatchback", "sports", "suv", "sedan", "hatchback", "sports"];
const ep17s1Tones = ["claims", "sky", "model", "cost", "premium", "claims", "sky", "model", "cost", "premium", "claims"];
const ep17s1X = (i) => 104 + i * 139;

function ep17s1Setup(ctx) {
  ep17Room(ctx, 600);
  ep17s1State.spots = [];
  ep17s1State.plinths = [];
  for (let i = 0; i < ep17Count; i += 1) {
    const spot = ep17Spot(ctx, ctx.root, ep17s1X(i), 400, 74);
    spot.style.opacity = "0";
    ep17s1State.spots.push(spot);
  }
  for (let i = 0; i < ep17Count; i += 1) {
    const g = ctx.el("g", {});
    const p = ep17Plinth(ctx, g, ep17s1X(i), 600, { width: 100, height: 180, n: i + 1, size: 17 });
    ep17Wreck(ctx, g, ep17s1X(i), p.top + 1, { body: ep17s1Bodies[i], tone: ep17s1Tones[i], scale: 0.44, tilt: i % 2 ? 7 : -7 });
    g.style.opacity = "0";
    ep17s1State.plinths.push(g);
  }
  const banner = ctx.el("g", {});
  ctx.el("line", { x1: 560, y1: 0, x2: 600, y2: 40, style: `stroke: ${ep17Brass}; stroke-width: 3` }, banner);
  ctx.el("line", { x1: 1040, y1: 0, x2: 1000, y2: 40, style: `stroke: ${ep17Brass}; stroke-width: 3` }, banner);
  ctx.el("rect", { x: 520, y: 40, width: 560, height: 92, rx: 14, style: `fill: rgba(16,4,4,0.7); stroke: ${ep17Brass}; stroke-width: 4` }, banner);
  sceneText(ctx, banner, "The Crash Museum", 800, 102, { anchor: "middle", size: 48 }).style.fill = ep17Brass;
  banner.style.opacity = "0";
  ep17s1State.banner = banner;
  ep17s1State.guide = ep17Guide(ctx, ctx.root, 800, 672, { scale: 0.66, pointer: false });
  ep17s1State.guide.style.opacity = "0";
  const steps = ctx.el("g", {});
  [["1", "A tempting result", "claims"], ["2", "Your diagnosis", "prompt"], ["3", "The cause, in numbers", "right"]].forEach(([n, text, tone], i) => {
    const x = 90 + i * 490;
    ctx.el("rect", { x, y: 182, width: 420, height: 76, rx: 38, style: `fill: rgba(16,4,4,0.6); stroke: var(--tone-${tone}); stroke-width: 3` }, steps);
    sceneText(ctx, steps, n, x + 40, 232, { anchor: "middle", size: 34, tone });
    sceneText(ctx, steps, text, x + 70, 230, { size: 28 });
    if (i < 2) motorArrow(ctx, steps, x + 428, 220, x + 482, 220, "muted");
  });
  steps.style.opacity = "0";
  ep17s1State.steps = steps;
}

export const ep17Scene1 = {
  id: "ep17-s1",
  title: "The Crash Museum",
  kind: "film",
  setup: ep17s1Setup,
  beats: [
    {
      caption: "The last station: the Crash Museum. On every plinth stands a pricing model that looked fine on its first day, and then crashed.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep17s1State.banner, 500);
        for (const p of ep17s1State.plinths) await sceneFadeIn(ctx, p, 120);
      },
    },
    {
      caption: `A guide walks you round ${ep17Count} exhibits. Each shows a tempting result. You read its numbers, diagnose what went wrong, and then the cause is revealed.`,
      more: {
        title: "How a visit works",
        text: [
          "Every exhibit is a short case. First the tempting result: a number that came out of a model or a spreadsheet and looked plausible enough to use.",
          "Then you diagnose it. Most exhibits stop and ask you: click the line of working that goes wrong, or pick the cause that fits the numbers on the placard. The facts you need are always on screen.",
          "Last, the cause is revealed with the numbers that expose it, and what the right figure would have been.",
          "Nothing here is new maths. Every exhibit uses figures you have met: the Tiny Motor Book, the Small Motor Book and Rohan's quote.",
        ],
      },
      run: async (ctx) => {
        const g = ep17s1State.guide;
        g.style.opacity = "1";
        await ctx.animate(g, [{ transform: "translate(-80px, 672px) scale(0.66)" }, { transform: "translate(800px, 672px) scale(0.66)" }], { duration: 2400, easing: "ease-in-out" });
        for (const s of ep17s1State.spots) await sceneFadeIn(ctx, s, 90);
      },
    },
    {
      caption: "Each trap here has caught real pricing teams. None needs new maths, only one habit: asking exactly what a number measures, and where its data came from.",
      more: {
        title: "The eleven exhibits",
        text: [
          "Data traps: rows lost in a join (1), exposure treated as an ordinary variable (2), costs not moved forward to the years being priced (5).",
          "Arithmetic traps: averaging ratios (4), and new relativities that quietly raise the rate level (11).",
          "Reading a model wrongly: one-way tables multiplied together (3), an odds ratio read as a relativity (6), a no-claim bonus counted twice (7).",
          "Checking traps: a model that fits noise (8), a variable known only after a claim (9), and data that show only the customers who said yes (10).",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep17s1State.steps, 600),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep17d1State = { group: null, lines: null, result: null, reveal: null, stamp: null };
const ep17d1Lines = [
  { id: "table", text: `Policies table: ${motorNum(ep17Join.policies)} policies, ${motorNum(ep17Join.exposure, 1)} car-years` },
  { id: "join", text: "Join claims to policies, keeping matching rows only" },
  { id: "sum", text: `Exposure of the joined rows: ${motorNum(ep17Join.claimant_exposure, 1)} car-years` },
  { id: "divide", text: `Frequency = ${motorNum(ep17Join.claims)} ÷ ${motorNum(ep17Join.claimant_exposure, 1)} = ${motorDec(ep17Join.frequency_bug, 4)}` },
];
const ep17d1Hints = {
  table: "Line a only reads the policies table, and its totals are right. Look at what happens to those policies next.",
  sum: "The addition is right for the rows that are left. Ask why so few car-years are left.",
  divide: `The division is right, but ${motorNum(ep17Join.claimant_exposure, 1)} car-years is far too small. Where did the rest go?`,
};

function ep17d1Setup(ctx) {
  ep17Exhibit(ctx, { n: 1, title: "The lost rows", body: "sedan", tone: "claims" });
  ep17d1State.result = ctx.el("g", {});
  sceneText(ctx, ep17d1State.result, "Frequency, Small Motor Book, all perils", 476, 160, { cls: "scene-small" });
  sceneText(ctx, ep17d1State.result, `${motorDec(ep17Join.frequency_bug, 4)} claims per car-year`, 476, 222, { size: 50, tone: "wrong" });
  ep17d1State.lines = ctx.el("g", {});
  ep17Lines(ctx, ep17d1State.lines, ep17d1Lines.map((l) => l.text), { x: 490, y: 320, step: 74 });
  ep17d1State.group = ctx.el("g", {});
  ep17d1State.reveal = ctx.el("g", {});
  const full = 900;
  const x0 = 520;
  ctx.el("rect", { x: x0, y: 330, width: full, height: 40, rx: 8, style: "fill: var(--tone-exposure)" }, ep17d1State.reveal);
  sceneText(ctx, ep17d1State.reveal, `All policies: ${motorNum(ep17Join.exposure, 1)} car-years`, x0 + 16, 358, { cls: "scene-small" }).style.fill = "#14232B";
  ctx.el("rect", { x: x0, y: 400, width: full * ep17Join.claimant_exposure / ep17Join.exposure, height: 40, rx: 8, style: "fill: var(--tone-exposure)" }, ep17d1State.reveal);
  sceneText(ctx, ep17d1State.reveal, `Left after the join: ${motorNum(ep17Join.claimant_exposure, 1)}`, x0 + full * ep17Join.claimant_exposure / ep17Join.exposure + 20, 428, { cls: "scene-small" });
  sceneText(ctx, ep17d1State.reveal, `Right: ${motorNum(ep17Join.claims)} ÷ ${motorNum(ep17Join.exposure, 1)} = ${motorDec(ep17Join.frequency_right, 4)}`, x0, 520, { size: 40, tone: "right" });
  ep17d1State.reveal.style.opacity = "0";
  ep17d1State.stamp = ep17Stamp(ctx, ctx.root, 1260, 586, "CAUSE: ZERO-CLAIM ROWS LOST");
}

export const ep17Decision1 = {
  id: "ep17-d1",
  title: "Exhibit 1: the lost rows",
  kind: "decision",
  setup: ep17d1Setup,
  beats: [
    {
      caption: `Exhibit 1. A first frequency for the Small Motor Book: ${motorDec(ep17Join.frequency_bug, 4)} claims per car-year. That is more than one claim for every car, every year.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Your call. The plaque shows how the figure was built. Click the first line that goes wrong.",
      run: async (ctx) => {
        ep17d1State.lines.style.opacity = "0";
        await ep17Choose(ctx, ep17d1State.group, { options: ep17LineOptions(ep17d1Lines, { x: 476, y: 280 }), answer: "join", hints: ep17d1Hints });
      },
    },
    {
      caption: `Line b. An inner join keeps only policies that have a claim, so ${motorNum(ep17Join.no_claim_policies)} claim-free policies vanish with their exposure. Right: ${motorNum(ep17Join.claims)} ÷ ${motorNum(ep17Join.exposure, 1)} = ${motorDec(ep17Join.frequency_right, 4)}.`,
      more: {
        title: "Why the join lost the rows",
        text: [
          "An inner join keeps a row only when its key appears in both tables. A policy with no claims has no row in the claims table, so it is dropped, exposure and all.",
          `Here only ${motorNum(ep17Join.claimant_policies)} of the ${motorNum(ep17Join.policies)} policies claimed. Their exposure is ${motorNum(ep17Join.claimant_exposure, 1)} car-years. All ${motorNum(ep17Join.claims)} claims survive the join, so the frequency is ${motorNum(ep17Join.claims)} ÷ ${motorNum(ep17Join.claimant_exposure, 1)} = ${motorDec(ep17Join.frequency_bug, 4)}.`,
          `Keep every policy instead (start from the policies table, count each policy's claims, zero when there are none): ${motorNum(ep17Join.claims)} ÷ ${motorNum(ep17Join.exposure, 1)} = ${motorDec(ep17Join.frequency_right, 4)}. The slip made it about ${motorNum(ep17Join.times, 0)} times too high.`,
          "The check that catches it: after any join, the number of policies and the total exposure must be exactly what the policies table holds.",
        ],
      },
      run: async (ctx) => {
        ep17d1State.group.replaceChildren();
        ep17d1State.lines.style.opacity = "0";
        await sceneFadeIn(ctx, ep17d1State.reveal, 600);
        await sceneFadeIn(ctx, ep17d1State.stamp, 300);
      },
    },
  ],
};
