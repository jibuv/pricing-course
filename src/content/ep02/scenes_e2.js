/**
 * scenes_e2.js — episode 2, scene 8: on-levelling past premium at today's
 * rates, and the 2024 loss ratio from raw records to clean ones.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorBars } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";

const ep02s8On = bibleFigures.ep02.on_level;

/* ------------------------------------------------------------ scene 8 */

const ep02s8State = { prem: null, ratios: null, final: null, notes: [] };
const ep02Ch = ep02s8On.changes;

function ep02s8Setup(ctx) {
  ep02s8State.prem = motorBars(ctx, ctx.root, {
    x: 520, y: 260, width: 760, step: 110, max: ep02s8On.on_level,
    rows: [
      { label: "2024, as charged", value: ep02s8On.premium, text: `${motorNum(ep02s8On.premium, 1)}`, tone: "premium" },
      { label: "At today's rates", value: ep02s8On.on_level, text: `${motorNum(ep02s8On.on_level, 1)}`, tone: "premium" },
    ],
  });
  sceneText(ctx, ep02s8State.prem.group, "Earned premium for 2024, € thousands", 520, 180, { tone: "premium", size: 28 });
  ep02s8State.notes = [
    `Rate changes: +${motorPct(ep02Ch[0].change, 0)} on ${ep02Ch[0].date}, +${motorPct(ep02Ch[1].change, 0)} on ${ep02Ch[1].date}`,
    `${motorNum(ep02s8On.premium)} × ${motorDec(1 + ep02Ch[0].change, 2)} × ${motorDec(1 + ep02Ch[1].change, 2)} = ${motorNum(ep02s8On.premium)} × ${motorDec(ep02s8On.factor, 3)} = ${motorNum(ep02s8On.on_level, 1)}`,
  ].map((t, i) => {
    const n = sceneText(ctx, ctx.root, t, 800, 520 + i * 70, { anchor: "middle", tone: i ? "premium" : "prompt", size: 32 });
    n.style.opacity = "0";
    return n;
  });
  ep02s8State.ratios = motorBars(ctx, ctx.root, {
    x: 600, y: 230, width: 600, step: 110, max: 1,
    rows: [
      { label: "Reported ÷ premium", value: ep02s8On.lr_reported, text: motorPct(ep02s8On.lr_reported, 1), tone: "claims" },
      { label: "Ultimate ÷ premium", value: ep02s8On.lr_ultimate, text: motorPct(ep02s8On.lr_ultimate, 1), tone: "model" },
    ],
  });
  ep02s8State.final = motorBars(ctx, ctx.root, {
    x: 600, y: 450, width: 600, step: 110, max: 1,
    rows: [{ label: "Trended ÷ on-level", value: ep02s8On.lr_final, text: motorPct(ep02s8On.lr_final, 1), tone: "cost" }],
  });
  sceneText(ctx, ep02s8State.ratios.group, "Loss ratio for 2024", 600, 150, { tone: "prompt", size: 28 });
  for (const b of [ep02s8State.prem.group, ep02s8State.ratios.group, ep02s8State.final.group]) b.style.opacity = "0";
}

export const ep02Scene8 = {
  id: "ep02-s8",
  title: "Today's prices, clean records",
  kind: "film",
  setup: ep02s8Setup,
  beats: [
    {
      caption: `Old premiums were charged at old prices. Since 2024 rates rose ${motorPct(ep02Ch[0].change, 0)} on ${ep02Ch[0].date} and ${motorPct(ep02Ch[1].change, 0)} on ${ep02Ch[1].date}.`,
      run: async (ctx) => {
        ep02s8State.prem.group.style.opacity = "1";
        await ep02s8State.prem.grow(800);
        await sceneFadeIn(ctx, ep02s8State.notes[0], 400);
      },
    },
    {
      caption: `On-levelling restates past premium at today's rates: ${motorNum(ep02s8On.premium)} × ${motorDec(ep02s8On.factor, 3)} = ${motorNum(ep02s8On.on_level, 1)} thousand euros. Now it compares fairly with claims in today's money.`,
      more: {
        title: "On-levelling",
        text: [
          `Premium from 2024 was charged at 2024 rates. Rates have since risen ${motorPct(ep02Ch[0].change, 0)} and then ${motorPct(ep02Ch[1].change, 0)}, so the same policies today would bring in more: ${motorNum(ep02s8On.premium)} × ${motorDec(1 + ep02Ch[0].change, 2)} × ${motorDec(1 + ep02Ch[1].change, 2)} = ${motorNum(ep02s8On.premium)} × ${motorDec(ep02s8On.factor, 3)} = ${motorNum(ep02s8On.on_level, 1)} thousand euros.`,
          `The on-level factor ${motorDec(ep02s8On.factor, 3)} multiplies, like the trend factor, because the second rise applies to prices that already include the first.`,
          "Here both changes fell on 1 January, so every 2024 policy needs both. When a change starts mid-year, only the part of the year's earned premium written after it already carries it, and the factor is worked out for each part separately.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep02s8State.notes[1], 500),
    },
    {
      caption: `Put it together for 2024. Reported claims ÷ premium: ${motorNum(ep02s8On.reported)} ÷ ${motorNum(ep02s8On.premium)} = ${motorPct(ep02s8On.lr_reported, 1)}. Developed to ultimate: ${motorNum(ep02s8On.ultimate, 1)} ÷ ${motorNum(ep02s8On.premium)} = ${motorPct(ep02s8On.lr_ultimate, 1)}.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep02s8State.prem.group, 300);
        await Promise.all(ep02s8State.notes.map((n) => sceneFadeOut(ctx, n, 250)));
        ep02s8State.ratios.group.style.opacity = "1";
        await ep02s8State.ratios.grow(900);
      },
    },
    {
      caption: `Trended and on-levelled: ${motorNum(ep02s8On.trended, 1)} ÷ ${motorNum(ep02s8On.on_level, 1)} = ${motorPct(ep02s8On.lr_final, 1)}. The raw records said ${motorPct(ep02s8On.lr_reported, 0)}; clean ones say ${motorPct(ep02s8On.lr_final, 0)}. That is why pricing starts in the Records Room.`,
      more: {
        title: "From raw records to a clean figure",
        text: [
          `Raw: 2024 claims reported so far ÷ premium as charged = ${motorNum(ep02s8On.reported)} ÷ ${motorNum(ep02s8On.premium)} = ${motorPct(ep02s8On.lr_reported, 1)}.`,
          `Developed: ${motorNum(ep02s8On.reported)} × ${motorDec(bibleFigures.ep02.triangle.rows[3].to_ultimate, 3)} = ${motorNum(ep02s8On.ultimate, 1)} ultimate, so ${motorPct(ep02s8On.lr_ultimate, 1)}.`,
          `Trended to the new policies' average accident date: ${motorNum(ep02s8On.ultimate, 1)} × ${motorDec(ep02s8On.trend_factor, 4)} = ${motorNum(ep02s8On.trended, 1)}. On-levelled premium: ${motorNum(ep02s8On.on_level, 1)}. Loss ratio ${motorNum(ep02s8On.trended, 1)} ÷ ${motorNum(ep02s8On.on_level, 1)} = ${motorPct(ep02s8On.lr_final, 1)}.`,
          "Every step (one row per policy, earned exposure, trend, development, capping, on-levelling) moved the answer. Each is a place where a quiet mistake would mislead every model built on top.",
        ],
      },
      run: async (ctx) => {
        ep02s8State.final.group.style.opacity = "1";
        await ep02s8State.final.grow(900);
      },
    },
  ],
};
