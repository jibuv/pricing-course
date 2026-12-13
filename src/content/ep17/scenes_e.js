/**
 * scenes_e.js — episode 17, decision 5 and scene 5: Exhibit 9, leakage (a
 * "repair shop used" flag, known only after a claim, makes a model look nearly
 * perfect and useless at quote time), then Exhibit 10, selection bias: the
 * book holds only the drivers who accepted our past price.
 */

import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorNum, motorDec, motorPct } from "../shared/motor_format.js";
import { ep17F, ep17Exhibit, ep17Stamp, ep17Choose, ep17LineOptions } from "./ep17_world.js";

const ep17Lk = ep17F.leakage;
const ep17Sel = ep17F.selection;

/* --------------------------------------------------------- decision 5 */

const ep17d5State = { group: null, bars: null, quote: null, stamp: null };
const ep17d5Vars = [
  { id: "age", text: "Driver age, from the proposal form" },
  { id: "body", text: "Body type of the car" },
  { id: "vage", text: "Vehicle age, from the registration" },
  { id: "shop", text: "Repair shop used during the year" },
];
const ep17d5Hints = {
  age: "Driver age is written on the proposal form: it is known before any claim happens.",
  body: "The body type is known the moment the customer names the car.",
  vage: "The registration date is on the papers before the policy starts.",
};
const ep17d5Gx = 860;
const ep17d5S = 680;

function ep17d5Bar(ctx, parent, y, label, value, tone) {
  sceneText(ctx, parent, label, ep17d5Gx - 16, y + 26, { anchor: "end", cls: "scene-small" });
  ctx.el("rect", { x: ep17d5Gx, y, width: Math.max(4, value * ep17d5S), height: 36, rx: 8, style: `fill: var(--tone-${tone})` }, parent);
  sceneText(ctx, parent, motorDec(value, 3), ep17d5Gx + Math.max(4, value * ep17d5S) + 12, y + 27, { cls: "scene-small", tone });
}

function ep17d5Setup(ctx) {
  ep17Exhibit(ctx, { n: 9, title: "The model that knew the future", body: "sports", tone: "rose", tilt: -5 });
  ep17d5State.bars = ctx.el("g", {});
  sceneText(ctx, ep17d5State.bars, "Gini", ep17d5Gx, 160, { cls: "scene-small" });
  ep17d5Bar(ctx, ep17d5State.bars, 180, "This model, training", ep17Lk.train_gini, "model");
  ep17d5Bar(ctx, ep17d5State.bars, 240, "This model, test", ep17Lk.test_gini, "model");
  ep17d5Bar(ctx, ep17d5State.bars, 300, "Honest model, test", ep17Lk.honest_test_gini, "muted");
  ep17d5State.quote = ctx.el("g", {});
  ep17d5Bar(ctx, ep17d5State.quote, 360, "This model, at quote time", ep17Lk.quote_gini, "wrong");
  sceneText(ctx, ep17d5State.quote, `Test policies: ${ep17Lk.test_actual} claims happened; at quote time it predicts ${motorDec(ep17Lk.test_at_quote, 1)}`, 1005, 466, { anchor: "middle", size: 30, tone: "wrong" });
  sceneText(ctx, ep17d5State.quote, `Drivers 18–24: ${motorDec(ep17Lk.young_leaky, 3)} in this model, ${motorDec(ep17Lk.young_honest, 3)} in the honest one`, 1005, 520, { anchor: "middle", size: 30 });
  ep17d5State.quote.style.opacity = "0";
  ep17d5State.group = ctx.el("g", {});
  ep17d5State.stamp = ep17Stamp(ctx, ctx.root, 1005, 588, "CAUSE: LEAKAGE");
}

export const ep17Decision5 = {
  id: "ep17-d5",
  title: "Exhibit 9: leakage",
  kind: "decision",
  setup: ep17d5Setup,
  beats: [
    {
      caption: `Exhibit 9. A frequency model with a dazzling Gini: ${motorDec(ep17Lk.train_gini, 3)} on training data and ${motorDec(ep17Lk.test_gini, 3)} on test policies. The best honest model managed ${motorDec(ep17Lk.honest_test_gini, 3)}.`,
      more: `The Small Motor Book's own-damage claims, the same training and test policies as at the Inspection Bay (${motorNum(ep17Lk.train_policies)} and ${motorNum(ep17Lk.test_policies)}). The honest model uses driver age, body type, location and vehicle age; its test Gini is ${motorDec(ep17Lk.honest_test_gini, 3)}. This one adds one more variable and scores ${motorDec(ep17Lk.test_gini, 3)}, even on policies it never saw. A Gini near 1 would mean the model puts nearly every claim on a handful of cars. Real risk is never that predictable: a result too good to be true deserves suspicion first.`,
      run: (ctx) => sceneFadeIn(ctx, ep17d5State.bars, 500),
    },
    {
      caption: "Your call. Four of its variables are on the plaque. Which one could nobody know when the customer asks for a quote?",
      run: async (ctx) => {
        ep17d5State.bars.setAttribute("visibility", "hidden");
        await ep17Choose(ctx, ep17d5State.group, { options: ep17LineOptions(ep17d5Vars, { x: 476, y: 220, step: 90, height: 70 }), answer: "shop", hints: ep17d5Hints });
        ep17d5State.group.replaceChildren();
        ep17d5State.bars.setAttribute("visibility", "visible");
      },
    },
    {
      caption: `"Repair shop used" is recorded only after a repair claim. That is leakage: information from after the event slips into the data used to fit. Its relativity: ${motorDec(ep17Lk.shop_relativity, 1)}.`,
      more: {
        title: "Leakage, and why the test set missed it",
        text: [
          "Leakage means a model is fitted with information that would not be available at the moment it is used. Here the flag is 1 when the policy had a partial own-damage claim, so it is the claim itself in disguise.",
          `Cars with the flag have ${motorDec(ep17Lk.shop_relativity, 1)} times the frequency of cars without it: of course, since nearly every claim sits on a flagged car. In training, ${motorNum(ep17Lk.shop_yes_train)} of ${motorNum(ep17Lk.train_policies)} policies carry it.`,
          "The test policies are history too, so the flag is filled in there as well. That is why the test Gini looked just as good: a test set drawn from the same records cannot catch leakage. Only the question \"when is this known?\" can.",
        ],
      },
      run: (ctx) => ctx.wait(400),
    },
    {
      caption: `At quote time nobody has used a repair shop yet. With the flag at "no", the model predicts ${motorDec(ep17Lk.test_at_quote, 1)} claims where ${ep17Lk.test_actual} happened, and its Gini drops to ${motorDec(ep17Lk.quote_gini, 3)}.`,
      more: {
        title: "Useless, and it hid the real risk",
        text: [
          `Set the flag to "no" for every test policy, as it would be on the day of the quote: predicted claims ${motorDec(ep17Lk.test_at_quote, 1)}, actual ${ep17Lk.test_actual}. The model would charge about ${motorPct(ep17Lk.quote_share, 1)} of the claims cost.`,
          `Worse, the leak swallowed the real signal. With the flag explaining nearly everything, drivers aged 18–24 come out at ${motorDec(ep17Lk.young_leaky, 3)} and sports cars at ${motorDec(ep17Lk.sports_leaky, 3)}; the honest model finds ${motorDec(ep17Lk.young_honest, 3)} and ${motorDec(ep17Lk.sports_honest, 3)}. So the ranking at quote time is almost random: Gini ${motorDec(ep17Lk.quote_gini, 3)}.`,
          "The guard: for every variable, write down when its value becomes known, and keep only those known when the price is set. Watch fields that are filled in or updated after a claim, such as repair records, claim notes or a no-claim status refreshed mid-year.",
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep17d5State.quote, 600);
        await sceneFadeIn(ctx, ep17d5State.stamp, 300);
      },
    },
  ],
};

/* ------------------------------------------------------------ scene 5 */

const ep17s5State = { dots: [], seen: null, all: null, stamp: null, legend: null };
const ep17s5Per = 10;

function ep17s5Setup(ctx) {
  ep17Exhibit(ctx, { n: 10, title: "Only the customers who said yes", body: "sedan", tone: "cost", tilt: 7 });
  ep17s5State.dots = [];
  const careful = ep17Sel.careful / ep17s5Per;
  const total = ep17Sel.quotes / ep17s5Per;
  const keepC = ep17Sel.booked_careful / ep17s5Per;
  const keepR = ep17Sel.booked_risky / ep17s5Per;
  const g = ctx.el("g", {});
  for (let i = 0; i < total; i += 1) {
    const risky = i >= careful;
    const k = risky ? i - careful : i;
    const kept = risky ? k % 4 !== 3 && k < keepR / 3 * 4 : k % 4 === 0 && k < keepC * 4;
    const dot = ctx.el("circle", { cx: 520 + (i % 20) * 46, cy: 170 + Math.floor(i / 20) * 46, r: 16, style: `fill: var(--tone-${risky ? "claims" : "exposure"})` }, g);
    ep17s5State.dots.push({ dot, kept });
  }
  g.style.opacity = "0";
  ep17s5State.grid = g;
  ep17s5State.legend = ctx.el("g", {});
  ctx.el("circle", { cx: 1470, cy: 180, r: 14, style: "fill: var(--tone-exposure)" }, ep17s5State.legend);
  sceneText(ctx, ep17s5State.legend, "careful", 1470, 220, { anchor: "middle", cls: "scene-small" });
  ctx.el("circle", { cx: 1470, cy: 270, r: 14, style: "fill: var(--tone-claims)" }, ep17s5State.legend);
  sceneText(ctx, ep17s5State.legend, "risky", 1470, 310, { anchor: "middle", cls: "scene-small" });
  sceneText(ctx, ep17s5State.legend, `1 dot = ${ep17s5Per} quotes`, 1470, 360, { anchor: "middle", cls: "scene-small" });
  ep17s5State.legend.style.opacity = "0";
  ep17s5State.all = sceneText(ctx, ctx.root, `All who asked: ${motorDec(ep17Sel.claims_all, 0)} ÷ ${motorNum(ep17Sel.quotes)} = ${motorDec(ep17Sel.quoted, 2)}`, 520, 470, { size: 32, tone: "right" });
  ep17s5State.seen = sceneText(ctx, ctx.root, `In our book: ${motorDec(ep17Sel.claims_booked, 0)} ÷ ${ep17Sel.booked} = ${motorDec(ep17Sel.seen, 2)}`, 520, 530, { size: 32, tone: "wrong" });
  for (const n of [ep17s5State.all, ep17s5State.seen]) n.style.opacity = "0";
  ep17s5State.stamp = ep17Stamp(ctx, ctx.root, 1260, 590, "CAUSE: SELECTION BIAS");
}

export const ep17Scene5 = {
  id: "ep17-s5",
  title: "Exhibit 10: selection bias",
  kind: "film",
  setup: ep17s5Setup,
  beats: [
    {
      caption: `Exhibit 10. Our book says young city drivers claim ${motorDec(ep17Sel.seen, 2)} a year. But the book holds only the drivers who accepted our past price. An illustration: ${motorNum(ep17Sel.quotes)} quotes.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep17s5State.grid, 500);
        await sceneFadeIn(ctx, ep17s5State.legend, 300);
      },
    },
    {
      caption: `${ep17Sel.careful} careful drivers (${motorDec(ep17Sel.f_careful, 2)} claims a year) and ${ep17Sel.risky} risky ones (${motorDec(ep17Sel.f_risky, 2)}). Careful drivers find cheaper cover elsewhere: ${motorPct(ep17Sel.accept_careful, 0)} accept us, against ${motorPct(ep17Sel.accept_risky, 0)} of the risky.`,
      run: async (ctx) => {
        await Promise.all(ep17s5State.dots.filter((d) => !d.kept).map((d) => ctx.animate(d.dot, [{ opacity: 1 }, { opacity: 0.15 }], { duration: 700 })));
        for (const d of ep17s5State.dots) if (!d.kept) d.dot.style.opacity = "0.15";
      },
    },
    {
      caption: `So ${ep17Sel.booked_careful} careful and ${ep17Sel.booked_risky} risky drivers are booked: ${motorDec(ep17Sel.claims_booked, 0)} claims ÷ ${ep17Sel.booked} = ${motorDec(ep17Sel.seen, 2)}. Everyone who asked averages ${motorDec(ep17Sel.quoted, 2)}. The book was chosen by the decision to buy.`,
      more: {
        title: "Who is in the book",
        text: [
          `Booked: ${motorPct(ep17Sel.accept_careful, 0)} of ${ep17Sel.careful} = ${ep17Sel.booked_careful} careful drivers and ${motorPct(ep17Sel.accept_risky, 0)} of ${ep17Sel.risky} = ${ep17Sel.booked_risky} risky ones, ${ep17Sel.booked} in all. Their claims: ${ep17Sel.booked_careful} × ${motorDec(ep17Sel.f_careful, 2)} + ${ep17Sel.booked_risky} × ${motorDec(ep17Sel.f_risky, 2)} = ${motorDec(ep17Sel.claims_booked, 0)}, so ${motorDec(ep17Sel.claims_booked, 0)} ÷ ${ep17Sel.booked} = ${motorDec(ep17Sel.seen, 2)}.`,
          `Everyone who asked: ${ep17Sel.careful} × ${motorDec(ep17Sel.f_careful, 2)} + ${ep17Sel.risky} × ${motorDec(ep17Sel.f_risky, 2)} = ${motorDec(ep17Sel.claims_all, 0)} claims over ${motorNum(ep17Sel.quotes)}, a frequency of ${motorDec(ep17Sel.quoted, 2)}.`,
          `Risky drivers were ${motorPct(ep17Sel.risky_share_quoted, 0)} of the quotes but ${motorPct(ep17Sel.risky_share_booked, 1)} of the book. Nothing in our data is wrong: it simply describes the people who said yes to that price, not the people who ask.`,
        ],
      },
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep17s5State.all, 400);
        await sceneFadeIn(ctx, ep17s5State.seen, 400);
      },
    },
    {
      caption: `That is selection bias: data from a group picked by a process linked to risk. Raise the price 10% and more careful drivers leave; the book's frequency climbs to ${motorDec(ep17Sel.up.seen, 4)}.`,
      more: {
        title: "Selection bias, and what to do",
        text: [
          "Selection bias: the data come from a group chosen by a process, here the customer's decision to buy, that is itself linked to what we are measuring.",
          `It moves with the price. In the illustration, after a 10% rise, ${motorPct(ep17Sel.up.accept_careful, 0)} of careful and ${motorPct(ep17Sel.up.accept_risky, 0)} of risky drivers accept: ${ep17Sel.up.booked_careful} + ${ep17Sel.up.booked_risky} = ${ep17Sel.up.booked} booked, ${motorDec(ep17Sel.up.claims, 0)} claims, ${motorDec(ep17Sel.up.claims, 0)} ÷ ${ep17Sel.up.booked} = ${motorDec(ep17Sel.up.seen, 4)}. Price from that, raise again, and the spiral continues.`,
          "Guards: keep the quotes that were declined as well as the policies sold, so you can see who was lost; watch how the mix of new business changes after every price change; and be wary of reading a model built on the book as a model of the whole market.",
        ],
      },
      run: (ctx) => sceneFadeIn(ctx, ep17s5State.stamp, 300),
    },
  ],
};
