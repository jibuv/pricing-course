/**
 * scenes_a.js — episode 8, scenes 1–2: arriving at the Salvage Yard, the four
 * perils of the Small Motor Book as four stacks of claim forms, then each
 * peril's frequency × severity added up into the pure premium.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorTable, motorBars } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { fRow, fText, fOp, fBigOp, fNum } from "../../domain/formula/formula_nodes.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep08Perils, ep08Wreck, ep08Form } from "./ep08_world.js";

const ep08Split = bibleFigures.ep08.perils;
const ep08Row = (id) => ep08Split.rows.find((r) => r.peril === id);

/* ------------------------------------------------------------ scene 1 */

const ep08s1State = { yard: null, forms: [], brackets: null };

function ep08s1Setup(ctx) {
  const yard = ctx.el("g", {});
  ep08s1State.yard = yard;
  ctx.el("rect", { x: 0, y: 600, width: 1600, height: 6, style: "fill: rgba(251,241,220,0.25)" }, yard);
  for (let i = 0; i < 17; i += 1) ctx.el("line", { x1: 60 + i * 90, y1: 600, x2: 60 + i * 90, y2: 470, style: "stroke: rgba(251,241,220,0.18); stroke-width: 4" }, yard);
  ctx.el("line", { x1: 60, y1: 490, x2: 1500, y2: 490, style: "stroke: rgba(251,241,220,0.18); stroke-width: 4" }, yard);
  ep08Wreck(ctx, yard, 300, 600, { scale: 1.1, tone: "muted", tilt: -3 });
  ep08Wreck(ctx, yard, 330, 470, { scale: 0.9, tone: "rose", body: "hatchback", tilt: 6 });
  ep08Wreck(ctx, yard, 1260, 600, { scale: 1.2, tone: "blade", body: "suv", tilt: 2 });
  sceneText(ctx, yard, "The Salvage Yard", 800, 150, { anchor: "middle", cls: "scene-title" });
  ep08s1State.forms = ep08Perils.map((p, i) => {
    const g = ctx.el("g", { transform: "translate(0 60)" });
    for (let k = 0; k < 3; k += 1) ep08Form(ctx, g, 260 + i * 360 + k * 10, 300 - k * 10, p.tone);
    sceneText(ctx, g, p.name, 280 + i * 360, 410, { anchor: "middle", tone: p.tone });
    g.style.opacity = "0";
    return g;
  });
  const br = ctx.el("g", { transform: "translate(0 60)" });
  const bracket = (x1, x2, label, tone) => {
    ctx.el("path", { d: `M${x1} 470 L${x1} 490 L${x2} 490 L${x2} 470`, style: `fill: none; stroke: var(--tone-${tone}); stroke-width: 4` }, br);
    sceneText(ctx, br, label, (x1 + x2) / 2, 540, { anchor: "middle", tone, size: 30 });
  };
  bracket(130, 790, "Own damage: the policyholder's car", "prompt");
  bracket(850, 1470, "Third party: other people", "prompt");
  br.style.opacity = "0";
  ep08s1State.brackets = br;
}

export const ep08Scene1 = {
  id: "ep08-s1",
  title: "The Salvage Yard",
  kind: "film",
  setup: ep08s1Setup,
  beats: [
    {
      caption: "Welcome to the Salvage Yard, where crashed cars end up. Here we take claims apart, because not every claim is the same kind of claim.",
      run: (ctx) => sceneFadeIn(ctx, ep08s1State.yard, 800),
    },
    {
      caption: `A peril is the kind of event behind a claim. The Small Motor Book sorts its ${motorNum(ep08Split.claims)} claims into four perils.`,
      more: {
        title: "Perils",
        text: [
          "A peril is the cause or kind of loss a policy pays for: a crash that damages your car, a theft, damage to someone's wall, an injured pedestrian. Insurers record the peril on every claim.",
          `The Small Motor Book uses four: repairs to the policyholder's own car (${motorNum(ep08Row("od_partial").claims)} claims), own cars written off (${motorNum(ep08Row("od_total_loss").claims)}), other people's property (${motorNum(ep08Row("tp_property").claims)}) and injury to people (${motorNum(ep08Row("tp_injury").claims)}). Together: ${motorNum(ep08Split.claims)} claims.`,
          "Real insurers often split further (theft, fire, glass, flood), but four is enough to see every idea.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep08s1State.yard, 400);
        for (const g of ep08s1State.forms) await sceneFadeIn(ctx, g, 350);
      },
    },
    {
      caption: "Two perils hurt the policyholder's own car: a repair, or a write-off. Two hurt other people: their property, or their bodies, called bodily injury.",
      more: "Own damage pays for the policyholder's own car; third party pays for harm done to others. Bodily injury means harm to a person: medical bills, lost income, and in the worst cases compensation for a death. It is rare but can be very costly, and in India there is no upper limit on third-party liability for death or bodily injury.",
      run: (ctx) => sceneFadeIn(ctx, ep08s1State.brackets, 600),
    },
  ],
};

/* ------------------------------------------------------------ scene 2 */

const ep08s2State = { table: null, bars: null, sum: null, why: null };

function ep08s2Setup(ctx) {
  ep08s2State.table = motorTable(ctx, ctx.root, {
    x: 200, y: 150, widths: [430, 200, 260, 300], rowHeight: 64, size: 28,
    header: ["Peril", "Claims", "Frequency", "Severity"],
    rows: ep08Perils.map((p) => {
      const r = ep08Row(p.id);
      return [p.name, motorNum(r.claims), motorDec(r.frequency, 5), motorEur(r.severity)];
    }),
  });
  ep08Perils.forEach((p, i) => { ep08s2State.table.cells[i + 1][0].style.fill = `var(--tone-${p.tone})`; });
  ep08s2State.table.group.style.opacity = "0";
  ep08s2State.bars = motorBars(ctx, ctx.root, {
    x: 640, y: 170, width: 560, step: 70,
    rows: ep08Perils.map((p) => ({ label: p.name, value: ep08Row(p.id).pure_premium, text: motorEur(ep08Row(p.id).pure_premium, 2), tone: p.tone })),
  });
  ep08s2State.bars.group.style.opacity = "0";
  const terms = ep08Perils.map((p, i) => [fNum(motorEur(ep08Row(p.id).pure_premium, 2), { id: `s-${i}`, tone: p.tone }), fOp(i < 3 ? "+" : "=", { id: `o-${i}` })]).flat();
  ep08s2State.sum = formulaDraw(ctx, fRow([
    fText("Pure premium", { id: "pp", tone: "premium" }), fOp("=", { id: "eq" }),
    fBigOp("Σ", fText("perils"), null, fRow([fText("frequency", { tone: "claims" }), fOp("×"), fText("severity", { tone: "cost" })]), { id: "sig" }),
  ]), { x: 800, y: 520, size: 44, align: "centre" });
  formulaHide(ep08s2State.sum, ["pp", "eq", "sig"]);
  ep08s2State.numbers = formulaDraw(ctx, fRow([...terms, fNum(motorEur(ep08Split.total, 2), { id: "tot", tone: "premium" })]), { x: 800, y: 640, size: 38, align: "centre" });
  formulaHide(ep08s2State.numbers, [...terms.map((t) => t.id), "tot"]);
}

export const ep08Scene2 = {
  id: "ep08-s2",
  title: "Four perils, one premium",
  kind: "film",
  setup: ep08s2Setup,
  beats: [
    {
      caption: `Each peril has its own frequency and severity. Repairs are common and cheap; write-offs are rare and dear, ${motorEur(ep08Row("od_total_loss").severity)} on average.`,
      more: `Frequency is claims ÷ exposure, as at the Quote Desk. The book has ${motorNum(ep08Split.exposure, 1)} car-years. Repairs: ${motorNum(ep08Row("od_partial").claims)} ÷ ${motorNum(ep08Split.exposure, 1)} = ${motorDec(ep08Row("od_partial").frequency, 5)} claims per car-year. Write-offs: ${ep08Row("od_total_loss").claims} ÷ ${motorNum(ep08Split.exposure, 1)} = ${motorDec(ep08Row("od_total_loss").frequency, 5)}. We keep five decimals because the rare perils have such small frequencies. Severity is each peril's total cost ÷ its number of claims.`,
      run: (ctx) => sceneFadeIn(ctx, ep08s2State.table.group, 700),
    },
    {
      caption: `Frequency × severity gives each peril's pure premium. Write-offs: ${motorDec(ep08Row("od_total_loss").frequency, 5)} × ${motorEur(ep08Row("od_total_loss").severity)} = ${motorEur(ep08Row("od_total_loss").pure_premium, 2)} per car-year.`,
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep08s2State.table.group, 400);
        ep08s2State.bars.group.style.opacity = "1";
        await ep08s2State.bars.grow(1000);
      },
    },
    {
      caption: `Add the four and you have the whole pure premium: ${motorEur(ep08Split.total, 2)} per car-year. The Greek letter Σ just means "add up over every peril".`,
      more: {
        title: "Adding over perils, step by step",
        text: [
          ...ep08Perils.map((p) => { const r = ep08Row(p.id); return `${p.name}: ${motorDec(r.frequency, 5)} × ${motorEur(r.severity)} = ${motorEur(r.pure_premium, 2)}.`; }),
          `Sum: ${ep08Perils.map((p) => motorEur(ep08Row(p.id).pure_premium, 2)).join(" + ")} = ${motorEur(ep08Split.total, 2)} per car-year. The book's exact figure, ${motorEur(bibleFigures.small.portfolio.pure_premium_total, 2)}, differs by a few cents only because the frequencies were rounded.`,
        ],
      },
      run: async (ctx) => {
        await formulaBuild(ctx, ep08s2State.sum, ["pp", "eq", "sig"], { each: 350 });
        await formulaBuild(ctx, ep08s2State.numbers, [...[0, 1, 2, 3].flatMap((i) => [`s-${i}`, `o-${i}`]), "tot"], { each: 200 });
      },
    },
    {
      caption: "Why split at all? Each peril is driven by different things. Whether a car is written off depends mostly on the car's age and value, not the driver.",
      more: "One model for all own-damage claims would have to mix a common, cheap event (a repair) with a rare, very expensive one (a write-off). A factor that makes write-offs likelier, such as an old car, also makes repairs cheaper, and one blended model would blur both effects. Modelling each piece separately, then adding the pieces back, keeps each effect clear.",
      run: (ctx) => ctx.animate(ep08s2State.bars.bars[1], [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 1000 }),
    },
  ],
};
