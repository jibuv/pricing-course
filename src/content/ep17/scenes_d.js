/**
 * scenes_d.js — episode 17, decision 4 and scene 4: Exhibit 7, a no-claim
 * bonus applied on top of a frequency model that already uses past claims,
 * then Exhibit 8, the Inspection Bay's meaningless policy-number digit that
 * wins on training data and loses on test policies.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec, motorEur, motorPct } from "../shared/motor_format.js";
import { motorPerson, motorCard } from "../shared/motor_objects.js";
import { motorTable } from "../shared/motor_chart.js";
import { ep17F, ep17Exhibit, ep17Stamp, ep17Choose } from "./ep17_world.js";

const ep17Ncb = ep17F.ncb;
const ep17Ov = bibleFigures.ep10.small.models;
const ep17Split = bibleFigures.ep10.small.split;

/* --------------------------------------------------------- decision 4 */

const ep17d4State = { group: null, tags: null, reveal: null, stamp: null };
const ep17d4Options = [
  { id: "data", label: `${motorDec(ep17Ncb.factor, 1)} times`, x: 520, y: 520, width: 300, height: 76 },
  { id: "added", label: `${motorDec(ep17Ncb.added, 1)} times`, x: 850, y: 520, width: 300, height: 76 },
  { id: "right", label: `${motorDec(ep17Ncb.ratio, 3)} times`, x: 1180, y: 520, width: 300, height: 76 },
];
const ep17d4Hints = {
  data: `${motorDec(ep17Ncb.factor, 1)} is what the data say, the model alone. The tariff then takes ${motorPct(ep17Ncb.discount, 0)} off the claim-free driver too.`,
  added: `That adds ${motorDec(ep17Ncb.factor, 1)} and ${motorDec(ep17Ncb.discount, 1)}. Factors multiply: compare the two prices on the tags.`,
};

function ep17d4Setup(ctx) {
  ep17Exhibit(ctx, { n: 7, title: "The bonus counted twice", body: "hatchback", tone: "premium", tilt: -9 });
  motorPerson(ctx, ctx.root, 620, 420, { tone: "sky", scale: 0.8, label: "Claim-free last year" });
  motorPerson(ctx, ctx.root, 1130, 420, { tone: "claims", scale: 0.8, label: "Claimed last year" });
  motorCard(ctx, ctx.root, 700, 150, { width: 330, title: "Claim-free", tone: "sky", size: 24,
    lines: [`Model: ${motorEur(ep17Ncb.price)} × 1`, `NCB: × ${motorDec(ep17Ncb.claim_free, 1)}`] });
  motorCard(ctx, ctx.root, 1210, 150, { width: 330, title: "Claimer", tone: "claims", size: 24,
    lines: [`Model: ${motorEur(ep17Ncb.price)} × ${motorDec(ep17Ncb.factor, 1)}`, "NCB: no discount"] });
  ep17d4State.tags = ctx.el("g", {});
  sceneText(ctx, ep17d4State.tags, `Pays ${motorEur(ep17Ncb.claim_free_price)}`, 865, 360, { anchor: "middle", size: 38, tone: "premium" });
  sceneText(ctx, ep17d4State.tags, `Pays ${motorEur(ep17Ncb.claimer_price)}`, 1375, 360, { anchor: "middle", size: 38, tone: "premium" });
  ep17d4State.tags.style.opacity = "0";
  ep17d4State.group = ctx.el("g", {});
  ep17d4State.reveal = sceneText(ctx, ctx.root, `${motorEur(ep17Ncb.claimer_price)} ÷ ${motorEur(ep17Ncb.claim_free_price)} = ${motorDec(ep17Ncb.factor, 1)} ÷ ${motorDec(ep17Ncb.claim_free, 1)} = ${motorDec(ep17Ncb.ratio, 3)}, against ${motorDec(ep17Ncb.factor, 1)} in the data`, 1005, 560, { anchor: "middle", size: 32, tone: "wrong" });
  ep17d4State.reveal.style.opacity = "0";
  ep17d4State.stamp = ep17Stamp(ctx, ctx.root, 1005, 470, "CAUSE: PAST CLAIMS COUNTED TWICE");
}

export const ep17Decision4 = {
  id: "ep17-d4",
  title: "Exhibit 7: the bonus counted twice",
  kind: "decision",
  setup: ep17d4Setup,
  beats: [
    {
      caption: `Exhibit 7. The frequency model already uses last year's claims: a claimer is × ${motorDec(ep17Ncb.factor, 1)}. Then the tariff adds the no-claim bonus: ${motorPct(ep17Ncb.discount, 0)} off for claim-free drivers.`,
      more: {
        title: "Two tools that see the same thing",
        text: [
          `A frequency model fitted with a variable for last year's claims finds that drivers who claimed last year have ${motorDec(ep17Ncb.factor, 1)} times the frequency of those who did not. That is already a reward for claim-free driving.`,
          `A no-claim bonus does the same job by another route: a discount for each claim-free year, here ${motorPct(ep17Ncb.discount, 0)}. Each tool on its own is fine. Used together, both react to the same past claims.`,
          `Both drivers below are otherwise alike: the model's price for the claim-free one is ${motorEur(ep17Ncb.price)}.`,
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep17d4State.tags, 500),
    },
    {
      caption: `Your call. The data say a claimer costs ${motorDec(ep17Ncb.factor, 1)} times as much as a claim-free driver. How many times as much does this tariff charge?`,
      run: (ctx) => ep17Choose(ctx, ep17d4State.group, { options: ep17d4Options, answer: "right", hints: ep17d4Hints }),
    },
    {
      caption: `${motorDec(ep17Ncb.ratio, 3)} times. Past claims were counted twice: claimers pay ${motorPct(ep17Ncb.overcharge, 0)} more than their data justify, and claim-free drivers pay ${motorEur(ep17Ncb.claim_free_price)} for a ${motorEur(ep17Ncb.price)} risk.`,
      more: {
        title: "The arithmetic, and the cure",
        text: [
          `Claim-free: ${motorEur(ep17Ncb.price)} × 1 × ${motorDec(ep17Ncb.claim_free, 1)} = ${motorEur(ep17Ncb.claim_free_price)}. Claimer: ${motorEur(ep17Ncb.price)} × ${motorDec(ep17Ncb.factor, 1)} × 1 = ${motorEur(ep17Ncb.claimer_price)}. Ratio ${motorEur(ep17Ncb.claimer_price)} ÷ ${motorEur(ep17Ncb.claim_free_price)} = ${motorDec(ep17Ncb.ratio, 3)}.`,
          `The data support ${motorDec(ep17Ncb.factor, 1)}. ${motorDec(ep17Ncb.ratio, 3)} ÷ ${motorDec(ep17Ncb.factor, 1)} = ${motorDec(1 + ep17Ncb.overcharge, 2)}: the claimer is charged ${motorPct(ep17Ncb.overcharge, 0)} too much relative to the claim-free driver, and the claim-free driver, who costs ${motorEur(ep17Ncb.price)}, is charged ${motorEur(ep17Ncb.claim_free_price)}.`,
          "The cure, from the Price Tag Office: decide which tool carries past claims. Either fit the model with the NCB level as a variable and let the bonus be the model's own factor, or leave past claims out of the model and apply the bonus scale on top. Never both.",
        ],
      },
      run: async (ctx) => {
        ep17d4State.group.replaceChildren();
        await sceneFadeIn(ctx, ep17d4State.reveal, 500);
        await sceneFadeIn(ctx, ep17d4State.stamp, 300);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 4 */

const ep17s4State = { table: null, test: null, stamp: null, bars: [] };
const ep17s4Gx = 1060;
const ep17s4Scale = 1500;

function ep17s4Bar(ctx, y, value, tone, label) {
  const g = ctx.el("g", {});
  sceneText(ctx, g, label, ep17s4Gx - 16, y + 26, { anchor: "end", cls: "scene-small" });
  ctx.el("rect", { x: ep17s4Gx, y, width: value * ep17s4Scale, height: 36, rx: 8, style: `fill: var(--tone-${tone})` }, g);
  sceneText(ctx, g, motorDec(value, 3), ep17s4Gx + value * ep17s4Scale + 12, y + 27, { cls: "scene-small", tone });
  return g;
}

function ep17s4Setup(ctx) {
  ep17Exhibit(ctx, { n: 8, title: "A model that learned the noise", body: "suv", tone: "claims", tilt: 5 });
  ep17s4State.table = motorTable(ctx, ctx.root, {
    x: 480, y: 190, widths: [330, 170, 200], rowHeight: 56, size: 26,
    header: ["Model", "Parameters", "Training deviance"],
    rows: [["Frequency Street", String(ep17Ov.new.params), motorNum(ep17Ov.new.train_deviance, 1)],
      ["+ policy digit", String(ep17Ov.overfit.params), motorNum(ep17Ov.overfit.train_deviance, 1)]],
    tones: [null, null, "model"],
  });
  sceneText(ctx, ctx.root, "Gini", ep17s4Gx, 160, { cls: "scene-small" });
  ep17s4State.bars = [
    ep17s4Bar(ctx, 180, ep17Ov.new.train_gini, "muted", "Training"),
    ep17s4Bar(ctx, 222, ep17Ov.overfit.train_gini, "model", ""),
  ];
  ep17s4State.test = ctx.el("g", {});
  motorTable(ctx, ep17s4State.test, {
    x: 480, y: 400, widths: [330, 170, 200], rowHeight: 56, size: 26,
    header: ["Model", "", "Test deviance"],
    rows: [["Frequency Street", "", motorNum(ep17Ov.new.test_deviance, 1)], ["+ policy digit", "", motorNum(ep17Ov.overfit.test_deviance, 1)]],
    tones: [null, null, "wrong"],
  });
  ep17s4State.test.appendChild(ep17s4Bar(ctx, 390, ep17Ov.new.test_gini, "muted", "Test"));
  ep17s4State.test.appendChild(ep17s4Bar(ctx, 432, ep17Ov.overfit.test_gini, "wrong", ""));
  ep17s4State.test.style.opacity = "0";
  ep17s4State.stamp = ep17Stamp(ctx, ctx.root, 1005, 580, "CAUSE: OVERFITTING");
}

export const ep17Scene4 = {
  id: "ep17-s4",
  title: "Exhibit 8: overfitting",
  kind: "film",
  setup: ep17s4Setup,
  beats: [
    {
      caption: `Exhibit 8. From the Inspection Bay: adding the second-last digit of the policy number cut training deviance by ${motorDec(-ep17Ov.overfit.train_deviance_change, 1)} and lifted the training Gini. The digit means nothing.`,
      more: `Policy numbers are handed out in order, so their digits carry no information about risk. Yet the ${ep17Ov.overfit.params - ep17Ov.new.params} extra parameters let the model bend towards the training set's own accidents: training deviance fell from ${motorNum(ep17Ov.new.train_deviance, 1)} to ${motorNum(ep17Ov.overfit.train_deviance, 1)}, and the training Gini rose from ${motorDec(ep17Ov.new.train_gini, 3)} to ${motorDec(ep17Ov.overfit.train_gini, 3)}. On the data it was fitted to, adding parameters can only help, so these gains prove nothing.`,
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: `On ${motorNum(ep17Split.test_policies)} test policies it lost: deviance ${motorDec(ep17Ov.overfit.test_deviance_change, 1)} worse, Gini ${motorDec(ep17Ov.overfit.test_gini, 3)} against ${motorDec(ep17Ov.new.test_gini, 3)}. It learned the training policies' accidents, not risk.`,
      run: (ctx) => sceneFadeIn(ctx, ep17s4State.test, 600),
    },
    {
      caption: "The diagnosis is overfitting. The guard: judge every new factor on data the model never saw, and ask whether it could possibly cause claims.",
      more: {
        title: "Two guards against overfitting",
        text: [
          `Out-of-sample testing: the ${motorNum(ep17Split.test_policies)} test policies were chosen by policy number, kept apart, and never used in fitting. Test deviance ${motorNum(ep17Ov.new.test_deviance, 1)} against ${motorNum(ep17Ov.overfit.test_deviance, 1)}: lower is better, so the plain model wins.`,
          "A reason: a factor should have a story for why it could change claims. Driver age has one; a digit handed out by a counter has none. A big gain on training data with no story is a warning, not a discovery.",
          "Penalised measures such as AIC and BIC, and regularisation from the Tuning Shop, put a price on every extra parameter for the same reason.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep17s4State.stamp, 300),
    },
  ],
};
