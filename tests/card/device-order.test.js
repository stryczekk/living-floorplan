import test from "node:test";
import assert from "node:assert/strict";
import { stackOf, reorderDevice, topDeviceAt } from "../../editor/device-order.js";

// an oven, a microwave and a motion sensor in one place, a TV under them, a fridge elsewhere
const house = () => ({ devices: [
  { id: "oven", type: "appliance", kind: "oven", hit: [100, 100, 60, 60] },
  { id: "tv", type: "tv", hit: [90, 120, 120, 10] },
  { id: "fridge", type: "appliance", kind: "fridge", hit: [400, 100, 60, 60] },
  { id: "microwave", type: "appliance", kind: "microwave", hit: [105, 105, 50, 40] },
  { id: "motion", type: "motion", at: [130, 130] },
] });
const ids = (m) => m.devices.map((d) => d.id).join(" ");
const at = (m, id) => m.devices.findIndex((d) => d.id === id);

test("order: only devices in the same place and the same layer count", () => {
  const m = house();
  assert.deepEqual(stackOf(m, 0), { below: [], above: [3, 4] });
  assert.deepEqual(stackOf(m, 1), { below: [], above: [] });
  assert.deepEqual(stackOf(m, 2), { below: [], above: [] });
});

test("order: a step goes past the next device it overlaps, front and back past all", () => {
  const m = house();
  assert.equal(reorderDevice(m, at(m, "oven"), "up"), 3);
  assert.equal(ids(m), "tv fridge microwave oven motion");
  reorderDevice(m, at(m, "oven"), "front");
  assert.equal(ids(m), "tv fridge microwave motion oven");
  reorderDevice(m, at(m, "motion"), "down");
  assert.equal(ids(m), "tv fridge motion microwave oven");
  reorderDevice(m, at(m, "oven"), "back");
  assert.equal(ids(m), "tv fridge oven motion microwave");
  assert.equal(reorderDevice(m, at(m, "oven"), "down"), at(m, "oven"));
  assert.equal(reorderDevice(m, at(m, "fridge"), "front"), at(m, "fridge"));
});

test("order: the device on top is found, whatever the list says about the TV's layer", () => {
  const m = house();
  assert.equal(topDeviceAt(m, [130, 125]), at(m, "microwave"));
  assert.equal(topDeviceAt(m, [95, 125]), at(m, "tv"));
  assert.equal(topDeviceAt(m, [130, 155]), at(m, "oven"));
  assert.equal(topDeviceAt(m, [300, 300]), null);
  // over the sensor: nothing until a body is drawn on it
  assert.equal(topDeviceAt(m, [130, 130], at(m, "motion")), null);
  reorderDevice(m, at(m, "oven"), "front");
  assert.equal(topDeviceAt(m, [130, 130], at(m, "motion")), at(m, "oven"));
});

test("order: a hood is an outline - what lies under it stays within reach", () => {
  const m = { devices: [{ id: "c", type: "appliance", kind: "cooktop", hit: [0, 0, 60, 52] }, { id: "h", type: "appliance", kind: "hood", hit: [0, 0, 60, 50] }] };
  assert.equal(topDeviceAt(m, [30, 25], 0), null);
});
