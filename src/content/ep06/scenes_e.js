/**
 * scenes_e.js — episode 6, scene 6 and decision 4: one-way tables on the Tiny
 * Motor Book. Young drivers own more sports cars, so each one-way relativity
 * carries part of the other factor's effect (confounding), and multiplying
 * them counts that part twice. The learner diagnoses the double count.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { ep06F, ep06Rel, ep06Choose } from "./ep06_world.js";

const ep06T = ep06F.tiny;
const ep06TinyCell = (id) => bibleFigures.tiny.raw.cells.find((c) => c.cell === id);
const ep06Ys = ep06TinyCell("young_sports");
const ep06Os = ep06TinyCell("older_standard");

/* ------------------------------------------------------------ scene 6 */

const ep06s6State = { table: null, compare: null, mix: null, flag: null };
const ep06s6Groups = [["older", "Older drivers"], ["young", "Young drivers"], ["standard", "Standard cars"], ["sports", "Sports cars"]];

function ep06MixBar(ctx, parent, y, label, share) {
  const x = 520;
  const w = 760;
  sceneText(ctx, parent, label, x - 20, y + 9, { anchor: "end" });
  ctx.el("rect", { x, y: y - 22, width: w, height: 44, rx: 8, style: "fill: rgba(255,255,255,0.12)" }, parent);
  ctx.el("rect", { x, y: y - 22, width: w * share, height: 44, rx: 8, style: "fill: var(--tone-cost)" }, parent);
  sceneText(ctx, parent, `${motorPct(share, 0)} sports`, x + 14, y + 9, { cls: "scene-small" }).style.fill = "#14232B";
  sceneText(ctx, parent, "standard", x + w - 14, y + 9, { anchor: "end", cls: "scene-small" });
}

function ep06s6Setup(ctx) {
  ep06s6State.table = motorTable(ctx, ctx.root, {
    x: 150, y: 120, widths: [280, 420], rowHeight: 62, size: 28,
    header: ["Tiny Motor Book", "Claims ÷ car-years"],
    rows: ep06s6Groups.map(([k, name]) => [name, `${ep06T.claims[k]} ÷ ${motorNum(ep06T.exposure[k])} = ${motorDec(ep06T.frequency[k], 4)}`]),
    tones: [null, "claims"],
  });
  ep06s6State.compare = motorTable(ctx, ctx.root, {
    x: 1010, y: 120, widths: [190, 150, 150], rowHeight: 62, size: 28,
    header: ["Relativity", "One-way", "Model"],
    rows: [["Young", ep06Rel(ep06T.one_way.young), ep06Rel(ep06T.model.young)], ["Sports", ep06Rel(ep06T.one_way.sports), ep06Rel(ep06T.model.sports)]],
    tones: [null, "wrong", "model"],
  });
  ep06s6State.compare.group.style.opacity = "0";
  ep06s6State.mix = ctx.el("g", {});
  ep06MixBar(ctx, ep06s6State.mix, 470, "Older drivers", ep06T.sports_share.older);
  ep06MixBar(ctx, ep06s6State.mix, 550, "Young drivers", ep06T.sports_share.young);
  ep06s6State.mix.style.opacity = "0";
  ep06s6State.flag = sceneText(ctx, ctx.root, "Young one-way = youth + some sports · Sports one-way = sports + some youth", 800, 640, { anchor: "middle", size: 28, tone: "prompt" });
  ep06s6State.flag.style.opacity = "0";
}

export const ep06Scene6 = {
  id: "ep06-s6",
  title: "One-way tables",
  kind: "film",
  setup: ep06s6Setup,
  beats: [
    {
      caption: "Why not just compare frequencies one factor at a time? That is a one-way table. Try it on the Tiny Motor Book.",
      more: {
        title: "A one-way table",
        text: [
          "A one-way table looks at one rating factor alone: for each level, add up its claims and its exposure, divide, and compare with the base level. Every other factor is ignored.",
          `Young drivers: ${ep06T.claims.young} claims ÷ ${motorNum(ep06T.exposure.young)} car-years = ${motorDec(ep06T.frequency.young, 4)}. Older drivers: ${ep06T.claims.older} ÷ ${motorNum(ep06T.exposure.older)} = ${motorDec(ep06T.frequency.older, 4)}. One-way relativity: ${motorDec(ep06T.frequency.young, 4)} ÷ ${motorDec(ep06T.frequency.older, 4)} = ${ep06Rel(ep06T.one_way.young)}.`,
          `Sports cars: ${motorDec(ep06T.frequency.sports, 4)} ÷ ${motorDec(ep06T.frequency.standard, 4)} = ${ep06Rel(ep06T.one_way.sports)}. Quick, simple, and the first thing anyone looks at.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s6State.table.group, 500),
    },
    {
      caption: `One-way: young drivers ${ep06Rel(ep06T.one_way.young)}, sports cars ${ep06Rel(ep06T.one_way.sports)}. The Poisson model fitted to the same four cells says ${ep06Rel(ep06T.model.young)} and ${ep06Rel(ep06T.model.sports)}. Both one-way figures are higher.`,
      run: (ctx) => sceneFadeIn(ctx, ep06s6State.compare.group, 500),
    },
    {
      caption: `The reason: young drivers own more sports cars. ${motorPct(ep06T.sports_share.young, 0)} of young drivers' car-years are in sports cars, against ${motorPct(ep06T.sports_share.older, 0)} for older drivers.`,
      more: {
        title: "Where the shares come from",
        text: (() => {
          const ys = ep06Ys.exposure;
          const os = bibleFigures.tiny.raw.cells.find((c) => c.cell === "older_sports").exposure;
          return [
            `Young drivers: ${motorNum(ys)} of their ${motorNum(ep06T.exposure.young)} car-years are in sports cars, ${motorNum(ys)} ÷ ${motorNum(ep06T.exposure.young)} = ${motorPct(ep06T.sports_share.young, 0)}.`,
            `Older drivers: ${motorNum(os)} of ${motorNum(ep06T.exposure.older)}, ${motorNum(os)} ÷ ${motorNum(ep06T.exposure.older)} = ${motorPct(ep06T.sports_share.older, 0)}.`,
            "So the young drivers' group is not just younger: it also holds twice the share of sports cars, which crash more often whoever drives them.",
          ];
        })(),
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s6State.mix, 600),
    },
    {
      caption: "So the young one-way figure also carries part of the sports-car effect, and the sports figure part of youth. Effects tangled together like this are called confounding.",
      more: {
        title: "Confounding",
        text: [
          "Confounding happens when a factor you are looking at travels with another factor that also affects claims. A one-way table cannot tell them apart: it hands the shared effect to whichever factor you happen to be looking at.",
          "The model looks at every factor at once. It compares young and older drivers in the same kind of car, and sports and standard cars with the same kind of driver, through the balance equations: fitted claims must match actual claims for every level of every factor together.",
          `That is why the model's figures, ${ep06Rel(ep06T.model.young)} and ${ep06Rel(ep06T.model.sports)}, are lower than the one-way ${ep06Rel(ep06T.one_way.young)} and ${ep06Rel(ep06T.one_way.sports)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep06s6State.flag, 500),
    },
  ],
};

/* --------------------------------------------------------- decision 4 */

const ep06d4State = { group: null, model: null };
const ep06d4Options = [
  { id: "double", label: "Each counts the other's share", x: 100, y: 510, width: 450, height: 100 },
  { id: "small", label: "Too few claims to tell", x: 575, y: 510, width: 450, height: 100 },
  { id: "severity", label: "Sports repairs cost more", x: 1050, y: 510, width: 450, height: 100 },
];
const ep06d4Hints = {
  small: "Data size changes how sure we are, not which way the answer leans. Both one-way figures are higher for a reason you saw: who drives the sports cars.",
  severity: "These are claim counts per car-year, not costs. Repair costs do not enter a frequency at all.",
};

function ep06d4Setup(ctx) {
  sceneText(ctx, ctx.root, `One-way: ${ep06Rel(ep06T.one_way.young)} × ${ep06Rel(ep06T.one_way.sports)} = ${ep06Rel(ep06T.one_way_product)}`, 800, 160, { anchor: "middle", size: 44, tone: "wrong" });
  sceneText(ctx, ctx.root, `Actual: young sports ${motorDec(ep06Ys.frequency, 4)} ÷ older standard ${motorDec(ep06Os.frequency, 4)} = ${ep06Rel(ep06T.actual_young_sports)}`, 800, 260, { anchor: "middle", size: 38, tone: "claims" });
  ep06d4State.model = sceneText(ctx, ctx.root, `Model: ${ep06Rel(ep06T.model.young)} × ${ep06Rel(ep06T.model.sports)} = ${ep06Rel(ep06T.model_product)}`, 800, 380, { anchor: "middle", size: 44, tone: "model" });
  ep06d4State.model.style.opacity = "0";
  ep06d4State.group = ctx.el("g", {});
}

export const ep06Decision4 = {
  id: "ep06-d4",
  title: "Why the one-way price is too high",
  kind: "decision",
  setup: ep06d4Setup,
  beats: [
    {
      caption: `Your call. A tariff built from one-way factors charges a young driver in a sports car ${ep06Rel(ep06T.one_way_product)} times the base. The data say ${ep06Rel(ep06T.actual_young_sports)}. Why so high?`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose the reason the multiplied one-way factors overshoot.",
      run: (ctx) => ep06Choose(ctx, ep06d4State.group, { prompt: "Why too high?", options: ep06d4Options, answer: "double", hints: ep06d4Hints, ms: 7000 }),
    },
    {
      caption: `Each one-way factor holds part of the other's effect, so multiplying counts that part twice. The model counts it once: ${ep06Rel(ep06T.model.young)} × ${ep06Rel(ep06T.model.sports)} = ${ep06Rel(ep06T.model_product)}, far closer.`,
      more: {
        title: "The double count in numbers",
        text: [
          `One-way: ${ep06Rel(ep06T.one_way.young)} × ${ep06Rel(ep06T.one_way.sports)} = ${ep06Rel(ep06T.one_way_product)}. Model: ${ep06Rel(ep06T.model.young)} × ${ep06Rel(ep06T.model.sports)} = ${ep06Rel(ep06T.model_product)}. Actual cell ratio: ${motorDec(ep06Ys.frequency, 4)} ÷ ${motorDec(ep06Os.frequency, 4)} = ${ep06Rel(ep06T.actual_young_sports)}.`,
          `The one-way tariff overcharges this cell by about ${Math.round((ep06T.one_way_product / ep06T.actual_young_sports - 1) * 100)}% (${ep06Rel(ep06T.one_way_product)} ÷ ${ep06Rel(ep06T.actual_young_sports)} = ${motorDec(ep06T.one_way_product / ep06T.actual_young_sports, 3)}).`,
          "This is the main reason insurers fit a GLM instead of multiplying one-way tables: the model sorts out which factor deserves which part of the effect.",
        ],
      },
      run: async (ctx) => {
        ep06d4State.group.replaceChildren();
        await sceneFadeIn(ctx, ep06d4State.model, 600);
      },
    },
  ],
};
