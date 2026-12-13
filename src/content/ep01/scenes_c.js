/**
 * scenes_c.js — episode 1, scene 5, decision 3 and scene 6: the Tiny Motor
 * Book is introduced cell by cell, the learner finds its most expensive cell,
 * and an average that misleads is replaced by the exposure-weighted one.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorGrid, motorBars } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";

const ep01Tiny = bibleFigures.tiny.raw;
const ep01Cell = (age, body) => ep01Tiny.cells.find((c) => c.age === age && c.body === body);
const ep01Ab = [[0, "older", 0, "standard"], [0, "older", 1, "sports"], [1, "young", 0, "standard"], [1, "young", 1, "sports"]];

/* ------------------------------------------------------------ scene 5 */

const ep01s5State = { grid: null, texts: [] };

function ep01s5Setup(ctx) {
  ep01s5State.grid = motorGrid(ctx, ctx.root, { x: 330, y: 150, cell: [380, 190], gap: 20 });
  ep01s5State.grid.group.style.opacity = "0";
  ep01s5State.texts = ep01Ab.map(([a, age, b, body]) => {
    const c = ep01Cell(age, body);
    const lines = ep01s5State.grid.fill(a, b, [`${motorNum(c.exposure)} car-years`, `${c.claims} claims`, `${motorEur(c.cost)} cost`], "exposure");
    for (const t of lines) t.style.opacity = "0";
    return lines;
  });
}

export const ep01Scene5 = {
  id: "ep01-s5",
  title: "Meet the Tiny Motor Book",
  kind: "film",
  setup: ep01s5Setup,
  beats: [
    {
      caption: "Now a small book of data you can work through by pencil. We call it the Tiny Motor Book.",
      more: {
        title: "What the Tiny Motor Book is",
        text: [
          "It is one year of an invented car insurance portfolio, cut down to four groups of drivers so that every calculation fits on one page.",
          `Real portfolios have hundreds of thousands of policies and dozens of rating factors. The tiny book has ${motorNum(ep01Tiny.total.exposure)} car-years and ${ep01Tiny.total.claims} claims. The ideas you learn on it are exactly the ones used on the real thing.`,
          "We come back to it at almost every station, so its numbers will become familiar.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s5State.grid.group, 700),
    },
    {
      caption: "It splits drivers two ways: older or young, and standard car or sports car. That makes four cells.",
      run: (ctx) => ctx.wait(700),
    },
    {
      caption: "Each cell records three things: its exposure, how many claims it had, and what those claims cost.",
      run: async (ctx) => {
        for (const lines of ep01s5State.texts) for (const t of lines) await sceneFadeIn(ctx, t, 160);
      },
    },
    {
      caption: (() => {
        const c = ep01Cell("older", "standard");
        return `Older drivers in standard cars: ${c.claims} claims in ${motorNum(c.exposure)} car-years. ${c.claims} ÷ ${motorNum(c.exposure)} = a frequency of ${motorDec(c.frequency, 2)}.`;
      })(),
      run: (ctx) => ctx.animate(ep01s5State.grid.boxes[0][0], [{ opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }], { duration: 900 }),
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const ep01d3State = { group: null, grid: null, bars: null };
const ep01d3Ids = ["older_standard", "older_sports", "young_standard", "young_sports"];
const ep01d3Options = ep01d3Ids.map((id, i) => ({
  id, label: id.replace("_", ", ").replace(/^./, (s) => s.toUpperCase()), x: 120 + i * 350, y: 600, width: 330, height: 80,
}));

function ep01d3Setup(ctx) {
  ep01d3State.grid = motorGrid(ctx, ctx.root, { x: 330, y: 110, cell: [380, 190], gap: 20 });
  for (const [a, age, b, body] of ep01Ab) {
    const c = ep01Cell(age, body);
    ep01d3State.grid.fill(a, b, [`frequency ${motorDec(c.frequency, 4)}`, `severity ${motorEur(c.severity)}`], "claims");
  }
  ep01d3State.group = ctx.el("g", {});
  ep01d3State.bars = null;
}

function ep01d3Hint(id) {
  const c = ep01Tiny.cells.find((x) => x.cell === id);
  return `${motorDec(c.frequency, 4)} × ${motorEur(c.severity)} = ${motorEur(c.pure_premium, 2)}. One cell costs more than that: multiply each pair.`;
}

export const ep01Decision3 = {
  id: "ep01-d3",
  title: "The most expensive cell",
  kind: "decision",
  setup: ep01d3Setup,
  beats: [
    { caption: "Your call. Each cell now shows its frequency and its severity. Which cell costs most per car-year?", run: (ctx) => ctx.wait(400) },
    {
      caption: "Multiply frequency by severity in your head, then choose the cell with the highest pure premium.",
      run: async (ctx) => {
        for (;;) {
          ep01d3State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep01d3State.group, prompt: "Highest pure premium?", options: ep01d3Options, answer: "young_sports" });
          if (chosen === "young_sports") return;
          ctx.hint(ep01d3Hint(chosen), 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: (() => {
        const c = ep01Cell("young", "sports");
        return `Young drivers in sports cars: ${motorDec(c.frequency, 4)} × ${motorEur(c.severity)} = ${motorEur(c.pure_premium)} per car-year, more than three times older drivers in standard cars.`;
      })(),
      run: async (ctx) => {
        ep01d3State.grid.group.style.opacity = "0.15";
        ep01d3State.group.replaceChildren();
        ep01d3State.bars = motorBars(ctx, ctx.root, {
          x: 560, y: 190, width: 640, step: 100,
          rows: ep01d3Ids.map((id) => {
            const c = ep01Tiny.cells.find((x) => x.cell === id);
            return { label: id.replace("_", ", "), value: c.pure_premium, text: motorEur(c.pure_premium, 2), tone: "premium" };
          }),
        });
        await ep01d3State.bars.grow(900);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 6 */

const ep01s6State = { lines: [] };

function ep01s6Setup(ctx) {
  const t = ep01Tiny.total;
  const rows = [
    [`Average of the four frequencies: ${motorDec(t.simple_mean_of_cell_frequencies, 4)}`, "wrong"],
    [`Older, standard: ${motorNum(ep01Cell("older", "standard").exposure)} of ${motorNum(t.exposure)} car-years`, "exposure"],
    [`${t.claims} claims ÷ ${motorNum(t.exposure)} car-years = ${motorDec(t.frequency, 4)}`, "right"],
    ["Add up claims and exposure first. Then divide.", "prompt"],
  ];
  ep01s6State.lines = rows.map(([text, tone], i) => {
    const node = sceneText(ctx, ctx.root, text, 800, 200 + i * 120, { anchor: "middle", tone, size: 40 });
    node.style.opacity = "0";
    return node;
  });
}

export const ep01Scene6 = {
  id: "ep01-s6",
  title: "An average that misleads",
  kind: "film",
  setup: ep01s6Setup,
  beats: [
    {
      caption: `What is the frequency of the whole book? Averaging the four cells' frequencies gives ${motorDec(ep01Tiny.total.simple_mean_of_cell_frequencies, 4)}. That is wrong.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s6State.lines[0], 500),
    },
    {
      caption: "The cells are not the same size. Older drivers in standard cars hold most of the exposure, but count only once in that average.",
      run: (ctx) => sceneFadeIn(ctx, ep01s6State.lines[1], 500),
    },
    {
      caption: `Count claims over exposure for the whole book instead: ${ep01Tiny.total.claims} ÷ ${motorNum(ep01Tiny.total.exposure)} = ${motorDec(ep01Tiny.total.frequency, 4)}. This is the exposure-weighted average.`,
      more: {
        title: "The exposure-weighted average, step by step",
        text: (() => {
          const c = ep01Tiny.cells;
          const e = ep01Tiny.total.exposure;
          return [
            "Each cell's frequency should count in proportion to its exposure: a big cell tells you more than a small one.",
            `Weights: ${c.map((x) => `${motorNum(x.exposure)} ÷ ${motorNum(e)}`).join(", ")}.`,
            `Weighted average: ${c.map((x) => `${motorDec(x.frequency, 4)} × ${motorNum(x.exposure)}`).join(" + ")} = ${c.map((x) => x.claims).join(" + ")} = ${ep01Tiny.total.claims} claims. Divided by ${motorNum(e)} car-years: ${motorDec(ep01Tiny.total.frequency, 4)}.`,
            "Frequency × exposure is just the claims again, so the weighted average is simply total claims ÷ total exposure.",
          ];
        })(),
      },
      run: (ctx) => sceneFadeIn(ctx, ep01s6State.lines[2], 500),
    },
    {
      caption: "The rule for every ratio in this course: add up the tops and the bottoms first, then divide. Never average the ratios.",
      run: (ctx) => sceneFadeIn(ctx, ep01s6State.lines[3], 500),
    },
  ],
};
