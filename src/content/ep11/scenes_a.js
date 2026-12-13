/**
 * scenes_a.js — episode 11, scene 1 and decision 1: the puzzle left at
 * Frequency Street (sports and 18-24 relativities above the truth), and the
 * learner diagnoses it from the four corners of the book.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorNum, motorDec } from "../shared/motor_format.js";
import { ep11Fig, ep11RohanWithout, ep11MainModel, ep11Workshop, ep11RelBars, ep11Legend } from "./ep11_world.js";

const ep11Int = ep11Fig.interaction;
const ep11Rel = ep11MainModel.relativities;
const ep11Fo = ep11RohanWithout.factors;
const ep11Ys = ep11Int.groups.find((g) => g.young && g.sports);

/** The 2 × 2 corners of the book: actual claims against the main-effects model's expectation. */
function ep11Corners(ctx, parent, x, y) {
  const g = ctx.el("g", {}, parent);
  sceneText(ctx, g, "Other bodies", x + 330, y - 20, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, g, "Sports", x + 690, y - 20, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, g, "Drivers 25+", x + 130, y + 75, { anchor: "end", cls: "scene-small" });
  sceneText(ctx, g, "Drivers 18-24", x + 130, y + 235, { anchor: "end", cls: "scene-small" });
  for (const c of ep11Int.groups) {
    const bx = x + 160 + (c.sports ? 360 : 0);
    const by = y + (c.young ? 160 : 0);
    const odd = c.young && c.sports;
    ctx.el("rect", { x: bx, y: by, width: 340, height: 140, rx: 14, style: `fill: rgba(255,244,214,0.07); stroke: ${odd ? "var(--tone-wrong)" : "rgba(251,241,220,0.35)"}; stroke-width: ${odd ? 4 : 2}` }, g);
    sceneText(ctx, g, `${motorNum(c.actual)} actual, ${motorDec(c.expected, 1)} expected`, bx + 170, by + 52, { anchor: "middle", cls: "scene-small" });
    sceneText(ctx, g, `A/E ${motorDec(c.a_over_e, 3)}`, bx + 170, by + 104, { anchor: "middle", tone: odd ? "wrong" : "right", size: 34 });
  }
  return g;
}

/* ------------------------------------------------------------ scene 1 */

const ep11s1State = { shop: null, bars: null, legend: null, corners: null };

function ep11s1Setup(ctx) {
  ep11s1State.shop = ep11Workshop(ctx, ctx.root);
  ep11s1State.shop.group.style.opacity = "0";
  ep11s1State.bars = ep11RelBars(ctx, ctx.root, { x: 420, y: 230, width: 820, max: 2.2, step: 120, rows: [
    { label: "Driver 18-24", value: ep11Fo["driver_age=18-24"], truth: ep11Int.true_age },
    { label: "Sports car", value: ep11Fo["body=sports"], truth: ep11Int.true_sports },
  ] });
  ep11s1State.legend = ep11Legend(ctx, ctx.root, 420, 520);
  ep11s1State.corners = ep11Corners(ctx, ctx.root, 240, 200);
  for (const n of [ep11s1State.bars.group, ep11s1State.legend, ep11s1State.corners]) n.style.opacity = "0";
}

export const ep11Scene1 = {
  id: "ep11-s1",
  title: "A puzzle on the lift",
  kind: "film",
  setup: ep11s1Setup,
  beats: [
    {
      caption: "Welcome to the Tuning Shop. The frequency model already runs. Here we tune its rating factors until they tell the truth.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s1State.shop.group, 600);
        await ctx.animate(ep11s1State.shop.lift, [{ transform: "translate(0px, 584px)" }, { transform: "translate(0px, 420px)" }], { duration: 1200, easing: "ease-in-out" });
        ep11s1State.shop.lift.setAttribute("transform", "translate(0 420)");
      },
    },
    {
      caption: `Remember the puzzle from Frequency Street: sports came out at ${motorDec(ep11Fo["body=sports"], 3)} and 18-24 at ${motorDec(ep11Fo["driver_age=18-24"], 3)}, both above the true ${motorDec(ep11Int.true_sports, 2)} and ${motorDec(ep11Int.true_age, 2)}.`,
      more: {
        title: "What these bars show",
        text: [
          `The Small Motor Book was simulated with known true effects, so we can check the model against them. The main-effects frequency model (age, body, location, vehicle age) gave 18-24 a relativity of ${motorDec(ep11Fo["driver_age=18-24"], 3)} against a true ${motorDec(ep11Int.true_age, 2)}, and sports ${motorDec(ep11Fo["body=sports"], 3)} against a true ${motorDec(ep11Int.true_sports, 2)}.`,
          `Each 95% interval contains the truth (18-24: ${motorDec(ep11Rel["driver_age=18-24"].low, 3)} to ${motorDec(ep11Rel["driver_age=18-24"].high, 3)}; sports: ${motorDec(ep11Rel["body=sports"].low, 3)} to ${motorDec(ep11Rel["body=sports"].high, 3)}), so one of them alone could be chance. Both missing upwards, for the two factors that meet in one corner of the book, is a clue.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s1State.shop.group, 400);
        await sceneFadeIn(ctx, ep11s1State.bars.group, 500);
        await sceneFadeIn(ctx, ep11s1State.legend, 400);
      },
    },
    {
      caption: "Check each corner of the book: actual claims against what the model expected. Three corners sit close to 1. One does not.",
      more: {
        title: "Actual over expected, corner by corner",
        text: [
          "Split the policies two ways: young (18-24) or not, sports car or not. For each corner add up the actual claims, and the claims the main-effects model expected for those same policies.",
          `Young drivers in sports cars: ${ep11Ys.actual} actual ÷ ${motorDec(ep11Ys.expected, 1)} expected = ${motorDec(ep11Ys.a_over_e, 3)}. The model undershoots that corner by about a quarter, while the other three corners sit within 7% of 1.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep11s1State.bars.group, 300);
        await sceneFadeOut(ctx, ep11s1State.legend, 300);
        await sceneFadeIn(ctx, ep11s1State.corners, 600);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const ep11d1State = { group: null };
const ep11d1Options = [
  { id: "noise", label: "Chance: noise in the claims", x: 90, y: 560, width: 460, height: 90 },
  { id: "together", label: "Young + sports: extra risk", x: 570, y: 560, width: 460, height: 90 },
  { id: "base", label: "The wrong base level", x: 1050, y: 560, width: 460, height: 90 },
];
const ep11d1Hints = {
  noise: `Noise scatters A/E around 1 in every corner. Here one corner is off by a quarter on ${ep11Ys.actual} claims, and the others are pushed the other way.`,
  base: "Changing the base level rescales the relativities but leaves every fitted value, and so every A/E, exactly as it was.",
};

function ep11d1Setup(ctx) {
  ep11Corners(ctx, ctx.root, 240, 150);
  ep11d1State.group = ctx.el("g", {});
}

export const ep11Decision1 = {
  id: "ep11-d1",
  title: "Why are both too high?",
  kind: "decision",
  setup: ep11d1Setup,
  beats: [
    { caption: `Your call. Young drivers in sports cars had ${ep11Ys.actual} claims where the model expected ${motorDec(ep11Ys.expected, 1)}. Why are both relativities too high?`, run: (ctx) => ctx.wait(400) },
    {
      caption: "Choose the explanation that fits all four corners at once.",
      run: async (ctx) => {
        for (;;) {
          ep11d1State.group.replaceChildren();
          const chosen = await ctx.ask({ type: "choice", root: ep11d1State.group, prompt: "Why are both too high?", options: ep11d1Options, answer: "together" });
          if (chosen === "together") return;
          ctx.hint(ep11d1Hints[chosen], 6000);
          await ctx.wait(6000);
        }
      },
    },
    {
      caption: `Young sports drivers claim more than ${motorDec(ep11Fo["driver_age=18-24"], 3)} × ${motorDec(ep11Fo["body=sports"], 3)} says. The model cannot fit that corner alone, so it raises both factors to get closer.`,
      more: {
        title: "How one corner drags two factors",
        text: [
          "A main-effects model says: young drivers are a fixed multiple of older ones, in every kind of car; sports cars are a fixed multiple of sedans, for every driver. It has no way to say \"young and sports together is worse still\".",
          `So the fit compromises. It raises the 18-24 factor and the sports factor so the young-sports corner gets more claims. That overshoots the other young drivers (A/E ${motorDec(ep11Int.groups[2].a_over_e, 3)}) and the other sports drivers (A/E ${motorDec(ep11Int.groups[1].a_over_e, 3)}), and still undershoots the corner itself.`,
          "When the effect of one factor depends on the level of another, the factors interact.",
        ],
      },
      run: (ctx) => ctx.wait(800),
    },
  ],
};

