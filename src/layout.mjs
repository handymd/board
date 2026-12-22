// A board laid out: where each node is, how large, and which way each line
// goes. boardOf gives what render.mjs draws, and layout the report of it that
// tests/render reads.
import { read, endText } from "./read.mjs";
import { rect, segments, samples } from "./geometry.mjs";
import { isDrawn, shapeOf } from "./shapes.mjs";
import { useMeasure, nodeText, labelText } from "./text.mjs";
import { fit } from "./fit.mjs";
import { layoutMap } from "./mindmap.mjs";
import { layer } from "./flow.mjs";
import { sequence } from "./sequence.mjs";
import { arrange } from "./arrange.mjs";
import { edgeShape } from "./route.mjs";
import { goAround } from "./around.mjs";
import { readData } from "./pictures.mjs";

const PICTURE = 480; // how long a picture is, at the most, that has no size
const point = (p) => p && { x: p[0], y: p[1] };
const end = (e) => (e.at ? { at: point(e.at) } : { ...e });

function pictureOf(src, find) {
  if (!src) return null;
  if (/^data:/i.test(src)) return readData(src);
  const p = find?.(src);
  return p?.href && p.width > 0 && p.height > 0 ? p : null;
}
function makeNode(n, line, round, options) {
  const unknown = !isDrawn(n.kind) && n.kind !== "ink" && n.kind !== "mindmap";
  const node = {
    ...n,
    id: n.name, kind: unknown ? "rect" : n.kind, unknown, line, round, w_: n.w,
    autoPlace: !n.at, autoSize: !n.size, x: n.at?.[0] ?? 0, y: n.at?.[1] ?? 0, w: n.size?.[0] ?? 0, h: n.size?.[1] ?? 0,
  };
  if (n.kind === "mindmap") {
    // A map is placed by its root, and its box is where it lays out.
    node.map = layoutMap(n.text ?? "", n.layout, n.split);
    const { x, y, w, h } = node.map.box;
    Object.assign(node, { x: node.x + x, y: node.y + y, w, h });
  } else if (n.kind === "image") {
    node.picture = pictureOf(n.src, options.picture);
    if (node.autoSize) {
      const { width: w, height: h } = node.picture ?? { width: 320, height: 200 };
      const k = Math.min(1, PICTURE / Math.max(w, h));
      [node.w, node.h] = [w, h].map((v) => Math.max(Math.round(v * k), 8));
    }
  } else if (node.autoSize) fit(node);
  return node;
}

export function boardOf(source, options = {}) {
  useMeasure(options.measure);
  const { items, implied = [] } = read(source);
  const board = { nodes: [], edges: [], arranges: [], flow: items.find((i) => i.layout)?.layout, order: [] },
    warnings = [];
  for (const i of items) {
    const warn = (what) => warnings.push("Line " + i.line + ": " + what);
    if (i.error) warn("invalid line");
    else if (i.ignored) warn("ignored option or kind");
    if (i.node) {
      const n = makeNode(i.node, i.line, i.written.startsWith("circle "), options);
      if (n.unknown) warn(i.node.kind + " shown as rectangle");
      if (n.src && !n.picture) warn("picture not shown: " + n.src.slice(0, 80));
      board.nodes.push(n);
      board.order.push(n);
    }
    if (i.arrange) board.arranges.push({ ...i.arrange, line: i.line });
    if (i.edge) {
      const e = { ...i.edge, from: end(i.edge.from), to: end(i.edge.to), via: (i.edge.via ?? []).map(point) };
      board.edges.push(e);
      board.order.push(e);
    }
  }
  for (const name of implied) {
    const n = makeNode({ name, text: name, kind: "round-rect" }, Infinity, false, options);
    board.nodes.push(n);
    board.order.push(n);
  }
  const byName = new Map(board.nodes.map((n) => [n.id, n]));
  // An end on a mind map is on one of its items, the root when it names none
  // there is.
  const nodeOf = ({ node, part }) => {
    const n = byName.get(node);
    if (!n?.map) return n && { ...n, key: node };
    const named = typeof part === "string" ? (Object.hasOwn(n.items ?? {}, part) ? n.items[part] : 0) : (part ?? 0);
    const index = n.map.items[named] ? named : 0,
      p = partBox(n, n.map.items[index]);
    return { kind: "capsule", ...p, key: node + "/" + index };
  };
  for (const e of board.edges) for (const x of [e.from, e.to]) if (x.part !== undefined && !byName.get(x.node)?.map) delete x.part;
  const free = board.nodes.filter((n) => n.autoPlace && n.kind !== "ink");
  if (free.length) {
    if (board.flow === "sequence") sequence(board, free);
    else if (board.arranges.length) arrange(board, free, nodeOf);
    else layer(board, free);
  }
  for (const n of board.nodes) {
    if (n.kind === "ink" || n.map) continue;
    n.outline = shapeOf(n.kind, n.w, n.h, n.flip);
    if (n.kind !== "image") n.words = nodeText(n, n.outline.text);
  }
  for (const e of [...board.edges, ...(board.lifelines ?? [])]) {
    e.shape = edgeShape(e, nodeOf);
    if (e.shape && e.label) e.words = labelText(e.label, e.shape.label, e.hint?.wide);
  }
  goAround(board, nodeOf);
  board.order.push(...(board.lifelines ?? []));
  board.order = board.order.filter((x) => x.id !== undefined || x.shape);
  return { board, warnings };
}
export const partBox = (n, p) => rect(n.x - n.map.box.x + p.x, n.y - n.map.box.y + p.y, p.w, p.h);

const list = (b) => [b.x, b.y, b.w, b.h];
function reportOf(x) {
  if (x.id !== undefined) {
    const d = { node: x.id, line: x.line, shape: x.unknown ? "rect" : x.kind, box: list(x) };
    if (x.text && x.kind !== "ink" && !x.map) d.text = x.text;
    if (x.words) d.textBox = list(x.words.box);
    if (x.map) d.parts = x.map.items.map((p) => list(partBox(x, p)));
    if (x.highlight) d.highlight = true;
    return { ...d, dash: x.dash ?? "solid" };
  }
  const points = x.route === "curve" ? segments(x.shape.path).flatMap(samples) : x.shape.points;
  const { start, end, route, via } = x;
  const name = (e) => endText({ ...e, at: e.at && [e.at.x, e.at.y] });
  return {
    ...(x.own && { own: true }),
    from: name(x.from), to: name(x.to), points: points.map((p) => [p.x, p.y]), start, end, route,
    ...(via.length && { via: via.map((p) => [p.x, p.y]) }),
    dash: x.dash ?? "solid",
    ...(x.label && { label: x.label, labelBox: list(x.words.box) }),
  };
}
export const report = ({ order }) => order.map(reportOf);
// layout is the report of a board. options are render's.
export function layout(source, options) {
  const { board, warnings } = boardOf(source, options);
  return { drawn: report(board), warnings };
}
