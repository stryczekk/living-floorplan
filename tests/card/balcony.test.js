// Three walls drawn against the house wall close a balcony (the forum, 2.01.2027).
import test from "node:test";
import assert from "node:assert/strict";
import { faceAt } from "../../generator/rooms.js";

const TYPES = { house: { thickness: 36 }, rail: { thickness: 20 } };
const plan = (walls) => ({ wall_types: TYPES, dividers: [], walls: walls.map(([type, ...c]) => ({ type, a: c.slice(0, 2), b: c.slice(2) })) });
const HOUSE = [["house", 0, 0, 500, 0], ["house", 500, 0, 500, 900], ["house", 500, 900, 0, 900], ["house", 0, 900, 0, 0]];
const area = (walls) => { const f = faceAt(plan(walls), [700, 400]); return f ? f.area / 1e4 : 0; };
const closed = (walls) => assert.ok(Math.abs(area(walls) - 16) < 1, `${area(walls)} m2`);

test("three walls to the house wall: to its centre, its face, through it", () => {
  for (const x of [500, 517, 470]) closed([...HOUSE, ["rail", x, 200, 900, 200], ["rail", 900, 200, 900, 600], ["rail", 900, 600, x, 600]]);
});

test("a wall a centimetre askew still touches", () => {
  closed([...HOUSE, ["rail", 511, 200, 897, 200], ["rail", 900, 198, 900, 599], ["rail", 903, 599, 501, 600]]);
  closed([...HOUSE, ["rail", 494, 200, 898, 196], ["rail", 900, 198, 900, 599], ["rail", 905, 599, 494, 600]]);
});

test("a house wall with a step between its two parts", () => {
  const stepped = [["house", 0, 0, 500, 0], ["house", 500, 0, 500, 250], ["house", 486, 250, 486, 900], ["house", 486, 900, 0, 900], ["house", 0, 900, 0, 0]];
  closed([...stepped, ["rail", 510, 200, 900, 200], ["rail", 900, 200, 900, 600], ["rail", 900, 600, 495, 600]]);
});

test("a real gap stays open", () => {
  assert.equal(area([...HOUSE, ["rail", 540, 200, 900, 200], ["rail", 900, 200, 900, 600], ["rail", 900, 600, 500, 600]]), 0);
});
