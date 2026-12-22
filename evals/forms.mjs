// Reads a diagram in any of the three formats into one form:
// nodes { id, text, box, fill, shape, plain }, edges { from, to, label, heads },
// frames { title, members }, columns [{ title, members }], says, and order when
// the diagram is a sequence.
import { JSDOM } from "jsdom";
import { read } from "../src/read.mjs";
import { render } from "../src/render.mjs";
import { problems } from "../src/problems.mjs";
import { readList } from "../src/mindmap.mjs";

const dom = new JSDOM("<body></body>", { pretendToBeVisual: true });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
for (const k of ["Element", "HTMLElement", "SVGElement", "Node", "DOMParser"]) globalThis[k] = dom.window[k];
const { default: mm } = await import("mermaid");
mm.initialize({ startOnLoad: false });
mm.setParseErrorHandler?.(() => {});

// block takes the diagram out of an answer.
export function block(answer, format) {
  const all = [...answer.matchAll(/```([\w-]*)[^\n]*\n([\s\S]*?)```/g)];
  const want = { board: ["board"], mermaid: ["mermaid"], excalidraw: ["json", "excalidraw"] }[format];
  const hit = all.find((m) => want.includes(m[1].toLowerCase())) || all[0];
  if (hit) return hit[2].replace(/\n$/, "");
  const open = /```[\w-]*\n([\s\S]*)$/.exec(answer);
  return (open ? open[1] : answer).trim();
}

const within = (a, b, by = 0) => a[0] >= b[0] - by && a[1] >= b[1] - by && a[0] + a[2] <= b[0] + b[2] + by && a[1] + a[3] <= b[1] + b[3] + by;
const mid = (b) => [b[0] + b[2] / 2, b[1] + b[3] / 2];
const area = (b) => b[2] * b[3];

// stack joins boxes that stand on one another, the same width and touching:
// the name of a table and its fields. The top one keeps its place, and lines
// to the others are its lines.
function stack(out) {
  out.same = new Map();
  for (const n of [...out.nodes].sort((a, b) => (a.box?.[1] ?? 0) - (b.box?.[1] ?? 0))) {
    if (!n.box || n.plain || n.under) continue;
    for (;;) {
      const next = out.nodes.find((m) => m !== n && m.box && !m.plain && !m.under && Math.abs(m.box[0] - n.box[0]) < 2 && Math.abs(m.box[2] - n.box[2]) < 2 && Math.abs(m.box[1] - n.box[1] - n.box[3]) < 2);
      if (!next) break;
      next.under = n;
      out.same.set(next.id, n.id);
      n.text = [n.text, next.text].filter(Boolean).join("\n");
      n.box = [n.box[0], n.box[1], n.box[2], n.box[3] + next.box[3]];
    }
  }
  out.nodes = out.nodes.filter((n) => !n.under);
}

// geometry finds the frames and the columns of a diagram that only says where
// things are. A frame is a box with other boxes in it, and its title is its
// own text, or a text in it or just over it.
function geometry(out) {
  stack(out);
  const boxes = out.nodes.filter((n) => n.box && !n.plain), plain = out.nodes.filter((n) => n.box && n.plain);
  const holds = new Map(boxes.map((f) => [f, boxes.filter((n) => n !== f && area(n.box) < area(f.box) && within(n.box, f.box, 3))]));
  for (const p of plain) {
    if (!p.text) continue;
    const c = mid(p.box), home = boxes.filter((b) => c[0] >= b.box[0] && c[0] <= b.box[0] + b.box[2] && c[1] >= b.box[1] && c[1] <= b.box[1] + b.box[3]).sort((a, b) => area(a.box) - area(b.box))[0];
    if (home) { p.home = home; if (!holds.get(home).length) { home.text = [home.text, p.text].filter(Boolean).join("\n"); p.gone = true; } }
  }
  for (const [f, inside] of holds) {
    if (!inside.length) continue;
    f.frame = true;
    const titles = [f.text, ...plain.filter((p) => p.home === f || (!p.home && Math.abs(p.box[1] + p.box[3] - f.box[1]) < 45 && mid(p.box)[0] > f.box[0] - 10 && mid(p.box)[0] < f.box[0] + f.box[2] + 10)).map((p) => p.text)].filter(Boolean);
    out.frames.push({ titles, members: inside.map((n) => n.id), box: f.box, id: f.id });
  }
  out.nodes = out.nodes.filter((n) => !n.gone);
  // The column of a node is asked for by title: see score.mjs.
  out.near = (titles, node) => {
    const heads = titles.map((t) => out.nodes.find((n) => t(n.text))).filter(Boolean);
    const over = heads.filter((h) => mid(h.box)[1] < mid(node.box)[1]);
    return over.sort((a, b) => Math.abs(mid(a.box)[0] - mid(node.box)[0]) - Math.abs(mid(b.box)[0] - mid(node.box)[0]))[0]?.text;
  };
}

function ofBoard(source) {
  const out = { nodes: [], edges: [], frames: [], says: [], errors: problems(source, "en").filter((p) => p.error).map((p) => p.message), warnings: problems(source, "en").filter((p) => !p.error).map((p) => p.message) };
  const items = read(source).items, nodes = new Map(items.filter((i) => i.node && !i.error).map((i) => [i.node.name ?? i.node.id, i.node]));
  out.sequence = items.some((i) => i.layout && /sequence/.test(JSON.stringify(i.layout)));
  let n = 0;
  for (const x of render(source).drawn) {
    if (x.own) continue;
    if (x.node && x.shape === "mindmap") {
      const walk = (e, up) => { const id = x.node + ".." + n++; out.nodes.push({ id, text: (e.lines || []).map((l) => l.map((r) => r.text ?? "").join("")).join("\n"), box: null, shape: "item" }); if (up) out.edges.push({ from: up, to: id, label: "", heads: [false, false] }); (e.in || []).forEach((c) => walk(c, id)); };
      [].concat(readList(nodes.get(x.node)?.text ?? "")).forEach((r) => walk(r));
    } else if (x.node) {
      const it = nodes.get(x.node);
      out.nodes.push({ id: x.node, text: it?.text || x.text || "", box: x.box, fill: it?.fill ?? "", shape: x.shape, plain: x.shape === "text", raw: it });
    } else if (x.points) out.edges.push({ from: String(x.from).split(".")[0], to: String(x.to).split(".")[0], label: x.label || "", heads: [x.start !== "none", x.end !== "none"], triangle: /triangle/.test(x.start + x.end), dash: x.dash });
  }
  geometry(out);
  for (const e of out.edges) { e.from = out.same.get(e.from) ?? e.from; e.to = out.same.get(e.to) ?? e.to; }
  return out;
}

async function ofMermaid(source) {
  const out = { nodes: [], edges: [], frames: [], says: [], errors: [], warnings: [] };
  let g;
  try { g = await mm.mermaidAPI.getDiagramFromText(source); } catch (e) { out.errors.push(String(e.message).split("\n").slice(0, 3).join(" ")); return out; }
  const db = g.db, type = g.type;
  out.type = type;
  if (type === "sequence") {
    out.sequence = true;
    for (const [id, a] of db.getActors()) out.nodes.push({ id, text: a.description, shape: a.type });
    for (const m of db.getMessages()) {
      const s = typeof m.message === "string" ? m.message : m.message?.text || "";
      if (m.from && m.to && m.type !== 2 && ![17, 18].includes(m.type)) out.edges.push({ from: m.from, to: m.to, label: s, heads: [false, true] });
      else if (s) out.says.push(s);
    }
    return out;
  }
  const d = db.getData();
  if (type === "er") {
    for (const [, e] of db.getEntities()) out.nodes.push({ id: e.id, text: [e.alias || e.label, ...e.attributes.map((a) => [a.name, a.type, a.comment].join(" "))].join("\n"), shape: "table" });
    for (const r of db.getRelationships()) out.edges.push({ from: r.entityA, to: r.entityB, label: r.roleA, heads: [false, false] });
    return out;
  }
  if (type === "class" || type === "classDiagram") {
    for (const [, c] of db.getClasses()) out.nodes.push({ id: c.id, text: [c.label || c.id, ...c.members.concat(c.methods).map((m) => m.text)].join("\n"), shape: "class" });
    for (const r of db.getRelations()) out.edges.push({ from: r.id1, to: r.id2, label: r.title || "", heads: [r.relation.type1 !== "none", r.relation.type2 !== "none"], triangle: [r.relation.type1, r.relation.type2].includes(1) });
    return out;
  }
  const raw = type.startsWith("flowchart") ? db.getVertices() : new Map(), classes = type.startsWith("flowchart") ? db.getClasses() : new Map();
  for (const n of d.nodes) {
    if (n.isGroup) { out.frames.push({ titles: [n.label], members: [], id: n.id }); continue; }
    const v = raw.get(n.id), css = [...(v?.styles || []), ...(v?.classes || []).flatMap((c) => classes.get(c)?.styles || [])].join(";");
    out.nodes.push({ id: n.id, text: n.label ?? "", shape: n.shape, fill: /fill:\s*([^;,]+)/.exec(css)?.[1] ?? "", dot: /^state(Start|End)/.test(n.shape || "") });
  }
  const up = new Map(d.nodes.map((n) => [n.id, n.parentId]));
  for (const f of out.frames) f.members = out.nodes.filter((n) => { for (let p = up.get(n.id); p; p = up.get(p)) if (p === f.id) return true; return false; }).map((n) => n.id);
  for (const e of d.edges) out.edges.push({ from: e.start, to: e.end, label: e.label || "", heads: type === "mindmap" ? [false, false] : [!!e.arrowTypeStart && !/open|none/.test(e.arrowTypeStart), !!e.arrowTypeEnd && !/open|none/.test(e.arrowTypeEnd)], dash: e.pattern });
  return out;
}

const wide = (s, size) => Math.max(...s.split("\n").map((l) => [...l].reduce((w, c) => w + (c.charCodeAt(0) > 0x2e80 ? 1 : 0.5), 0))) * size;
function ofExcalidraw(source) {
  const out = { nodes: [], edges: [], frames: [], says: [], errors: [], warnings: [] };
  let list;
  try { list = JSON.parse(source); if (!Array.isArray(list)) list = list.elements; if (!Array.isArray(list)) throw new Error("not a list of elements"); } catch (e) { out.errors.push(e.message); return out; }
  for (const x of [...list]) if (x?.type === "delete") { const ids = String(x.ids ?? "").split(",").map((s) => s.trim()); list = list.filter((y) => !(ids.includes(y.id) || ids.includes(y.containerId))); }
  const text = (x) => (typeof x.label === "string" ? x.label : x.label?.text) ?? "", by = new Map(list.map((x) => [x.id, x])), arrows = [];
  for (const x of list) {
    if (["rectangle", "ellipse", "diamond"].includes(x.type)) out.nodes.push({ id: x.id, text: text(x), box: [+x.x, +x.y, +x.width, +x.height], fill: x.backgroundColor ?? "", shape: x.type });
    else if (x.type === "frame") out.nodes.push({ id: x.id, text: x.name ?? "", box: [+x.x, +x.y, +x.width, +x.height], shape: "frame" });
    else if (x.type === "arrow" || x.type === "line") arrows.push({ x, label: text(x) });
  }
  for (const x of list) {
    if (x.type !== "text") continue;
    const size = x.fontSize || 20, t = String(x.text ?? ""), host = by.get(x.containerId);
    if (host?.type === "arrow") { const a = arrows.find((a) => a.x === host); a.label = a.label || t; continue; }
    const shape = host && out.nodes.find((n) => n.id === host.id);
    if (shape) { shape.text = [shape.text, t].filter(Boolean).join("\n"); continue; }
    out.nodes.push({ id: x.id, text: t, box: [+x.x, +x.y, wide(t, size), t.split("\n").length * size * 1.25], shape: "text", plain: true });
  }
  for (const a of arrows) {
    const p = Array.isArray(a.x.points) && a.x.points.length > 1 ? a.x.points : [[0, 0], [+a.x.width || 0, +a.x.height || 0]];
    a.points = p.map((q) => [a.x.x + q[0], a.x.y + q[1]]);
    a.heads = [!!a.x.startArrowhead, a.x.type === "arrow" && a.x.endArrowhead !== null];
  }
  out.arrows = arrows;
  geometry(out);
  const home = (q) => {
    const far = (b) => Math.hypot(Math.max(b[0] - q[0], 0, q[0] - b[0] - b[2]), Math.max(b[1] - q[1], 0, q[1] - b[1] - b[3]));
    return out.nodes.filter((n) => !n.frame && n.text).map((n) => [far(n.box), n]).filter(([d]) => d < 30).sort((a, b) => a[0] - b[0])[0]?.[1].id;
  };
  const end = (bind, q) => { const id = bind && by.has(bind.elementId) ? by.get(bind.elementId).containerId || bind.elementId : home(q); return out.same.get(id) ?? id; };
  // A text by itself next to an arrow without one is that arrow's label.
  for (const n of out.nodes.filter((n) => n.plain && !n.home)) {
    const c = mid(n.box), near = arrows.filter((a) => !a.label && a.x.type === "arrow").map((a) => { let d = 1e9; for (let i = 1; i < a.points.length; i++) { const [p, q] = [a.points[i - 1], a.points[i]], l = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 || 1, t = Math.max(0, Math.min(1, ((c[0] - p[0]) * (q[0] - p[0]) + (c[1] - p[1]) * (q[1] - p[1])) / l)); const e = [p[0] + t * (q[0] - p[0]) - c[0], p[1] + t * (q[1] - p[1]) - c[1]]; d = Math.min(d, Math.hypot(Math.max(0, Math.abs(e[0]) - n.box[2] / 2), Math.max(0, Math.abs(e[1]) - n.box[3] / 2))); } return [d, a]; }).sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < 25) { near[1].label = n.text; n.label = true; }
  }
  for (const a of arrows) {
    const from = end(a.x.startBinding, a.points[0]), to = end(a.x.endBinding, a.points.at(-1));
    if (!from && !to && !a.heads[0] && !a.heads[1]) continue; // a line that joins nothing is decoration
    out.edges.push({ from, to, label: a.label, heads: a.heads, triangle: /triangle/.test(`${a.x.startArrowhead} ${a.x.endArrowhead}`), points: a.points, dash: a.x.strokeStyle });
  }
  return out;
}

export async function form(source, format) {
  try { return await { board: ofBoard, mermaid: ofMermaid, excalidraw: ofExcalidraw }[format](source); }
  catch (e) { return { nodes: [], edges: [], frames: [], says: [], errors: ["reader: " + e.message], warnings: [], broke: true }; }
}
