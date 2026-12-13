/**
 * scenes_f.js — episode 6, scenes 7–8: Simpson's paradox in an invented
 * two-by-two, then the Small Motor Book on five factors: one-way and model
 * agree where factors are unrelated, and value band's one-way effect vanishes
 * once body type sits beside it in the model.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable, motorBars } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { ep06F, ep06Od, ep06Rel, ep06Fit } from "./ep06_world.js";

const ep06S = ep06F.simpson;
const ep06Mix = ep06F.mix;
const ep06Five = ep06F.five;

/* ------------------------------------------------------------ scene 7 */

const ep06s7State = { table: null, mix: null, note: null };
const ep06Cell = (car, g) => `${ep06S[car][g].claims} ÷ ${motorNum(ep06S[car][g].exposure)} = ${motorDec(ep06S[car][g].frequency, 3)}`;
const ep06Worse = Math.round((ep06S.ratio_all - 1) * 100);
const ep06Better = [Math.round((1 - ep06S.ratio_young) * 100), Math.round((1 - ep06S.ratio_older) * 100)].sort((a, b) => a - b);

function ep06s7Setup(ctx) {
  ep06s7State.table = motorTable(ctx, ctx.root, {
    x: 250, y: 110, widths: [300, 400, 400], rowHeight: 70, size: 30,
    header: ["Claims ÷ car-years", "Car A", "Car B"],
    rows: [["All drivers", ep06Cell("A", "all"), ep06Cell("B", "all")], ["Young drivers", ep06Cell("A", "young"), ep06Cell("B", "young")],
      ["Older drivers", ep06Cell("A", "older"), ep06Cell("B", "older")]],
    tones: [null, "claims", "claims"],
  });
  for (const row of ep06s7State.table.rows.slice(2)) row.style.opacity = "0";
  ep06s7State.mix = motorBars(ctx, ctx.root, {
    x: 560, y: 410, width: 640, step: 64, max: 1,
    rows: [{ label: "Car A: young share", value: ep06S.A.young_share, text: motorPct(ep06S.A.young_share, 0), tone: "exposure" },
      { label: "Car B: young share", value: ep06S.B.young_share, text: motorPct(ep06S.B.young_share, 0), tone: "exposure" }],
  });
  ep06s7State.mix.group.style.opacity = "0";
  ep06s7State.note = sceneText(ctx, ctx.root, `Within each age group, A is ${ep06Better[0]}–${ep06Better[1]}% better`, 800, 600, { anchor: "middle", size: 38, tone: "right" });
  ep06s7State.note.style.opacity = "0";
}

export const ep06Scene7 = {
  id: "ep06-s7",
  title: "Simpson's paradox",
  kind: "film",
  setup: ep06s7Setup,
  beats: [
    {
      caption: `An invented example: two car models, A and B, ${motorNum(ep06S.A.all.exposure)} car-years each. Overall, A has ${motorDec(ep06S.A.all.frequency, 3)} claims per car-year and B ${motorDec(ep06S.B.all.frequency, 3)}. A looks ${ep06Worse}% worse.`,
      more: `A ÷ B = ${motorDec(ep06S.A.all.frequency, 3)} ÷ ${motorDec(ep06S.B.all.frequency, 3)} = ${motorDec(ep06S.ratio_all, 3)}, so car A seems to have about ${ep06Worse}% more claims per car-year. A one-way table by car model would put A's relativity ${ep06Worse}% above B's. Before believing it, ask who drives each car.`,
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: `Now split by age. Young drivers: A ${motorDec(ep06S.A.young.frequency, 3)}, B ${motorDec(ep06S.B.young.frequency, 3)}. Older drivers: A ${motorDec(ep06S.A.older.frequency, 3)}, B ${motorDec(ep06S.B.older.frequency, 3)}. A is better in both groups.`,
      run: async (ctx) => {
        for (const row of ep06s7State.table.rows.slice(2)) await sceneFadeIn(ctx, row, 400);
      },
    },
    {
      caption: `How? ${motorPct(ep06S.A.young_share, 0)} of car A's car-years come from young drivers, against ${motorPct(ep06S.B.young_share, 0)} of car B's. A's total is dragged up by who drives it, not by the car.`,
      more: {
        title: "Totals are weighted averages",
        text: [
          `Car A's overall frequency is the exposure-weighted average of its two groups: (${ep06S.A.young.claims} + ${ep06S.A.older.claims}) ÷ (${motorNum(ep06S.A.young.exposure)} + ${motorNum(ep06S.A.older.exposure)}) = ${ep06S.A.all.claims} ÷ ${motorNum(ep06S.A.all.exposure)} = ${motorDec(ep06S.A.all.frequency, 3)}. Most of its weight sits on young drivers, the high-frequency group.`,
          `Car B: (${ep06S.B.young.claims} + ${ep06S.B.older.claims}) ÷ (${motorNum(ep06S.B.young.exposure)} + ${motorNum(ep06S.B.older.exposure)}) = ${ep06S.B.all.claims} ÷ ${motorNum(ep06S.B.all.exposure)} = ${motorDec(ep06S.B.all.frequency, 3)}. Most of its weight sits on older drivers.`,
          "So the overall comparison mixes two things: the car, and the age of its drivers. Driver age is confounding the comparison.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep06s7State.mix.group, 300);
        await ep06s7State.mix.grow(900);
      },
    },
    {
      caption: "When a comparison reverses once the data are split, that is Simpson's paradox. Comparing like with like, A is the safer car. A model with both factors does exactly this.",
      more: {
        title: "Simpson's paradox",
        text: [
          "Simpson's paradox: a comparison that holds in every group reverses, or changes a lot, when the groups are added together. It happens when the groups are mixed in very different shares.",
          `Within groups: young, ${motorDec(ep06S.A.young.frequency, 3)} ÷ ${motorDec(ep06S.B.young.frequency, 3)} = ${motorDec(ep06S.ratio_young, 3)}; older, ${motorDec(ep06S.A.older.frequency, 3)} ÷ ${motorDec(ep06S.B.older.frequency, 3)} = ${motorDec(ep06S.ratio_older, 3)}. A is ${ep06Better[0]}% to ${ep06Better[1]}% better. Overall, ${motorDec(ep06S.ratio_all, 3)}: ${ep06Worse}% worse.`,
          "A frequency model with driver age and car model together would give car A a relativity a little below B's, because it compares the cars with the same drivers. The one-way table would charge A's drivers for being young twice.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s7State.note, 500),
    },
  ],
};

/* ------------------------------------------------------------ scene 8 */

const ep06s8State = { table: null, bars: null, value: null, vtable: null, vbars: null };
const ep06Bodies8 = ["hatchback", "sedan", "suv", "sports"];
const ep06Ow = (list, level) => list.find((r) => r.level === level).relativity;
const ep06Ages = ["18-24", "25-39", "40-59", "60+"];
const ep06VbOver = ep06Five.value_band.over_40k;
const ep06OwOver = ep06Ow(ep06Five.one_way_value_band, "over_40k");

function ep06s8Setup(ctx) {
  ep06s8State.table = motorTable(ctx, ctx.root, {
    x: 330, y: 130, widths: [400, 250, 250], rowHeight: 66, size: 30,
    header: ["Small Motor Book", "One-way", "Model"],
    rows: [["Drivers 18–24", ep06Rel(ep06Ow(ep06Od.one_way_driver_age, "18-24")), ep06Rel(ep06Fit("driver_age=18-24").fitted)],
      ["Sports cars", ep06Rel(ep06Ow(ep06Od.one_way_body, "sports")), ep06Rel(ep06Fit("body=sports").fitted)]],
    tones: [null, "claims", "model"],
  });
  ep06s8State.bars = motorBars(ctx, ctx.root, {
    x: 560, y: 380, width: 600, step: 58, max: 0.5,
    rows: ep06Ages.map((a) => ({ label: `Drivers ${a.replace("-", "–")}`, value: ep06Mix.sports_share_by_age[a], text: `${motorPct(ep06Mix.sports_share_by_age[a], 1)} sports`, tone: "cost" })),
  });
  ep06s8State.bars.group.style.opacity = "0";
  ep06s8State.value = ctx.el("g", {});
  ep06s8State.vtable = motorTable(ctx, ep06s8State.value, {
    x: 230, y: 130, widths: [420, 300, 400], rowHeight: 66, size: 30,
    header: ["Cars over €40k", "One-way", "Five-factor model"],
    rows: [["Relativity", ep06Rel(ep06OwOver), ep06Rel(ep06VbOver.fitted)],
      ["Plausible range", "", `${ep06Rel(ep06VbOver.low)} to ${ep06Rel(ep06VbOver.high)}`]],
    tones: [null, "wrong", "model"],
  });
  for (const row of ep06s8State.vtable.cells) row[2].style.opacity = "0";
  ep06s8State.vbars = motorBars(ctx, ep06s8State.value, {
    x: 560, y: 380, width: 600, step: 58, max: 1,
    rows: ep06Bodies8.map((b) => ({ label: b === "suv" ? "SUV" : b[0].toUpperCase() + b.slice(1), value: ep06Mix.over_40k_share_by_body[b], text: `${motorPct(ep06Mix.over_40k_share_by_body[b], 0)} over €40k`, tone: "premium" })),
  });
  ep06s8State.value.style.opacity = "0";
}

export const ep06Scene8 = {
  id: "ep06-s8",
  title: "Five factors at once",
  kind: "film",
  setup: ep06s8Setup,
  beats: [
    {
      caption: `Back to the Small Motor Book. Here one-way and model nearly agree: drivers 18–24 ${ep06Rel(ep06Ow(ep06Od.one_way_driver_age, "18-24"))} against ${ep06Rel(ep06Fit("driver_age=18-24").fitted)}; sports cars ${ep06Rel(ep06Ow(ep06Od.one_way_body, "sports"))} against ${ep06Rel(ep06Fit("body=sports").fitted)}.`,
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: "Because in this book, age and body type are unrelated: about one car-year in ten is a sports car in every age band. Nothing to confound.",
      more: `Sports cars' share of car-years by driver age: ${ep06Ages.map((a) => `${a.replace("-", "–")} ${motorPct(ep06Mix.sports_share_by_age[a], 1)}`).join(", ")}. With the same mix in every age band, a one-way table for age compares drivers with the same kinds of car, so it cannot borrow the sports-car effect. That is why its figures land so close to the model's. Real books are rarely this tidy.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep06s8State.bars.group, 300);
        await ep06s8State.bars.grow(800);
      },
    },
    {
      caption: `The fifth factor, value band, is different. One-way, cars over €40k claim ${Math.round((ep06OwOver - 1) * 100)}% more often (${ep06Rel(ep06OwOver)}). But ${motorPct(ep06Mix.over_40k_share_by_body.sports, 0)} of sports cars are over €40k.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep06s8State.table.group, 300);
        await sceneFadeOut(ctx, ep06s8State.bars.group, 300);
        await sceneFadeIn(ctx, ep06s8State.value, 600);
        await ep06s8State.vbars.grow(800);
      },
    },
    {
      caption: `Fit all five factors together. Over €40k becomes ${ep06Rel(ep06VbOver.fitted)}, with a range of ${ep06Rel(ep06VbOver.low)} to ${ep06Rel(ep06VbOver.high)}: no real effect. The one-way ${ep06Rel(ep06OwOver)} was the sports cars talking.`,
      more: {
        title: "Five factors, step by step",
        text: [
          `One-way: cars over €40k had ${motorDec(ep06Five.one_way_value_band[2].frequency, 4)} claims per car-year against ${motorDec(ep06Five.one_way_value_band[1].frequency, 4)} for €15k–40k, a ratio of ${ep06Rel(ep06OwOver)}.`,
          `With driver age, body, location, vehicle age and value band in one model, the value-band relativities are ${ep06Rel(ep06Five.value_band.under_15k.fitted)} (under €15k) and ${ep06Rel(ep06VbOver.fitted)} (over €40k). Both ranges include 1, so the data show no frequency effect of value once body type is allowed for. Sports stays at ${ep06Rel(ep06Five.sports_five)}.`,
          "So the frequency model keeps four factors. Value still matters for what a claim costs, which is the work of the Severity Garage.",
        ],
      },
      run: async (ctx) => {
        for (const row of ep06s8State.vtable.cells) await sceneFadeIn(ctx, row[2], 300);
      },
    },
    {
      caption: "Frequency Street, done: an offset for time at risk, one model for all factors together, one-way tables read with care. Rohan drives on to the Severity Garage.",
      run: (ctx) => ctx.wait(600),
    },
  ],
};
