// Dimming: a finger held on a dimmable light opens a slider, moved without letting go it dims.

const NO_LEVEL = new Set(["onoff", "unknown"]);

// A light whose brightness Home Assistant can set (now: not while it is unavailable).
export function dimmable(s) {
  if (!s || !String(s.entity_id || "").startsWith("light.") || (s.state !== "on" && s.state !== "off")) return false;
  const modes = s.attributes && s.attributes.supported_color_modes;
  return Array.isArray(modes) ? modes.some((m) => !NO_LEVEL.has(m)) : typeof (s.attributes || {}).brightness === "number";
}

// 0..100: off is 0, a lit lamp at least 1.
export function levelPercent(s) {
  if (!s || s.state !== "on") return 0;
  const b = s.attributes && s.attributes.brightness;
  return typeof b === "number" ? Math.max(1, Math.min(100, Math.round((b / 255) * 100))) : 100;
}

// Where the slider's track starts, always as wide: its knob under the finger at x, and near an edge as close
// to it as the track inside min..max allows.
export function dimTrack(x, level, width, min, max) {
  return Math.max(min, Math.min(x - (level / 100) * width, max - width));
}

// How far a finger goes to an end of the track, `share` px of it left to go: as far as the knob, less when
// the card's edge is closer (the knob then goes faster), never so little that it cannot be aimed.
export function dragReach(share, edgeRoom, dead) {
  return Math.min(share >= 3 * dead ? share : dead + share, Math.max(edgeRoom, dead + 4));
}

// Where a drag of dx px takes a level, 0 being `left` px away and 100 `right` px. The first `dead` px do
// nothing (a finger is never still) and are not jumped over after: the knob catches up on the way.
export function dragPercent(from, dx, left, right, dead = 0) {
  const go = Math.max(0, Math.abs(dx) - dead);
  const v = dx < 0 ? from - (go / Math.max(1, left - dead)) * from : from + (go / Math.max(1, right - dead)) * (100 - from);
  return Math.max(0, Math.min(100, Math.round(v)));
}

// Dimmed down to 0: the lamp itself remembers the last few percent it passed, the card the brightness it had
// before. That one it gets back with the next tap - unless something else has switched it since (`memo.at`: ms).
export function levelBack(memo, s, slack = 15000) {
  return memo && s && s.state === "off" && !(Date.parse(s.last_changed) > memo.at + slack) ? memo.brightness : null;
}
