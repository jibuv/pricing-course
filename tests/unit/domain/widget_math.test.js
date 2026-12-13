/**
 * widget_math.test.js — position to value and back, snapping and stepping
 * through stops, and the dial's angle mappings.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  widgetClamp, widgetQuantize, widgetStopValues, widgetPositionToValue, widgetValueToPosition,
  widgetSnapToStop, widgetNeighbourStop, widgetPointBearing, widgetAngleToValue,
  widgetValueToAngle, widgetDialPoint, widgetNearestStopByX,
} from "../../../src/domain/widget_math.js";

test("clamp keeps a number inside its range", () => {
  assert.equal(widgetClamp(5, 0, 10), 5);
  assert.equal(widgetClamp(-1, 0, 10), 0);
  assert.equal(widgetClamp(11, 0, 10), 10);
});

test("quantize rounds to a step counted from min and stays in range", () => {
  assert.equal(widgetQuantize(3.4, 0, 10, 1), 3);
  assert.equal(widgetQuantize(3.6, 0, 10, 1), 4);
  assert.equal(widgetQuantize(2.24, 2, 6, 0.1), 2.2);
  assert.equal(widgetQuantize(2.25, 2, 6, 0.1), 2.3);
  assert.equal(widgetQuantize(99, 0, 10, 1), 10);
  assert.equal(widgetQuantize(-99, 0, 10, 1), 0);
  assert.equal(widgetQuantize(3.14159, 0, 10), 3.14159, "no step leaves the value continuous");
});

test("stop values are read from numbers or objects, sorted and deduplicated", () => {
  assert.deepEqual(widgetStopValues([100, 10, { value: 50, label: "half" }, 10]), [10, 50, 100]);
  assert.deepEqual(widgetStopValues([]), []);
  assert.deepEqual(widgetStopValues(undefined), []);
});

test("position to value maps the track onto the range and clamps outside it", () => {
  assert.equal(widgetPositionToValue(200, 200, 1000, 0, 8), 0);
  assert.equal(widgetPositionToValue(1000, 200, 1000, 0, 8), 8);
  assert.equal(widgetPositionToValue(600, 200, 1000, 0, 8), 4);
  assert.equal(widgetPositionToValue(0, 200, 1000, 0, 8), 0);
  assert.equal(widgetPositionToValue(5000, 200, 1000, 0, 8), 8);
  assert.equal(widgetPositionToValue(500, 200, 1000, 10, 20), 13.75);
  assert.equal(widgetPositionToValue(500, 200, 200, 3, 9), 3, "a track of no length reads its minimum");
});

test("value to position is the inverse of position to value", () => {
  assert.equal(widgetValueToPosition(4, 200, 1000, 0, 8), 600);
  assert.equal(widgetValueToPosition(-3, 200, 1000, 0, 8), 200);
  assert.equal(widgetValueToPosition(5, 200, 200, 3, 9), 200);
  for (const value of [0, 1.5, 4, 8]) {
    assert.equal(widgetPositionToValue(widgetValueToPosition(value, 200, 1000, 0, 8), 200, 1000, 0, 8), value);
  }
});

test("snap to stop picks the nearest stop value", () => {
  const stops = [{ value: 10 }, { value: 1000 }, { value: 100000 }];
  assert.equal(widgetSnapToStop(9, stops), 10);
  assert.equal(widgetSnapToStop(600, stops), 1000);
  assert.equal(widgetSnapToStop(90000, stops), 100000);
  assert.equal(widgetSnapToStop(505, [10, 1000]), 10, "a tie goes to the earlier stop");
  assert.equal(widgetSnapToStop(5, []), null);
});

test("neighbour stop steps one stop in the direction given", () => {
  const stops = [10, 1000, 100000];
  assert.equal(widgetNeighbourStop(10, stops, 1), 1000);
  assert.equal(widgetNeighbourStop(1000, stops, -1), 10);
  assert.equal(widgetNeighbourStop(100000, stops, 1), 100000, "the last stop has nothing after it");
  assert.equal(widgetNeighbourStop(10, stops, -1), 10);
  assert.equal(widgetNeighbourStop(500, stops, 1), 1000, "between stops, the first one ahead");
  assert.equal(widgetNeighbourStop(500, stops, -1), 10);
  assert.equal(widgetNeighbourStop(7, [], 1), 7);
});

test("bearings run clockwise from twelve o'clock", () => {
  assert.equal(widgetPointBearing(0, -10), 0);
  assert.equal(widgetPointBearing(10, 0), 90);
  assert.equal(widgetPointBearing(0, 10), 180);
  assert.equal(widgetPointBearing(-10, 0), 270);
});

test("the dial sweeps 270 degrees from the lower left to the lower right", () => {
  assert.equal(widgetAngleToValue(225, 0, 100), 0);
  assert.equal(widgetAngleToValue(0, 0, 100), 50);
  assert.equal(widgetAngleToValue(135, 0, 100), 100);
  assert.ok(Math.abs(widgetAngleToValue(315, 0, 100) - 100 / 3) < 1e-9, "90 degrees into the sweep is a third");
  assert.equal(widgetAngleToValue(180, 0, 100), 100, "the gap at the bottom goes to the nearer end");
  assert.equal(widgetAngleToValue(200, 0, 100), 0);
  assert.equal(widgetAngleToValue(225 + 360, 0, 100), 0);
});

test("value to angle and back agree across the sweep", () => {
  assert.equal(widgetValueToAngle(0, 0, 8), 225);
  assert.equal(widgetValueToAngle(4, 0, 8), 0);
  assert.equal(widgetValueToAngle(8, 0, 8), 135);
  assert.equal(widgetValueToAngle(4, 4, 4), 225);
  for (const value of [0, 2, 4, 6, 8]) {
    assert.equal(Math.round(widgetAngleToValue(widgetValueToAngle(value, 0, 8), 0, 8)), value);
  }
});

test("a point on the dial sits where its bearing says", () => {
  const top = widgetDialPoint(100, 100, 50, 0);
  assert.equal(Math.round(top.x), 100);
  assert.equal(Math.round(top.y), 50);
  const right = widgetDialPoint(100, 100, 50, 90);
  assert.equal(Math.round(right.x), 150);
  assert.equal(Math.round(right.y), 100);
});

test("the nearest stop by position", () => {
  const stops = [{ id: "a", x: 100 }, { id: "b", x: 400 }, { id: "c", x: 900 }];
  assert.equal(widgetNearestStopByX(380, stops).id, "b");
  assert.equal(widgetNearestStopByX(0, stops).id, "a");
  assert.equal(widgetNearestStopByX(2000, stops).id, "c");
  assert.equal(widgetNearestStopByX(250, stops).id, "a", "a tie goes to the earlier stop");
  assert.equal(widgetNearestStopByX(10, []), null);
});
