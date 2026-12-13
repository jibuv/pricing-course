/**
 * scenes_a2.js — episode 2, scene 2: the classic bug of dropping the policies
 * with no claims, on six rows and then on the whole Small Motor Book.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable, motorBars } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";

const ep02s2Sample = bibleFigures.ep02.join.sample;
const ep02s2Book = bibleFigures.ep02.join.book;

/* ------------------------------------------------------------ scene 2 */

const ep02s2State = { table: null, rows: [], bug: null, bars: null, lines: [] };

function ep02s2Setup(ctx) {
  const t = motorTable(ctx, ctx.root, {
    x: 300, y: 110, widths: [220, 220, 220, 340], rowHeight: 58, size: 26,
    header: ["Policy ID", "Exposure", "Claims", "Cost"],
    rows: ep02s2Sample.rows.map((r) => [String(r.policy_id), motorDec(r.exposure, 3), String(r.claims), motorEur(r.cost)]),
    tones: [null, "exposure", "claims", "cost"],
  });
  ep02s2State.table = t.group;
  ep02s2State.rows = t.rows.slice(1);
  ep02s2State.bug = sceneText(ctx, ctx.root, `${ep02s2Sample.claims} claims ÷ ${motorDec(ep02s2Sample.exposure_claimants, 1)} car-years = ${motorDec(ep02s2Sample.frequency_bug, 4)}`, 800, 560, { anchor: "middle", tone: "wrong", size: 44 });
  ep02s2State.bug.style.opacity = "0";
  ep02s2State.bars = motorBars(ctx, ctx.root, {
    x: 560, y: 150, width: 760, step: 90,
    rows: [
      { label: "All policies", value: ep02s2Book.exposure, text: `${motorNum(ep02s2Book.exposure, 1)} car-years`, tone: "exposure" },
      { label: "Claimants only", value: ep02s2Book.claimant_exposure, text: `${motorNum(ep02s2Book.claimant_exposure, 1)} car-years`, tone: "wrong" },
    ],
  });
  ep02s2State.bars.group.style.opacity = "0";
  ep02s2State.lines = [
    [`${motorNum(ep02s2Book.claims)} ÷ ${motorNum(ep02s2Book.exposure, 1)} = ${motorDec(ep02s2Book.frequency_right, 4)}`, "right"],
    [`${motorNum(ep02s2Book.claims)} ÷ ${motorNum(ep02s2Book.claimant_exposure, 1)} = ${motorDec(ep02s2Book.frequency_bug, 4)}`, "wrong"],
  ].map(([text, tone], i) => {
    const n = sceneText(ctx, ctx.root, text, 800, 440 + i * 90, { anchor: "middle", tone, size: 44 });
    n.style.opacity = "0";
    return n;
  });
}

export const ep02Scene2 = {
  id: "ep02-s2",
  title: "The missing zeros",
  kind: "film",
  setup: ep02s2Setup,
  beats: [
    {
      caption: `A classic slip: an inner join keeps only policies found in both tables. The four with no claims vanish, and ${ep02s2Sample.claims} claims ÷ ${motorDec(ep02s2Sample.exposure_claimants, 1)} car-years gives ${motorDec(ep02s2Sample.frequency_bug, 4)}.`,
      more: {
        title: "Inner and left joins",
        text: [
          "An inner join keeps a row only when its key is found in both tables. A policy with no claims has no row in the claims table, so an inner join silently throws it away.",
          "A left join keeps every row of the first table (the policies) and fills in blanks where the second table has nothing. Those blanks must then be turned into 0 claims and €0 cost.",
          `On these six rows the inner join keeps ${motorDec(ep02s2Sample.exposure_claimants, 1)} of the ${motorDec(ep02s2Sample.exposure_all, 1)} car-years, so the frequency triples: ${motorDec(ep02s2Sample.frequency_bug, 4)} instead of ${motorDec(ep02s2Sample.frequency_right, 4)}.`,
        ],
      },
      run: async (ctx) => {
        await Promise.all(ep02s2Sample.rows.map((r, i) => (r.claims ? Promise.resolve() : ctx.animate(ep02s2State.rows[i], [{ opacity: 1 }, { opacity: 0.12 }], { duration: 700 }))));
        ep02s2Sample.rows.forEach((r, i) => { if (!r.claims) ep02s2State.rows[i].style.opacity = "0.12"; });
        await sceneFadeIn(ctx, ep02s2State.bug, 500);
      },
    },
    {
      caption: `Now the whole Small Motor Book: ${motorNum(ep02s2Book.claims)} claims over ${motorNum(ep02s2Book.exposure, 1)} car-years gives a frequency of ${motorDec(ep02s2Book.frequency_right, 4)}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep02s2State.table, 300);
        await sceneFadeOut(ctx, ep02s2State.bug, 200);
        ep02s2State.bars.group.style.opacity = "1";
        await ep02s2State.bars.grow(900);
        await sceneFadeIn(ctx, ep02s2State.lines[0], 500);
      },
    },
    {
      caption: `Drop the ${motorNum(ep02s2Book.no_claim_policies)} policies without claims and only ${motorNum(ep02s2Book.claimant_exposure, 1)} car-years remain. Frequency jumps to ${motorDec(ep02s2Book.frequency_bug, 4)}: about ${motorNum(ep02s2Book.times, 0)} times too high.`,
      more: {
        title: "How to catch it",
        text: [
          `The book has ${motorNum(ep02s2Book.policies)} policies, but only ${motorNum(ep02s2Book.claimant_policies)} of them claimed. After an inner join the exposure left is that of the claimants alone: ${motorNum(ep02s2Book.claimant_exposure, 1)} car-years instead of ${motorNum(ep02s2Book.exposure, 1)}.`,
          `The claims are all still there (${motorNum(ep02s2Book.claims)}), so the frequency becomes ${motorNum(ep02s2Book.claims)} ÷ ${motorNum(ep02s2Book.claimant_exposure, 1)} = ${motorDec(ep02s2Book.frequency_bug, 4)}: more than one claim per car-year, which no motor book ever shows.`,
          "Three checks catch it every time: the joined table has one row per policy; its total exposure equals the policies table's; its claim count equals the claims table's.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s2State.lines[1], 500),
    },
  ],
};
