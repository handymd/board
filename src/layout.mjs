import { read, endText } from "./read.mjs";
import { kinds } from "./vocabulary.mjs";
const core = new Set(kinds.slice(0, 16));
const center = ([x, y, w, h]) => [x + w / 2, y + h / 2];
function makeNode(n, circle = false) {
  const shape = core.has(n.kind) ? n.kind : "rect";
  const font = n.fontSize ?? 15;
  const scale = shape === "diamond" ? 2 : 1;
  const limit = Math.max(1, Math.floor(((n.size?.[0] ?? 260) / scale - 20) / (font * 0.6)));
  const lines = (n.text ?? "").split(/[\n\r]/).flatMap((line) => {
    const chunks = [];
    let part = "",
      width = 0;
    for (const c of line) {
      const units = c.codePointAt(0) > 255 ? 2 : 1;
      if (width + units > limit && part) {
        const space = part.lastIndexOf(" ");
        chunks.push(space > 0 ? part.slice(0, space) : part);
        part = space > 0 ? part.slice(space + 1) : "";
        width = part.replace(/[^\x00-\xff]/gu, "xx").length;
      }
      part += c;
      width += units;
    }
    return [...chunks, part];
  });
  const len = Math.max(...lines.map((s) => s.replace(/[^\x00-\xff]/gu, "xx").length));
  const w = Math.max(104, len * font * 0.61 + 38) * scale;
  const h = Math.max(52, lines.length * font * 1.3 + 26) * scale;
  const size = n.size ?? (circle ? [Math.max(w, h), Math.max(w, h)] : [w, h]);
  return { ...n, node: n.name, shape, lines, font, box: [...(n.at ?? [0, 0]), ...size] };
}
function place(nodes, edges, groups, direction) {
  const fixed = [...nodes.values()].filter((n) => n.at);
  const taken = new Set(),
    children = new Set();
  for (const g of groups.values()) for (const id of g.members) children.add(id);
  const roots = [...groups.keys()].filter((id) => !children.has(id));
  function block(id) {
    if (taken.has(id) || id === ".") return null;
    taken.add(id);
    const n = nodes.get(id);
    if (n)
      return n.at
        ? null
        : {
            w: n.box[2],
            h: n.box[3],
            put(x, y) {
              n.box[0] = x;
              n.box[1] = y;
            },
          };
    const g = groups.get(id);
    if (!g) return null;
    const cells = g.members.map(block),
      cols = g.columns ?? (g.way === "row" ? cells.length : 1),
      gap = g.gap ?? 44;
    const widths = [],
      heights = [];
    cells.forEach((b, i) => {
      const col = i % cols,
        row = Math.floor(i / cols);
      widths[col] = Math.max(widths[col] ?? 0, b?.w ?? 0);
      heights[row] = Math.max(heights[row] ?? 0, b?.h ?? 0);
    });
    const total = (a) => a.reduce((s, v) => s + v + gap, 0);
    return {
      w: total(widths) - gap,
      h: total(heights) - gap,
      put(x, y) {
        cells.forEach((b, i) => {
          if (!b) return;
          const col = i % cols,
            row = Math.floor(i / cols);
          b.put(
            x +
              total(widths.slice(0, col)) +
              (widths[col] - b.w) * (g.align === "left" ? 0 : g.align === "right" ? 1 : 0.5),
            y +
              total(heights.slice(0, row)) +
              (heights[row] - b.h) * (g.valign === "top" ? 0 : g.valign === "bottom" ? 1 : 0.5),
          );
        });
      },
    };
  }
  let offset = Math.max(0, ...fixed.map((n) => n.box[0] + n.box[2] + 72));
  for (const id of roots) {
    const b = block(id);
    b.put(offset, 0);
    offset += b.w + 72;
  }
  const pending = new Set([...nodes.keys()].filter((id) => !nodes.get(id).at && !taken.has(id)));
  const parents = new Map([...pending].map((id) => [id, new Set()]));
  for (const { from, to } of edges)
    if (from.node !== to.node && pending.has(from.node)) parents.get(to.node)?.add(from.node);
  const layers = [];
  while (pending.size) {
    const ids = [...pending].filter((id) => ![...parents.get(id)].some((p) => pending.has(p)));
    if (!ids.length) ids.push(pending.values().next().value);
    for (const id of ids) pending.delete(id);
    layers.push(ids.map((id) => nodes.get(id)));
  }
  if (["left", "up"].includes(direction)) layers.reverse();
  const axis = ["left", "right"].includes(direction) ? 0 : 1,
    across = 1 - axis;
  const span = (layer) => layer.reduce((s, n) => s + n.box[across + 2] + 48, -48);
  const max = Math.max(0, ...layers.map(span));
  let depth = axis === 0 ? offset : 0;
  for (const layer of layers) {
    let pos = (max - span(layer)) / 2 + (axis === 1 ? offset : 0);
    const height = Math.max(...layer.map((n) => n.box[axis + 2]));
    for (const { box } of layer) {
      box[axis] = depth + (height - box[axis + 2]) / 2;
      box[across] = pos;
      pos += box[across + 2] + 48;
    }
    depth += height + 80;
  }
}
function anchor(e, box, target = [0, 0]) {
  if (e.at) return e.at;
  const [x, y, w, h] = box,
    [cx, cy] = center(box);
  const dx = target[0] - cx,
    dy = target[1] - cy;
  const side =
    e.side ?? (Math.abs(dx / w) > Math.abs(dy / h) ? (dx > 0 ? "right" : "left") : dy > 0 ? "bottom" : "top");
  const f = e.along ?? 0.5;
  return { left: [x, y + h * f], right: [x + w, y + h * f], top: [x + w * f, y], bottom: [x + w * f, y + h] }[
    side
  ];
}
// Try the two middle channels, then lanes outside either end.
function route(e, a, b, nodes) {
  const [x, y, w, h] = a,
    [u, v, r, s] = b;
  const horizontal = [(x + w + u) / 2, (u + r + x) / 2, Math.min(x, u) - 28, Math.max(x + w, u + r) + 28];
  const vertical = [(y + h + v) / 2, (v + s + y) / 2, Math.min(y, v) - 28, Math.max(y + h, v + s) + 28];
  const candidates = [];
  for (const k of horizontal) {
    const p = anchor({ ...e.from, side: k < x ? "left" : "right" }, a),
      q = anchor({ ...e.to, side: k < u ? "left" : "right" }, b);
    candidates.push([p, [k, p[1]], [k, q[1]], q]);
  }
  for (const k of vertical) {
    const p = anchor({ ...e.from, side: k < y ? "top" : "bottom" }, a),
      q = anchor({ ...e.to, side: k < v ? "top" : "bottom" }, b);
    candidates.push([p, [p[0], k], [q[0], k], q]);
  }
  function score(points) {
    // Avoid tiny stubs at a node and leave a lane for a return arrow.
    let cost = 0;
    if (v > y + h && points[0][1] !== y + h) cost += 80;
    if (v + s < y && points[0][1] === y) cost += 90;
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1],
        [u, v] = points[i];
      const length = Math.hypot(u - x, v - y);
      cost += length;
      if (i !== 2 && length < 12) cost += 100;
      for (const {
        box: [l, t, w, h],
      } of nodes.values()) {
        if (Math.min(x, u) < l + w && Math.max(x, u) > l && Math.min(y, v) < t + h && Math.max(y, v) > t)
          cost += 1e5;
      }
    }
    return cost;
  }
  return candidates.map((points) => ({ points, cost: score(points) })).sort((a, b) => a.cost - b.cost)[0]
    .points;
}
function connect(e, nodes) {
  const a = nodes.get(e.from.node)?.box,
    b = nodes.get(e.to.node)?.box;
  if ((!a && !e.from.at) || (!b && !e.to.at)) return;
  if (a && b && a !== b && !e.via && !e.from.side && !e.to.side && ["elbow", "sharp"].includes(e.route))
    return { ...e, from: endText(e.from), to: endText(e.to), points: route(e, a, b, nodes) };
  const start = anchor(e.from, a, e.to.at ?? center(b)),
    finish = anchor(e.to, b, e.from.at ?? center(a));
  const points = [start];
  if (a && a === b && !e.via) {
    const [x, y, w] = a;
    points.push([start[0], y - 28], [x + w + 28, y - 28], [x + w + 28, finish[1]]);
  }
  for (const p of [...(e.via ?? []), finish]) {
    const [x, y] = points.at(-1),
      [u, v] = p;
    if (e.route === "curve") {
      const len = Math.hypot(u - x, v - y) || 1;
      for (let i = 1; i < 16; i++) {
        const t = i / 16,
          d = (100 * t * (1 - t)) / len;
        points.push([x + (u - x) * t - (v - y) * d, y + (v - y) * t + (u - x) * d]);
      }
    } else if (e.route !== "straight" && x !== u && y !== v) {
      if (Math.abs(u - x) > Math.abs(v - y)) points.push([(x + u) / 2, y], [(x + u) / 2, v]);
      else points.push([x, (y + v) / 2], [u, (y + v) / 2]);
    }
    points.push(p);
  }
  return { ...e, from: endText(e.from), to: endText(e.to), points };
}
export function layout(source) {
  const { items, implied = [] } = read(source);
  const nodes = new Map(),
    groups = new Map(),
    edges = [];
  const warnings = [];
  for (const i of items) {
    if (i.error || i.ignored)
      warnings.push("Line " + i.line + (i.error ? ": invalid line" : ": ignored option or kind"));
    if (i.node) {
      const n = makeNode(i.node, i.written.startsWith("circle "));
      if (n.shape !== n.kind) warnings.push("Line " + i.line + ": " + n.kind + " shown as rectangle");
      nodes.set(n.name, n);
    }
    if (i.arrange) groups.set(i.arrange.name, i.arrange);
    if (i.edge) edges.push(i.edge);
  }
  const direction = items.find((i) => i.layout)?.layout;
  if (direction === "sequence") warnings.push("Sequence shown as ordinary flow");
  for (const name of implied) nodes.set(name, makeNode({ name, text: name, kind: "round-rect" }));
  place(nodes, edges, groups, direction);
  const drawn = items
    .map((i) => (i.node ? nodes.get(i.node.name) : i.edge ? connect(i.edge, nodes) : null))
    .filter(Boolean);
  return { drawn: [...drawn, ...implied.map((id) => nodes.get(id))], warnings };
}
