/**
 * capstone.js — The Forum's capstone: price a portfolio end to end on freMTPL2. A short
 * film sets the task, then a quiz checks the tariff's numbers within 1%.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorCard } from "../shared/motor_objects.js";
import { motorEur, motorDec, motorNum } from "../shared/motor_format.js";

const capFre = bibleFigures.fremtpl2;
const capProfiles = [
  ["young_city", "Young city driver", "20 years old, 2-year-old car, area F, petrol, bonus-malus 100"],
  ["middle_town", "Middle-aged town driver", "45 years old, 6-year-old car, area C, diesel, bonus-malus 50"],
  ["senior_rural", "Senior rural driver", "66 years old, 12-year-old car, area A, petrol, bonus-malus 50"],
];
const capState = { cards: [], steps: null };

function capSetup(ctx) {
  capState.cards = capProfiles.map(([, name, text], i) => {
    const card = motorCard(ctx, ctx.root, 90 + i * 480, 120, { width: 450, title: name, tone: "premium", size: 22, lines: text.split(", ").slice(0, 3).concat([text.split(", ").slice(3).join(", ")]) });
    card.group.style.opacity = "0";
    return card.group;
  });
  capState.steps = sceneText(ctx, ctx.root, "", 800, 520, { anchor: "middle", size: 30 });
}

const capScene = {
  id: "capstone-s1",
  title: "Your brief",
  kind: "film",
  setup: capSetup,
  more: {
    title: "The capstone recipe",
    text: [
      `Use Guides 1, 3, 4 and 7 in The Lab. Fit the frequency GLM and the Gamma severity GLM on the training set (${motorNum(capFre.train_rows)} policies), multiply them, apply the large-loss loading, and rebalance so the tariff collects the training set's actual claims cost.`,
      `Then load for expenses: gross = (pure premium + €${capFre.expenses.fixed}) ÷ (1 − ${capFre.expenses.variable * 100}% − ${capFre.expenses.profit * 100}%).`,
      "Answers within 1% count, so small differences from rounding do not matter.",
    ],
  },
  beats: [
    { caption: `You are the pricing actuary now. Your data: ${motorNum(capFre.rows)} real French motor policies and their claims.`, run: (ctx) => ctx.wait(600) },
    {
      caption: "Three customers are waiting for a price. Build the whole tariff, then quote each of them.",
      run: async (ctx) => { for (const c of capState.cards) await sceneFadeIn(ctx, c, 400); },
    },
    {
      caption: "Frequency model, severity model, large-loss loading, rebalancing, then expenses and profit. Every step is one you have practised.",
      run: async (ctx) => {
        capState.steps.textContent = "frequency × severity × loading × rebalance → gross premium";
        await sceneFadeIn(ctx, capState.steps, 500);
      },
    },
  ],
};

const capQ = (n, concept, rest) => ({ id: `capstone-q${String(n).padStart(2, "0")}`, concept, fromEpisode: 0, format: "numeric",
  source: { label: "Guide 7 in The Lab", url: "#guide=guide7" }, ...rest });

/** The capstone episode. */
export const forumCapstoneEpisode = {
  id: "capstone",
  number: 0,
  title: "Price a portfolio end to end",
  kicker: "The capstone",
  blurb: "Build a complete tariff from freMTPL2 and quote three customers.",
  quizHeading: "Your tariff",
  quizLine: "Answers within 1% count. Pass mark: 80%.",
  world: "forum",
  background: "#3A2340",
  scenes: [capScene],
  quiz: [
    () => capQ(1, "Rebalance factor", {
      prompt: "What rebalance factor makes the tariff collect exactly the training set's actual claims cost? (4 decimals)",
      answer: capFre.rebalance_factor, tolerance: capFre.rebalance_factor * 0.01, unit: "",
      explain: `Actual cost ÷ the cost the unbalanced tariff would collect = ${motorDec(capFre.rebalance_factor, 4)}.`,
    }),
    ...capProfiles.map(([key, name], i) => () => capQ(i + 2, `Gross premium: ${name.toLowerCase()}`, {
      prompt: `What gross premium does your tariff quote the ${name.toLowerCase()}, in euros?`,
      answer: capFre.profiles[key].gross_premium, tolerance: capFre.profiles[key].gross_premium * 0.01, unit: "",
      explain: `Frequency ${motorDec(capFre.profiles[key].frequency, 4)}, severity ${motorEur(capFre.profiles[key].severity)}, pure premium ${motorEur(capFre.profiles[key].pure_premium, 2)} after loading and rebalancing; gross = (${motorEur(capFre.profiles[key].pure_premium, 2)} + €${capFre.expenses.fixed}) ÷ ${motorDec(1 - capFre.expenses.variable - capFre.expenses.profit, 2)} = ${motorEur(capFre.profiles[key].gross_premium, 2)}.`,
    })),
  ],
  sheet: { lines: [], terms: [] },
};
