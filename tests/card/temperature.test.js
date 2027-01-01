import test from "node:test";
import assert from "node:assert/strict";
import { SCALES, colorAt, liveValues, mapLayers, scaleFor } from "../../card/maps.js";
import { activeAlerts } from "../../card/alerts.js";
import { convertTemperature } from "../../card/temperature.js";

const reading = (v, unit) => ({ state: String(v), attributes: { unit_of_measurement: unit } });
const room = [{ id: "r", name: "R", points: [[0, 0], [100, 0], [100, 100], [0, 100]], at: [50, 50] }];
const fillOf = (v, unit) => mapLayers(room, { r: v }, "temperature", { format: String, unit }).fill.match(/fill="(#\w+)"/)[1];

test("temperature map: the same warmth has the same colour in °F and °C", () => {
  for (const c of [15, 17, 19, 20.5, 21.7, 23, 25, 30]) assert.equal(fillOf(c * 1.8 + 32, "°F"), fillOf(c, "°C"), c + " °C");
  assert.equal(fillOf(68.9, "°F"), "#43a047", "a comfortable room is green, not red");
  assert.deepEqual(scaleFor("temperature", 0, "°F").map((s) => Math.round(s[0] * 10) / 10), [62.6, 68.9, 73.4, 77.9]);
  assert.deepEqual(scaleFor("temperature", 0), SCALES.temperature, "no unit: Celsius, as before");
  assert.deepEqual(scaleFor("humidity", 0, "°F"), SCALES.humidity);
});

test("temperature map: a sensor in the other unit is converted before the average", () => {
  const src = { r: { temperature: ["sensor.a", "sensor.b"], humidity: ["sensor.h"] } };
  const states = { "sensor.a": reading(68, "°F"), "sensor.b": reading(22, "°C"), "sensor.h": reading(40, "%") };
  assert.ok(Math.abs(liveValues("temperature", src, states, "°C").r - 21) < 1e-9);
  assert.ok(Math.abs(liveValues("temperature", src, states, "°F").r - 69.8) < 1e-9);
  assert.equal(liveValues("humidity", src, states, "°F").r, 40);
  assert.equal(convertTemperature(20, "", "°F"), 20, "a sensor without a unit is left alone");
});

test("open window in the cold: the default limit follows the sensor's unit, a given one is kept", () => {
  const model = { windows: [{ contacts: ["binary_sensor.w"], a: [0, 0], b: [10, 0] }] };
  const n = (t, unit, below = null) => activeAlerts(model, { "sensor.out": reading(t, unit), "binary_sensor.w": { state: "on", attributes: {} } },
    { roomAt: () => "r", cold: { outside: "sensor.out", below } }).length;
  assert.deepEqual([n(50, "°F"), n(60, "°F"), n(10, "°C"), n(15, "°C")], [1, 0, 1, 0]);
  assert.deepEqual([n(50, "°F", 40), n(35, "°F", 40)], [0, 1]);
});
