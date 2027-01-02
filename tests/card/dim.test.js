import test from "node:test";
import assert from "node:assert/strict";
import { dimmable, dimTrack, dragPercent, dragReach, levelBack, levelPercent } from "../../card/dim.js";

const light = (state, attributes = {}, entity_id = "light.a") => ({ entity_id, state, attributes });

test("dimmable: by the colour modes of a light", () => {
  assert.equal(dimmable(light("off", { supported_color_modes: ["brightness"] })), true);
  assert.equal(dimmable(light("on", { supported_color_modes: ["color_temp", "xy"] })), true);
  assert.equal(dimmable(light("on", { supported_color_modes: ["onoff"] })), false);
  assert.equal(dimmable(light("on", { supported_color_modes: ["unknown"] })), false);
  assert.equal(dimmable(light("on", { brightness: 90 })), true);
  assert.equal(dimmable(light("on")), false);
});

test("dimmable: never one that is away, nor anything but a light", () => {
  assert.equal(dimmable(light("unavailable", { supported_color_modes: ["brightness"] })), false);
  assert.equal(dimmable(light("on", { supported_color_modes: ["brightness"] }, "switch.a")), false);
  assert.equal(dimmable(light("on", { brightness: 90, supported_color_modes: ["brightness"] }, "camera.a")), false);
  assert.equal(dimmable(undefined), false);
});

test("the level of a lamp in percent", () => {
  assert.equal(levelPercent(light("off", { brightness: 200 })), 0);
  assert.equal(levelPercent(light("on", { brightness: 255 })), 100);
  assert.equal(levelPercent(light("on", { brightness: 1 })), 1);
  assert.equal(levelPercent(light("on", { brightness: null })), 100);
});

test("a drag: from the level it was, no jump, both ends reached at the ends of the track", () => {
  assert.equal(dragPercent(40, 0, 60, 90, 6), 40);
  assert.equal(dragPercent(40, 6, 60, 90, 6), 40);
  assert.equal(dragPercent(40, 8, 60, 90, 6), 41);
  assert.equal(dragPercent(40, 90, 60, 90, 6), 100);
  assert.equal(dragPercent(40, -60, 60, 90, 6), 0);
  assert.equal(dragPercent(40, 900, 60, 90, 6), 100);
  assert.equal(dragPercent(0, -50, 0, 150, 6), 0);
  assert.equal(dragPercent(100, 50, 150, 0, 6), 100);
});

test("the track: always as wide, the knob under the finger unless an edge is too close", () => {
  assert.equal(dimTrack(200, 40, 150, 30, 320), 140);
  assert.equal(dimTrack(100, 0, 150, 30, 320), 100);
  assert.equal(dimTrack(250, 0, 150, 30, 320), 170);
  assert.equal(dimTrack(40, 100, 150, 30, 320), 30);
});

test("anywhere in the card a finger reaches 0 and 100 without leaving it", () => {
  for (let x = 16; x <= 334; x++) for (const level of [0, 1, 30, 50, 97, 100]) {
    const f = level / 100, left = dragReach(f * 150, x - 6, 6), right = dragReach((1 - f) * 150, 344 - x, 6);
    assert.ok(left <= 150 && right <= 150);
    assert.equal(dragPercent(level, -Math.min(150, x - 6), left, right, 6), 0, `down ${x} ${level}`);
    assert.equal(dragPercent(level, Math.min(150, 344 - x), left, right, 6), 100, `up ${x} ${level}`);
  }
});

test("dimmed to 0: the next tap brings the brightness before it back, unless switched elsewhere since", () => {
  const at = Date.parse("2027-01-01T20:00:00Z"), memo = { brightness: 128, at };
  const off = (time, state = "off") => ({ state, last_changed: time });
  assert.equal(levelBack(memo, off("2027-01-01T19:59:59Z")), 128);
  assert.equal(levelBack(memo, off("2027-01-01T20:00:02Z")), 128);
  assert.equal(levelBack(memo, off("2027-01-01T21:00:00Z")), null);
  assert.equal(levelBack(memo, off("2027-01-01T20:00:00Z", "on")), null);
  assert.equal(levelBack(undefined, off("2027-01-01T20:00:00Z")), null);
});
