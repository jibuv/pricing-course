/**
 * scenes_b.js — episode 8, scene 3 and decision 1: total loss, India's IDV
 * (listed price minus depreciation by age) and the 75% constructive-total-loss
 * line; then the showpiece: slide a car's age until a fixed repair bill
 * crosses the line, and see what salvage gives back.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorEur, motorPct } from "../shared/motor_format.js";
import { ep08Wreck } from "./ep08_world.js";

const ep08Yard = bibleFigures.ep08.yard;
const ep08AsOf = bibleFigures.as_of;
const ep08Short = ["≤ ½ yr", "½–1 yr", "1–2 yrs", "2–3 yrs", "3–4 yrs", "4–5 yrs"];

/* ------------------------------------------------------------ scene 3 */

const ep08s3State = { wreck: null, tag: null, bars: null, lines: null };
const ep08s3Base = 560;
const ep08s3Scale = 0.02;

function ep08s3Setup(ctx) {
  ep08s3State.wreck = ep08Wreck(ctx, ctx.root, 560, 470, { scale: 1.4, tone: "muted" });
  const tag = ctx.el("g", {});
  ctx.el("rect", { x: 900, y: 290, width: 420, height: 130, rx: 16, style: "fill: rgba(255,244,214,0.08); stroke: var(--tone-cost); stroke-width: 3" }, tag);
  sceneText(ctx, tag, "The insurer pays", 1110, 340, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, tag, "the car's value", 1110, 392, { anchor: "middle", tone: "cost", size: 38 });
  tag.style.opacity = "0";
  ep08s3State.tag = tag;
  const bars = ctx.el("g", {});
  const top = ep08s3Base - ep08Yard.listed_price * ep08s3Scale;
  ctx.el("line", { x1: 220, y1: top, x2: 1400, y2: top, style: "stroke: rgba(251,241,220,0.45); stroke-width: 3; stroke-dasharray: 10 8" }, bars);
  sceneText(ctx, bars, `Listed price ${motorEur(ep08Yard.listed_price)}`, 220, top - 16, { cls: "scene-small" });
  sceneText(ctx, bars, `India: IDV schedule, standard policy wording (as of ${ep08AsOf})`, 1400, top - 16, { anchor: "end", cls: "scene-note" });
  const lines = ctx.el("g", {});
  ep08Yard.stops.forEach((s, i) => {
    const x = 260 + i * 190;
    const h = s.idv * ep08s3Scale;
    ctx.el("rect", { x, y: ep08s3Base - h, width: 130, height: h, rx: 8, style: "fill: var(--tone-cost)" }, bars);
    sceneText(ctx, bars, motorEur(s.idv), x + 65, ep08s3Base - h + 32, { anchor: "middle", cls: "scene-small" }).style.fill = "#14232B";
    sceneText(ctx, bars, ep08Short[i], x + 65, ep08s3Base + 34, { anchor: "middle", cls: "scene-small" });
    sceneText(ctx, bars, `−${motorPct(s.depreciation, 0)}`, x + 65, ep08s3Base + 64, { anchor: "middle", cls: "scene-small", tone: "wrong" });
    const ly = ep08s3Base - s.line * ep08s3Scale;
    ctx.el("line", { x1: x - 10, y1: ly, x2: x + 140, y2: ly, style: "stroke: var(--tone-rose); stroke-width: 5; stroke-dasharray: 10 6" }, lines);
    sceneText(ctx, lines, motorEur(s.line), x + 65, ly + 30, { anchor: "middle", cls: "scene-small" }).style.fill = "#14232B";
  });
  sceneText(ctx, lines, "75% of IDV", 1400, ep08s3Base - ep08Yard.stops[0].line * ep08s3Scale - 12, { anchor: "end", tone: "rose", cls: "scene-small" });
  bars.style.opacity = "0";
  lines.style.opacity = "0";
  ep08s3State.bars = bars;
  ep08s3State.lines = lines;
}

export const ep08Scene3 = {
  id: "ep08-s3",
  title: "Written off",
  kind: "film",
  setup: ep08s3Setup,
  beats: [
    {
      caption: "Sometimes a car is a total loss: destroyed, stolen and never found, or not worth repairing. Then the insurer pays the car's value instead of a repair.",
      run: (ctx) => sceneFadeIn(ctx, ep08s3State.tag, 600),
    },
    {
      caption: `In India that value is the IDV, the insured declared value: the maker's listed price minus depreciation by age. A ${motorEur(ep08Yard.listed_price)} car is worth ${motorEur(ep08Yard.stops[5].idv)} at 4 to 5 years.`,
      more: {
        title: "How the IDV is worked out",
        text: [
          `India's standard private car policy sets the IDV as the manufacturer's listed selling price minus a depreciation that grows with age: ${ep08Yard.stops.map((s) => `${s.age} ${motorPct(s.depreciation, 0)}`).join("; ")}. Older cars: by agreement between insurer and owner.`,
          `For an invented car listed at ${motorEur(ep08Yard.listed_price)}: at 1 to 2 years, ${motorEur(ep08Yard.listed_price)} × (1 − ${motorPct(ep08Yard.stops[2].depreciation, 0)}) = ${motorEur(ep08Yard.listed_price)} × ${1 - ep08Yard.stops[2].depreciation} = ${motorEur(ep08Yard.stops[2].idv)}. At 4 to 5 years, ${motorEur(ep08Yard.listed_price)} × ${1 - ep08Yard.stops[5].depreciation} = ${motorEur(ep08Yard.stops[5].idv)}.`,
          "For a total loss, the IDV is treated as the car's market value: it is what the insurer pays.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep08s3State.tag, 300);
        await sceneFadeOut(ctx, ep08s3State.wreck, 300);
        await sceneFadeIn(ctx, ep08s3State.bars, 700);
      },
    },
    {
      caption: "A car can also be a constructive total loss: it could be repaired, but the bill would be more than 75% of the IDV. Then it is treated as written off.",
      more: `The rule in India's standard wording: when the total cost of retrieving and repairing the car exceeds 75% of the IDV, the car is a constructive total loss. "Constructive" means it is treated as a total loss even though it is not destroyed. The pink line on each bar is 75% of that IDV: for ${motorEur(ep08Yard.stops[0].idv)}, 0.75 × ${motorEur(ep08Yard.stops[0].idv)} = ${motorEur(ep08Yard.stops[0].line)}; for ${motorEur(ep08Yard.stops[5].idv)}, 0.75 × ${motorEur(ep08Yard.stops[5].idv)} = ${motorEur(ep08Yard.stops[5].line)}. As the car ages, the line comes down with it.`,
      run: (ctx) => sceneFadeIn(ctx, ep08s3State.lines, 700),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep08d1State = { idv: null, idvText: null, line: null, lineText: null, info: [], stamp: null, slider: null, wreck: null };
const ep08d1Base = 560;
const ep08d1Scale = 0.022;

function ep08d1Setup(ctx) {
  const repairH = ep08Yard.repair * ep08d1Scale;
  ep08d1State.idv = ctx.el("rect", { x: 230, y: ep08d1Base, width: 170, height: 0, rx: 8, style: "fill: var(--tone-cost)" });
  ctx.el("rect", { x: 470, y: ep08d1Base - repairH, width: 170, height: repairH, rx: 8, style: "fill: var(--tone-blade)" });
  ep08d1State.idvText = sceneText(ctx, ctx.root, "", 315, 0, { anchor: "middle" });
  sceneText(ctx, ctx.root, motorEur(ep08Yard.repair), 555, ep08d1Base - repairH - 16, { anchor: "middle", tone: "blade" });
  sceneText(ctx, ctx.root, "IDV", 315, ep08d1Base + 36, { anchor: "middle", cls: "scene-small", tone: "cost" });
  sceneText(ctx, ctx.root, "Repair bill", 555, ep08d1Base + 36, { anchor: "middle", cls: "scene-small", tone: "blade" });
  ep08d1State.line = ctx.el("line", { x1: 200, x2: 680, y1: 0, y2: 0, style: "stroke: var(--tone-rose); stroke-width: 6; stroke-dasharray: 12 8" });
  ep08d1State.lineText = sceneText(ctx, ctx.root, "", 690, 0, { cls: "scene-small", tone: "rose" });
  ep08d1State.wreck = ep08Wreck(ctx, ctx.root, 1180, 300, { scale: 0.9, tone: "muted" });
  ep08d1State.info = [0, 1].map((i) => sceneText(ctx, ctx.root, "", 1180, 380 + i * 44, { anchor: "middle", cls: "scene-small" }));
  ep08d1State.stamp = sceneText(ctx, ctx.root, "", 1180, 180, { anchor: "middle", size: 46 });
  ep08d1State.slider = ctx.el("g", {});
  ep08d1Draw(0);
}

/** Redraw the picture for one age stop (0 to 5). */
function ep08d1Draw(i) {
  const s = ep08Yard.stops[i];
  const h = s.idv * ep08d1Scale;
  ep08d1State.idv.setAttribute("y", ep08d1Base - h);
  ep08d1State.idv.setAttribute("height", h);
  ep08d1State.idvText.setAttribute("y", ep08d1Base - h - 16);
  ep08d1State.idvText.textContent = motorEur(s.idv);
  const ly = ep08d1Base - s.line * ep08d1Scale;
  ep08d1State.line.setAttribute("y1", ly);
  ep08d1State.line.setAttribute("y2", ly);
  ep08d1State.lineText.setAttribute("y", ly + 8);
  ep08d1State.lineText.textContent = `75%: ${motorEur(s.line)}`;
  ep08d1State.info[0].textContent = `Age ${s.age}: IDV ${motorEur(s.idv)}`;
  ep08d1State.info[1].textContent = `Repair = ${motorPct(s.repair_share, 1)} of IDV`;
  ep08d1State.stamp.textContent = s.total_loss ? "WRITTEN OFF" : "REPAIR IT";
  ep08d1State.stamp.style.fill = s.total_loss ? "var(--tone-wrong)" : "var(--tone-right)";
}

export const ep08Decision1 = {
  id: "ep08-d1",
  title: "The repair that crosses the line",
  kind: "decision",
  setup: ep08d1Setup,
  beats: [
    {
      caption: `Your call. A car listed at ${motorEur(ep08Yard.listed_price)} needs a ${motorEur(ep08Yard.repair)} repair. As the car ages its IDV falls, but the repair bill stays the same.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Drag the handle to change the car's age. Stop at the first age where the repair bill rises above the pink 75% line.",
      run: async (ctx) => {
        ep08d1State.slider.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep08d1State.slider, prompt: "The car's age", x1: 880, x2: 1480, y: 560, min: 0, max: 5, step: 1, value: 0,
          stops: ep08Short.map((label, value) => ({ value, label })), format: (v) => ep08Short[v],
          onChange: (v) => ep08d1Draw(v), until: (v) => v === ep08Yard.first_total_loss,
        });
      },
    },
    {
      caption: (() => {
        const s = ep08Yard.stops[ep08Yard.first_total_loss];
        return `At ${s.age} the IDV is ${motorEur(s.idv)}, and 75% of it is ${motorEur(s.line)}. The ${motorEur(ep08Yard.repair)} bill crosses the line: a constructive total loss.`;
      })(),
      more: (() => {
        const before = ep08Yard.stops[ep08Yard.first_total_loss - 1];
        const s = ep08Yard.stops[ep08Yard.first_total_loss];
        return `One step earlier, at ${before.age}, the IDV is ${motorEur(before.idv)} and the line is 0.75 × ${motorEur(before.idv)} = ${motorEur(before.line)}. The ${motorEur(ep08Yard.repair)} repair is below it, so the car is repaired. At ${s.age} the line is 0.75 × ${motorEur(s.idv)} = ${motorEur(s.line)}, and ${motorEur(ep08Yard.repair)} is above it. Nothing about the crash changed: only the car's value fell. That is why older cars are written off more often.`;
      })(),
      run: (ctx) => { ep08d1State.slider.replaceChildren(); ep08d1Draw(ep08Yard.first_total_loss); return ctx.wait(600); },
    },
    {
      caption: (() => {
        const s = ep08Yard.stops[ep08Yard.first_total_loss];
        return `The insurer pays the ${motorEur(s.idv)} IDV, then sells the wreck as salvage, here ${motorPct(ep08Yard.salvage_share, 0)} of value: ${motorEur(s.salvage)} back. Net cost: ${motorEur(s.net_total_loss)}.`;
      })(),
      more: (() => {
        const s = ep08Yard.stops[ep08Yard.first_total_loss];
        return {
          title: "Salvage",
          text: [
            "Salvage is what the insurer recovers by selling a written-off car: for parts, scrap, or to a repairer. The course takes it as 20% of the car's value, as the Small Motor Book does.",
            `Here: salvage = 0.20 × ${motorEur(s.idv)} = ${motorEur(s.salvage)}. Net cost of the write-off = ${motorEur(s.idv)} − ${motorEur(s.salvage)} = ${motorEur(s.net_total_loss)}, or 80% of the value.`,
            `Compare the repair: ${motorEur(ep08Yard.repair)}. The two are close, which is the point of a line near 75%: below it, repairing is cheaper; well above it, writing off and selling the wreck is cheaper.`,
          ],
        };
      })(),
      run: (ctx) => ctx.animate(ep08d1State.wreck, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 900 }),
    },
  ],
};
