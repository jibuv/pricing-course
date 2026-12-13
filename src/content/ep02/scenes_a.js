/**
 * scenes_a.js — episode 2, scene 1 and decision 1: the Records Room's
 * two tables (policies and claims, real rows of the Small Motor Book), the
 * learner decides what one joined row stands for, and the classic bug of
 * dropping the policies with no claims, shown with the whole book.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorArrow } from "../shared/motor_objects.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { ep02Cabinet } from "./ep02_world.js";

const ep02Join = bibleFigures.ep02.join;
const ep02Sample = ep02Join.sample;
const ep02Book = ep02Join.book;
const ep02Twice = ep02Sample.rows.find((r) => r.claims === 2);
const ep02Once = ep02Sample.rows.find((r) => r.claims === 1);

/* ------------------------------------------------------------ scene 1 */

const ep02s1State = { cabinets: null, policies: null, claims: null, arrows: null };
const ep02s1RowY = (i) => 170 + (i + 1) * 60 - 16;

function ep02s1Setup(ctx) {
  ep02s1State.cabinets = ctx.el("g", {});
  ep02Cabinet(ctx, ep02s1State.cabinets, 420, 140, "Policies", "exposure");
  ep02Cabinet(ctx, ep02s1State.cabinets, 920, 140, "Claims", "claims");
  ep02s1State.cabinets.style.opacity = "0";
  ep02s1State.policies = motorTable(ctx, ctx.root, {
    x: 110, y: 170, widths: [190, 190, 210, 190], rowHeight: 60, size: 26,
    header: ["Policy ID", "Driver age", "Body", "Exposure"],
    rows: ep02Sample.rows.map((r) => [String(r.policy_id), r.driver_age, r.body, motorDec(r.exposure, 3)]),
    tones: [null, null, null, "exposure"],
  }).group;
  ep02s1State.claims = motorTable(ctx, ctx.root, {
    x: 1100, y: 170, widths: [190, 200], rowHeight: 60, size: 26,
    header: ["Policy ID", "Cost"],
    rows: ep02Sample.claim_rows.map((c) => [String(c.policy_id), motorEur(c.cost)]),
    tones: [null, "cost"],
  }).group;
  sceneText(ctx, ep02s1State.policies, "Policies table", 110, 100, { tone: "exposure", size: 30 });
  sceneText(ctx, ep02s1State.claims, "Claims table", 1100, 100, { tone: "claims", size: 30 });
  ep02s1State.arrows = ctx.el("g", {});
  ep02Sample.claim_rows.forEach((c, j) => {
    const i = ep02Sample.rows.findIndex((r) => r.policy_id === c.policy_id);
    motorArrow(ctx, ep02s1State.arrows, 930, ep02s1RowY(i), 1080, ep02s1RowY(j), "prompt");
  });
  for (const n of [ep02s1State.policies, ep02s1State.claims, ep02s1State.arrows]) n.style.opacity = "0";
}

export const ep02Scene1 = {
  id: "ep02-s1",
  title: "Two filing cabinets",
  kind: "film",
  setup: ep02s1Setup,
  beats: [
    {
      caption: "Rohan's price is built from the past: years of policies and claims. They are kept here, in the Records Room.",
      run: (ctx) => sceneFadeIn(ctx, ep02s1State.cabinets, 700),
    },
    {
      caption: "The policies table has one row per policy: its ID, the driver, the car and its exposure. These six rows come from the Small Motor Book.",
      more: {
        title: "What a table of policies holds",
        text: [
          "Each row is one policy: a contract to insure one car for a stated period. The policy ID is a number no other policy shares.",
          "Beside it sit the facts known when the price was set (driver age band, body type and so on) and the exposure: the time the car was insured, in car-years.",
          `The Small Motor Book has ${motorNum(ep02Book.policies)} such rows and ${motorNum(ep02Book.exposure, 1)} car-years in all. We show six of them, policies ${ep02Sample.rows[0].policy_id} to ${ep02Sample.rows[5].policy_id}.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep02s1State.cabinets, 300);
        await sceneFadeIn(ctx, ep02s1State.policies, 600);
      },
    },
    {
      caption: `The claims table has one row per claim. Policy ${ep02Twice.policy_id} claimed twice and policy ${ep02Once.policy_id} once. The other four policies had no claims at all.`,
      run: (ctx) => sceneFadeIn(ctx, ep02s1State.claims, 600),
    },
    {
      caption: "The policy ID is the key that links the two tables. Joining them gives every claim its policy's driver, car and exposure.",
      more: {
        title: "Keys and joins",
        text: [
          "A key is a column that identifies a row. In the policies table each policy ID appears once; in the claims table a policy ID appears once for every claim that policy made, or not at all.",
          "A join matches rows of two tables on the key. Matching claim rows to policy rows brings the rating factors and the exposure next to each claim, which is what we need to count claims per car-year by driver age, body type and so on.",
          "How the join treats policies that have no claim rows decides whether the frequencies come out right.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s1State.arrows, 600),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep02d1State = { group: null, joined: null, result: null };
const ep02d1Options = [
  { id: "claimants", label: "2 rows: policies that claimed", x: 90, y: 540, width: 460, height: 90 },
  { id: "per-claim", label: "3 rows: one per claim", x: 570, y: 540, width: 460, height: 90 },
  { id: "per-policy", label: "6 rows: one per policy", x: 1050, y: 540, width: 460, height: 90 },
];
const ep02d1Hints = {
  claimants: `That drops four policies and ${motorDec(ep02Sample.exposure_all - ep02Sample.exposure_claimants, 1)} car-years in which nobody claimed. Frequency would be far too high.`,
  "per-claim": `Policy ${ep02Twice.policy_id} would appear twice and its exposure would be counted twice. Count claims per policy first.`,
};

function ep02d1Setup(ctx) {
  sceneText(ctx, ctx.root, `Policies: 6 rows, ${motorDec(ep02Sample.exposure_all, 1)} car-years`, 800, 150, { anchor: "middle", tone: "exposure", size: 44 });
  sceneText(ctx, ctx.root, `Claims: ${ep02Sample.claims} rows, on 2 of the policies`, 800, 230, { anchor: "middle", tone: "claims", size: 44 });
  sceneText(ctx, ctx.root, "Goal: one table to count claims per car-year", 800, 330, { anchor: "middle", tone: "prompt", size: 36 });
  ep02d1State.group = ctx.el("g", {});
  ep02d1State.joined = motorTable(ctx, ctx.root, {
    x: 300, y: 110, widths: [220, 220, 220, 340], rowHeight: 58, size: 26,
    header: ["Policy ID", "Exposure", "Claims", "Cost"],
    rows: ep02Sample.rows.map((r) => [String(r.policy_id), motorDec(r.exposure, 3), String(r.claims), motorEur(r.cost)]),
    tones: [null, "exposure", "claims", "cost"],
  }).group;
  ep02d1State.joined.style.opacity = "0";
  ep02d1State.result = sceneText(ctx, ctx.root, `${ep02Sample.claims} claims ÷ ${motorDec(ep02Sample.exposure_all, 1)} car-years = ${motorDec(ep02Sample.frequency_right, 4)}`, 800, 560, { anchor: "middle", tone: "right", size: 44 });
  ep02d1State.result.style.opacity = "0";
}

export const ep02Decision1 = {
  id: "ep02-d1",
  title: "One row for what?",
  kind: "decision",
  setup: ep02d1Setup,
  beats: [
    { caption: "Your call. We want one table from which to count claims per car-year. What should each row of the joined table stand for?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose how many rows the joined table should have for these six policies.",
      run: async (ctx) => {
        for (;;) {
          ep02d1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep02d1State.group, prompt: "Rows in the joined table?", options: ep02d1Options, answer: "per-policy" });
          if (chosen === "per-policy") return;
          ctx.hint(ep02d1Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `One row per policy: count each policy's claims (0, 1 or 2), then attach them. ${ep02Sample.claims} claims ÷ ${motorDec(ep02Sample.exposure_all, 1)} car-years = ${motorDec(ep02Sample.frequency_right, 4)}.`,
      more: {
        title: "The safe recipe",
        text: [
          "Step 1: shrink the claims table to one row per policy: for each policy ID, the number of claims and their total cost.",
          `Step 2: join that onto the policies table, keeping every policy. A policy with no claim rows gets 0 claims and €0 cost. Here policy ${ep02Twice.policy_id} gets 2 claims costing ${motorEur(ep02Twice.cost)}, policy ${ep02Once.policy_id} gets 1, and four policies get 0.`,
          `Step 3: check. The joined table must have as many rows as the policies table (6), the same total exposure (${motorDec(ep02Sample.exposure_all, 1)}) and the same number of claims (${ep02Sample.claims}). Then frequency = ${ep02Sample.claims} ÷ ${motorDec(ep02Sample.exposure_all, 1)} = ${motorDec(ep02Sample.frequency_right, 4)}.`,
        ],
      },
      run: async (ctx) => {
        for (const n of ctx.root.querySelectorAll(":scope > text")) if (n !== ep02d1State.result) n.style.opacity = "0";
        ep02d1State.group.replaceChildren();
        await sceneFadeIn(ctx, ep02d1State.joined, 600);
        await sceneFadeIn(ctx, ep02d1State.result, 500);
      },
    },
  ],
};
