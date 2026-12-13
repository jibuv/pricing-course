/**
 * scenes_c.js — episode 17, scene 3 and decision 3: Exhibits 4 and 5, two
 * slips of arithmetic (averaging the Tiny Motor Book's cell frequencies; a
 * pure premium from 2024 claims charged in 2026 without trend), then
 * Exhibit 6, an odds ratio from the Salvage Yard read as a relativity.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorNum, motorDec, motorEur, motorPct } from "../shared/motor_format.js";
import { motorArrow } from "../shared/motor_objects.js";
import { ep17F, ep17Exhibit, ep17Stamp, ep17Choose, ep17LineOptions, ep17Brass, ep17Count } from "./ep17_world.js";

const ep17Avg = ep17F.averaging;
const ep17Tr = ep17F.trend;
const ep17Od = ep17F.odds;
const ep17P = (p) => motorPct(p, 1);

/* ------------------------------------------------------------ scene 3 */

const ep17s3State = { ex: null, avg: null, blocks: null, avgRight: null, trend: null, trendFix: null, stamp4: null, stamp5: null };
const ep17s3Names = ["Older, standard", "Older, sports", "Young, standard", "Young, sports"];

function ep17s3Setup(ctx) {
  ep17s3State.ex = ep17Exhibit(ctx, { n: 4, title: "Averaging ratios", body: "suv", tone: "model" });
  const avg = ctx.el("g", {});
  ep17Avg.freqs.forEach((f, i) => {
    const x = 520 + i * 250;
    ctx.el("rect", { x, y: 300 - f * 1000, width: 180, height: f * 1000, rx: 8, style: "fill: var(--tone-claims)" }, avg);
    sceneText(ctx, avg, motorDec(f, 4), x + 90, 290 - f * 1000, { anchor: "middle", tone: "claims" });
    sceneText(ctx, avg, ep17s3Names[i], x + 90, 330, { anchor: "middle", cls: "scene-small" });
  });
  sceneText(ctx, avg, `(${ep17Avg.freqs.map((f) => motorDec(f, 4)).join(" + ")}) ÷ 4 = ${motorDec(ep17Avg.simple, 4)}`, 1005, 392, { anchor: "middle", size: 32, tone: "wrong" });
  ep17s3State.avg = avg;
  const blocks = ctx.el("g", {});
  const total = ep17Avg.exposure;
  let x = 520;
  ep17Avg.exposures.forEach((e, i) => {
    const w = (e / total) * 960;
    ctx.el("rect", { x, y: 430, width: w - 6, height: 56, rx: 8, style: "fill: var(--tone-exposure)" }, blocks);
    sceneText(ctx, blocks, motorNum(e), x + (w - 6) / 2, 467, { anchor: "middle", cls: "scene-small" }).style.fill = "#14232B";
    x += w;
  });
  sceneText(ctx, blocks, "car-years in each cell", 520, 516, { cls: "scene-small" });
  blocks.style.opacity = "0";
  ep17s3State.blocks = blocks;
  ep17s3State.avgRight = sceneText(ctx, ctx.root, `Add tops and bottoms: ${ep17Avg.total_claims} ÷ ${motorNum(ep17Avg.exposure)} = ${motorDec(ep17Avg.right, 4)}`, 1005, 580, { anchor: "middle", size: 34, tone: "right" });
  ep17s3State.avgRight.style.opacity = "0";
  const trend = ctx.el("g", {});
  const years = ["2024", "2025", "2026", "2027"];
  const yx = (t) => 560 + t * 300;
  ctx.el("line", { x1: yx(0), y1: 250, x2: yx(3) + 120, y2: 250, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, trend);
  years.forEach((y, i) => sceneText(ctx, trend, y, yx(i) + 150 - 150, 290, { cls: "scene-small" }));
  years.forEach((y, i) => ctx.el("line", { x1: yx(i), y1: 238, x2: yx(i), y2: 262, style: "stroke: rgba(251,241,220,0.6); stroke-width: 3" }, trend));
  ctx.el("circle", { cx: yx(0.5), cy: 250, r: 12, style: "fill: var(--tone-cost)" }, trend);
  sceneText(ctx, trend, "claims data, mid-2024", yx(0.5), 206, { anchor: "middle", cls: "scene-small", tone: "cost" });
  ctx.el("rect", { x: yx(2), y: 236, width: 600, height: 28, rx: 8, style: "fill: var(--tone-premium); fill-opacity: 0.5" }, trend);
  sceneText(ctx, trend, "accidents on 2026 policies", yx(3), 206, { anchor: "middle", cls: "scene-small", tone: "premium" });
  sceneText(ctx, trend, `Price charged: ${motorEur(ep17Tr.pure, 2)}`, 520, 380, { size: 36, tone: "wrong" });
  trend.style.opacity = "0";
  ep17s3State.trend = trend;
  const fix = ctx.el("g", {});
  motorArrow(ctx, fix, yx(0.5), 320, yx(3), 320, "cost");
  sceneText(ctx, fix, `${ep17Tr.years} years at ${motorPct(ep17Tr.rate, 0)}: × ${motorDec(ep17Tr.factor, 4)}`, yx(1.75), 350, { anchor: "middle", cls: "scene-small", tone: "cost" });
  sceneText(ctx, fix, `Cost to expect: ${motorEur(ep17Tr.pure, 2)} × ${motorDec(ep17Tr.factor, 4)} = ${motorEur(ep17Tr.needed, 2)}`, 520, 450, { size: 36, tone: "right" });
  sceneText(ctx, fix, `Short by ${motorEur(ep17Tr.short, 2)} a car: ${motorPct(ep17Tr.short_share, 2)} of the cost`, 520, 510, { size: 30 });
  fix.style.opacity = "0";
  ep17s3State.trendFix = fix;
  ep17s3State.stamp4 = ep17Stamp(ctx, ctx.root, 1290, 160, "CAUSE: EVERY CELL GIVEN EQUAL SAY");
  ep17s3State.stamp5 = ep17Stamp(ctx, ctx.root, 1290, 580, "CAUSE: NO TREND");
}

async function ep17s3ToTrend(ctx) {
  for (const n of [ep17s3State.avg, ep17s3State.blocks, ep17s3State.avgRight, ep17s3State.stamp4]) n.style.opacity = "0";
  ep17s3State.ex.number.textContent = "5";
  ep17s3State.ex.plinth.plate.textContent = "No. 5";
  ep17s3State.ex.title.textContent = "The forgotten trend";
  ep17s3State.ex.sub.textContent = `Exhibit 5 of ${ep17Count}`;
  await sceneFadeIn(ctx, ep17s3State.trend, 600);
}

export const ep17Scene3 = {
  id: "ep17-s3",
  title: "Exhibits 4 and 5: two slips of arithmetic",
  kind: "film",
  setup: ep17s3Setup,
  beats: [
    {
      caption: `Exhibit 4. The Tiny Motor Book's portfolio frequency, worked out by averaging its four cell frequencies: ${motorDec(ep17Avg.simple, 4)}. Tempting, quick, and wrong.`,
      run: (ctx) => sceneFadeIn(ctx, ep17s3State.avg, 500),
    },
    {
      caption: `A cell of ${ep17Avg.exposures[3]} car-years got the same say as one of ${motorNum(ep17Avg.exposures[0])}. Add tops and bottoms: ${ep17Avg.total_claims} ÷ ${motorNum(ep17Avg.exposure)} = ${motorDec(ep17Avg.right, 4)}. The slip predicts ${motorDec(ep17Avg.simple_claims, 1)} claims, not ${ep17Avg.total_claims}.`,
      more: {
        title: "Why the average of ratios misleads",
        text: [
          `The simple average treats the four cells as equals: (${ep17Avg.freqs.map((f) => motorDec(f, 4)).join(" + ")}) ÷ 4 = ${motorDec(ep17Avg.freq_sum, 4)} ÷ 4 = ${motorDec(ep17Avg.simple, 4)}. But the young sports cell has only ${ep17Avg.exposures[3]} car-years and the older standard cell ${motorNum(ep17Avg.exposures[0])}.`,
          `The portfolio frequency is all claims over all car-years: (${ep17Avg.claims.join(" + ")}) ÷ (${ep17Avg.exposures.map((e) => motorNum(e)).join(" + ")}) = ${ep17Avg.total_claims} ÷ ${motorNum(ep17Avg.exposure)} = ${motorDec(ep17Avg.right, 4)}. That is the exposure-weighted average from the Quote Desk.`,
          `Price the book on ${motorDec(ep17Avg.simple, 4)} and you expect ${motorDec(ep17Avg.simple, 4)} × ${motorNum(ep17Avg.exposure)} = ${motorDec(ep17Avg.simple_claims, 1)} claims, though only ${ep17Avg.total_claims} happened: ${motorPct(ep17Avg.over, 1)} too many, because the small, risky cells were over-weighted.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep17s3State.blocks, 500);
        await sceneFadeIn(ctx, ep17s3State.avgRight, 400);
        await sceneFadeIn(ctx, ep17s3State.stamp4, 300);
      },
    },
    {
      caption: `Exhibit 5. The same book's pure premium, ${motorEur(ep17Tr.pure, 2)}, built from claims in ${ep17Tr.data}, charged on policies written in ${ep17Tr.writing}. Nobody moved the costs forward.`,
      run: (ctx) => ep17s3ToTrend(ctx),
    },
    {
      caption: `Claims inflation of ${motorPct(ep17Tr.rate, 0)} a year over ${ep17Tr.years} years: × ${motorDec(ep17Tr.factor, 4)}. Each car will cost ${motorEur(ep17Tr.needed, 2)}: the price is ${motorEur(ep17Tr.short, 2)} short, ${motorPct(ep17Tr.short_share, 2)} of the cost.`,
      more: {
        title: "Moving the costs forward",
        text: [
          `Suppose the claims behind ${motorEur(ep17Tr.pure, 2)} happened during ${ep17Tr.data}: on average, at its middle, ${ep17Tr.data_mid}. Policies written during ${ep17Tr.writing} each run a year, so their accidents fall between 1 January ${ep17Tr.writing} and 31 December ${Number(ep17Tr.writing) + 1}; the middle is ${ep17Tr.accident_mid}.`,
          `From ${ep17Tr.data_mid} to ${ep17Tr.accident_mid} is ${ep17Tr.years} years. At ${motorPct(ep17Tr.rate, 0)} a year, the trend factor is 1.06 to the power ${ep17Tr.years} = ${motorDec(ep17Tr.factor, 4)}, as in the Records Room. Stopping at ${ep17Tr.writing} (2 years) would give only ${motorDec(ep17Tr.two_years, 4)}.`,
          `${motorEur(ep17Tr.pure, 2)} × ${motorDec(ep17Tr.factor, 4)} = ${motorEur(ep17Tr.needed, 2)}. The shortfall, ${motorEur(ep17Tr.short, 2)} a car, is ${motorEur(ep17Tr.short, 2)} ÷ ${motorEur(ep17Tr.needed, 2)} = ${motorPct(ep17Tr.short_share, 2)} of the true cost; over ${motorNum(ep17Tr.exposure)} car-years, ${motorEur(ep17Tr.short_total, 0)}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep17s3State.trendFix, 600);
        await sceneFadeIn(ctx, ep17s3State.stamp5, 300);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep17d3State = { group: null, reveal: null, stamp: null, lines: null };
const ep17d3Lines = [
  { id: "base", text: `Base car: total-loss probability ${ep17P(ep17Od.p0)}` },
  { id: "factor", text: `A rating factor: e^β = e^${motorDec(ep17Od.beta, 1)} = ${motorDec(ep17Od.odds_ratio, 2)}` },
  { id: "times", text: `Car with the factor: ${ep17P(ep17Od.p0)} × ${motorDec(ep17Od.odds_ratio, 2)} = ${ep17P(ep17Od.wrong)}` },
  { id: "price", text: `Price its total losses at ${ep17P(ep17Od.wrong)}` },
];
const ep17d3Hints = {
  base: `${ep17P(ep17Od.p0)} comes straight from the model's base: nothing wrong yet.`,
  factor: `e^${motorDec(ep17Od.beta, 1)} = ${motorDec(ep17Od.odds_ratio, 2)} is right. The question is what that number multiplies.`,
  price: `Line d only uses line c's ${ep17P(ep17Od.wrong)}. Where did that number come from?`,
};

function ep17d3Setup(ctx) {
  ep17Exhibit(ctx, { n: 6, title: "The odds ratio read as a relativity", body: "sedan", tone: "sky", tilt: 8 });
  sceneText(ctx, ctx.root, "Logistic model for total losses, from the Salvage Yard", 476, 160, { cls: "scene-small" });
  ep17d3State.group = ctx.el("g", {});
  ep17d3State.reveal = ctx.el("g", {});
  const r = ep17d3State.reveal;
  sceneText(ctx, r, `Odds: ${motorDec(ep17Od.odds0, 4)} × ${motorDec(ep17Od.odds_ratio, 2)} = ${motorDec(ep17Od.odds1, 4)}`, 520, 270, { size: 36 });
  sceneText(ctx, r, `p = ${motorDec(ep17Od.odds1, 4)} ÷ ${motorDec(1 + ep17Od.odds1, 4)} = ${ep17P(ep17Od.p1)}`, 520, 340, { size: 36, tone: "right" });
  sceneText(ctx, r, `The probability rose ${motorDec(ep17Od.prob_ratio, 2)} times, not ${motorDec(ep17Od.odds_ratio, 2)}`, 520, 410, { size: 30 });
  sceneText(ctx, r, `At p = 50%, the slip gives 0.5 × ${motorDec(ep17Od.odds_ratio, 2)} = ${ep17P(ep17Od.half_wrong)}: impossible`, 520, 480, { size: 30, tone: "wrong" });
  r.style.opacity = "0";
  ep17d3State.stamp = ep17Stamp(ctx, ctx.root, 1260, 560, "CAUSE: ODDS ARE NOT PROBABILITIES");
  ep17d3State.lines = ctx.el("g", {});
  ep17d3Lines.forEach((l, i) => {
    sceneText(ctx, ep17d3State.lines, `${String.fromCharCode(97 + i)}.`, 490, 270 + i * 74, { size: 28 }).style.fill = ep17Brass;
    sceneText(ctx, ep17d3State.lines, l.text, 534, 270 + i * 74, { size: 28 });
  });
}

export const ep17Decision3 = {
  id: "ep17-d3",
  title: "Exhibit 6: the odds ratio",
  kind: "decision",
  setup: ep17d3Setup,
  beats: [
    {
      caption: `Exhibit 6. A total-loss model: the base car's chance is ${ep17P(ep17Od.p0)}, and a rating factor carries e^β = ${motorDec(ep17Od.odds_ratio, 2)}. The pricing sheet gives cars with that factor ${ep17P(ep17Od.wrong)}.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Your call. Click the first line on the plaque that goes wrong.",
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep17d3State.lines, 200);
        await ep17Choose(ctx, ep17d3State.group, { options: ep17LineOptions(ep17d3Lines, { x: 476, y: 220 }), answer: "times", hints: ep17d3Hints });
      },
    },
    {
      caption: `Line c. In logistic regression e^β multiplies the odds, not the probability. Odds ${motorDec(ep17Od.odds0, 4)} × ${motorDec(ep17Od.odds_ratio, 2)} = ${motorDec(ep17Od.odds1, 4)}, so p = ${ep17P(ep17Od.p1)}: ${motorDec(ep17Od.prob_ratio, 2)} times, not ${motorDec(ep17Od.odds_ratio, 2)}.`,
      more: {
        title: "From odds back to a probability",
        text: [
          `The base car's odds: p ÷ (1 − p) = ${motorDec(ep17Od.p0, 3)} ÷ ${motorDec(ep17Od.one_minus_p0, 3)} = ${motorDec(ep17Od.odds0, 4)}. The factor multiplies the odds: ${motorDec(ep17Od.odds0, 4)} × ${motorDec(ep17Od.odds_ratio, 2)} = ${motorDec(ep17Od.odds1, 4)}.`,
          `Turn odds back into a probability with p = odds ÷ (1 + odds): ${motorDec(ep17Od.odds1, 4)} ÷ ${motorDec(1 + ep17Od.odds1, 4)} = ${motorDec(ep17Od.p1, 3)}, that is ${ep17P(ep17Od.p1)}. The probability rose ${ep17P(ep17Od.p1)} ÷ ${ep17P(ep17Od.p0)} = ${motorDec(ep17Od.prob_ratio, 2)} times.`,
          `The slip charged those cars for ${ep17P(ep17Od.wrong)}, ${motorPct(ep17Od.over, 1)} more total losses than the model predicts. When p is small the two ratios are close; as p grows they part, and at p = 0.5 the slip gives ${motorDec(ep17Od.half_wrong, 2)}, a probability above 1. The right answer there is ${ep17P(ep17Od.half_right)}.`,
        ],
      },
      run: async (ctx) => {
        ep17d3State.group.replaceChildren();
        await sceneFadeIn(ctx, ep17d3State.reveal, 600);
        await sceneFadeIn(ctx, ep17d3State.stamp, 300);
      },
    },
  ],
};
