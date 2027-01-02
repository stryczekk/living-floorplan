// The drawing order of devices that lie on each other (an oven on a microwave on a motion sensor).
// The generator draws the list in two layers: TVs and A/Cs under the lamps, every other device over them,
// so a device only changes places within its own layer.

const layer = (d) => (d.type === "tv" || d.type === "climate_unit" ? 0 : 1);
const MARK = 8; // half the size of a device drawn as a mark (a sensor, a badge)
const box = (d) => d.hit || (d.at ? [d.at[0] - MARK, d.at[1] - MARK, 2 * MARK, 2 * MARK] : null);
const overlap = (a, b) => !!a && !!b && a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const inside = (h, p) => !!h && p[0] >= h[0] && p[0] <= h[0] + h[2] && p[1] >= h[1] && p[1] <= h[1] + h[3];
// drawn as a body that hides what lies under it (a hood is only an outline over the cooktop)
const solid = (d) => !!d.hit && d.kind !== "hood" && (["tv", "climate_unit", "appliance"].includes(d.type) || (d.type === "icon" && !!d.kind));

// The devices of its layer that share a place with device i: {below, above}, list indices in drawing order.
export function stackOf(m, i) {
  const list = m.devices || [], d = list[i], out = { below: [], above: [] };
  if (!d) return out;
  list.forEach((o, j) => { if (j !== i && layer(o) === layer(d) && overlap(box(d), box(o))) out[j < i ? "below" : "above"].push(j); });
  return out;
}

// Move device i: "up" / "down" past the next device it lies on or under, "front" / "back" past all of them.
// Returns its new index.
export function reorderDevice(m, i, how) {
  const { below, above } = stackOf(m, i);
  const to = { up: above[0], front: above[above.length - 1], down: below[below.length - 1], back: below[0] }[how];
  if (to === undefined) return i;
  const [d] = m.devices.splice(i, 1);
  m.devices.splice(to, 0, d);
  return to;
}

// The device seen at p, by its outline: the one drawn last. `over`: only bodies drawn over device `over`.
export function topDeviceAt(m, p, over = null) {
  const list = m.devices || [];
  const rank = (i) => layer(list[i]) * list.length + i;
  let best = null;
  list.forEach((d, i) => {
    if (!inside(d.hit, p) || (over !== null && (!solid(d) || rank(i) <= rank(over)))) return;
    if (best === null || rank(i) > rank(best)) best = i;
  });
  return best;
}
