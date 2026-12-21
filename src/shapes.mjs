// The outline of each kind: what is filled and outlined, what is only
// stroked, the box its text goes in, and where lines meet each of its sides.
import { KAPPA as K, rect, mapPath, move, polyline, segments, pointAt, bounds, clamp, minus, plus, times, length } from "./geometry.mjs";
import { TEXT_SIZE, LINE } from "./text.mjs";

const { min, max, PI, hypot, cos, sin, atan2 } = Math;
const pt = (x, y) => ({ x, y });

// arc is a part of an ellipse from angle a0 to a1, clockwise as y is down, in
// curves of a quarter turn at most.
function arc(cx, cy, rx, ry, a0, a1) {
  const n = max(1, Math.ceil(Math.abs(a1 - a0) / (PI / 2) - 1e-9));
  const d = (a1 - a0) / n,
    k = (4 / 3) * Math.tan(d / 4);
  return Array.from({ length: n }, (_, i) => {
    const [c0, s0] = [cos(a0 + d * i), sin(a0 + d * i)],
      [c1, s1] = [cos(a0 + d * (i + 1)), sin(a0 + d * (i + 1))];
    return ["C", cx + rx * (c0 - k * s0), cy + ry * (s0 + k * c0), cx + rx * (c1 + k * s1), cy + ry * (s1 - k * c1), cx + rx * c1, cy + ry * s1];
  });
}
export const ellipse = (cx, cy, rx, ry) => [["M", cx + rx, cy], ...arc(cx, cy, rx, ry, 0, 2 * PI), ["Z"]];
const box = (x, y, w, h) => polyline([pt(x, y), pt(x + w, y), pt(x + w, y + h), pt(x, y + h)], true);
const lines = (...xy) => polyline(Array.from({ length: xy.length / 2 }, (_, i) => pt(xy[2 * i], xy[2 * i + 1])));
function roundRect(w, h, r) {
  r = clamp(r, 0, min(w, h) / 2);
  return [
    ["M", r, 0],
    ["L", w - r, 0],
    ...arc(w - r, r, r, r, -PI / 2, 0),
    ["L", w, h - r],
    ...arc(w - r, h - r, r, r, 0, PI / 2),
    ["L", r, h],
    ...arc(r, h - r, r, r, PI / 2, PI),
    ["L", 0, r],
    ...arc(r, r, r, r, PI, 1.5 * PI),
    ["Z"],
  ];
}

// An outline is a list of corners [x, y, r]: r is the radius the corner is
// rounded with, 3 at the least where two lines meet, as every shape's corners
// are a little round. A corner [x, y, 0, [x1, y1, x2, y2]] is reached by a
// curve.
function outline(corners, closed = true, rounded = true) {
  const v = [];
  for (const [x, y, r = 0, curve] of corners) {
    const last = v.at(-1);
    if (!last || curve || hypot(last.x - x, last.y - y) > 1e-9) v.push({ x, y, r: curve ? r : max(r, 3), curve });
  }
  const end = v.at(-1);
  if (closed && v.length > 1 && hypot(v[0].x - end.x, v[0].y - end.y) < 1e-9) {
    if (end.curve) v[0].curve = end.curve;
    v.pop();
  }
  const n = v.length;
  const turns = v.map((c, i) => {
    const before = v[(i + n - 1) % n],
      after = v[(i + 1) % n];
    const sharp = { in: c, out: c };
    if (!rounded || n < 3 || c.curve || after.curve || (!closed && (i === 0 || i === n - 1))) return sharp;
    // Two round corners share the side between them.
    const half = (q, shared) => (shared ? pt((q.x + c.x) / 2, (q.y + c.y) / 2) : q);
    const a = minus(half(before, before.r > 0 && (closed || i > 1)), c),
      b = minus(half(after, after.r > 0 && (closed || i + 1 < n - 1)), c);
    const la = length(a),
      lb = length(b);
    if (la < 1e-9 || lb < 1e-9) return sharp;
    const angle = Math.acos(clamp((a.x * b.x + a.y * b.y) / (la * lb), -1, 1));
    if (angle < 1e-6 || PI - angle < 1e-6) return sharp;
    let r = c.r,
      t = r / Math.tan(angle / 2);
    const most = min(la, lb) / 2;
    if (t > most) {
      t = most;
      r = most * Math.tan(angle / 2);
    }
    const p = plus(c, times(a, t / la)),
      q = plus(c, times(b, t / lb)),
      l = (4 / 3) * Math.tan((PI - angle) / 4) * r;
    return { in: p, out: q, arc: [minus(p, times(a, l / la)), minus(q, times(b, l / lb))] };
  });
  const path = [["M", turns[0].out.x, turns[0].out.y]];
  for (let i = 1; i < (closed ? n + 1 : n); i++) {
    const c = v[i % n],
      t = turns[i % n];
    if (c.curve) path.push(["C", ...c.curve, t.in.x, t.in.y]);
    else if (i < n || t.arc) path.push(["L", t.in.x, t.in.y]);
    if (t.arc) path.push(["C", t.arc[0].x, t.arc[0].y, t.arc[1].x, t.arc[1].y, t.out.x, t.out.y]);
  }
  return closed ? [...path, ["Z"]] : path;
}
const open = (corners) => outline(corners, false);
const sharp = (corners) => outline(corners, true, false);
// stretch has a path fill the box, where round points would stop short of it.
function stretch(path, w, h) {
  const b = bounds(path),
    sx = b.w > 1e-9 ? w / b.w : 1,
    sy = b.h > 1e-9 ? h / b.h : 1;
  return mapPath(path, (p) => pt((p.x - b.x) * sx, (p.y - b.y) * sy));
}
// edges is a box by its sides, kept in w by h and never inside out.
function edges(left, top, right, bottom, w, h) {
  [left, right] = [clamp(left, 0, w), clamp(right, 0, w)];
  [top, bottom] = [clamp(top, 0, h), clamp(bottom, 0, h)];
  if (right < left) left = right = (left + right) / 2;
  if (bottom < top) top = bottom = (top + bottom) / 2;
  return rect(left, top, right - left, bottom - top);
}

const cornered = (r) => (w, h) => ({ fill: outline([[0, 0, r], [w, 0, r], [w, h, r], [0, h, r]]) });
const polygon = (r, ...xy) => (w, h) => {
  const corners = Array.from({ length: xy.length / 2 }, (_, i) => [xy[2 * i] * w, xy[2 * i + 1] * h, r]);
  return { fill: stretch(outline(corners), w, h), raw: sharp(corners) };
};
const stretched = (corners) => (w, h) => {
  const c = corners(w, h);
  return { fill: stretch(outline(c), w, h), raw: sharp(c) };
};
const star = (n, inner, r) => {
  const p = Array.from({ length: 2 * n }, (_, i) => {
    const a = -PI / 2 + (i * PI) / n,
      k = i % 2 ? inner : 1;
    return [k * cos(a), k * sin(a)];
  });
  const [x0, x1] = [min(...p.map((q) => q[0])), max(...p.map((q) => q[0]))],
    [y0, y1] = [min(...p.map((q) => q[1])), max(...p.map((q) => q[1]))];
  return (w, h) => {
    const corners = p.map(([x, y]) => [((x - x0) / (x1 - x0)) * w, ((y - y0) / (y1 - y0)) * h, r]);
    return { fill: outline(corners), raw: sharp(corners) };
  };
};
function sparkle(w, h) {
  const t = 0.018;
  const quarter = [[0.565, 0.31], [0.69, 0.435], [0.97, 0.5 - t], [1.01, 0.5 - t / 3], [1.01, 0.5 + t / 3], [0.97, 0.5 + t]];
  const path = [["M", (0.5 + t) * w, 0.03 * h]];
  for (let n = 0; n < 4; n++) {
    const v = quarter.flatMap(([x, y]) => {
      for (let i = 0; i < n; i++) [x, y] = [1 - y, x];
      return [x * w, y * h];
    });
    path.push(["C", ...v.slice(0, 6)], ["C", ...v.slice(6)]);
  }
  const fill = stretch([...path, ["Z"]], w, h);
  return { fill, raw: fill };
}
const cap = (w, h) => min(h / 6, max(3.5, min(7, w * 0.06))); // how deep a cylinder's top is
function cylinder(w, h) {
  const r = cap(w, h),
    y = h - 1.7 * r,
    c = w / 2,
    f = 0.86,
    i = 0.7;
  return {
    fill: [
      ["M", 0, r],
      ["C", 0, r - r * K, c - K * c, 0, c, 0],
      ["C", c + K * c, 0, w, r - r * K, w, r],
      ["L", w, y],
      ["C", w, y + r, c + f * c, h, c, h],
      ["C", c - f * c, h, 0, y + r, 0, y],
      ["Z"],
    ],
    strokes: [
      [
        ["M", w - i, r + i],
        ["C", w - 2 * i, r + r * K, c + K * c, 2 * r, c, 2 * r],
        ["C", c - K * c, 2 * r, 2 * i, r + r * K, i, r + i],
      ],
    ],
  };
}
function queue(w, h) {
  const r = min(10, w / 4, h / 3),
    i = 0.75,
    strokes = [];
  for (let x = w - 8; x >= w - 16 && x > w / 2 + r; x -= 8)
    strokes.push([["M", x - r, i], ...arc(x - r, r, r, r - i, -PI / 2, 0), ["L", x, h - r], ...arc(x - r, h - r, r, r - i, 0, PI / 2)]);
  return { fill: roundRect(w, h, r), strokes };
}
function trapezoid(w, h) {
  const corners = [[0, 0, 1], [w, 0, 1], [w - w / 6, h, 1], [w / 6, h, 1]];
  return { fill: outline(corners), raw: sharp(corners) };
}
function bubble(w, h) {
  const rx = w / 2,
    ry = h / 2,
    x = 0.05 * w,
    y = 0.975 * h;
  const a = atan2((y - ry) / ry, (x - rx) / rx),
    a0 = a + PI / 18;
  return {
    fill: [["M", x, y], ["L", rx + rx * cos(a0), ry + ry * sin(a0)], ...arc(rx, ry, rx, ry, a0, a - PI / 18 + 2 * PI), ["Z"]],
  };
}
function rectBubble(w, h) {
  const x = (91 * w) / 120;
  const first = max(6, min(x - 9, w - 24)),
    last = max(24, min(x + 9, w - 6));
  return { fill: outline([[0, 0, 6], [w, 0, 6], [w, h, 6], [last, h, 2], [x, h + 15], [first, h, 2], [0, h, 6]]) };
}
const arrow = (ends) => (w, h) => {
  const a = min((45 * h) / 96, w / (ends === "both" ? 3 : 2)),
    n = (22 * h) / 96;
  const right = [[w - a, n], [w - a, 0, 1], [w, h / 2, 1], [w - a, h, 1], [w - a, h - n]],
    left = [[a, h - n], [a, h, 1], [0, h / 2, 1], [a, 0, 1], [a, n]];
  const corners = {
    right: [[0, n, 1], ...right, [0, h - n, 1]],
    left: [[w, n, 1], [w, h - n, 1], ...left],
    both: [...right, ...left],
  }[ends];
  return { fill: stretch(outline(corners), w, h) };
};
function documentShape(w, h) {
  const a = min(9, h * 0.12),
    r = min(6, w / 4, h / 4),
    low = h - 0.3 * a,
    high = h - 1.2 * a;
  const fill = stretch(
    [
      ["M", r, 0],
      ["L", w - r, 0],
      ...arc(w - r, r, r, r, -PI / 2, 0),
      ["L", w, high - r],
      ["C", w, high - r + K * r, w - r + K * r, high, w - r, high],
      ["C", 0.66 * w, high - a, 0.38 * w, low + a, r, low],
      ["C", r - K * r, low, 0, low - r + K * r, 0, low - r],
      ["L", 0, r],
      ...arc(r, r, r, r, PI, 1.5 * PI),
      ["Z"],
    ],
    w,
    h,
  );
  return { fill, raw: fill };
}
function fragment(w, h) {
  const tw = 0.9 * w,
    th = min(42, h);
  return { fill: outline([[0, 0], [0, th], [tw - 12, th], [tw, th - 12], [tw, 0]]), strokes: [box(0, 0, w, h)] };
}
// A cloud is three round lobes on a flat base, drawn 160 by 100. In a wider box
// its ends stay round, and what is between them is longer.
const cloud = (() => {
  const [left, top, right] = [[31, 69, 31], [73, 50, 50], [125, 65, 35]];
  function meet(a, b) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hypot(dx, dy);
    const k = (a[2] ** 2 - b[2] ** 2 + d * d) / (2 * d),
      n = Math.sqrt(max(0, a[2] ** 2 - k * k));
    const x = a[0] + (dx * k) / d,
      y = a[1] + (dy * k) / d;
    const [p, q] = [pt(x + (dy * n) / d, y - (dx * n) / d), pt(x - (dy * n) / d, y + (dx * n) / d)];
    return p.y < q.y ? p : q;
  }
  const angle = (l, p) => atan2(p.y - l[1], p.x - l[0]);
  function lobe([x, y, r], a0, a1) {
    while (a1 <= a0) a1 += 2 * PI;
    return arc(x, y, r, r, a0, a1);
  }
  const p = meet(left, top),
    q = meet(top, right);
  const path = [
    ["M", left[0], left[1] + left[2]],
    ...lobe(left, PI / 2, angle(left, p)),
    ...lobe(top, angle(top, p), angle(top, q)),
    ...lobe(right, angle(right, q), PI / 2),
    ["Z"],
  ];
  return (w, h) => {
    const sy = h / 100,
      sx = min(w / 160, sy);
    const middle = w / 160 > sy ? (w - sx * (160 - (q.x - p.x))) / (q.x - p.x) : sx;
    const fill = mapPath(path, ({ x, y }) =>
      pt(x > q.x ? w - (160 - x) * sx : x > p.x ? p.x * sx + (x - p.x) * middle : x * sx, y * sy),
    );
    return { fill, raw: fill };
  };
})();
const framed = (strokes) => (w, h) => ({ ...cornered(6)(w, h), strokes: strokes(w, h) });
function delay(w, h) {
  const c = min(39, w);
  return {
    fill: stretch(
      outline([
        [0, 0, 2],
        [w - c, 0],
        [w, h / 2, 0, [w - c + c * K, 0, w, h / 2 - (K * h) / 2]],
        [w - c, h, 0, [w, h / 2 + (K * h) / 2, w - c + c * K, h]],
        [0, h, 2],
      ]),
      w,
      h,
    ),
  };
}
function annotation(w, h) {
  const x = w - min(18, w),
    y = min(16, h);
  return { fill: outline([[0, 0, 1], [x, 0], [w, y], [w, h, 1], [0, h, 1]]), strokes: [open([[x, 0], [x, y, 1], [w, y]])] };
}
const store = (line) => (w, h) => ({
  fill: open([[w, h], [0, h, 6], [0, 0, 6], [w, 0]]),
  strokes: line ? [lines(min(36, w), 0, min(36, w), h)] : [],
});
function brace(w, h) {
  const t = (60 * h) / 121;
  return {
    strokes: [
      [
        ["M", 0, 0],
        ["C", 7.456, 0, 13.5, 6.044, 13.5, 13.5],
        ["L", 13.5, t - 14.5],
        ["C", 13.5, t - 9.36, 16.03, t - 4.549, 20.266, t - 1.637],
        ["L", 22.648, t],
        ["L", 20.266, t + 1.637],
        ["C", 16.03, t + 4.549, 13.5, t + 9.36, 13.5, t + 14.5],
        ["L", 13.5, h - 13.5],
        ["C", 13.5, h - 6.044, 7.456, h, 0, h],
      ],
    ],
  };
}
const ring = (inner) => (w, h) => {
  const r = w / 2,
    small = r * inner;
  const a = atan2(h / 2 - r, w - r),
    b = 1.5 * PI;
  return {
    fill: [
      ["M", r + r * cos(a), r + r * sin(a)],
      ...arc(r, r, r, r, a, b),
      ["L", r + small * cos(b), r + small * sin(b)],
      ...(small ? arc(r, r, small, small, b, a) : []),
      ["Z"],
    ],
  };
};
function component(w, h) {
  const k = min(1, h / 80),
    rh = 18 * k,
    g = (h - 12 * k) / 2 - rh;
  const corners = [
    [10, g], [10, 0, 6], [w, 0, 6], [w, h, 6], [10, h, 6], [10, h - g], [0, h - g, 6], [0, h - g - rh, 6],
    [10, h - g - rh], [10, g + rh], [0, g + rh, 6], [0, g, 6],
  ];
  const half = (y) => open([[9, y], [20, y, 6], [20, y + rh, 6], [9, y + rh]]);
  return { fill: outline(corners), raw: sharp(corners), strokes: [half(g), half(h - g - rh)] };
}
function componentIcon(w) {
  const x = w - 21,
    y = 7;
  const block = (a, b) => outline([[x, a, 1], [x + 6, a, 1], [x + 6, b, 1], [x, b, 1]]);
  return [
    open([[x + 3, y + 2], [x + 3, y, 2], [x + 14, y, 2], [x + 14, y + 12, 2], [x + 3, y + 12, 2], [x + 3, y + 10]]),
    lines(x + 3, y + 5, x + 3, y + 7),
    block(y + 2, y + 5),
    block(y + 7, y + 10),
  ];
}
const socket = (x, y, r) => [["M", x, y - r], ...arc(x, y, r, r, -PI / 2, PI / 2)];
function provided(w, h) {
  const r = min(h / 2, (w * 15) / 38);
  return { fill: ellipse(w - r, h / 2, r, r), strokes: [lines(0, h / 2, w - 2 * r, h / 2)] };
}
function required(w, h) {
  const r = min(h / 2, (w * 5) / 7);
  return { strokes: [socket(0, h / 2, r), lines(r, h / 2, w, h / 2)] };
}
function assembly(w, h) {
  const x = (w * 23) / 51,
    y = h / 2,
    r = min(h / 2, (w * 20) / 51),
    ball = 0.68 * r;
  return { fill: ellipse(x, y, ball, ball), strokes: [socket(x, y, r), lines(0, y, x - ball, y), lines(x + r, y, w, y)] };
}
const cubeDepth = (w, h) => min(9, w / 5, h / 5);
function cube(w, h) {
  const d = cubeDepth(w, h);
  return {
    fill: outline([[0, d, 4], [d, 0, 4], [w, 0, 4], [w, h - d, 4], [w - d, h, 4], [0, h, 4]]),
    strokes: [open([[1.5, d], [w - d, d, 4], [w - d, h - 1.5]]), lines(w - d - 1.2, d + 1.2, w - 1.2, 1.2)],
  };
}
function collection(w, h) {
  return {
    fill: outline([[0, 8, 4], [8, 8], [8, 0, 4], [w, 0, 6], [w, h - 8, 4], [w - 8, h - 8], [w - 8, h, 4], [0, h, 6]]),
    strokes: [open([[8, 8], [w - 8, 8, 6], [w - 8, h - 8]])],
  };
}

// A person, and the circles of a robustness diagram, stand over their names.
export const FIGURE_GAP = 6;
export const FIGURE_NAME = TEXT_SIZE * LINE;
const figureShare = { actor: 1.5, boundary: 42 / 52, control: 42 / 36, entity: 42 / 36 };
export const isFigure = (kind) => Object.hasOwn(figureShare, kind);
export const figureFull = (kind, w) => (w - 24) * figureShare[kind];
const figureHeight = (kind, w, h) => max(min(figureFull(kind, w), h - FIGURE_GAP - FIGURE_NAME), 0);
const figure = (kind, draw) => ({
  text: (w, h) => edges(0, figureHeight(kind, w, h) + FIGURE_GAP, w, h, w, h),
  draw: (w, h) => {
    const f = figureHeight(kind, w, h);
    return draw(w, f, (36 / 42) * f * 0.5);
  },
});
function person(w, f) {
  const half = min(w - 12, 0.84 * f) / 2,
    c = w / 2,
    top = 0.53 * f,
    r = 0.1 * f,
    y = f - r;
  return {
    fill: [
      ...ellipse(c, 0.23 * f, 0.23 * f, 0.23 * f),
      ["M", c - half, y],
      ["C", c - half, y - K * (y - top), c - K * half, top, c, top],
      ["C", c + K * half, top, c + half, y - K * (y - top), c + half, y],
      ["C", c + half, y + K * r, c + half - r + K * r, f, c + half - r, f],
      ["L", c - half + r, f],
      ["C", c - half + r - K * r, f, c - half, y + K * r, c - half, y],
      ["Z"],
    ],
  };
}
function boundary(w, f, r) {
  const gap = 0.6 * r,
    x = (w - 2 * r - gap) / 2,
    y = f - r;
  return { fill: ellipse(x + gap + r, y, r, r), strokes: [lines(x, y - 0.8 * r, x, y + 0.8 * r), lines(x, y, x + gap, y)] };
}
function control(w, f, r) {
  const x = w / 2,
    y = f - 2 * r;
  return {
    fill: ellipse(x, y + r, r, r),
    strokes: [lines(x + 0.55 * y, y - 0.95 * y, x - 0.4 * y, y, x + 0.55 * y, y + 0.95 * y)],
  };
}
const entity = (w, f, r) => ({ fill: ellipse(w / 2, f - r, r, r), strokes: [lines(w / 2 - r, f, w / 2 + r, f)] });

// The kinds. size is what one is made at and least the smallest it is; room is
// how far its text is from its top, right, bottom and left, a share of the
// shape below 1, or a function; sides are the points lines meet it at, top,
// right, bottom and left, where they aren't the middles of its box.
const none = () => ({});
const kind = (size, least, room, draw, sides) => ({
  size,
  least,
  sides,
  draw,
  ...(typeof room === "function" ? { text: room } : room ? { room } : { noText: true }),
});
const ten = [10, 10],
  eight = [8, 8, 8, 8],
  six = [6, 6, 6, 6];
const specs = {
  text: kind([100, 40], ten, [0, 0, 0, 0], none),
  note: kind([160, 160], ten, [12, 12, 12, 12], cornered(0)),
  rect: kind([120, 120], ten, six, cornered(0)),
  "round-rect": kind([120, 80], ten, six, cornered(8)),
  capsule: kind([120, 80], ten, [11 / 80, 13 / 120, 0.1375, 13 / 120], (w, h) => ({ fill: roundRect(w, h, h) })),
  ellipse: kind([80, 80], ten, [0.15, 0.15, 0.15, 0.15], (w, h) => ({ fill: ellipse(w / 2, h / 2, w / 2, h / 2) })),
  diamond: kind([120, 120], ten, [0.25, 0.25, 0.25, 0.25], polygon(1, 0, 0.5, 0.5, 0, 1, 0.5, 0.5, 1)),
  parallelogram: kind([120, 80], ten, [0.1, 25 / 120, 0.1, 25 / 120], polygon(1, 0, 1, 0.2248, 0, 1, 0, 0.7752, 1), [[0.5, 0], [0.9, 0.5], [0.5, 1], [0.1, 0.5]]),
  trapezoid: kind(
    [120, 80],
    ten,
    (w, h) => {
      const bottom = 1.5 * h - 8;
      return bottom > h ? edges(w / 6 + 8, 8, w - w / 6 - 8, h - 8, w, h) : edges(w / 4 + 8, 8, (3 * w) / 4 - 8, bottom, w, h);
    },
    trapezoid,
    [[0.5, 0], [0.93, 0.5], [0.5, 1], [0.07, 0.5]],
  ),
  hexagon: kind([98, 88], ten, [15 / 88, 16 / 98, 15 / 88, 16 / 98], polygon(1, 1, 0.5, 0.75, 1, 0.25, 1, 0, 0.5, 0.25, 0, 0.75, 0)),
  triangle: kind([108, 76], ten, [0.5, 25 / 108, 8 / 76, 25 / 108], polygon(1, 0, 1, 0.5, 0, 1, 1), [[0.5, 0], [0.753, 0.5], [0.5, 1], [0.247, 0.5]]),
  cylinder: kind([80, 100], [10, 40], (w, h) => edges(6, 2 * cap(w, h) + 2, w - 6, h - 2, w, h), cylinder),
  queue: kind([120, 60], [40, 10], (w, h) => edges(6, 6, max(w - 22, w / 2), h - 6, w, h), queue),
  document: kind([120, 80], [94, 45], [8, 8, 14, 8], documentShape, [[0.5, 0], [1, 0.5], [0.5, 0.9], [0, 0.5]]),
  cloud: kind(
    [140, 88],
    ten,
    (w, h) => edges(min(0.14 * w, 0.24 * h), 0.3 * h, w - min(0.14 * w, 0.24 * h), 0.92 * h, w, h),
    cloud,
    [[0.5, 0], [1, 0.66], [0.5, 1], [0, 0.7]],
  ),
  actor: { size: [104, 146], least: [44, 36], ...figure("actor", person) },
  pentagon: kind([88, 86], ten, [21 / 86, 17 / 88, 8 / 86, 17 / 88], polygon(1, 0, 0.3819, 0.5, 0, 1, 0.3819, 0.809, 1, 0.191, 1), [[0.5, 0], [0.97, 0.5], [0.5, 1], [0.03, 0.5]]),
  octagon: kind([120, 120], [20, 20], [19 / 120, 0.15, 19 / 120, 0.15], polygon(2, 0.2833, 0, 0.7167, 0, 1, 0.2833, 1, 0.7167, 0.7167, 1, 0.2833, 1, 0, 0.7167, 0, 0.2833)),
  cross: kind([120, 120], ten, [34 / 120, 34 / 120, 34 / 120, 34 / 120], polygon(1, 1, 0.277, 1, 0.723, 0.723, 0.723, 0.723, 1, 0.277, 1, 0.277, 0.723, 0, 0.723, 0, 0.277, 0.277, 0.277, 0.277, 0, 0.723, 0, 0.723, 0.277)),
  "right-triangle": kind([120, 80], [20, 20], [47 / 80, 53 / 120, 0.1, 8 / 120], polygon(1, 0, 0, 1, 1, 0, 1), [[0.5, 0.5], [0.5, 0.5], [0.5, 1], [0, 0.5]]),
  star: kind([104, 100], ten, [0.34, 0.25, 0.17, 0.25], star(5, 0.5, 3), [[0.5, 0], [0.91, 0.5], [0.5, 0.85], [0.09, 0.5]]),
  "four-point-star": kind([100, 100], ten, [0.3, 0.3, 0.3, 0.3], sparkle),
  "six-point-star": kind(
    [100, 100],
    [20, 20],
    [28 / 89, 21 / 89, 21 / 89, 21 / 89],
    polygon(0, 0.5121, 0, 0.6647, 0.2738, 1, 0.2738, 0.817, 0.5443, 0.9998, 0.8089, 0.666, 0.8089, 0.5121, 1, 0.3583, 0.8089, 0.0245, 0.8089, 0.2075, 0.5438, 0, 0.2738, 0.3595, 0.2738),
    [[0.5, 0], [0.65, 0.54], [0.5, 1], [0.35, 0.54]],
  ),
  burst: kind([100, 100], ten, [0.28, 0.25, 0.36, 0.24], star(12, 0.76, 2), [[0.5, 0.3], [0.8, 0.5], [0.5, 0.9], [0.1, 0.5]]),
  chevron: kind(
    [160, 80],
    [94, 37],
    [8, 38, 8, 35],
    stretched((w, h) => {
      const d = min(34, w / 2);
      return [[0, 0, 1], [w - d, 0, 2], [w, h / 2, 1], [w - d, h, 2], [0, h, 1], [d, h / 2, 1]];
    }),
    [[0.5, 0], [1, 0.5], [0.5, 1], [34, 0.5]],
  ),
  tag: kind([160, 80], [36, 20], [8, 34, 8, 8], stretched((w, h) => [[0, 0, 1], [w - min(34, w), 0, 2], [w, h / 2, 1], [w - min(34, w), h, 2], [0, h, 1]])),
  "forward-arrow": kind([168, 96], [70, 30], [30.5 / 96, 20, 30.5 / 96, 8], arrow("right")),
  "backward-arrow": kind([168, 96], [70, 30], [30.5 / 96, 8, 30.5 / 96, 20], arrow("left")),
  "double-arrow": kind([208, 96], [100, 30], [30.5 / 96, 35, 30.5 / 96, 35], arrow("both")),
  bubble: kind([120, 80], ten, [0.175, 17 / 120, 0.15, 17 / 120], bubble),
  "rect-bubble": kind([120, 72], [30, 30], [6, 6, 14 / 91.94, 6], rectBubble),
  pie: kind([110, 110], ten, null, ring(0)),
  "ring-sector": kind([110, 110], ten, null, ring(25 / 55)),
  cube: kind(
    [148, 106],
    [20, 20],
    (w, h) => edges(6, cubeDepth(w, h) + 6, w - cubeDepth(w, h) - 6, h - 6, w, h),
    cube,
  ),
  collection: kind([118, 68], [25, 25], [14, 14, 6, 6], collection),
  brace: kind([164, 120], [38, 53], [8, 8, 8, 30], brace),
  "brace-reverse": kind([164, 120], [38, 53], [8, 30, 8, 8], (w, h) => ({
    strokes: brace(w, h).strokes.map((p) => mapPath(p, (q) => pt(w - q.x, q.y))),
  })),
  "predefined-process": kind([120, 80], [36, 20], [8, 20, 8, 20], framed((w, h) => {
    const x = min(12, w / 2);
    return [lines(x, 0, x, h), lines(w - x, 0, w - x, h)];
  })),
  "data-process": kind([120, 110], [10, 33], [38, 8, 8, 8], framed((w, h) => [lines(w, min(28, h), 0, min(28, h))])),
  "manual-input": kind([120, 80], ten, [0.2, 8, 8, 8], polygon(1, 0, 1, 0, 0.2021, 1, 0, 1, 1), [[0.5, 0.2], [1, 0.5], [0.5, 1], [0, 0.5]]),
  "manual-operation": kind([120, 80], ten, [0.1, 20 / 120, 0.1, 20 / 120], polygon(1, 0.1664, 1, 0, 0, 1, 0, 0.8336, 1)),
  delay: kind([120, 80], [40, 60], [8, 11 / 120, 8, 8], delay),
  "off-page-connector": kind([120, 100], [100, 36], [8, 8, 30, 8], (w, h) => {
    const y = h - min(30, h);
    return { fill: stretch(outline([[0, 0, 1], [w, 0, 1], [w, y, 1], [w / 2, h, 1], [0, y, 1]]), w, h) };
  }),
  annotation: kind([120, 80], [30, 30], [8, 21, 8, 12], annotation),
  tape: kind([80, 80], ten, [0.15, 15 / 81, 0.175, 0.15], (w, h) => {
    const r = (40 * w) / 81;
    return { fill: ellipse(r, h / 2, r, h / 2), strokes: [lines(r, h, w, h)] };
  }),
  "data-store": kind([120, 80], ten, eight, (w, h) => ({ strokes: [lines(0, 0, w, 0), lines(w, h, 0, h)] })),
  "data-store-open": kind([156, 50], [46, 10], eight, store(false)),
  "data-store-divided": kind([156, 50], [46, 10], [8, 8, 8, 42], store(true)),
  start: kind([40, 40], [20, 20], null, (w, h) => ({ fill: ellipse(w / 2, h / 2, w / 2, h / 2) })),
  end: kind([40, 40], [20, 20], null, (w, h) => ({
    fill: ellipse(w / 2, h / 2, 0.35 * w, 0.35 * h),
    strokes: [ellipse(w / 2, h / 2, w / 2, h / 2)],
  })),
  fork: kind([80, 16], [20, 16], null, cornered(6)),
  fragment: kind([400, 240], [116, 116], [52, 8, 8, 8], fragment),
  "fragment-top": kind([400, 240], [116, 116], (w, h) => edges(8, 52, w - 8, h / 2 - h / 30, w, h), fragment),
  component: kind([160, 100], [90, 40], [8, 8, 8, 22], component, [[0.5, 0], [1, 0.5], [0.5, 1], [10, 0.5]]),
  "component-box": kind([160, 100], [80, 40], [8, 26, 8, 26], framed(componentIcon)),
  "provided-interface": kind([38, 30], [19, 15], null, provided),
  "required-interface": kind([28, 40], [14, 22], null, required),
  assembly: kind([54, 42], [28, 22], null, assembly),
  boundary: { size: [76, 68], least: [44, 48], ...figure("boundary", boundary) },
  control: { size: [64, 68], least: [44, 48], ...figure("control", control) },
  entity: { size: [64, 68], least: [44, 48], ...figure("entity", entity) },
  image: kind([320, 200], [8, 8], null, (w, h) => ({ fill: box(0, 0, w, h) })),
};
export const specOf = (name) => (Object.hasOwn(specs, name) ? specs[name] : specs.rect);
export const isDrawn = (name) => Object.hasOwn(specs, name);

// project moves a point on a side to where the outline is, straight across.
function project(path, i, p) {
  const [along, across] = i % 2 ? ["y", "x"] : ["x", "y"];
  let best = null;
  const found = (v) => {
    if (best === null || Math.abs(v - p[across]) < Math.abs(best - p[across])) best = v;
  };
  for (const s of segments(path)) {
    const n = s.curve ? 64 : 1;
    let a = s.p[0];
    for (let k = 1; k <= n; k++) {
      const b = pointAt(s, k / n);
      if (a[along] !== b[along] && (a[along] - p[along]) * (b[along] - p[along]) <= 0)
        found(a[across] + ((p[along] - a[along]) / (b[along] - a[along])) * (b[across] - a[across]));
      a = b;
    }
  }
  return best === null ? p : { ...p, [across]: best };
}
const middles = [[0.5, 0], [1, 0.5], [0.5, 1], [0, 0.5]];
const onGrid = (v) => [0, 0.5, 1].some((g) => Math.abs(v - g) < 1e-9);
// shapeOf is a kind's shape at a size, mirrored when flip says so: its paths,
// its text box, and where lines meet its top, right, bottom and left.
export function shapeOf(name, w, h, flip = "") {
  const spec = specOf(name),
    g = spec.draw(w, h);
  const share = (v, size) => (v < 1 ? v * size : v);
  let text = rect(w / 2, h / 2, 0, 0);
  if (spec.text) text = spec.text(w, h);
  else if (spec.room) {
    const [t, r, b, l] = spec.room;
    text = edges(share(l, w), share(t, h), w - share(r, w), h - share(b, h), w, h);
  }
  let sides = (spec.sides ?? middles).map(([x, y], i) => {
    const p = pt(x > 1 ? x : x * w, y * h);
    if (onGrid(p.x / w) && onGrid(p.y / h)) return p;
    const q = project(g.raw ?? box(0, 0, w, h), i, p);
    return pt(clamp(q.x, 0, w), clamp(q.y, 0, h));
  });
  let { fill = [], strokes = [] } = g;
  // along is a point a share of the way along a side, on the outline, or on
  // the box where a kind has only strokes.
  const along = (i, t) => {
    const p = i % 2 ? pt(i === 1 ? w : 0, t * h) : pt(t * w, i === 2 ? h : 0);
    return project(fill.length ? fill : box(0, 0, w, h), i, p);
  };
  if (flip) {
    const fx = flip.includes("h"),
      fy = flip.includes("v");
    const at = (p) => pt(fx ? w - p.x : p.x, fy ? h - p.y : p.y);
    fill = mapPath(fill, at);
    strokes = strokes.map((s) => mapPath(s, at));
    text = rect(fx ? w - text.x - text.w : text.x, fy ? h - text.y - text.h : text.y, text.w, text.h);
    if (fx) sides = [sides[0], sides[3], sides[2], sides[1]];
    if (fy) sides = [sides[2], sides[1], sides[0], sides[3]];
    sides = sides.map(at);
  }
  return { fill, strokes, text, sides, along };
}
// pictureSign stands for a picture that can't be shown: a frame, a hill and the
// sun.
export const pictureSign = (x, y, w, h) =>
  move(
    [
      ...cornered(3)(w, h).fill,
      ...lines(w * 0.08, h * 0.86, w * 0.36, h * 0.48, w * 0.56, h * 0.74, w * 0.7, h * 0.58, w * 0.92, h * 0.86),
      ...ellipse(w * 0.72, h * 0.3, h * 0.1, h * 0.1),
    ],
    x,
    y,
  );
