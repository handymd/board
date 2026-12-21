// A stroke drawn by hand. One as wide all along is its center line, stroked.
// One whose width varies is its outline, filled, each smooth run between two
// corners an outline of its own. A highlighter's is drawn by its nib, a chisel
// that leans: the hull of the nib at the ends of each short piece of the line.
import { plus, minus, times, length, unit, bounds, rect, KAPPA, polyline, mapPath } from "./geometry.mjs";

const TOLERANCE = 0.25 / 8; // how far an outline may stray from the curve
const CORNER = (12 * Math.PI) / 180;
const LEAN = -Math.PI / 2 + (25 * Math.PI) / 180;
const mix = (a, b, t) => plus(a, times(minus(b, a), t));

// readInk reads d= as its start and segments: p a segment's four points, f how
// wide it is at each, in shares of the stroke's width.
function readInk(d, w) {
  const segs = [],
    widths = w?.split(",").map((v) => v / 100);
  let cur = { x: 0, y: 0 },
    start;
  for (const [, op, data] of d.matchAll(/([MmLlCc])([^MmLlCc]*)/g)) {
    const v = (data.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) ?? []).map(Number);
    const curve = /c/i.test(op),
      own = /[lc]/.test(op);
    const at = (i) => plus({ x: v[i], y: v[i + 1] }, own && start ? cur : { x: 0, y: 0 });
    for (let i = 0; i + 1 < v.length; ) {
      if (!start) {
        start = cur = at(0);
        i = 2;
        continue;
      }
      const to = at(curve ? i + 4 : i);
      const p = curve ? [cur, at(i), at(i + 2), to] : [cur, mix(cur, to, 1 / 3), mix(cur, to, 2 / 3), to];
      const k = 3 * segs.length;
      segs.push({ p, line: !curve, f: widths ? widths.slice(k, k + 4) : [1, 1, 1, 1] });
      cur = to;
      i += curve ? 6 : 2;
    }
  }
  return { start, segs, varied: !!widths, most: widths ? Math.max(...widths) : 1 };
}
const bezier = (v, t) => {
  const u = 1 - t;
  return u * u * u * v[0] + 3 * u * u * t * v[1] + 3 * u * t * t * v[2] + t * t * t * v[3];
};
const at = (s, t) => ({ x: bezier(s.p.map((q) => q.x), t), y: bezier(s.p.map((q) => q.y), t) });
function tangent(s, t) {
  const u = 1 - t,
    [a, b, c] = [1, 2, 3].map((i) => minus(s.p[i], s.p[i - 1]));
  const d = plus(plus(times(a, 3 * u * u), times(b, 6 * u * t)), times(c, 3 * t * t));
  return length(d) > 1e-9 ? d : minus(at(s, Math.min(t + 1e-3, 1)), at(s, Math.max(t - 1e-3, 0)));
}
function steps(s) {
  if (s.line) return 1;
  const bend = (i) => length(plus(minus(s.p[i], times(s.p[i + 1], 2)), s.p[i + 2]));
  return Math.min(Math.max(Math.ceil(Math.sqrt((0.75 * Math.max(bend(0), bend(1))) / TOLERANCE)), 1), 256);
}

const path = ({ start, segs }) => [
  ["M", start.x, start.y],
  ...segs.map((s) => (s.line ? ["L", s.p[3].x, s.p[3].y] : ["C", ...s.p.slice(1).flatMap((q) => [q.x, q.y])])),
];
// drawInk is what to draw of a stroke in its box: { line } to stroke, { fill }
// to fill, or { dot, r }.
export function drawInk(n) {
  const width = n.width ?? 2,
    ink = readInk(n.d, n.w_),
    half = (width * ink.most) / 2;
  // The center line's box goes on the node's less half the widest width. A
  // side of no length is in the middle, not stretched.
  const b = ink.segs.length ? bounds(path(ink)) : rect(ink.start.x, ink.start.y, 0, 0);
  const fit = (from, size, to, room) =>
    size > 1e-9
      ? ((k) => (v) => to + half + (v - from) * k)(Math.max(room - 2 * half, 0) / size)
      : (v) => to + room / 2 + v - from;
  const [fx, fy] = [fit(b.x, b.w, n.x, n.w), fit(b.y, b.h, n.y, n.h)];
  const place = (q) => ({ x: fx(q.x), y: fy(q.y) });
  const start = place(ink.start),
    segs = ink.segs.map((s) => ({ ...s, p: s.p.map(place) }));
  if (n.highlight) return { fill: chisel(start, segs, width) };
  if (!segs.length) return { dot: start, r: half };
  if (!ink.varied) return { line: mapPath(path(ink), place), width };
  const out = [];
  let run = [];
  segs.forEach((s, i) => {
    if (i) {
      const [a, c] = [unit(tangent(segs[i - 1], 1)), unit(tangent(s, 0))];
      if (Math.acos(Math.max(-1, Math.min(1, a.x * c.x + a.y * c.y))) > CORNER) {
        out.push(...outline(run, width));
        run = [];
      }
    }
    run.push(s);
  });
  return { fill: [...out, ...outline(run, width)] };
}
function outline(segs, width) {
  const points = [];
  segs.forEach((s, i) => {
    const change = Math.max(...[1, 2, 3].map((k) => Math.abs(s.f[k] - s.f[k - 1])));
    const n = Math.min(Math.max(steps(s), Math.ceil(Math.sqrt((0.75 * change * width) / TOLERANCE))), 256);
    for (let j = i ? 1 : 0; j <= n; j++) {
      const c = at(s, j / n),
        d = unit(tangent(s, j / n)),
        hw = Math.max((width * bezier(s.f, j / n)) / 2, 0.04);
      if (d.x || d.y) points.push({ c, d, hw, side: { x: -d.y * hw, y: d.x * hw } });
    }
  });
  if (!points.length) return [];
  // Inside a bend tighter than the width, a side's points go back along the
  // line; they are left out.
  const side = (move) => {
    const out = [move(points[0].c, points[0].side)];
    let last = points[0].c;
    points.slice(1).forEach(({ c, side }, i) => {
      const q = move(c, side),
        d = minus(q, out.at(-1)),
        along = minus(c, last);
      if (i < points.length - 2 && d.x * along.x + d.y * along.y < 0) return;
      out.push(q);
      last = c;
    });
    return out;
  };
  const cap = ({ c, hw }, d) => {
    const n = { x: -d.y, y: d.x },
      on = (u, v, a, b) => plus(c, times(plus(times(u, a), times(v, b)), hw)),
      back = times(n, -1);
    return [[n, d], [d, back]].map(([u, v]) => ["C", ...[on(u, v, 1, KAPPA), on(u, v, KAPPA, 1), on(u, v, 0, 1)].flatMap((q) => [q.x, q.y])]);
  };
  const line = (list) => list.map((q) => ["L", q.x, q.y]);
  const last = points.at(-1),
    first = points[0];
  return [
    ...polyline(side(plus)),
    ...cap(last, last.d),
    ...line(side(minus).slice(0, -1).reverse()),
    ...cap(first, times(first.d, -1)),
    ["Z"],
  ];
}
function chisel(start, segs, w) {
  const points = [start];
  for (const s of segs) {
    const n = steps(s);
    for (let j = 1; j <= n; j++) {
      const q = at(s, j / n);
      if (length(minus(q, points.at(-1))) > 1e-9) points.push(q);
    }
  }
  const long = times({ x: Math.cos(LEAN), y: Math.sin(LEAN) }, w / 2),
    thick = times({ x: -Math.sin(LEAN), y: Math.cos(LEAN) }, Math.max(1.2, w / 5) / 2);
  const nib = (c) => [plus, minus].flatMap((f) => [plus, minus].map((g) => g(f(c, long), thick)));
  if (points.length === 1) points.push(start);
  return points.slice(1).flatMap((q, i) => polyline(hull([...nib(points[i]), ...nib(q)]), true));
}
// hull is the convex outline of points, always the same way round.
function hull(points) {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (list) => {
    const out = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half(sorted.reverse())];
}
