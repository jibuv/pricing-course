/**
 * widget_math.js — the value mappings the slider, dial and marker widgets use.
 *
 * Pure: positions in stage units in, values out. Stops may be plain numbers
 * or `{ value, label }` objects; a stop list is always read in ascending order.
 */

/** The dial's sweep, in degrees, from its start at the lower left. */
export const widgetDialSweepDeg = 270;
/** Bearing of the dial's minimum, clockwise from twelve o'clock. */
export const widgetDialStartDeg = 225;

/**
 * Keep a number inside a range.
 *
 * @param {number} value Any number.
 * @param {number} min Lower bound.
 * @param {number} max Upper bound.
 * @returns {number} The clamped number.
 */
export function widgetClamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Round to a step counted from `min`, then keep inside the range. Six decimal
 * places are kept so a step of 0.1 does not drift.
 *
 * @param {number} value Any number.
 * @param {number} min Lower bound and origin of the steps.
 * @param {number} max Upper bound.
 * @param {number} [step] Step size; omitted or 0 leaves the value continuous.
 * @returns {number} The value on a step, inside the range.
 */
export function widgetQuantize(value, min, max, step) {
  const stepped = step > 0 ? min + Math.round((value - min) / step) * step : value;
  return Number(widgetClamp(stepped, min, max).toFixed(6));
}

/**
 * The values of a stop list, ascending, without duplicates.
 *
 * @param {Array<number|{value: number}>} stops Stops as numbers or objects.
 * @returns {number[]} The values.
 */
export function widgetStopValues(stops) {
  const values = (stops || []).map((stop) => (typeof stop === "number" ? stop : stop.value));
  return [...new Set(values.filter((value) => Number.isFinite(value)))].sort((a, b) => a - b);
}

/**
 * Where a position along a track falls in the value range.
 *
 * @param {number} pos Position in stage units.
 * @param {number} from Track position of `min`.
 * @param {number} to Track position of `max`.
 * @param {number} min Lower value.
 * @param {number} max Upper value.
 * @returns {number} The value, clamped; `min` for a track of zero length.
 */
export function widgetPositionToValue(pos, from, to, min, max) {
  if (to === from) return min;
  const fraction = widgetClamp((pos - from) / (to - from), 0, 1);
  return min + fraction * (max - min);
}

/**
 * Where a value sits along a track.
 *
 * @param {number} value The value.
 * @param {number} from Track position of `min`.
 * @param {number} to Track position of `max`.
 * @param {number} min Lower value.
 * @param {number} max Upper value.
 * @returns {number} The position in stage units.
 */
export function widgetValueToPosition(value, from, to, min, max) {
  if (max === min) return from;
  return from + ((widgetClamp(value, min, max) - min) / (max - min)) * (to - from);
}

/**
 * The stop nearest a value.
 *
 * @param {number} value The value.
 * @param {Array<number|{value: number}>} stops The stops.
 * @returns {number|null} The nearest stop value, or null with no stops.
 */
export function widgetSnapToStop(value, stops) {
  const values = widgetStopValues(stops);
  if (!values.length) return null;
  return values.reduce((best, candidate) =>
    Math.abs(candidate - value) < Math.abs(best - value) ? candidate : best);
}

/**
 * The stop one place along from a value, in the direction given. A value
 * between stops moves to the first stop in that direction.
 *
 * @param {number} value Current value.
 * @param {Array<number|{value: number}>} stops The stops.
 * @param {number} direction +1 or -1.
 * @returns {number} The stop reached; the current value at the ends.
 */
export function widgetNeighbourStop(value, stops, direction) {
  const values = widgetStopValues(stops);
  if (!values.length) return value;
  if (direction > 0) return values.find((stop) => stop > value) ?? values[values.length - 1];
  return [...values].reverse().find((stop) => stop < value) ?? values[0];
}

/**
 * Bearing of a point around a centre, clockwise from twelve o'clock.
 *
 * @param {number} dx Point x minus centre x.
 * @param {number} dy Point y minus centre y (screen y grows downwards).
 * @returns {number} Degrees from 0 to 360.
 */
export function widgetPointBearing(dx, dy) {
  const degrees = Math.atan2(dx, -dy) * 180 / Math.PI;
  return (degrees + 360) % 360;
}

/**
 * Where a bearing on the dial's 270-degree sweep falls in the value range.
 * The 90-degree gap at the bottom goes to the nearer end; dead centre goes to the maximum.
 *
 * @param {number} bearing Degrees clockwise from twelve o'clock.
 * @param {number} min Lower value.
 * @param {number} max Upper value.
 * @returns {number} The value.
 */
export function widgetAngleToValue(bearing, min, max) {
  const normalised = ((bearing % 360) + 360) % 360;
  const offset = (normalised - widgetDialStartDeg + 360) % 360;
  const fraction = offset <= widgetDialSweepDeg ? offset / widgetDialSweepDeg
    : (offset - widgetDialSweepDeg <= (360 - widgetDialSweepDeg) / 2 ? 1 : 0);
  return min + fraction * (max - min);
}

/**
 * The bearing of a value on the dial's sweep.
 *
 * @param {number} value The value.
 * @param {number} min Lower value.
 * @param {number} max Upper value.
 * @returns {number} Degrees clockwise from twelve o'clock.
 */
export function widgetValueToAngle(value, min, max) {
  const fraction = max === min ? 0 : (widgetClamp(value, min, max) - min) / (max - min);
  return (widgetDialStartDeg + fraction * widgetDialSweepDeg) % 360;
}

/**
 * A point on a circle at a bearing clockwise from twelve o'clock.
 *
 * @param {number} cx Centre x.
 * @param {number} cy Centre y.
 * @param {number} radius Distance from the centre.
 * @param {number} bearing Degrees.
 * @returns {{x: number, y: number}} The point in stage units.
 */
export function widgetDialPoint(cx, cy, radius, bearing) {
  const radians = bearing * Math.PI / 180;
  return { x: cx + radius * Math.sin(radians), y: cy - radius * Math.cos(radians) };
}

/**
 * The stop whose position is nearest a point on a track.
 *
 * @param {number} x Position in stage units.
 * @param {Array<{id: string, x: number}>} stops Stops with positions.
 * @returns {Object|null} The nearest stop, or null with no stops.
 */
export function widgetNearestStopByX(x, stops) {
  if (!stops || !stops.length) return null;
  return stops.reduce((best, candidate) =>
    Math.abs(candidate.x - x) < Math.abs(best.x - x) ? candidate : best);
}
