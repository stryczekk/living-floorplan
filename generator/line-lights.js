// Festive lights drawn along a line, corner by corner: fairy lights (a garland), icicle lights (along the eaves),
// a light curtain (in a window). A light of one of these kinds: `rail: [[x, y], ...]` its line, `side` (1 / -1) which side
// of it hangs and shines, `color` as on a Christmas tree: none - colourful; warm / neutral / cool or a CSS colour.

import { TREE_COLOURS } from "./christmas-tree.js";

export const LINE_LIGHTS = ["fairy_lights", "icicles", "light_curtain"];
export const isLineLight = (l) => !!l && LINE_LIGHTS.includes(l.kind) && Array.isArray(l.rail) && l.rail.length > 1;
// how far their light goes on the card by default (cm); `reach` on the light overrides it
export const LINE_REACH = { fairy_lights: 70, icicles: 60, light_curtain: 90 };

const n = (v) => String(Math.round(v * 100) / 100);

// Points along the line about every `step`: [{ p, n }] - n: the unit vector to its lit side
export function linePoints(path, step, side = 1) {
  const out = [];
  for (let i = 0; i + 1 < path.length; i++) {
    const [ax, ay] = path[i], [bx, by] = path[i + 1], L = Math.hypot(bx - ax, by - ay);
    if (L < 1e-6) continue;
    const u = [(bx - ax) / L, (by - ay) / L], k = Math.max(1, Math.round(L / step));
    for (let j = 0; j < k; j++) {
      const s = ((j + 0.5) * L) / k;
      out.push({ p: [ax + u[0] * s, ay + u[1] * s], n: [-u[1] * side, u[0] * side] });
    }
  }
  return out;
}

// The drawing; `cm`: how many of the drawing's units a centimetre is
export function lineLight(l, cm, colourful) {
  const side = l.side === -1 ? -1 : 1, parts = [];
  const lamp = (x, y, r, i, halo) => `<g class="xt-light"${colourful ? ` style="--xt: ${TREE_COLOURS[i % TREE_COLOURS.length]}"` : ""}>` +
    (halo ? `<circle class="xt-halo" cx="${n(x)}" cy="${n(y)}" r="${n(r * 2.4)}"/>` : "") + `<circle class="xt-dot" cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/></g>`;
  parts.push(`<polyline class="ll-wire" points="${l.rail.map((p) => n(p[0]) + "," + n(p[1])).join(" ")}" fill="none"/>`);
  if (l.kind === "fairy_lights") {
    linePoints(l.rail, 22 * cm, side).forEach(({ p, n: v }, i) => { const d = (i % 2 ? 1 : -1) * 3 * cm; parts.push(lamp(p[0] + v[0] * d, p[1] + v[1] * d, 3 * cm, i, true)); });
  } else if (l.kind === "icicles") {
    const drops = [11, 6, 15, 8, 13, 5];
    linePoints(l.rail, 13 * cm, side).forEach(({ p, n: v }, i) => {
      const d = drops[i % drops.length] * cm, x = p[0] + v[0] * d, y = p[1] + v[1] * d;
      parts.push(`<line class="ll-drop" x1="${n(p[0])}" y1="${n(p[1])}" x2="${n(x)}" y2="${n(y)}"/>` + lamp(x, y, 2 * cm, i, false));
    });
  } else {
    // two staggered rows of small lights
    linePoints(l.rail, 9 * cm, side).forEach(({ p, n: v }, i) => { const d = (i % 2 ? 9 : 3) * cm; parts.push(lamp(p[0] + v[0] * d, p[1] + v[1] * d, 2.1 * cm, i, i % 2 === 1)); });
  }
  return `<g class="line-light">${parts.join("")}</g>`;
}
