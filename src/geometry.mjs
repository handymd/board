// Points, boxes and paths, which the other modules are built on. A path is a
// list of steps as SVG has them: ["M", x, y], ["L", x, y],
// ["C", x1, y1, x2, y2, x, y] and ["Z"]. Lengths are board units, y down.
export const KAPPA = 0.5522847498307936; // a quarter circle as a cubic curve
export const round = (v) => Math.sign(v) * Math.round(Math.abs(v)) || 0;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));

export const plus = (p, q) => ({ x: p.x + q.x, y: p.y + q.y });
export const minus = (p, q) => ({ x: p.x - q.x, y: p.y - q.y });
export const times = (p, k) => ({ x: p.x * k, y: p.y * k });
export const length = (p) => Math.hypot(p.x, p.y);
export const isZero = (p) => p.x === 0 && p.y === 0;
export function unit(p) {
  const l = length(p);
  return l > 1e-12 ? times(p, 1 / l) : { x: 0, y: 0 };
}

export const rect = (x, y, w, h) => ({ x, y, w, h });
export const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
export const inset = (r, d) => rect(r.x + d, r.y + d, r.w - 2 * d, r.h - 2 * d);
export function union(a, b) {
  if (!a) return b;
  const x = Math.min(a.x, b.x),
    y = Math.min(a.y, b.y);
  return rect(x, y, Math.max(a.x + a.w, b.x + b.w) - x, Math.max(a.y + a.h, b.y + b.h) - y);
}
export const overlaps = (a, b) =>
  a.x <= b.x + b.w && b.x <= a.x + a.w && a.y <= b.y + b.h && b.y <= a.y + a.h;
export const contains = (r, p) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

// mapPath moves every point of a path.
export const mapPath = (path, fn) =>
  path.map(([op, ...v]) => {
    const out = [op];
    for (let i = 0; i < v.length; i += 2) {
      const p = fn({ x: v[i], y: v[i + 1] });
      out.push(p.x, p.y);
    }
    return out;
  });
export const move = (path, dx, dy) => mapPath(path, (p) => ({ x: p.x + dx, y: p.y + dy }));
export const polyline = (points, closed) => [
  ...points.map((p, i) => [i ? "L" : "M", p.x, p.y]),
  ...(closed ? [["Z"]] : []),
];
export const number = (v) => String(+v.toFixed(2) || 0);
export const pathData = (path) => path.map(([op, ...v]) => op + v.map(number).join(" ")).join("");

// segments cuts a path into its lines and curves, each four points: a line's
// control points are its ends.
export function segments(path) {
  const out = [];
  let cur, start;
  for (const [op, ...v] of path) {
    const at = (i) => ({ x: v[i], y: v[i + 1] });
    if (op === "M") cur = start = at(0);
    else if (op === "C") {
      out.push({ curve: true, p: [cur, at(0), at(2), at(4)] });
      cur = at(4);
    } else {
      const to = op === "Z" ? start : at(0);
      if (op !== "Z" || cur.x !== to.x || cur.y !== to.y) out.push({ p: [cur, cur, to, to] });
      cur = to;
    }
  }
  return out;
}
export function pointAt({ p, curve }, t) {
  if (!curve) return plus(p[0], times(minus(p[3], p[0]), t));
  const u = 1 - t,
    k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return {
    x: k[0] * p[0].x + k[1] * p[1].x + k[2] * p[2].x + k[3] * p[3].x,
    y: k[0] * p[0].y + k[1] * p[1].y + k[2] * p[2].y + k[3] * p[3].y,
  };
}
// samples are points along a segment, close enough to measure it by the
// straight lines between them.
export function samples(s) {
  if (!s.curve) return [s.p[0], s.p[3]];
  const hull = [1, 2, 3].reduce((sum, i) => sum + length(minus(s.p[i], s.p[i - 1])), 0);
  const n = clamp(Math.trunc(hull / 2), 4, 512);
  return Array.from({ length: n + 1 }, (_, i) => pointAt(s, i / n));
}
export function segmentLength(s) {
  const pts = samples(s);
  let sum = 0;
  for (let i = 1; i < pts.length; i++) sum += length(minus(pts[i], pts[i - 1]));
  return sum;
}
// paramAt is the t at which a segment is d long, measured from its start.
export function paramAt(s, d) {
  const pts = samples(s),
    n = pts.length - 1;
  for (let i = 1; i <= n; i++) {
    const l = length(minus(pts[i], pts[i - 1]));
    if (d <= l) return (i - 1 + (l > 0 ? d / l : 0)) / n;
    d -= l;
  }
  return 1;
}
// split cuts a segment in two at t.
export function split(s, t) {
  const m = pointAt(s, t);
  if (!s.curve) return [{ p: [s.p[0], s.p[0], m, m] }, { p: [m, m, s.p[3], s.p[3]] }];
  const mix = (a, b) => plus(a, times(minus(b, a), t));
  const ab = mix(s.p[0], s.p[1]),
    bc = mix(s.p[1], s.p[2]),
    cd = mix(s.p[2], s.p[3]);
  return [
    { curve: true, p: [s.p[0], ab, mix(ab, bc), m] },
    { curve: true, p: [m, mix(bc, cd), cd, s.p[3]] },
  ];
}
// extrema are where, between 0 and 1, a curve turns back along x or y.
function extrema(p) {
  const out = [];
  for (const k of ["x", "y"]) {
    const [p0, p1, p2, p3] = p.map((q) => q[k]);
    const a = -p0 + 3 * p1 - 3 * p2 + p3,
      b = 2 * (p0 - 2 * p1 + p2),
      c = p1 - p0;
    if (Math.abs(a) < 1e-12) {
      if (Math.abs(b) > 1e-12) out.push(-c / b);
    } else if (b * b - 4 * a * c >= 0) {
      const root = Math.sqrt(b * b - 4 * a * c);
      out.push((-b + root) / (2 * a), (-b - root) / (2 * a));
    }
  }
  return out.filter((t) => t > 0 && t < 1);
}
// bounds is the box around what a path draws: how far its curves bow out, not
// their control points.
export function bounds(path) {
  let box;
  for (const s of segments(path)) {
    const points = [s.p[0], s.p[3], ...(s.curve ? extrema(s.p).map((t) => pointAt(s, t)) : [])];
    for (const p of points) box = union(box, rect(p.x, p.y, 0, 0));
  }
  return box ?? rect(path[0]?.[1] ?? 0, path[0]?.[2] ?? 0, 0, 0);
}
