/**
 * lab4_scenes.js — Exercise 4, "Draw the Lorenz curve": the learner sorts the
 * Tiny Motor Book's cells by predicted frequency, plots the running shares,
 * then measures the area by the trapezium rule and turns it into a Gini.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { motorTable, motorAxes, motorPolyline } from "../shared/motor_chart.js";
import { motorNum, motorDec } from "../shared/motor_format.js";

const lab4Raw = bibleFigures.tiny.raw;
const lab4Fit = bibleFigures.tiny.fit.cells;
const lab4G = bibleFigures.tiny.gini;
const lab4Pts = lab4G.points;
const lab4R = (v, p) => Math.round(v * 10 ** p) / 10 ** p;
const lab4F4 = (v) => motorDec(v, 4);
const lab4Names = { older_standard: "Older, standard", older_sports: "Older, sports", young_standard: "Young, standard", young_sports: "Young, sports" };
const lab4Sorted = lab4G.order.map((id) => {
  const raw = lab4Raw.cells.find((c) => c.cell === id);
  return { id, name: lab4Names[id], exposure: raw.exposure, claims: raw.claims, pred: lab4Fit.find((c) => c.cell === id).frequency_shown };
});
const lab4Strips = lab4Pts.slice(1).map((p, i) => {
  const q = lab4Pts[i];
  const width = lab4R(p.exposure_share - q.exposure_share, 4);
  return { width, left: q.claims_share, right: p.claims_share, area: lab4R((width * (q.claims_share + p.claims_share)) / 2, 4) };
});
const lab4Area = lab4R(lab4Strips.reduce((s, x) => s + x.area, 0), 4);
const lab4Gini = lab4R(1 - 2 * lab4Area, 4);
const lab4Pt = (p) => `(${lab4F4(p.exposure_share)}, ${lab4F4(p.claims_share)})`;

/** The square chart of claims share against exposure share, with the diagonal. */
function lab4Chart(ctx, x, y, size) {
  const ax = motorAxes(ctx, ctx.root, {
    x, y, width: size, height: size, xmin: 0, xmax: 1, ymin: 0, ymax: 1,
    xticks: [0, 0.5, 1].map((v) => ({ v, t: String(v) })), yticks: [0.5, 1].map((v) => ({ v, t: String(v) })),
    ylabel: "share of claims",
  });
  sceneText(ctx, ax.group, "share of exposure →", x + size, y + 64, { anchor: "end", cls: "scene-small" });
  ctx.el("line", { x1: ax.sx(0), y1: ax.sy(0), x2: ax.sx(1), y2: ax.sy(1), style: "stroke: rgba(251,241,220,0.4); stroke-width: 3; stroke-dasharray: 10 8" }, ax.group);
  return ax;
}

/** Points and the curve through the first n + 1 points. */
function lab4Curve(ctx, ax, n) {
  const g = ctx.el("g", {});
  const pts = lab4Pts.slice(0, n + 1);
  if (n > 0) motorPolyline(ctx, g, pts.map((p) => [ax.sx(p.exposure_share), ax.sy(p.claims_share)]), "model", 5);
  for (const p of pts) ctx.el("circle", { cx: ax.sx(p.exposure_share), cy: ax.sy(p.claims_share), r: 9, style: "fill: var(--tone-claims)" }, g);
  return g;
}

/** Ask a choice until it is right. */
async function lab4Choose(ctx, group, spec) {
  for (;;) {
    group.replaceChildren();
    const chosen = await ctx.ask({ type: "choice", root: group, prompt: spec.prompt, options: spec.options, answer: spec.answer });
    if (chosen === spec.answer) return;
    ctx.hint(spec.hints[chosen], 7000);
    await ctx.wait(7000);
  }
}

/* ------------------------------------------------------------ scene 1 */

const lab4s1State = { table: null };
const lab4s1Mixed = [3, 0, 2, 1].map((k) => lab4Sorted[k]);

function lab4s1Setup(ctx) {
  lab4s1State.table = motorTable(ctx, ctx.root, {
    x: 270, y: 150, widths: [320, 340, 200, 200], rowHeight: 76, size: 30,
    header: ["Cell", "Predicted frequency", "Exposure", "Claims"],
    rows: lab4s1Mixed.map((c) => [c.name, lab4F4(c.pred), motorNum(c.exposure), String(c.claims)]),
    tones: [null, "model", "exposure", "claims"],
  });
  lab4s1State.table.group.style.opacity = "0";
}

export const lab4Scene1 = {
  id: "lab4-s1",
  title: "Four cells, four predictions",
  kind: "film",
  setup: lab4s1Setup,
  beats: [
    {
      caption: "Exercise 4. Draw the Lorenz curve of the two-factor model by hand. For each cell: the model's predicted frequency, the exposure, and the claims that actually happened.",
      run: (ctx) => sceneFadeIn(ctx, lab4s1State.table.group, 600),
    },
    {
      caption: "A Lorenz curve asks: if we line drivers up from safest-looking to riskiest-looking, how fast do the real claims pile up?",
      more: {
        title: "The Lorenz curve, in four steps",
        text: [
          "1. Sort the cells by what the model predicts, lowest frequency first. 2. Walk along them, adding up each cell's share of the exposure and its share of the actual claims. 3. Plot each running pair as a point and join them. 4. Measure the area under the curve and turn it into a Gini.",
          "If the model sorted no better than chance, claims would pile up as fast as exposure and the curve would follow the diagonal. A model that sorts well puts few claims in its safest-looking cells, so the curve sags below the diagonal.",
        ],
      },
      run: (ctx) => ctx.wait(600),
    },
  ],
};

/* --------------------------------------------------------- decision 1 */

const lab4d1State = { group: null, done: null };
const lab4d1Ranks = ["1st", "2nd", "3rd", "4th"];

function lab4d1Setup(ctx) {
  lab4d1State.group = ctx.el("g", {});
  sceneText(ctx, ctx.root, "Lowest predicted frequency first", 360, 110, { anchor: "middle", cls: "scene-small" });
  lab4d1State.done = ctx.el("g", {});
  lab4Sorted.forEach((c, i) => {
    sceneText(ctx, lab4d1State.done, `${lab4d1Ranks[i]}: ${c.name} · ${lab4F4(c.pred)}`, 150, 190 + i * 100, { size: 30, tone: "model" });
  });
  lab4d1State.done.style.opacity = "0";
}

export const lab4Decision1 = {
  id: "lab4-d1",
  title: "Sort the cells",
  kind: "decision",
  setup: lab4d1Setup,
  beats: [
    {
      caption: "Your turn. Drag each cell into its place in the line-up, from the lowest predicted frequency to the highest.",
      run: async (ctx) => {
        const targets = lab4Sorted.map((c, i) => ({ id: c.id, label: lab4d1Ranks[i], colour: "var(--tone-model)", x: 110, y: 140 + i * 100, width: 500, height: 76 }));
        const items = lab4s1Mixed.map((c, j) => ({ id: c.id, label: `${c.name} · ${lab4F4(c.pred)}`, x: 1150, y: 178 + j * 100, width: 360, height: 62 }));
        const pairs = Object.fromEntries(lab4Sorted.map((c) => [c.id, c.id]));
        await ctx.ask({
          type: "drag", root: lab4d1State.group, items, targets, pairs, answer: pairs,
          hintFor: (id) => {
            const c = lab4Sorted.find((x) => x.id === id);
            const below = lab4Sorted.filter((x) => x.pred < c.pred).length;
            return `${c.name} predicts ${lab4F4(c.pred)}. ${below === 0 ? "No cell predicts less" : `${below} cell${below > 1 ? "s predict" : " predicts"} less`}, so it goes ${lab4d1Ranks[below]}.`;
          },
        });
      },
    },
    {
      caption: `Sorted: ${lab4Sorted.map((c) => lab4F4(c.pred)).join(", ")}. The order comes from the model's predictions, never from the claims that happened.`,
      more: "Sorting by actual claims would flatter any model: it would put every cell where hindsight says it belongs. The Lorenz curve tests the model's own ranking, so the order must come from its predictions. The heights, later, use the claims that actually happened.",
      run: async (ctx) => {
        lab4d1State.group.replaceChildren();
        await sceneFadeIn(ctx, lab4d1State.done, 500);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 2 */

const lab4d2State = { table: null, ax: null, curve: null, group: null };
const lab4d2Own = { exposure_share: lab4R(lab4Sorted[1].exposure / lab4Raw.total.exposure, 4), claims_share: lab4R(lab4Sorted[1].claims / lab4Raw.total.claims, 4) };
const lab4d2Options = [
  { id: "own", label: lab4Pt(lab4d2Own), x: 230, y: 600, width: 360, height: 80 },
  { id: "right", label: lab4Pt(lab4Pts[2]), x: 620, y: 600, width: 360, height: 80 },
  { id: "swap", label: `(${lab4F4(lab4Pts[2].claims_share)}, ${lab4F4(lab4Pts[2].exposure_share)})`, x: 1010, y: 600, width: 360, height: 80 },
];
const lab4d2Hints = {
  own: `Those are the second cell's own shares. The curve uses running totals: add them to the first cell's ${lab4Pt(lab4Pts[1])}.`,
  swap: "Exposure goes across, claims go up. That point has them swapped.",
};

function lab4d2Setup(ctx) {
  const tot = lab4Raw.total;
  lab4d2State.table = motorTable(ctx, ctx.root, {
    x: 50, y: 120, widths: [250, 150, 120, 180, 170], rowHeight: 70, size: 26,
    header: ["Cell", "Exposure", "Claims", "Running exp.", "Running cl."],
    rows: lab4Sorted.map((c, i) => [c.name, motorNum(c.exposure), String(c.claims), i === 0 ? lab4F4(lab4Pts[1].exposure_share) : "", i === 0 ? lab4F4(lab4Pts[1].claims_share) : ""]),
    tones: [null, "exposure", "claims", "exposure", "claims"],
  });
  sceneText(ctx, ctx.root, `Book: ${motorNum(tot.exposure)} car-years, ${tot.claims} claims`, 50, 480, { cls: "scene-small" });
  lab4d2State.ax = lab4Chart(ctx, 1010, 520, 400);
  lab4d2State.curve = lab4Curve(ctx, lab4d2State.ax, 1);
  lab4d2State.group = ctx.el("g", {});
}

function lab4d2Fill(n) {
  for (let i = 1; i < n; i += 1) {
    lab4d2State.table.cells[i + 1][3].textContent = lab4F4(lab4Pts[i + 1].exposure_share);
    lab4d2State.table.cells[i + 1][4].textContent = lab4F4(lab4Pts[i + 1].claims_share);
  }
}

export const lab4Decision2 = {
  id: "lab4-d2",
  title: "Running shares",
  kind: "decision",
  setup: lab4d2Setup,
  beats: [
    {
      caption: `The first cell holds ${motorNum(lab4Sorted[0].exposure)} ÷ ${motorNum(lab4Raw.total.exposure)} = ${lab4F4(lab4Pts[1].exposure_share)} of the exposure and ${lab4Sorted[0].claims} ÷ ${lab4Raw.total.claims} = ${lab4F4(lab4Pts[1].claims_share)} of the claims: the first point.`,
      run: (ctx) => ctx.wait(500),
    },
    {
      caption: "Your call. Where does the second point go, once older drivers in sports cars are added?",
      run: (ctx) => lab4Choose(ctx, lab4d2State.group, { prompt: "The second point", options: lab4d2Options, answer: "right", hints: lab4d2Hints }),
    },
    {
      caption: `(${motorNum(lab4Sorted[0].exposure)} + ${lab4Sorted[1].exposure}) ÷ ${motorNum(lab4Raw.total.exposure)} = ${lab4F4(lab4Pts[2].exposure_share)} across; (${lab4Sorted[0].claims} + ${lab4Sorted[1].claims}) ÷ ${lab4Raw.total.claims} = ${lab4F4(lab4Pts[2].claims_share)} up. The last two cells finish at (1, 1).`,
      more: {
        title: "All the running shares",
        text: lab4Sorted.map((c, i) => `After ${c.name.toLowerCase()}: exposure ${motorNum(lab4Sorted.slice(0, i + 1).reduce((s, x) => s + x.exposure, 0))} ÷ ${motorNum(lab4Raw.total.exposure)} = ${lab4F4(lab4Pts[i + 1].exposure_share)}, claims ${lab4Sorted.slice(0, i + 1).reduce((s, x) => s + x.claims, 0)} ÷ ${lab4Raw.total.claims} = ${lab4F4(lab4Pts[i + 1].claims_share)}.`).concat([
          "The curve starts at (0, 0), with nobody counted yet, and always ends at (1, 1), with everybody counted.",
        ]),
      },
      run: async (ctx) => {
        lab4d2State.group.replaceChildren();
        lab4d2Fill(4);
        lab4d2State.curve.remove();
        lab4d2State.curve = lab4Curve(ctx, lab4d2State.ax, 4);
        await sceneFadeIn(ctx, lab4d2State.curve, 600);
      },
    },
  ],
};

/* --------------------------------------------------------- decision 3 */

const lab4d3State = { ax: null, strips: [], sums: [], group: null, gini: null };
const lab4d3Options = [
  { id: "less", label: motorDec(lab4R(1 - lab4Area, 4), 3), x: 700, y: 560, width: 250, height: 80 },
  { id: "half", label: motorDec(lab4R(0.5 - lab4Area, 4), 3), x: 980, y: 560, width: 250, height: 80 },
  { id: "right", label: motorDec(lab4Gini, 3), x: 1260, y: 560, width: 250, height: 80 },
];
const lab4d3Hints = {
  less: "1 − area measures the space above the curve, including the half above the diagonal. Gini = 1 − 2 × area.",
  half: "0.5 − area is the gap between diagonal and curve, but the Gini compares it with the 0.5 under the diagonal: Gini = 1 − 2 × area.",
};

function lab4d3Setup(ctx) {
  const ax = lab4Chart(ctx, 160, 540, 430);
  lab4d3State.ax = ax;
  lab4d3State.strips = lab4Strips.map((s, i) => {
    const a = lab4Pts[i];
    const b = lab4Pts[i + 1];
    const poly = ctx.el("polygon", { points: `${ax.sx(a.exposure_share)},${ax.sy(0)} ${ax.sx(a.exposure_share)},${ax.sy(a.claims_share)} ${ax.sx(b.exposure_share)},${ax.sy(b.claims_share)} ${ax.sx(b.exposure_share)},${ax.sy(0)}`, style: `fill: var(--tone-${i % 2 ? "sky" : "model"}); fill-opacity: 0.45; stroke: rgba(251,241,220,0.5); stroke-width: 2` });
    poly.style.opacity = "0";
    return poly;
  });
  lab4Curve(ctx, ax, 4);
  lab4d3State.sums = lab4Strips.map((s, i) => sceneText(ctx, ctx.root, `Strip ${i + 1}: ${lab4F4(s.width)} × (${lab4F4(s.left)} + ${lab4F4(s.right)}) ÷ 2 = ${lab4F4(s.area)}`, 740, 150 + i * 62, { size: 28 }));
  lab4d3State.sums.push(sceneText(ctx, ctx.root, `Area = ${lab4Strips.map((s) => lab4F4(s.area)).join(" + ")} = ${lab4F4(lab4Area)}`, 740, 150 + 4 * 62 + 10, { size: 28, tone: "prompt" }));
  lab4d3State.sums.forEach((t) => { t.style.opacity = "0"; });
  lab4d3State.gini = sceneText(ctx, ctx.root, `Gini = 1 − 2 × ${lab4F4(lab4Area)} = ${motorDec(lab4Gini, 3)}`, 740, 480, { size: 40, tone: "right" });
  lab4d3State.gini.style.opacity = "0";
  lab4d3State.group = ctx.el("g", {});
}

export const lab4Decision3 = {
  id: "lab4-d3",
  title: "Area and Gini",
  kind: "decision",
  setup: lab4d3Setup,
  beats: [
    {
      caption: "Under each straight piece is a trapezium: width times the average of its two heights. Add the four strips.",
      more: {
        title: "The trapezium rule",
        text: lab4Strips.map((s, i) => `Strip ${i + 1}: width ${lab4F4(s.width)}, heights ${lab4F4(s.left)} and ${lab4F4(s.right)}; area ${lab4F4(s.width)} × (${lab4F4(s.left)} + ${lab4F4(s.right)}) ÷ 2 = ${lab4F4(s.area)}.`).concat([
          `Total area under the curve: ${lab4F4(lab4Area)}. Under the diagonal it would be 0.5, half the square.`,
        ]),
      },
      run: async (ctx) => {
        for (let i = 0; i < 4; i += 1) {
          await ctx.animate(lab4d3State.strips[i], [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
          lab4d3State.strips[i].style.opacity = "1";
          await sceneFadeIn(ctx, lab4d3State.sums[i], 250);
        }
        await sceneFadeIn(ctx, lab4d3State.sums[4], 300);
      },
    },
    {
      caption: `Your call. The area under the curve is ${lab4F4(lab4Area)}. What is the Gini?`,
      run: (ctx) => lab4Choose(ctx, lab4d3State.group, { prompt: "The Gini", options: lab4d3Options, answer: "right", hints: lab4d3Hints }),
    },
    {
      caption: `Gini = 1 − 2 × ${lab4F4(lab4Area)} = ${motorDec(lab4Gini, 3)}. Zero means no sorting at all; the higher, the sharper the model sorts risks.`,
      more: {
        title: "Why 1 − 2 × area",
        text: [
          `The Gini is the gap between the diagonal and the curve, as a share of the whole triangle under the diagonal. Gap = 0.5 − ${lab4F4(lab4Area)} = ${lab4F4(0.5 - lab4Area)}. Divided by 0.5: ${lab4F4(0.5 - lab4Area)} ÷ 0.5 = ${motorDec(lab4Gini, 3)}, which is the same as 1 − 2 × ${lab4F4(lab4Area)}.`,
          "Four cells sort only coarsely, so this Gini is small. A model with many factors sorts drivers more finely and usually scores higher. Compare Ginis only on the same data.",
        ],
      },
      run: async (ctx) => {
        lab4d3State.group.replaceChildren();
        await sceneFadeIn(ctx, lab4d3State.gini, 500);
      },
    },
  ],
};
