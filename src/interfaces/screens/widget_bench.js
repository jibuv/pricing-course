/**
 * widget_bench.js — the developer's bench at `#widgets`: one of each widget on
 * the episode 1 background, with its live value beside it. Not linked from
 * anywhere. Each widget is drawn into its own group on the stage, prints
 * `resolved: <value>` when its ask is answered, and is offered again after
 * 1.5 s so the bench can be tried repeatedly. Nothing here is saved.
 *
 * A widget that fails for any reason other than being left is reported to the
 * console: a bench that draws nothing must say why.
 */

import { svgEl, svgText } from "../stage/svg.js";
import { widgetAsk } from "../widgets/registry.js";
import { failureIsAbort, failureReport } from "../../application/failure.js";
import { benchInteractions } from "./widget_bench_specs.js";
import { benchReadoutCreate, benchResultText, benchRestartMs } from "./widget_bench_readout.js";

/**
 * Run one bench entry over and over until the bench is left.
 *
 * @param {Object} spec The bench entry: `{ type, label, make }`.
 * @param {Object} place Its group and readout, from `benchReadoutCreate`.
 * @param {Object} deps Widget deps: `{ svg, animate, env, hint, auto }`.
 * @returns {Promise<void>} Resolves when the bench is left, or the widget failed.
 */
async function benchRunForever(spec, place, deps) {
  const wait = (ms) => new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      deps.env.signal.removeEventListener("abort", left);
      resolve();
    }, ms);
    const left = () => {
      clearTimeout(timer);
      reject(Object.assign(new Error("the bench was left"), { name: "AbortError" }));
    };
    deps.env.signal.addEventListener("abort", left, { once: true });
  });

  while (!deps.env.signal.aborted) {
    place.clear();
    place.live("—");
    const interaction = spec.make(place.group);
    const shown = interaction.format || ((value) => String(value));
    interaction.onChange = (value) => place.live(shown(value));
    if (interaction.value !== undefined) place.live(shown(interaction.value));
    try {
      const result = await widgetAsk(interaction, deps);
      place.resolved(benchResultText(result));
    } catch (error) {
      if (failureIsAbort(error)) return;
      failureReport(error, `the ${spec.label} widget on the bench`);
      place.live(`error: ${error.message}`);
      return;
    }
    try {
      await wait(benchRestartMs);
    } catch (error) {
      return;
    }
  }
}

/**
 * Draw the bench and run every widget on it.
 *
 * @param {Object} options
 * @param {SVGGElement} options.layer The scene layer.
 * @param {Object} options.deps Widget deps: `{ svg, animate, env, hint, auto }`.
 * @returns {Promise<void>} Resolves when the bench is left.
 */
export async function widgetBenchRender(options) {
  const { layer, deps } = options;
  const root = svgEl("g", { class: "bench" }, layer);
  svgEl("rect", { x: 0, y: 0, width: 1600, height: 900, style: "fill:var(--colour-ink)" }, root);
  svgText("Widget bench", { class: "bench-heading", x: 80, y: 90 }, root);
  // Each widget's group is made on the stage here; `make()` is given it.
  const specs = benchInteractions();
  const running = specs.map((spec) => benchRunForever(spec, benchReadoutCreate(root, spec), deps));
  await Promise.all(running);
}
