/**
 * scenes_f.js — episode 14, scene 7 (the showpiece, first half): Rohan's price
 * tag fills line by line. Each page works one figure on the left, from the
 * rounded figures before it, and writes the result onto the tag on the right.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCar, motorCard } from "../shared/motor_objects.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep14R, ep14Rohan, ep14Eur, ep14Pc, ep14Tag } from "./ep14_world.js";

const ep14Ops = new Set(["×", "+", "=", "÷", "−"]);

/**
 * One worked row on the left: tokens are [text, tone?]; operators become fOp.
 *
 * @returns {{drawing: Object, ids: string[]}} The drawing (hidden) and its part ids in order.
 */
export function ep14Row(ctx, parent, tokens, y, size = 34) {
  const key = `r${Math.round(y)}`;
  const ids = tokens.map((_, j) => `${key}-${j}`);
  const tree = fRow(tokens.map(([text, tone], j) => (ep14Ops.has(text) ? fOp(text, { id: ids[j] }) : fText(text, { id: ids[j], tone }))));
  const drawing = formulaDraw(ctx, tree, { x: 490, y, size, align: "centre", parent });
  formulaHide(drawing, ids);
  return { drawing, ids };
}

/** Clear the left panel and draw a heading and a source line. */
function ep14s7Panel(ctx, title, source) {
  const left = ep14s7State.left;
  left.replaceChildren();
  sceneText(ctx, left, title, 490, 110, { anchor: "middle", size: 36, tone: "cost" });
  sceneText(ctx, left, source, 490, 154, { anchor: "middle", cls: "scene-small", tone: "muted" });
  return left;
}

async function ep14s7Work(ctx, rows) {
  for (const r of rows) await formulaBuild(ctx, r.drawing, r.ids, { each: 160 });
}

const ep14s7State = { left: null, tag: null, intro: null };
const ep14Eu = (v) => `€${motorNum(v, 0)}`;
const ep14Fk = ep14R.factors.map((v) => motorDec(v, 3));
const ep14Sev = ep14Rohan.od_severity;

function ep14s7Setup(ctx) {
  ep14s7State.tag = ep14Tag(ctx, ctx.root, 0);
  ep14s7State.left = ctx.el("g", {});
  ep14s7State.intro = ctx.el("g", {});
  motorCard(ctx, ep14s7State.intro, 60, 70, {
    width: 860, title: "Rohan's profile", tone: "prompt", size: 26,
    lines: ["Driver aged 22 · sports car · metro area", `Car four years old, worth ${ep14Eu(ep14R.value)}`, `${ep14R.ncb_years} claim-free years · one year of cover`],
  });
  motorCar(ctx, ep14s7State.intro, 490, 560, { body: "sports", tone: "claims", scale: 1.3 });
  ep14s7State.intro.style.opacity = "0";
}

export const ep14Scene7 = {
  id: "ep14-s7",
  title: "Rohan's price tag",
  kind: "film",
  setup: ep14s7Setup,
  beats: [
    {
      caption: `The showpiece. Rohan: 22, a four-year-old sports car worth ${ep14Eu(ep14R.value)}, a metro area, no claim-free years. Every line of his tag comes from models built along the road.`,
      run: (ctx) => sceneFadeIn(ctx, ep14s7State.intro, 600),
    },
    {
      caption: `Own-damage frequency: base ${motorDec(ep14R.base, 3)} × age ${ep14Fk[0]} × sports ${ep14Fk[1]} × metro ${ep14Fk[2]} × young-and-sports ${ep14Fk[3]} = ${motorDec(ep14R.od_frequency, 4)} claims a year.`,
      more: {
        title: "Multiplying it out",
        text: [
          "From Frequency Street and the Tuning Shop: the own-damage frequency model with the young × sports interaction. Rohan's car is 3–7 years old, the base level, so that factor is × 1.",
          `Step by step, keeping five decimals: ${motorDec(ep14R.steps[0], 3)} × ${ep14Fk[0]} = ${motorDec(ep14R.steps[1], 5)}; × ${ep14Fk[1]} = ${motorDec(ep14R.steps[2], 5)}; × ${ep14Fk[2]} = ${motorDec(ep14R.steps[3], 5)}; × ${ep14Fk[3]} = ${motorDec(ep14R.steps[4], 5)}, which rounds to ${motorDec(ep14R.od_frequency, 4)}.`,
          `About one own-damage claim every ${motorDec(1 / ep14R.od_frequency, 1)} years.`,
        ],
      },
      run: async (ctx) => {
        ep14s7State.intro.style.opacity = "0";
        const left = ep14s7Panel(ctx, "Own damage: how often", "Frequency Street · the Tuning Shop");
        await ep14s7Work(ctx, [
          ep14Row(ctx, left, [["frequency", "claims"], ["="], ["base", "model"], ["×"], ["age", "model"], ["×"], ["body", "model"], ["×"], ["place", "model"], ["×"], ["young·sports", "model"]], 260, 30),
          ep14Row(ctx, left, [[motorDec(ep14R.base, 3), "model"], ["×"], [ep14Fk[0], "model"], ["×"], [ep14Fk[1], "model"], ["×"], [ep14Fk[2], "model"], ["×"], [ep14Fk[3], "model"]], 360, 34),
          ep14Row(ctx, left, [["="], [motorDec(ep14R.od_frequency, 4), "claims"]], 450, 46),
        ]);
      },
    },
    {
      caption: `Own-damage severity mixes two kinds of claim: a ${ep14Pc(ep14R.p_total_loss, 2)} chance of a total loss costing ${ep14Eu(ep14R.total_loss_cost)}, otherwise a repair averaging ${ep14Eu(ep14R.partial_severity)}. Together: ${ep14Eu(ep14R.od_severity)}.`,
      more: {
        title: "The severity mix",
        text: [
          `From the Salvage Yard: Rohan's chance that an own-damage claim is a total loss is ${motorDec(ep14R.p_total_loss, 4)}. A total loss pays the car's value less salvage: ${ep14Eu(ep14R.value)} × (1 − ${motorDec(ep14R.salvage, 2)}) = ${ep14Eu(ep14R.total_loss_cost)}.`,
          `${ep14Sev.partial_base ? `A repair averages ${ep14Eu(ep14Sev.partial_base)} for the base car × ${motorDec(Object.values(ep14Sev.partial_factors || {})[0] || 1, 3)} for a sports car = ${ep14Eu(ep14R.partial_severity)}. ` : `A repair averages ${ep14Eu(ep14R.partial_severity)}. `}The chance of a repair is 1 − ${motorDec(ep14R.p_total_loss, 4)} = ${motorDec(ep14R.partial_share, 4)}.`,
          `Average cost = ${motorDec(ep14R.p_total_loss, 4)} × ${motorNum(ep14R.total_loss_cost)} + ${motorDec(ep14R.partial_share, 4)} × ${motorNum(ep14R.partial_severity)} = ${ep14Eur(ep14R.tl_part)} + ${ep14Eur(ep14R.partial_part)} = ${ep14Eur(ep14R.severity_sum)}, rounded to ${ep14Eu(ep14R.od_severity)}.`,
        ],
      },
      run: async (ctx) => {
        ep14s7State.intro.style.opacity = "0";
        const left = ep14s7Panel(ctx, "Own damage: how much", "The Severity Garage · the Salvage Yard");
        await ep14s7Work(ctx, [
          ep14Row(ctx, left, [["total loss", "cost"], [motorDec(ep14R.p_total_loss, 4)], ["×"], [ep14Eu(ep14R.total_loss_cost)], ["="], [ep14Eur(ep14R.tl_part), "cost"]], 260),
          ep14Row(ctx, left, [["repair", "cost"], [motorDec(ep14R.partial_share, 4)], ["×"], [ep14Eu(ep14R.partial_severity)], ["="], [ep14Eur(ep14R.partial_part), "cost"]], 350),
          ep14Row(ctx, left, [["severity", "cost"], ["="], [ep14Eur(ep14R.tl_part)], ["+"], [ep14Eur(ep14R.partial_part)], ["="], [ep14Eu(ep14R.od_severity), "cost"]], 450),
        ]);
      },
    },
    {
      caption: `Frequency × severity: ${motorDec(ep14R.od_frequency, 4)} × ${ep14Eu(ep14R.od_severity)} = ${ep14Eur(ep14R.od)}. The first line goes on the tag: own damage.`,
      more: `${motorDec(ep14R.od_frequency, 4)} expected claims a year, each costing ${ep14Eu(ep14R.od_severity)} on average: ${motorDec(ep14R.od_frequency, 4)} × ${motorNum(ep14R.od_severity)} = ${motorDec(ep14R.od_frequency * ep14R.od_severity, 4)}, which rounds to ${ep14Eur(ep14R.od)}. That is the expected own-damage cost of insuring Rohan's car for a year: frequency × severity, the rule from the Quote Desk, justified at the Mixing Room by E[S] = E[N] × E[X].`,
      run: async (ctx) => {
        ep14s7State.intro.style.opacity = "0";
        const left = ep14s7Panel(ctx, "Own damage: the line", "The Mixing Room: E[S] = E[N] × E[X]");
        await ep14s7Work(ctx, [ep14Row(ctx, left, [[motorDec(ep14R.od_frequency, 4), "claims"], ["×"], [ep14Eu(ep14R.od_severity), "cost"], ["="], [ep14Eur(ep14R.od), "cost"]], 330, 44)]);
        await sceneFadeIn(ctx, ep14s7State.tag.lines[0], 500);
      },
    },
    {
      caption: `Third-party property damage: frequency ${motorDec(ep14R.pd_frequency, 4)} × average claim ${ep14Eu(ep14R.pd_severity)} = ${ep14Eur(ep14R.pd)}. Second line on the tag.`,
      more: {
        title: "Damage to other people's property",
        text: [
          `Third-party cover pays for damage Rohan causes to other people's cars and property. Its frequency model uses driver age and location: base ${motorDec(ep14Rohan.tp_property_frequency.base, 4)} × ${Object.values(ep14Rohan.tp_property_frequency.factors).map((v) => motorDec(v, 3)).join(" × ")} = ${motorDec(ep14R.pd_frequency, 4)}.`,
          `Its severity is the book's average property-damage claim, ${ep14Eu(ep14R.pd_severity)}: the value of Rohan's own car does not change what he crashes into.`,
          `${motorDec(ep14R.pd_frequency, 4)} × ${motorNum(ep14R.pd_severity)} = ${motorDec(ep14R.pd_frequency * ep14R.pd_severity, 4)}, rounded to ${ep14Eur(ep14R.pd)}.`,
        ],
      },
      run: async (ctx) => {
        ep14s7State.intro.style.opacity = "0";
        const left = ep14s7Panel(ctx, "Third-party property", "Splitting the claim by peril");
        await ep14s7Work(ctx, [ep14Row(ctx, left, [[motorDec(ep14R.pd_frequency, 4), "claims"], ["×"], [ep14Eu(ep14R.pd_severity), "cost"], ["="], [ep14Eur(ep14R.pd), "cost"]], 330, 44)]);
        await sceneFadeIn(ctx, ep14s7State.tag.lines[1], 500);
      },
    },
    {
      caption: `Bodily injury is rare: its frequency borrows from property damage, ${motorDec(ep14R.pd_frequency, 4)} × ${motorDec(ep14R.bi_ratio, 4)} = ${motorDec(ep14R.bi_frequency, 5)}. Times ${ep14Eu(ep14R.bi_severity)} gives ${ep14Eur(ep14R.bi)}, plus a large-loss load of ${ep14Eur(ep14R.large)}.`,
      more: {
        title: "Thin data, handled",
        text: [
          `From the Desert Crossing: bodily-injury claims are too few to model alone, so their frequency is property damage's frequency × the book's ratio of injury to property claims: ${motorDec(ep14R.pd_frequency, 4)} × ${motorDec(ep14R.bi_ratio, 4)} = ${motorDec(ep14R.pd_frequency * ep14R.bi_ratio, 6)}, rounded to ${motorDec(ep14R.bi_frequency, 5)}.`,
          `The average injury claim, with each claim capped at ${ep14Eu(ep14R.cap)}, is ${ep14Eu(ep14R.bi_severity)}: ${motorDec(ep14R.bi_frequency, 5)} × ${motorNum(ep14R.bi_severity)} = ${motorDec(ep14R.bi_frequency * ep14R.bi_severity, 4)}, rounded to ${ep14Eur(ep14R.bi)}.`,
          `The cost above the cap is shared by every car equally as the large-loss load: ${ep14Eur(ep14R.large)} per car-year.`,
        ],
      },
      run: async (ctx) => {
        ep14s7State.intro.style.opacity = "0";
        const left = ep14s7Panel(ctx, "Third-party injury", "The Desert Crossing");
        await ep14s7Work(ctx, [
          ep14Row(ctx, left, [["frequency", "claims"], [motorDec(ep14R.pd_frequency, 4)], ["×"], [motorDec(ep14R.bi_ratio, 4)], ["="], [motorDec(ep14R.bi_frequency, 5), "claims"]], 270),
          ep14Row(ctx, left, [[motorDec(ep14R.bi_frequency, 5), "claims"], ["×"], [ep14Eu(ep14R.bi_severity), "cost"], ["="], [ep14Eur(ep14R.bi), "cost"]], 370, 40),
          ep14Row(ctx, left, [["large-loss load", "cost"], ["="], [ep14Eur(ep14R.large), "cost"]], 470),
        ]);
        await sceneFadeIn(ctx, ep14s7State.tag.lines[2], 400);
        await sceneFadeIn(ctx, ep14s7State.tag.lines[3], 400);
      },
    },
    {
      caption: `Add the four lines: Rohan's pure premium is ${ep14Eur(ep14R.pure)}. That is what his year of cover is expected to cost in claims, and nothing more.`,
      more: `${ep14Eur(ep14R.od)} + ${ep14Eur(ep14R.pd)} + ${ep14Eur(ep14R.bi)} + ${ep14Eur(ep14R.large)} = ${ep14Eur(ep14R.pure)}. Own damage is ${ep14Pc(ep14R.od / ep14R.pure, 0)} of it: a young driver in a sports car crashes often, and his own car is costly to repair. This is the figure the Quote Desk called the pure premium, or loss cost. It pays claims only: no staff, no commission, no profit yet.`,
      run: async (ctx) => {
        ep14s7State.intro.style.opacity = "0";
        const left = ep14s7Panel(ctx, "Pure premium", "The sum of the expected costs");
        await ep14s7Work(ctx, [
          ep14Row(ctx, left, [[ep14Eur(ep14R.od)], ["+"], [ep14Eur(ep14R.pd)], ["+"], [ep14Eur(ep14R.bi)], ["+"], [ep14Eur(ep14R.large)]], 300, 34),
          ep14Row(ctx, left, [["="], [ep14Eur(ep14R.pure), "cost"]], 410, 54),
        ]);
        await sceneFadeIn(ctx, ep14s7State.tag.lines[4], 500);
      },
    },
  ],
};
