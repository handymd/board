// Lines that go round the nodes in their way.
//
// Each line is first drawn as route.mjs has it, from what it joins alone. One
// that then runs through another node is drawn again, clear of it. Every other
// line stays exactly as it was. So does a line whose way the board says: one
// with a via=, a straight one and a curve.
//
// An area a line starts or ends in, such as a frame round a group, is not in
// its way. Where there is no way round everything, a line may go through a
// frame, but not through what is in it; where there is none at all, it stays. On a board of very many such
// lines the last ones stay too, so that drawing it never takes long.
import { rect, contains, overlaps, plus, times, minus, length } from "./geometry.mjs";
import { blocked, boxOf, ends, shapeAround, shown, halfway } from "./route.mjs";
import { labelText } from "./text.mjs";

const SIDES = ["top", "right", "bottom", "left"],
  OTHER = 40, // what leaving by another side than the facing one costs
  BUSY = 1100, // what leaving where another line arrives costs, and arriving where one leaves
  WORK = 1e6, // how many places on the grids a board's lines may look at
  EDGE = 1; // how far into a box a line may run and still pass beside it

const within = (r, b) => b.x >= r.x && b.y >= r.y && b.x + b.w <= r.x + r.w && b.y + b.h <= r.y + r.h;
const smaller = (r) => rect(r.x + EDGE, r.y + EDGE, Math.max(r.w - 2 * EDGE, 0), Math.max(r.h - 2 * EDGE, 0));
const pairs = (points) => points.slice(1).map((p, i) => [points[i], p]);
const outline = ({ x, y, w, h }) => pairs([{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }, { x, y }]);
const same = (p, q) => length(minus(p, q)) < 1;
const hits = (points, r) => pairs(points).some(([p, q]) => blocked(p, q, [smaller(r)]));

export function goAround(board, nodeOf) {
  const nodes = board.nodes.filter((n) => n.kind !== "ink").map((n) => ({ id: n.id, box: boxOf(n) }));
  for (const n of nodes) n.frame = nodes.some((m) => m !== n && within(n.box, m.box) && !within(m.box, n.box));
  const work = { left: WORK };
  for (const e of board.edges) {
    if (work.left <= 0) return;
    if (!e.shape || e.via.length || e.hint?.at || !["elbow", "sharp"].includes(e.route)) continue;
    const found = ends(shown(e), nodeOf);
    const joined = [e.from.node, e.to.node];
    // What an end lies in or on is not in the way.
    const inWay = nodes.filter((n) => !joined.includes(n.id) && !found.some((x) => (x.node ? overlaps(smaller(n.box), smaller(x.box)) : contains(n.box, x.at))));
    if (!inWay.some((n) => hits(e.shape.points, n.box))) continue;
    const others = [...board.edges, ...(board.lifelines ?? [])].filter((o) => o !== e && o.shape);
    const seen = {
      work,
      lines: others.flatMap((o) => pairs(o.shape.points)),
      borders: nodes.filter((n) => n.frame).flatMap((n) => outline(n.box)),
      starts: others.map((o) => o.shape.points[0]),
      ends: others.map((o) => o.shape.points.at(-1)),
    };
    const shape = around(e, nodeOf, inWay, seen) ?? around(e, nodeOf, inWay.filter((n) => !n.frame), seen);
    if (!shape) continue;
    e.shape = shape;
    if (e.label) e.words = place(e, nodes, others);
  }
}

// around tries every side the line may leave and enter by, and keeps the best.
function around(e, nodeOf, inWay, seen) {
  const boxes = inWay.map((n) => n.box),
    sides = (x) => (x.node && !x.side ? SIDES : [x.side]);
  const usual = ends(e, nodeOf);
  let best = null;
  const met = new Set(),
    tries = [];
  for (const from of sides(e.from))
    for (const to of sides(e.to)) {
      const pair = ends({ ...e, from: { ...e.from, side: from }, to: { ...e.to, side: to } }, nodeOf);
      const [a, b] = pair;
      const extra =
        OTHER * pair.filter((x, i) => x.dir.x !== usual[i].dir.x || x.dir.y !== usual[i].dir.y).length +
        BUSY * (seen.ends.some((p) => same(p, a.at)) + seen.starts.some((p) => same(p, b.at)));
      tries.push({ pair, extra });
    }
  // The likeliest come first, so that the others can be given up early.
  tries.sort((p, q) => p.extra - q.extra);
  for (const { pair, extra } of tries) {
    const shape = clear(e, pair, boxes, met, seen, best ? best.cost - extra : Infinity);
    if (shape) best = { ...shape, cost: shape.cost + extra };
  }
  return best;
}
// clear goes round the boxes a line meets, and only those, so that a large
// board costs little more than a small one: it is drawn, and drawn again with
// what it ran through, until it runs through nothing. met is what the line's
// other ways ran through too.
function clear(e, pair, boxes, met, { work, lines, borders }, limit) {
  while (work.left > 0) {
    const shape = shapeAround(e, pair, { boxes: [...met], near: boxes, lines, borders, limit, work });
    if (!shape || shape.cost >= limit) return null;
    const more = boxes.filter((b) => hits(shape.points, b));
    if (!more.length) return shape;
    if (more.every((b) => met.has(b))) return null;
    for (const b of more) met.add(b);
  }
  return null;
}

// place puts a line's label on it, the nearest to halfway where it covers no
// node and no other label.
function place(e, nodes, others) {
  const mid = halfway(e.shape.path),
    taken = [...nodes.filter((n) => !n.frame).map((n) => n.box), ...others.filter((o) => o.words).map((o) => o.words.box)];
  const spots = pairs(e.shape.points).flatMap(([p, q]) => {
    const n = Math.max(2, Math.ceil(length(minus(q, p)) / 12));
    return Array.from({ length: n - 1 }, (_, i) => plus(p, times(minus(q, p), (i + 1) / n)));
  });
  spots.sort((p, q) => length(minus(p, mid)) - length(minus(q, mid)));
  for (const at of [mid, ...spots]) {
    const words = labelText(e.label, at, e.hint?.wide);
    if (!taken.some((b) => overlaps(b, words.box))) return words;
  }
  return labelText(e.label, mid, e.hint?.wide);
}
