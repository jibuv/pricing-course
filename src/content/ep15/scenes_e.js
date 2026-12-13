/**
 * scenes_e.js — episode 15, scene 7 and decision 4: fairness. Twelve invented
 * drivers priced on a tariff that never sees gender still pay different
 * averages by gender; two checks (average premium by group, correlation with
 * the protected variable); the learner picks the factor that most needs a
 * proxy check.
 */

import { sceneText, sceneFadeIn, sceneFadeOut } from "../shared/scene_draw.js";
import { motorPerson, motorCard } from "../shared/motor_objects.js";
import { motorBars } from "../shared/motor_chart.js";
import { motorEur, motorNum, motorDec } from "../shared/motor_format.js";
import { ep15Fair, ep15Choose, ep15Row } from "./ep15_world.js";

const ep15Fr = ep15Fair;
const ep15R = (k) => ep15Fr.corr[k].r;
const ep15Rs = (v) => `${v < 0 ? "−" : "+"}${motorDec(Math.abs(v), 2)}`;

/** The twelve drivers in two rows; returns the group. */
function ep15Drivers(ctx, parent) {
  const g = ctx.el("g", {}, parent);
  sceneText(ctx, g, "Women", 250, 190, { anchor: "end", tone: "rose" });
  sceneText(ctx, g, "Men", 250, 420, { anchor: "end", tone: "sky" });
  const women = ep15Fr.drivers.filter((d) => d.woman);
  const men = ep15Fr.drivers.filter((d) => !d.woman);
  [women, men].forEach((row, r) => row.forEach((d, i) => {
    const x = 320 + i * 105;
    const y = 220 + r * 230;
    motorPerson(ctx, g, x, y, { tone: r ? "sky" : "rose", scale: 0.5 });
    sceneText(ctx, g, motorEur(d.premium), x, y + 34, { anchor: "middle", cls: "scene-small" });
    const tags = [d.young ? "Y" : "", d.sports ? "S" : ""].filter(Boolean).join("·");
    sceneText(ctx, g, tags || "–", x, y + 64, { anchor: "middle", cls: "scene-small", tone: "sun" });
  }));
  sceneText(ctx, g, "Y = young driver · S = sports car", 600, 560, { anchor: "middle", cls: "scene-small", tone: "sun" });
  return g;
}

/* ------------------------------------------------------------ scene 7 */

const ep15s7State = { drivers: null, bars: null, barsGroup: null, corr: null };

function ep15s7Setup(ctx) {
  ep15s7State.drivers = ep15Drivers(ctx, ctx.root);
  ep15s7State.drivers.style.opacity = "0";
  ep15s7State.barsGroup = ctx.el("g", {});
  sceneText(ctx, ep15s7State.barsGroup, "Average premium", 1000, 150, { cls: "scene-small" });
  ep15s7State.bars = motorBars(ctx, ep15s7State.barsGroup, {
    x: 1070, y: 210, width: 300, step: 80, max: 500,
    rows: [{ label: "Women", value: ep15Fr.avg_women, text: motorEur(ep15Fr.avg_women, 2), tone: "rose" },
      { label: "Men", value: ep15Fr.avg_men, text: motorEur(ep15Fr.avg_men, 2), tone: "sky" }],
  });
  ep15s7State.corr = motorCard(ctx, ctx.root, 960, 360, {
    width: 600, title: "Correlation with gender (woman = 1)", tone: "sun", size: 26,
    lines: [`Young driver: ${ep15Rs(ep15R("young"))}`, `Sports car: ${ep15Rs(ep15R("sports"))}`, `Premium charged: ${ep15Rs(ep15R("premium"))}`],
  }).group;
  ep15s7State.corr.style.opacity = "0";
}

export const ep15Scene7 = {
  id: "ep15-s7",
  title: "Fair or not?",
  kind: "film",
  setup: ep15s7Setup,
  beats: [
    {
      caption: `The second check is fairness. Some markets forbid pricing on gender, even where it predicts claims. Here are ${ep15Fr.count} invented drivers, priced on the new tariff, which never sees gender.`,
      run: (ctx) => sceneFadeIn(ctx, ep15s7State.drivers, 600),
    },
    {
      caption: `Check one: average premium by group. Women here average ${motorEur(ep15Fr.avg_women, 2)}; men ${motorEur(ep15Fr.avg_men, 2)}. Gender was never used, yet the averages differ.`,
      more: {
        title: "Average premium by group",
        text: [
          `Add each group's premiums and divide by its size. Women: ${motorNum(ep15Fr.sum_women, 2)} ÷ ${ep15Fr.women} = ${motorEur(ep15Fr.avg_women, 2)}. Men: ${motorNum(ep15Fr.sum_men, 2)} ÷ ${ep15Fr.men} = ${motorEur(ep15Fr.avg_men, 2)}.`,
          `Women pay ${motorDec(ep15Fr.avg_women, 2)} ÷ ${motorDec(ep15Fr.avg_men, 2)} = ${motorDec(ep15Fr.ratio, 3)} of the men's average. A gap is not proof of unfairness: it may reflect real differences in risk. It is a signal to ask why.`,
        ],
      },
      run: (ctx) => ep15s7State.bars.grow(800),
    },
    {
      caption: "Why? Fewer of these women are young or drive sports cars. A factor that stands in for a protected one is a proxy; pricing through it can be proxy discrimination.",
      more: {
        title: "Proxy discrimination",
        text: [
          "A protected variable is one a market does not allow in pricing, such as gender in some markets. Leaving it out of the tariff is not the end of the story.",
          "If another factor is closely linked to the protected one, the tariff can still sort customers by it, indirectly. That factor is acting as a proxy. Proxy discrimination is pricing that differs by a protected group mainly through such a stand-in, rather than through a real difference in risk.",
          "Here the tariff uses age and body type for sound risk reasons, and their link with gender is modest. A factor with a much stronger link, and little risk reason of its own, would be a worry.",
        ],
      },
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: "Check two: each factor's correlation with the protected variable, from −1 to +1. Near 0 means no straight-line link; near −1 or +1, a strong one.",
      more: {
        title: "Correlation, step by step",
        text: [
          "Code gender as a number: woman = 1, man = 0. Code each factor the same way (young = 1; sports car = 1). Correlation r = Sxy ÷ √(Sxx × Syy), where Sxy adds up (x − x̄)(y − ȳ) over the drivers, Sxx adds up (x − x̄)², and Syy adds up (y − ȳ)²; x̄ and ȳ are averages.",
          `Sports car and gender: Sxy = ${motorDec(ep15Fr.corr.sports.sxy, 4)}, Sxx = ${motorDec(ep15Fr.corr.sports.sxx, 4)}, Syy = ${motorDec(ep15Fr.corr.sports.syy, 4)}. r = ${motorDec(ep15Fr.corr.sports.sxy, 4)} ÷ √(${motorDec(ep15Fr.corr.sports.sxx, 4)} × ${motorDec(ep15Fr.corr.sports.syy, 4)}) = ${ep15Rs(ep15R("sports"))}.`,
          "The minus sign says sports cars go with gender = 0 (men) here. The size, 0.35, says the link is modest.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeOut(ctx, ep15s7State.barsGroup, 300);
        await sceneFadeIn(ctx, ep15s7State.corr, 500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 4 */

const ep15d4State = { group: null, reveal: null };
const ep15d4Options = ep15Row([
  { id: "young", label: `Young driver ${ep15Rs(ep15R("young"))}` }, { id: "sports", label: `Sports car ${ep15Rs(ep15R("sports"))}` },
  { id: "engine", label: `Engine size ${ep15Rs(ep15R("engine"))}` },
], 520);
const ep15d4Hints = {
  young: `${ep15Rs(ep15R("young"))} is a modest link. Engine size, ${ep15Rs(ep15R("engine"))}, is much nearer −1: the sign only gives the direction, the size gives the strength.`,
  sports: `${ep15Rs(ep15R("sports"))} is a modest link. Engine size, ${ep15Rs(ep15R("engine"))}, is much nearer −1: a correlation near −1 is as strong as one near +1.`,
};

function ep15d4Setup(ctx) {
  motorCard(ctx, ctx.root, 300, 80, {
    width: 1000, title: "Candidate factors: correlation with gender (woman = 1)", tone: "sun", size: 30,
    lines: [`Young driver (in the tariff): ${ep15Rs(ep15R("young"))}`, `Sports car (in the tariff): ${ep15Rs(ep15R("sports"))}`,
      `Engine size in litres (proposed new factor): ${ep15Rs(ep15R("engine"))}`],
  });
  ep15d4State.reveal = sceneText(ctx, ctx.root, `Engine size: women average ${motorDec(ep15Fr.engine_women, 1)} litres, men ${motorDec(ep15Fr.engine_men, 1)} litres`, 800, 420, { anchor: "middle", size: 32, tone: "sun" });
  ep15d4State.reveal.style.opacity = "0";
  ep15d4State.group = ctx.el("g", {});
}

export const ep15Decision4 = {
  id: "ep15-d4",
  title: "Spot the proxy",
  kind: "decision",
  setup: ep15d4Setup,
  beats: [
    { caption: "Your call. The insurer wants to add engine size to the tariff. Here are three factors' correlations with gender among the twelve drivers.", run: (ctx) => ctx.wait(400) },
    {
      caption: "Which factor most needs a proxy check before it is used?",
      run: (ctx) => ep15Choose(ctx, ep15d4State.group, { prompt: "Most needs a check?", options: ep15d4Options, answer: "engine", hints: ep15d4Hints }),
    },
    {
      caption: `Engine size, ${ep15Rs(ep15R("engine"))}: it nearly tells you the driver's gender. Before using it, the insurer must show it predicts claims in its own right, not only through gender.`,
      more: {
        title: "What a proxy check involves",
        text: [
          `In these twelve drivers, women's cars average ${motorDec(ep15Fr.engine_women, 1)} litres and men's ${motorDec(ep15Fr.engine_men, 1)}. Knowing the engine size, you could guess the gender most of the time.`,
          "That alone does not ban the factor: bigger engines may really mean costlier claims. The checks: does it improve the model's predictions once the other factors are in? Does the average premium by group move a lot when it is added? Is there a sound reason, beyond the data, why it should affect claims?",
          "The answers, and the reasoning, belong in the rate filing. These twelve drivers are invented for the course; real checks use the whole book.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep15d4State.reveal, 500),
    },
  ],
};
