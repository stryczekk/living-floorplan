// The house in a few numbers under the plan: lights on, covers open, windows and doors open, the temperature
// inside - over every floor. `summary: true` (all of them that the plan has) or a list of kinds.

import { windowRoom } from "./alerts.js";

export const SUMMARY_KINDS = ["lights", "covers", "openings", "climate"];
export function normalizeSummary(v) {
  if (v === true) return [...SUMMARY_KINDS];
  if (Array.isArray(v)) return SUMMARY_KINDS.filter((k) => v.includes(k));
  return null;
}

// Everything of the plan, once each: { kind: [{ ids, name?, room, floor, inside? }] }. A chandelier of two circuits is one light.
export function summaryItems(floors) {
  const out = { lights: [], covers: [], openings: [], climate: [] }, seen = new Set();
  const add = (kind, ids, item) => {
    ids = [...new Set(ids.filter((id) => typeof id === "string" && id))].filter((id) => !seen.has(kind + id));
    if (!ids.length) return;
    ids.forEach((id) => seen.add(kind + id));
    out[kind].push({ ids, ...item });
  };
  for (const { id: floor, lowered: L, roomAt } of floors) {
    const names = new Map((L.rooms || []).map((r) => [r.id, r.name || r.id]));
    const at = (p) => (p ? roomAt(p[0], p[1]) : null);
    const where = (id) => ({ floor, room: (id && names.get(id)) || null });
    for (const l of L.lights || []) {
      const p = l.at || (l.bulbs && l.bulbs[0]) || (l.rail && l.rail[0]) || (l.strip && l.strip.slice(0, 2));
      add("lights", l.type === "fixture" ? (l.circuits || []).map((c) => c.entity) : [l.entity], { ...where(l.room || at(p)), name: l.name || null });
    }
    const wins = new Map((L.windows || []).map((w) => [w.id, windowRoom(w, roomAt)]));
    for (const c of L.covers || []) add("covers", [c.entity], where(wins.get(c.window)));
    for (const d of L.devices || []) if (d.type === "skylight") add("covers", [d.entity], where(d.room));
    for (const w of L.windows || []) for (const c of w.contacts || []) add("openings", [c], where(wins.get(w.id)));
    for (const d of L.doors || []) add("openings", [d.contact], where(null));
    for (const k of L.locks || []) add("openings", [k.entity], where(null));
    for (const k of L.climate || []) { const r = at(k.at); add("climate", [k.temperature], { ...where(r), inside: !!r }); }
  }
  return out;
}

const OPEN = new Set(["on", "open", "opening", "closing", "tilted", "unlocked", "true"]);
// Does it count: a light on, a cover not fully closed, a window or a door open, a lock unlocked
export function isActive(kind, item, states) {
  return item.ids.some((id) => {
    const s = states[id];
    if (!s) return false;
    if (kind === "lights") return s.state === "on";
    if (kind === "covers") return OPEN.has(s.state) || (s.state === "stopped" && Number(s.attributes && s.attributes.current_position) > 0);
    return OPEN.has(s.state);
  });
}

// lights, covers, openings: { on, of }; climate: the middle reading of the rooms (one cold attic does not pull it down)
export function summaryValue(kind, items, states) {
  if (!items.length) return null;
  if (kind !== "climate") return { on: items.filter((i) => isActive(kind, i, states)).length, of: items.length };
  const read = (i) => { const s = states[i.ids[0]]; return s && s.state !== "" && Number.isFinite(Number(s.state)) ? Number(s.state) : null; };
  const v = items.filter((i) => i.inside).map(read).filter((x) => x !== null).sort((a, b) => a - b);
  if (!v.length) return null;
  const m = v.length >> 1;
  return { value: v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2 };
}
