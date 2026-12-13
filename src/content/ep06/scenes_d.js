/**
 * scenes_d.js — episode 6, scene 5 and decision 3: rebasing. Hatchback becomes
 * the base body: every body relativity is divided by one number and the base
 * frequency multiplied by it; the learner prices a sports car after the change
 * and sees that no prediction moves.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorDec } from "../shared/motor_format.js";
import { ep06F, ep06Rel, ep06Choose } from "./ep06_world.js";

const ep06Rb = ep06F.rebasing;
const ep06Bodies = [["hatchback", "Hatchback"], ["sedan", "Sedan"], ["suv", "SUV"], ["sports", "Sports car"]];

/* ------------------------------------------------------------ scene 5 */

const ep06s5State = { table: null, note: null };

function ep06s5Setup(ctx) {
  ep06s5State.table = motorTable(ctx, ctx.root, {
    x: 330, y: 150, widths: [300, 330, 330], rowHeight: 70, size: 32,
    header: ["Body type", "Sedan as base", "Hatchback as base"],
    rows: [...ep06Bodies.map(([k, name]) => [name, ep06Rel(ep06Rb.old[k]), ep06Rel(ep06Rb.new[k])]),
      ["Base frequency", motorDec(ep06Rb.base_old, 4), motorDec(ep06Rb.base_new, 5)]],
    tones: [null, "model", "sun"],
  });
  for (const row of ep06s5State.table.cells.slice(1)) row[2].style.opacity = "0";
  ep06s5State.table.cells[0][2].style.opacity = "0";
  ep06s5State.note = sceneText(ctx, ctx.root, "", 800, 600, { anchor: "middle", size: 32, tone: "sun" });
}

export const ep06Scene5 = {
  id: "ep06-s5",
  title: "Rebasing",
  kind: "film",
  setup: ep06s5Setup,
  beats: [
    {
      caption: "The base level is a choice, not a fact. Rebasing means choosing a different one. Here, sedan is the base body. What if hatchback were?",
      more: {
        title: "Why rebase?",
        text: [
          "A base level is the level every other level is compared with; its relativity is 1. A fitting program picks one, often the first in the alphabet or the most common.",
          "Insurers often rebase so the base is a familiar or common risk, or to match an old tariff so the two can be compared line by line, or so that most relativities are above 1.",
          "Rebasing changes how the tariff reads. As you will see, it does not change any car's price.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s5State.table.group, 500),
    },
    {
      caption: `Divide every body relativity by hatchback's ${ep06Rel(ep06Rb.divide_by)}, and multiply the base frequency by ${ep06Rel(ep06Rb.divide_by)}: ${motorDec(ep06Rb.base_old, 4)} × ${ep06Rel(ep06Rb.divide_by)} = ${motorDec(ep06Rb.base_new, 5)}.`,
      more: {
        title: "Rebasing, line by line",
        text: [
          `Hatchback: ${ep06Rel(ep06Rb.old.hatchback)} ÷ ${ep06Rel(ep06Rb.divide_by)} = ${ep06Rel(ep06Rb.new.hatchback)}, the new base. Sedan: 1 ÷ ${ep06Rel(ep06Rb.divide_by)} = ${ep06Rel(ep06Rb.new.sedan)}. SUV: ${ep06Rel(ep06Rb.old.suv)} ÷ ${ep06Rel(ep06Rb.divide_by)} = ${ep06Rel(ep06Rb.new.suv)}. Sports: ${ep06Rel(ep06Rb.old.sports)} ÷ ${ep06Rel(ep06Rb.divide_by)} = ${ep06Rel(ep06Rb.new.sports)}.`,
          `Base frequency: ${motorDec(ep06Rb.base_old, 4)} × ${ep06Rel(ep06Rb.divide_by)} = ${motorDec(ep06Rb.base_new, 5)}. We keep five decimals here so that predictions computed from the rounded numbers still match.`,
          `On the log scale, rebasing subtracts ln(${ep06Rel(ep06Rb.divide_by)}) from every body β and adds it to β0. Only one factor changes; the other factors' relativities stay as they were.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep06s5State.table.cells[0][2], 300);
        for (const row of ep06s5State.table.cells.slice(1)) await sceneFadeIn(ctx, row[2], 250);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep06d3State = { group: null, table: null, top: null };
const ep06d3Options = [
  { id: "old-base", label: motorDec(ep06Rb.forgot_base, 4), x: 260, y: 520, width: 340, height: 90 },
  { id: "old-rel", label: motorDec(ep06Rb.forgot_relativity, 4), x: 630, y: 520, width: 340, height: 90 },
  { id: "right", label: motorDec(ep06Rb.pred_new.sports, 4), x: 1000, y: 520, width: 340, height: 90 },
];
const ep06d3Hints = {
  "old-base": `That uses the new sports relativity ${ep06Rel(ep06Rb.new.sports)} with the old base ${motorDec(ep06Rb.base_old, 4)}. Rebasing changes both: the base is now ${motorDec(ep06Rb.base_new, 5)}.`,
  "old-rel": `That uses the new base ${motorDec(ep06Rb.base_new, 5)} with the old relativity ${ep06Rel(ep06Rb.old.sports)}. Use the rebased sports relativity, ${ep06Rel(ep06Rb.new.sports)}.`,
};

function ep06d3Setup(ctx) {
  ep06d3State.top = ctx.el("g", {});
  sceneText(ctx, ep06d3State.top, `Hatchback as base: base frequency ${motorDec(ep06Rb.base_new, 5)}`, 800, 200, { anchor: "middle", size: 40, tone: "sun" });
  sceneText(ctx, ep06d3State.top, `Sports car relativity ${ep06Rel(ep06Rb.new.sports)}`, 800, 290, { anchor: "middle", size: 40, tone: "sun" });
  sceneText(ctx, ep06d3State.top, `(Before: base ${motorDec(ep06Rb.base_old, 4)}, sports ${ep06Rel(ep06Rb.old.sports)})`, 800, 370, { anchor: "middle", size: 30, tone: "model" });
  ep06d3State.group = ctx.el("g", {});
  ep06d3State.table = motorTable(ctx, ctx.root, {
    x: 240, y: 150, widths: [260, 420, 440], rowHeight: 74, size: 28,
    header: ["Body type", "Sedan as base", "Hatchback as base"],
    rows: ep06Bodies.map(([k, name]) => [name,
      `${motorDec(ep06Rb.base_old, 4)} × ${ep06Rel(ep06Rb.old[k])} = ${motorDec(ep06Rb.pred_old[k], 4)}`,
      `${motorDec(ep06Rb.base_new, 5)} × ${ep06Rel(ep06Rb.new[k])} = ${motorDec(ep06Rb.pred_new[k], 4)}`]),
    tones: [null, "model", "sun"],
  });
  ep06d3State.table.group.style.opacity = "0";
}

export const ep06Decision3 = {
  id: "ep06-d3",
  title: "Does the price move?",
  kind: "decision",
  setup: ep06d3Setup,
  beats: [
    {
      caption: "Your call. With hatchback as the base, what is the expected frequency of a sports car, all other factors at their base levels?",
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose the sports car's expected claims per car-year after rebasing.",
      run: (ctx) => ep06Choose(ctx, ep06d3State.group, { prompt: "Sports car after rebasing?", options: ep06d3Options, answer: "right", hints: ep06d3Hints }),
    },
    {
      caption: `${motorDec(ep06Rb.base_new, 5)} × ${ep06Rel(ep06Rb.new.sports)} = ${motorDec(ep06Rb.pred_new.sports, 4)}: the same as ${motorDec(ep06Rb.base_old, 4)} × ${ep06Rel(ep06Rb.old.sports)} before. No car's prediction moves; rebasing only relabels.`,
      more: {
        title: "Why predictions cannot change",
        text: [
          `Every body relativity was divided by ${ep06Rel(ep06Rb.divide_by)} and the base multiplied by ${ep06Rel(ep06Rb.divide_by)}. A car's prediction uses one of each, so (base × ${ep06Rel(ep06Rb.divide_by)}) × (relativity ÷ ${ep06Rel(ep06Rb.divide_by)}) = base × relativity. The two changes cancel.`,
          `Sports car: ${motorDec(ep06Rb.base_new, 5)} × ${ep06Rel(ep06Rb.new.sports)} = ${motorDec(ep06Rb.pred_new.sports, 4)}, and before, ${motorDec(ep06Rb.base_old, 4)} × ${ep06Rel(ep06Rb.old.sports)} = ${motorDec(ep06Rb.pred_old.sports, 4)}. The table shows all four body types agree.`,
          "So when two tariffs look different, check their base levels first: they may be the same prices written another way.",
        ],
      },
      run: async (ctx) => {
        ep06d3State.group.replaceChildren();
        ep06d3State.top.style.opacity = "0";
        await sceneFadeIn(ctx, ep06d3State.table.group, 600);
      },
    },
  ],
};
