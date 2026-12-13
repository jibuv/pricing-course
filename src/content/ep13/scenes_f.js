/**
 * scenes_f.js — episode 13, decision 4 and scene 8: on freMTPL2 a Tweedie
 * relativity sits far below the frequency relativity, and the learner
 * diagnoses why; then one model against two, and Rohan's pure premium
 * mixed from all his lines.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable } from "../shared/motor_chart.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorEur, motorDec, motorPct } from "../shared/motor_format.js";
import { ep13F, ep13Rel, ep13Choose } from "./ep13_world.js";

const ep13Fr = ep13F.fremtpl2;
const ep13Rh = ep13F.rohan;

/* --------------------------------------------------------- decision 4 */

const ep13d4State = { group: null, reveal: null };
const ep13d4Options = [
  { id: "cheap", label: "Area F's claims cost less", x: 100, y: 520, width: 450, height: 100 },
  { id: "wrong", label: "The Tweedie fit is broken", x: 575, y: 520, width: 450, height: 100 },
  { id: "few", label: "Area F has fewer cars", x: 1050, y: 520, width: 450, height: 100 },
];
const ep13d4Hints = {
  wrong: `Diesel agrees well under both (${ep13Rel(ep13Fr.freq_diesel)} and ${ep13Rel(ep13Fr.tweedie_diesel)}), so the fit works. A pure premium is frequency × severity: if frequency is high but the product is not, what must severity be?`,
  few: "How many cars a level has changes how sure we are, not which way its relativity points. Think about what the pure premium contains besides claim counts.",
};

function ep13d4Setup(ctx) {
  sceneText(ctx, ctx.root, `The Lab, Guide 9: freMTPL2, the French motor book (Tweedie with p = ${motorDec(ep13Fr.power, 1)})`, 800, 80, { anchor: "middle", cls: "scene-small" });
  motorTable(ctx, ctx.root, {
    x: 330, y: 170, widths: [300, 330, 330], rowHeight: 64, size: 30,
    header: ["Level", "Frequency model", "Tweedie pure premium"],
    rows: [["Area F (vs area C)", ep13Rel(ep13Fr.freq_area_f), ep13Rel(ep13Fr.tweedie_area_f)], ["Diesel (vs petrol)", ep13Rel(ep13Fr.freq_diesel), ep13Rel(ep13Fr.tweedie_diesel)]],
    tones: [null, "claims", "premium"],
  });
  ep13d4State.reveal = ctx.el("g", {});
  sceneText(ctx, ep13d4State.reveal, `Implied severity, area F: ${ep13Rel(ep13Fr.tweedie_area_f)} ÷ ${ep13Rel(ep13Fr.freq_area_f)} = ${ep13Rel(ep13Fr.implied_area_f)}`, 800, 400, { anchor: "middle", size: 36, tone: "cost" });
  sceneText(ctx, ep13d4State.reveal, `Diesel: ${ep13Rel(ep13Fr.tweedie_diesel)} ÷ ${ep13Rel(ep13Fr.freq_diesel)} = ${ep13Rel(ep13Fr.implied_diesel)}`, 800, 460, { anchor: "middle", tone: "cost" });
  ep13d4State.reveal.style.opacity = "0";
  ep13d4State.group = ctx.el("g", {});
}

export const ep13Decision4 = {
  id: "ep13-d4",
  title: "Why is area F cheap?",
  kind: "decision",
  setup: ep13d4Setup,
  beats: [
    {
      caption: `Your call. On freMTPL2, area F claims ${motorPct(ep13Fr.freq_area_f - 1, 1)} more often than area C, yet the Tweedie puts its pure premium only ${motorPct(ep13Fr.tweedie_area_f - 1, 1)} higher. Why?`,
      more: `Both models come from The Lab. The frequency model (Guide 3) counts claims per car-year; Guide 9 fits a Tweedie with variance power ${motorDec(ep13Fr.power, 1)} to capped cost per car-year, with the same rating factors. Area F: ${ep13Rel(ep13Fr.freq_area_f)} in frequency, ${ep13Rel(ep13Fr.tweedie_area_f)} in pure premium. Diesel: ${ep13Rel(ep13Fr.freq_diesel)} and ${ep13Rel(ep13Fr.tweedie_diesel)}.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: "Choose the most likely reason the two figures differ for area F.",
      run: (ctx) => ep13Choose(ctx, ep13d4State.group, { prompt: "Why is area F's pure premium low?", options: ep13d4Options, answer: "cheap", hints: ep13d4Hints, ms: 7000 }),
    },
    {
      caption: `Pure premium ÷ frequency = severity: ${ep13Rel(ep13Fr.tweedie_area_f)} ÷ ${ep13Rel(ep13Fr.freq_area_f)} = ${ep13Rel(ep13Fr.implied_area_f)}. Area F's claims look about ${Math.round((1 - ep13Fr.implied_area_f) * 100)}% cheaper. The Tweedie gives the net answer; only two models show why.`,
      more: {
        title: "Undoing the mix",
        text: [
          "With log links, pure premium relativity = frequency relativity × severity relativity. Turn it round: severity relativity ≈ pure premium relativity ÷ frequency relativity.",
          `Area F: ${ep13Rel(ep13Fr.tweedie_area_f)} ÷ ${ep13Rel(ep13Fr.freq_area_f)} = ${ep13Rel(ep13Fr.implied_area_f)}. Diesel: ${ep13Rel(ep13Fr.tweedie_diesel)} ÷ ${ep13Rel(ep13Fr.freq_diesel)} = ${ep13Rel(ep13Fr.implied_diesel)}, so diesel claims cost about the same as petrol ones.`,
          "This is only implied: the two models were fitted separately, with different weights, so the ratio is a clue, not a measurement. To be sure, fit a severity model and look at area F directly.",
        ],
      },
      run: async (ctx) => {
        ep13d4State.group.replaceChildren();
        await sceneFadeIn(ctx, ep13d4State.reveal, 600);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 8 */

const ep13s8State = { one: null, two: null, both: null, stack: null, total: null };
const ep13s8Lines = [["own_damage", "Own damage", "claims"], ["tp_property", "Third-party property", "exposure"],
  ["tp_injury", "Third-party injury", "model"], ["large_loss_load", "Large-loss load", "sun"]];

function ep13s8Setup(ctx) {
  ep13s8State.one = motorCard(ctx, ctx.root, 90, 80, {
    width: 680, title: "One Tweedie model", tone: "premium", size: 24,
    lines: ["One fit, one set of relativities", "Handles the lump at zero directly", "Less to build, check and maintain", "But: shows only the net effect"],
  }).group;
  ep13s8State.two = motorCard(ctx, ctx.root, 830, 80, {
    width: 680, title: "Frequency × severity", tone: "cost", size: 24,
    lines: ["Explains why a group is expensive", "Each part checked on its own data", "Each can use its own factors and perils", "But: two (or more) models to build"],
  }).group;
  ep13s8State.both = sceneText(ctx, ctx.root, "Many teams build both and compare: where they disagree, look closer.", 800, 400, { anchor: "middle", tone: "sun" });
  for (const n of [ep13s8State.one, ep13s8State.two, ep13s8State.both]) n.style.opacity = "0";
  ep13s8State.stack = ctx.el("g", {});
  const total = ep13Rh.lines_sum;
  let x = 150;
  ep13s8Lines.forEach(([key, name, tone], i) => {
    const w = (ep13Rh.lines[key] / total) * 1300;
    ctx.el("rect", { x, y: 470, width: Math.max(4, w - 3), height: 70, rx: 8, style: `fill: var(--tone-${tone})` }, ep13s8State.stack);
    const ty = i < 2 ? 580 : 580 + (i - 1) * 34;
    sceneText(ctx, ep13s8State.stack, `${name} ${motorEur(ep13Rh.lines[key], 2)}`, i === 0 ? x + 8 : Math.min(x + 8, 1250), ty, { cls: "scene-small", tone });
    x += w;
  });
  sceneText(ctx, ep13s8State.stack, `Rohan's pure premium: ${motorEur(total, 2)} a year`, 800, 450, { anchor: "middle", size: 34, tone: "premium" });
  ep13s8State.stack.style.opacity = "0";
}

export const ep13Scene8 = {
  id: "ep13-s8",
  title: "One model or two?",
  kind: "film",
  setup: ep13s8Setup,
  beats: [
    {
      caption: "So which? A Tweedie is one model, simpler to build. Frequency × severity is two, but it explains why a group is expensive and each part is easier to check.",
      more: {
        title: "When to use which",
        text: [
          "A Tweedie GLM fits the pure premium directly: cost per car-year as the response, exposure as the weight, a log link. One model to build and maintain, and its shape matches the lump at zero.",
          "Frequency and severity models take more work, but each tells a clear story. You saw two: cars 8+ years old (more claims, cheaper repairs) and area F (more claims, cheaper claims). A single net figure hides both.",
          "Two models also let each part use the factors that matter to it, and a separate model for each peril, as in Rohan's quote.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep13s8State.one, 500);
        await sceneFadeIn(ctx, ep13s8State.two, 500);
      },
    },
    {
      caption: "In practice many teams build both and compare. Where the Tweedie and the product of the two models agree, good; where they disagree, the two models say where to look.",
      run: (ctx) => sceneFadeIn(ctx, ep13s8State.both, 500),
    },
    {
      caption: `Rohan's mix: own damage ${motorEur(ep13Rh.line_od, 2)}, plus third-party property, injury and the large-loss load: ${motorEur(ep13Rh.lines_sum, 2)} a year. His pure premium: expected claims only, nothing yet for running the insurer.`,
      more: `Own damage ${motorDec(ep13Rh.lines.own_damage, 2)} + third-party property ${motorDec(ep13Rh.lines.tp_property, 2)} + third-party bodily injury ${motorDec(ep13Rh.lines.tp_injury, 2)} + large-loss load ${motorDec(ep13Rh.lines.large_loss_load, 2)} = ${motorDec(ep13Rh.lines_sum, 2)}. Each line is its own frequency × severity, mixed peril by peril just as the book was. This is what Rohan is expected to cost in claims; the insurer's own running costs and margin are not in it yet.`,
      run: async (ctx) => {
        await ctx.animate(ep13s8State.both, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 });
        ep13s8State.both.style.opacity = "0";
        await sceneFadeIn(ctx, ep13s8State.stack, 700);
      },
    },
  ],
};
