// A Christmas tree seen from above: tiers of branches, a gold star on top, fairy lights over it.
// A light of kind "christmas_tree": `bulbs: [[x, y]]` its middle, `size` its diameter, `color` its lights:
// none - colourful; warm / neutral / cool or a CSS colour - all of them that colour.

const n = (v) => String(Math.round(v * 100) / 100);
export const TREE_CM = 120; // default diameter

// tiers from the ground up: radius (share of the tree's), tips, turn (degrees), how deep the gaps go, fill, outline
const TIERS = [
  [1, 12, 0, 0.8, "#21382a", "#2a4632"],
  [0.8, 11, 14, 0.77, "#2f4f36", "#3b5f42"],
  [0.62, 10, 4, 0.76, "#2a4632", "#3b5f42"],
  [0.45, 9, 20, 0.72, "#3b5f42", "#2f4f36"],
  [0.28, 7, 8, 0.64, "#2f4f36", "#3b5f42"],
];
// the lights, in rings: radius, how many, turn
const RINGS = [[0.37, 5, 20], [0.66, 7, 0], [0.82, 9, 12]];
export const TREE_COLOURS = ["#ff3b30", "#2f80ff", "#ffcc00", "#34c759"];

function star(r, tips, turn, inner) {
  const p = [];
  for (let i = 0; i < tips * 2; i++) {
    const a = ((turn - 90 + (i * 180) / tips) * Math.PI) / 180, q = i % 2 ? r * inner : r;
    p.push(n(Math.cos(a) * q) + "," + n(Math.sin(a) * q));
  }
  return p.join(" ");
}

// at: its middle, r: its radius (both in the drawing's units), upright: the turn that keeps the star's tip up
export function christmasTree(at, r, { colourful = true, upright = 0 } = {}) {
  const w = n(Math.max(0.3, Math.min(0.8, r * 0.016)));
  const tiers = TIERS.map(([k, tips, turn, inner, fill, line]) =>
    `<polygon points="${star(r * k, tips, turn, inner)}" fill="${fill}" stroke="${line}" stroke-width="${w}"/>`).join("");
  const dot = Math.max(1, Math.min(4.5, r * 0.055));
  let i = 0, lights = "";
  for (const [k, count, turn] of RINGS) for (let j = 0; j < count; j++, i++) {
    const a = ((turn + (360 * j) / count) * Math.PI) / 180;
    const xy = `cx="${n(Math.cos(a) * r * k)}" cy="${n(Math.sin(a) * r * k)}"`;
    // colourful: each light its own colour when lit, whatever the entity reports
    const c = colourful ? ` style="--xt: ${TREE_COLOURS[i % TREE_COLOURS.length]}"` : "";
    lights += `<g class="xt-light"${c}><circle class="xt-halo" ${xy} r="${n(dot * 2.4)}"/><circle class="xt-dot" ${xy} r="${n(dot)}"/></g>`;
  }
  return `<g class="xmas-tree" transform="translate(${n(at[0])} ${n(at[1])})">${tiers}${lights}` +
    `<polygon class="xt-star" transform="rotate(${n(upright)})" points="${star(Math.max(2.5, r * 0.15), 5, 0, 0.45)}" fill="#ffc300" stroke="#ffab40" stroke-width="${w}"/></g>`;
}
