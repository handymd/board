// How a line goes from one end to the other.
//
// A right-angled line leaves a side straight, for a stub, before it may turn,
// and comes in the same way. Between the stubs it takes the fewest turns, then
// the shortest way, without going through either end's box; where it has a
// choice it turns halfway between the two. It is found on a small grid: the
// stubs' ends, a stub's distance round each box, halfway between the boxes and
// a frame round it all. Through its via= turns it goes in order.
//
// A line that this would take through a node it doesn't join goes round it
// instead (around.mjs), where the board leaves its way open.
//
// A curve leaves a side along its normal and goes smoothly through its turns.
import {
  KAPPA, clamp, plus, minus, times, length, unit, isZero, rect, center, polyline,
  segments, segmentLength, paramAt, pointAt, split,
} from "./geometry.mjs";
import { shapeOf } from "./shapes.mjs";

export const STUB = 24;
const RADIUS = 8, // of an elbow's corners, at most
  TURN = 1000, // what a turn costs, as a length
  NUDGE = 0.01, // what being off the preferred lines costs: it settles ties
  TIGHT = 1500, // what an end with no room for its head costs
  CLEAR = 10, // how far a line stays from a box it goes round
  APART = 6, // how near another line is the same place
  CROSS = 60, // what crossing a line costs, as a length
  PULL = 0.4; // how far a curve's control points are out, as a share of its length
const { abs, min, max, SQRT2 } = Math;
const dot = (p, q) => p.x * q.x + p.y * q.y;
const cross = (p, q) => p.x * q.y - p.y * q.x;

// The ways a line can be going, as an index into STEP, and ANY at a free end.
const [RIGHT, DOWN, LEFT, UP, ANY] = [0, 1, 2, 3, 4];
const STEP = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const normals = { top: { x: 0, y: -1 }, right: { x: 1, y: 0 }, bottom: { x: 0, y: 1 }, left: { x: -1, y: 0 } };
const heading = (v) =>
  isZero(v) ? ANY : abs(v.x) >= abs(v.y) ? (v.x > 0 ? RIGHT : LEFT) : v.y > 0 ? DOWN : UP;

export const boxOf = (n) => rect(n.x, n.y, n.w, n.h);
const pointBox = (p) => rect(p.x, p.y, 0, 0);
const sideNames = ["top", "right", "bottom", "left"];

// endPoint is where a line meets a side of a node: its anchor, or a share
// along it, on the shape's outline.
export function endPoint(n, side, along) {
  const s = shapeOf(n.kind, n.w, n.h, n.flip);
  const p = along ? s.along(sideNames.indexOf(side), along) : s.sides[sideNames.indexOf(side)];
  return { x: n.x + p.x, y: n.y + p.y };
}
// facing is the side of box a that faces box b: on the axis they are further
// apart on, toward b's middle.
function facing(a, b) {
  const gx = max(b.x - (a.x + a.w), a.x - (b.x + b.w)),
    gy = max(b.y - (a.y + a.h), a.y - (b.y + b.h));
  const p = center(a),
    q = center(b);
  if (gx >= gy) return q.x >= p.x ? "right" : "left";
  return q.y >= p.y ? "bottom" : "top";
}

// shown is an edge with the sides and turns the layout gave it, where its own
// line names none.
export function shown(e) {
  const h = e.hint;
  if (!h) return e;
  if (h.at) return { ...e, from: { at: h.at[0] }, to: { at: h.at[1] }, via: h.via ?? [], route: "straight" };
  const end = (x, side) => (x.node && !x.side ? { ...x, side } : x);
  return { ...e, from: end(e.from, h.from), to: end(e.to, h.to), via: e.via.length ? e.via : (h.via ?? []) };
}
// ends finds where a line starts and ends, choosing the sides left to choose.
// nodeOf gives the node, or the part of a mind map, that an end names.
export function ends(e, nodeOf) {
  const nf = e.from.at ? null : nodeOf(e.from),
    nt = e.to.at ? null : nodeOf(e.to);
  if (nf === undefined || nt === undefined) return null;
  let [sf, st] = [e.from.side, e.to.side];
  // A node's line to itself loops round its top right corner.
  if (nf && nt && nf.key === nt.key && !sf && !st) [sf, st] = ["right", "top"];
  const far = (n, end, s) =>
    !n ? pointBox(end.at) : s ? pointBox(endPoint(n, s, end.along)) : boxOf(n);
  const choose = (n, s, turn, other) => s ?? facing(boxOf(n), turn ? pointBox(turn) : other);
  const make = (n, end, s, chosen) =>
    n
      ? { at: endPoint(n, chosen, s && end.along), dir: normals[chosen], box: boxOf(n), node: true }
      : { at: end.at, dir: { x: 0, y: 0 }, box: pointBox(end.at) };
  const rf = nf && choose(nf, sf, e.via[0], far(nt, e.to, st)),
    rt = nt && choose(nt, st, e.via.at(-1), far(nf, e.from, sf));
  return [make(nf, e.from, sf, rf), make(nt, e.to, st, rt)];
}

// edgeShape is a line's geometry: points are its ends and turns, path the line
// as drawn, with rounded corners, dirs the way each end points, for its head,
// and label where its label goes.
export function edgeShape(edge, nodeOf) {
  const e = shown(edge),
    found = ends(e, nodeOf);
  if (!found) return null;
  const [a, b] = found;
  if (e.route === "curve") {
    const { path, points, dirs } = curve(a, b, e.via);
    return { path, points, dirs, label: halfway(path) };
  }
  const points = e.route === "straight" ? simplify([a.at, ...e.via, b.at]) : elbow(a, b, e.via);
  return shapeOfLine(e, a, b, points, edge.via.length ? null : edge.hint?.label);
}
function shapeOfLine(e, a, b, points, label) {
  const path = e.route === "elbow" ? rounded(points) : polyline(points);
  return { path, points, dirs: endDirs(points, a, b), label: label ?? halfway(path) };
}
// shapeAround is a line's geometry between two ends clear of what is in its
// way, and what it costs; null where there is no way.
export function shapeAround(e, [a, b], way) {
  const points = ortho(a, b, true, way);
  if (!points) return null;
  // An end wants room for its head.
  const tight = stubs(a, b).filter((s, i) => s && short([a, b][i], s, way.near) < STUB / 2).length;
  return { ...shapeOfLine(e, a, b, simplify(points)), cost: points.cost + TIGHT * tight };
}

function elbow(a, b, via) {
  if (!via.length) return simplify(ortho(a, b, true));
  const points = [a.at];
  let cur = a;
  for (const next of [...via.map((at) => ({ at, box: pointBox(at), dir: { x: 0, y: 0 } })), b]) {
    points.push(...ortho(cur, next, false).slice(1));
    // The next stretch starts the way this one came in.
    cur = { at: next.at, box: next.box, turn: true, dir: lastDir(points) };
  }
  return simplify(points);
}
// ortho is a right-angled line from a to b, out of their boxes when avoid is
// set. way says what else is there: boxes to keep out of, lines and borders not
// to lie on, and near, every box a stub must stop short of. With it there may be no line.
function ortho(a, b, avoid, way) {
  let [sa, sb] = stubs(a, b);
  if (way) [sa, sb] = [short(a, sa, way.near), short(b, sb, way.near)];
  const pa = a.node ? out(a, sa) : a.at,
    pb = b.node ? out(b, sb) : b.at;
  const g = {
    from: pa, to: pb, head: heading(a.dir), lean: ANY, arrive: ANY, back: a.turn,
    prefX: [], prefY: [], avoid: [], way: !!way, lines: way?.lines ?? [], borders: way?.borders ?? [], limit: way?.limit ?? Infinity,
  };
  // A free end goes first along the way it has further to go.
  if (g.head === ANY) g.lean = heading(minus(pb, pa));
  if (b.node) g.arrive = heading(times(b.dir, -1));
  const xs = [pa.x, pb.x],
    ys = [pa.y, pb.y];
  for (const e of [a, b]) {
    if (!e.node) continue;
    const r = e.box;
    xs.push(r.x - STUB, r.x + r.w + STUB);
    ys.push(r.y - STUB, r.y + r.h + STUB);
    if (e.dir.x) g.prefY.push(e.at.y);
    else g.prefX.push(e.at.x);
    if (avoid) g.avoid.push(r);
  }
  const mx = middle(a.box.x, a.box.w, b.box.x, b.box.w),
    my = middle(a.box.y, a.box.h, b.box.y, b.box.h);
  if (mx !== null) xs.push(mx), g.prefX.push(mx);
  if (my !== null) ys.push(my), g.prefY.push(my);
  // There is room for two lines beside a box, or for one where the boxes are
  // many, which keeps the grid small.
  const beside = way?.boxes.length > 8 ? [CLEAR] : [CLEAR, 2 * CLEAR];
  for (const r of way?.boxes ?? []) {
    for (const d of beside) {
      xs.push(r.x - d, r.x + r.w + d);
      ys.push(r.y - d, r.y + r.h + d);
    }
    g.avoid.push(rect(r.x - CLEAR, r.y - CLEAR, r.w + 2 * CLEAR, r.h + 2 * CLEAR));
  }
  const grid = (v) => {
    v.push(min(...v) - 2 * STUB, max(...v) + 2 * STUB);
    v.sort((p, q) => p - q);
    const kept = [];
    for (const n of v) if (!kept.length || n - kept.at(-1) > 1e-6) kept.push(n);
    return kept;
  };
  g.xs = grid(xs);
  g.ys = grid(ys);
  if (way) way.work.left -= g.xs.length * g.ys.length;
  let points = search(g);
  if (way) return points && Object.assign([a.at, ...points, b.at], { cost: points.cost });
  if (!points && g.avoid.length) {
    // A stub ends in the other box, as where the two overlap.
    const inside = (r, p) => p.x > r.x + 1e-6 && p.x < r.x + r.w - 1e-6 && p.y > r.y + 1e-6 && p.y < r.y + r.h - 1e-6;
    g.avoid = g.avoid.filter((r) => !inside(r, pa) && !inside(r, pb));
    points = search(g);
    if (!points) {
      g.avoid = [];
      points = search(g);
    }
  }
  return [a.at, ...(points ?? [pa, { x: pb.x, y: pa.y }, pb]), b.at];
}
const middle = (a, aw, b, bw) => (b > a + aw ? (a + aw + b) / 2 : a > b + bw ? (b + bw + a) / 2 : null);
// ahead is how far box r is in front of an end's side.
function ahead({ at, box, dir }, r) {
  switch (heading(dir)) {
    case RIGHT: return r.x - max(at.x, box.x + box.w);
    case LEFT: return min(at.x, box.x) - (r.x + r.w);
    case DOWN: return r.y - max(at.y, box.y + box.h);
    case UP: return min(at.y, box.y) - (r.y + r.h);
  }
  return 0;
}
// stubs are how far a line goes straight out of each end: less where the other
// end is near in front of it.
function stubs(a, b) {
  const one = (e, other) => {
    if (!e.node) return 0;
    const g = ahead(e, other.box);
    if (other.node) return g > 0 && g < 2 * STUB ? g / 2 : STUB;
    return g > 0 && g < STUB ? g : STUB;
  };
  return [one(a, b), one(b, a)];
}
// short is a stub that stops halfway to a box in front of it.
function short(e, s, boxes) {
  if (!e.node) return s;
  const { at, dir } = e;
  for (const r of boxes) {
    const facing = dir.x ? at.y > r.y - CLEAR && at.y < r.y + r.h + CLEAR : at.x > r.x - CLEAR && at.x < r.x + r.w + CLEAR,
      g = ahead(e, r);
    if (facing && g > 0) s = min(s, max(g - CLEAR, g / 2));
  }
  return s;
}
function out({ at, box, dir }, s) {
  switch (heading(dir)) {
    case RIGHT: return { x: max(at.x, box.x + box.w) + s, y: at.y };
    case LEFT: return { x: min(at.x, box.x) - s, y: at.y };
    case DOWN: return { x: at.x, y: max(at.y, box.y + box.h) + s };
    case UP: return { x: at.x, y: min(at.y, box.y) - s };
  }
  return at;
}
// blocked tells whether a segment along an axis goes through a box.
export function blocked(p, q, boxes) {
  const e = 1e-6,
    x0 = min(p.x, q.x), x1 = max(p.x, q.x), y0 = min(p.y, q.y), y1 = max(p.y, q.y);
  return boxes.some((r) => x1 > r.x + e && x0 < r.x + r.w - e && y1 > r.y + e && y0 < r.y + r.h - e);
}
// shared is what a stretch costs for lying on other lines or crossing them.
function shared(p, q, lines, crossing) {
  const flat = p.y === q.y,
    [k, o] = flat ? ["x", "y"] : ["y", "x"],
    lo = min(p[k], q[k]), hi = max(p[k], q[k]);
  let cost = 0;
  for (const [a, b] of lines) {
    if (abs(a[o] - b[o]) < 1e-6) {
      if (abs(a[o] - p[o]) < APART) cost += 6 * max(0, min(hi, max(a[k], b[k])) - max(lo, min(a[k], b[k])));
    } else if (a[k] >= lo && a[k] < hi && min(a[o], b[o]) < p[o] && max(a[o], b[o]) > p[o]) cost += crossing;
  }
  return cost;
}
// search is Dijkstra's over the grid's points and the way the line is going at
// each. Of equals, the first found stays, so a line always goes the same way.
function search(g) {
  const { xs, ys } = g,
    nx = xs.length,
    ny = ys.length;
  const nearest = (lines, v) => lines.reduce((best, l, i) => (abs(l - v) < abs(lines[best] - v) ? i : best), 0);
  const cell = (p) => nearest(ys, p.y) * nx + nearest(xs, p.x);
  const cost = new Float64Array(nx * ny * 5).fill(Infinity),
    closed = new Float64Array(nx * ny * 5).fill(Infinity),
    prev = new Int32Array(nx * ny * 5).fill(-1);
  const start = cell(g.from) * 5 + g.head,
    last = cell(g.to);
  const heap = [];
  let seq = 0;
  const less = (a, b) => (a[1] !== b[1] ? a[1] < b[1] : a[2] < b[2]);
  const push = (s, c) => {
    let i = heap.push([s, c, seq++]) - 1;
    for (let up; i > 0 && less(heap[i], heap[(up = (i - 1) >> 1)]); i = up) [heap[i], heap[up]] = [heap[up], heap[i]];
  };
  const pop = () => {
    const top = heap[0],
      end = heap.pop();
    if (heap.length) {
      heap[0] = end;
      for (let i = 0; ; ) {
        let m = i;
        for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && less(heap[c], heap[m])) m = c;
        if (m === i) break;
        [heap[i], heap[m]] = [heap[m], heap[i]];
        i = m;
      }
    }
    return top;
  };
  const preferred = (d, p) =>
    d === DOWN || d === UP ? g.prefX.some((l) => abs(l - p.x) <= 1e-6) : g.prefY.some((l) => abs(l - p.y) <= 1e-6);
  // Going round boxes, the grid is large. What lies near a row or a column is
  // found once, and so is what a stretch of it costs, Infinity where a box is in
  // the way; and the search heads for its end (left).
  const rows = [],
    known = g.way && new Float64Array(2 * nx * ny).fill(-1);
  const price = (i, j, ni, nj, p, to) => {
    const flat = j === nj,
      key = (flat ? 0 : 1) + 2 * (flat ? j * nx + min(i, ni) : min(j, nj) * nx + i);
    if (known[key] >= 0) return known[key];
    const row = flat ? j : ny + i,
      [o, size] = flat ? ["y", "h"] : ["x", "w"],
      at = p[o];
    let near = rows[row];
    if (!near) {
      const by = (lines) => lines.filter(([a, b]) => min(a[o], b[o]) < at + APART && max(a[o], b[o]) > at - APART);
      near = rows[row] = { lines: by(g.lines), borders: by(g.borders), boxes: g.avoid.filter((b) => at > b[o] && at < b[o] + b[size]) };
    }
    return (known[key] = blocked(p, to, near.boxes) ? Infinity : shared(p, to, near.lines, CROSS) + shared(p, to, near.borders, 0));
  };
  // left is the least a line at a point, going a way, still costs.
  const left = !g.way
    ? () => 0
    : (i, j, d) => {
        const v = { x: xs[last % nx] - xs[i], y: ys[Math.floor(last / nx)] - ys[j] },
          far = abs(v.x) + abs(v.y);
        if (d === ANY) return far;
        const ahead = (w) => STEP[w][0] * v.x + STEP[w][1] * v.y,
          straight = ahead(d) === far;
        if (g.arrive === ANY) return far + (straight ? 0 : TURN);
        if (d === g.arrive) return far + (straight ? 0 : 2 * TURN);
        if (d === (g.arrive + 2) % 4) return far + 2 * TURN;
        return far + (ahead(d) >= 0 && ahead(g.arrive) >= 0 ? TURN : 3 * TURN);
      };
  cost[start] = 0;
  push(start, 0);
  let done = Infinity;
  while (heap.length) {
    const [s, f] = pop();
    if (f >= done) break;
    const h = s % 5,
      at = (s - h) / 5,
      c = cost[s];
    if (closed[s] <= c) continue;
    closed[s] = c;
    if (g.way && at === last && (g.arrive === ANY || h !== (g.arrive + 2) % 4)) done = min(done, c + (g.arrive === ANY || h === ANY || h === g.arrive ? 0 : TURN));
    const i = at % nx,
      j = (at - i) / nx,
      p = { x: xs[i], y: ys[j] };
    for (let d = 0; d < 4; d++) {
      const ni = i + STEP[d][0],
        nj = j + STEP[d][1];
      if (ni < 0 || nj < 0 || ni >= nx || nj >= ny) continue;
      let step = 0;
      if (h === ANY) step += g.lean !== ANY && d !== g.lean ? NUDGE : 0;
      else if (d === (h + 2) % 4) {
        // Straight back only at a turn the line was brought back to.
        if (!g.back || s !== start) continue;
        step += 2 * TURN;
      } else if (d !== h) step += TURN;
      if (d !== h && !preferred(d, p)) step += NUDGE;
      const to = { x: xs[ni], y: ys[nj] };
      step += abs(to.x - p.x) + abs(to.y - p.y);
      if (g.way) {
        step += price(i, j, ni, nj, p, to);
        if (step === Infinity) continue;
      } else if (blocked(p, to, g.avoid)) continue;
      const rest = left(ni, nj, d);
      if (c + step + rest >= g.limit) continue;
      const ns = (nj * nx + ni) * 5 + d;
      if (c + step < cost[ns]) {
        cost[ns] = c + step;
        prev[ns] = s;
        push(ns, c + step + rest);
      }
    }
  }
  let best = -1,
    least = Infinity;
  for (let h = 0; h < 5; h++) {
    const s = last * 5 + h;
    let c = cost[s];
    if (g.arrive !== ANY && h !== ANY) {
      if (h === (g.arrive + 2) % 4) continue;
      if (h !== g.arrive) c += TURN;
    }
    if (c < least) [best, least] = [s, c];
  }
  if (best < 0) return null;
  const points = [];
  for (let s = best; s >= 0; s = prev[s]) {
    const at = Math.floor(s / 5);
    points.push({ x: xs[at % nx], y: ys[Math.floor(at / nx)] });
  }
  return Object.assign(points.reverse(), { cost: least });
}

// simplify leaves out repeated points and points on the way between others.
function simplify(points) {
  const kept = [];
  for (const p of points) {
    if (kept.length && length(minus(p, kept.at(-1))) <= 1e-9) continue;
    while (kept.length >= 2) {
      const u = minus(kept.at(-1), kept.at(-2)),
        v = minus(p, kept.at(-1));
      if (abs(cross(u, v)) > 1e-9 * length(u) * length(v) || dot(u, v) <= 0) break;
      kept.pop();
    }
    kept.push(p);
  }
  if (kept.length === 1) kept.push(kept[0]);
  return kept;
}
function lastDir(points) {
  for (let i = points.length - 1; i > 0; i--) {
    const d = minus(points[i], points[i - 1]);
    if (length(d) > 1e-9) return unit(d);
  }
  return { x: 0, y: 0 };
}
const orElse = (...ways) => ways.find((d) => !isZero(d)) ?? { x: 1, y: 0 };
const endDirs = (p, a, b) => [
  orElse(unit(minus(p[0], p[1])), times(a.dir, -1), { x: -1, y: 0 }),
  orElse(unit(minus(p.at(-1), p.at(-2))), times(b.dir, -1)),
];
// rounded is the path through points, each corner a quarter circle no larger
// than half the shorter stretch beside it.
function rounded(points) {
  const path = [["M", points[0].x, points[0].y]];
  for (let i = 1; i < points.length - 1; i++) {
    const c = points[i],
      u = minus(points[i - 1], c),
      v = minus(points[i + 1], c),
      [lu, lv] = [length(u), length(v)],
      r = min(RADIUS, lu / 2, lv / 2);
    if (r <= 1e-9 || abs(cross(u, v)) <= 1e-9 * lu * lv) {
      path.push(["L", c.x, c.y]);
      continue;
    }
    const at = (w, l, k) => plus(c, times(w, k / l));
    const [a, b, c1, c2] = [at(u, lu, r), at(v, lv, r), at(u, lu, r * (1 - KAPPA)), at(v, lv, r * (1 - KAPPA))];
    path.push(["L", a.x, a.y], ["C", c1.x, c1.y, c2.x, c2.y, b.x, b.y]);
  }
  return [...path, ["L", points.at(-1).x, points.at(-1).y]];
}
function curve(a, b, via) {
  const p = [a.at, ...via, b.at],
    n = p.length;
  const da = orElse(a.dir, unit(minus(p[1], p[0])), unit(minus(b.at, a.at))),
    db = orElse(b.dir, unit(minus(p[n - 2], p[n - 1])), unit(minus(a.at, b.at)), { x: -1, y: 0 });
  const tangent = p.map((_, i) =>
    i === 0
      ? times(da, 3 * PULL * length(minus(p[1], p[0])))
      : i === n - 1
        ? times(db, -3 * PULL * length(minus(p[i], p[i - 1])))
        : times(minus(p[i + 1], p[i - 1]), 0.5),
  );
  const path = [["M", p[0].x, p[0].y]];
  for (let i = 0; i < n - 1; i++) {
    const c1 = plus(p[i], times(tangent[i], 1 / 3)),
      c2 = minus(p[i + 1], times(tangent[i + 1], 1 / 3));
    path.push(["C", c1.x, c1.y, c2.x, c2.y, p[i + 1].x, p[i + 1].y]);
  }
  return { path, points: p, dirs: [times(da, -1), times(db, -1)] };
}
export function halfway(path) {
  const all = segments(path);
  let half = all.reduce((sum, s) => sum + segmentLength(s), 0) / 2;
  for (const s of all) {
    const l = segmentLength(s);
    if (half <= l && l > 0) return pointAt(s, paramAt(s, half));
    half -= l;
  }
  return all.at(-1)?.p[3] ?? { x: path[0][1], y: path[0][2] };
}
// trimmed is a path with its start pulled back by from and its end by to, for
// the heads drawn over them; null when nothing is left.
export function trimmed(path, from, to) {
  let list = segments(path);
  while (from > 0 && list.length) {
    const l = segmentLength(list[0]);
    if (from >= l) {
      from -= l;
      list.shift();
    } else {
      list[0] = split(list[0], paramAt(list[0], from))[1];
      from = 0;
    }
  }
  while (to > 0 && list.length) {
    const s = list.at(-1),
      l = segmentLength(s);
    if (to >= l) {
      to -= l;
      list.pop();
    } else {
      list[list.length - 1] = split(s, paramAt(s, l - to))[0];
      to = 0;
    }
  }
  if (!list.length) return null;
  const xy = (p) => [p.x, p.y];
  return [["M", ...xy(list[0].p[0])], ...list.map((s) => (s.curve ? ["C", ...s.p.slice(1).flatMap(xy)] : ["L", ...xy(s.p[3])]))];
}

// Heads are sized from their line's width.
const headLength = (width) => 6 + 3 * width;
const CIRCLE = 0.75, DIAMOND = 1.3;
// headPath is a head's outline with its tip at a point, pointing along dir. An
// arrow is two strokes that meet just behind the tip.
export function headPath(head, tip, dir, width) {
  const l = headLength(width),
    n = { x: -dir.y, y: dir.x };
  const at = (back, side) => plus(minus(tip, times(dir, back)), times(n, side));
  const [shape] = head.split("-");
  if (shape === "arrow") {
    const back = (width / 2) * SQRT2,
      k = l / 2;
    return polyline([at(back + k, k), at(back, 0), at(back + k, -k)]);
  }
  if (shape === "triangle") return polyline([tip, at(l, l / 2), at(l, -l / 2)], true);
  if (shape === "diamond") {
    const long = l * DIAMOND;
    return polyline([tip, at(long / 2, l * 0.45), at(long, 0), at(long / 2, -l * 0.45)], true);
  }
  const r = (l * CIRCLE) / 2,
    c = at(r, 0),
    axes = [dir, n, times(dir, -1), times(n, -1), dir];
  const path = [["M", tip.x, tip.y]];
  for (let i = 0; i < 4; i++) {
    const p = plus(c, times(axes[i], r)),
      q = plus(c, times(axes[i + 1], r)),
      c1 = plus(p, times(axes[i + 1], r * KAPPA)),
      c2 = plus(q, times(axes[i], r * KAPPA));
    path.push(["C", c1.x, c1.y, c2.x, c2.y, q.x, q.y]);
  }
  return [...path, ["Z"]];
}
// headInset is how far behind the tip the line stops, so that its end doesn't
// show past the head or inside an open one.
export function headInset(head, width) {
  if (head === "none") return 0;
  const l = headLength(width),
    [shape, open] = head.split("-");
  if (shape === "arrow") return (width / 2) * SQRT2;
  return l * { triangle: 1, circle: CIRCLE, diamond: DIAMOND }[shape] * (open ? 1 : 0.5);
}
