// Writes an answer in each of the three formats, with no model: the originals
// of the edits, and the right answers the scoring is tried on.
import { render } from "../src/render.mjs";
import { parts, fills } from "./tasks.mjs";

const linesOf = (d) => (Array.isArray(d.e) ? d.e : parts(d.e));
const esc = (s) => s.replace(/"/g, '\\"');
// heir says that a line is an inheritance; `plain` writes it wrong, as a test.
const heir = (d, x) => d.kind === "class" && x.directed && !d.plain;
const kindOf = (d, k) => (linesOf(d).filter((x) => x.from === k && x.label).length > 1 && d.kind === "flow" ? "diamond" : "rect");
const hex = { purple: "#d0bfff", orange: "#ffd8a8", green: "#b2f2bb", red: "#ffc9c9", blue: "#a5d8ff", yellow: "#fff3bf" };
const body = (d, k, nl) => [d.n[k], ...(d.f?.[k] ? d.f[k].split(" ") : [])].join(nl);

// spots places the nodes of a diagram with frames: a column for each.
function spots(d) {
  const at = {}, frames = [];
  const cols = [["", d.outside || ""], ...Object.entries(d.in)];
  cols.forEach(([title, names], i) => {
    names.split(" ").filter(Boolean).forEach((k, j) => (at[k] = [i * 320 + 40, j * 140 + 60, 160, 60]));
    if (title) frames.push([title, [i * 320 + 10, 0, 220, names.split(" ").length * 140 + 20]]);
  });
  return { at, frames };
}

export function board(d, { placed, colored } = {}) {
  const L = linesOf(d), F = colored ? d.fills || fills(d) : {}, out = [];
  const fill = (k) => (F[k] ? ` fill=${F[k]}-soft` : "");
  const arrow = (x) => `${x.from} ${x.directed ? "->" : "--"} ${x.to}${x.label ? ` "${esc(x.label)}"` : ""}${heir(d, x) ? " end=triangle-open" : ""}`;
  if (d.kind === "wall") {
    const c = Object.entries(d.in);
    out.push(`row wall: ${c.map((_, i) => "col" + i).join(" ")}`);
    c.forEach(([t, m], i) => out.push(`column col${i}: head${i} ${m}`));
    c.forEach(([t], i) => out.push(`text head${i} "${t}" bold`));
    for (const k in d.n) out.push(`rect ${k} "${esc(d.n[k])}"`);
    return out.join("\n");
  }
  if (d.kind === "seq") out.push("layout sequence");
  if (d.in) {
    const { at, frames } = spots(d);
    frames.forEach(([t, b], i) => out.push(`rect frame${i} ${b[0]},${b[1]} ${b[2]}x${b[3]} "${t}" valign=top dashed`));
    for (const k in d.n) out.push(`rect ${k} ${at[k][0]},${at[k][1]} ${at[k][2]}x${at[k][3]} "${esc(d.n[k])}"`);
  } else for (const k in d.n) out.push(`${kindOf(d, k)} ${k} "${esc(body(d, k, "\\n"))}"${fill(k)}`);
  for (const x of L) out.push(arrow(x));
  (d.says || []).forEach((s, i) => out.push(`note say${i} "${s}"`));
  if (!placed) return out.join("\n");
  const at = {};
  for (const x of render(out.join("\n")).drawn) if (x.node) at[x.node] = x.box.map(Math.round);
  return out.map((l) => { const m = /^(\S+) (\w+) "/.exec(l); return m && at[m[2]] ? `${m[1]} ${m[2]} ${at[m[2]][0]},${at[m[2]][1]} ${at[m[2]][2]}x${at[m[2]][3]} ${l.slice(m[0].length - 1)}` : l; }).join("\n");
}

export function mermaid(d, { colored } = {}) {
  const L = linesOf(d), F = colored ? d.fills || fills(d) : {}, out = [], t = (s) => `"${s.replace(/"/g, "#quot;")}"`;
  if (d.kind === "seq") {
    out.push("sequenceDiagram");
    for (const k in d.n) out.push(`    participant ${k} as ${d.n[k]}`);
    (d.says || []).forEach((s) => out.push(`    Note over a: ${s}`));
    for (const x of L) out.push(`    ${x.from}->>${x.to}: ${x.label}`);
  } else if (d.kind === "mind") {
    out.push("mindmap");
    const walk = (k, n) => { out.push("  ".repeat(n) + `${k}[${t(d.n[k])}]`); L.filter((x) => x.from === k).forEach((x) => walk(x.to, n + 1)); };
    walk("a", 1);
  } else if (d.kind === "wall") {
    out.push("kanban");
    Object.entries(d.in).forEach(([c, m], i) => { out.push(`  col${i}[${t(c)}]`); m.split(" ").forEach((k) => out.push(`    ${k}[${t(d.n[k])}]`)); });
  } else if (d.kind === "class") {
    out.push("classDiagram");
    for (const k in d.n) out.push(`  class ${k}[${t(d.n[k])}] {`, ...d.f[k].split(" ").map((f) => "    " + f), "  }");
    for (const x of L) out.push(x.directed ? `  ${x.to} ${d.plain ? "<--" : "<|--"} ${x.from}${x.label ? " : " + x.label : ""}` : `  ${x.from} -- ${x.to} : ${x.label}`);
  } else {
    out.push("flowchart TD");
    const node = (k) => { const s = t(body(d, k, "<br/>")); return kindOf(d, k) === "diamond" ? `${k}{${s}}` : `${k}[${s}]`; };
    const framed = Object.values(d.in || {}).join(" ").split(" ");
    for (const k in d.n) if (!framed.includes(k)) out.push("  " + node(k));
    Object.entries(d.in || {}).forEach(([c, m], i) => out.push(`  subgraph frame${i}[${t(c)}]`, ...m.split(" ").map((k) => "    " + node(k)), "  end"));
    for (const x of L) out.push(`  ${x.from} ${x.directed ? "-->" : "---"}${x.label ? `|${t(x.label)}|` : ""} ${x.to}`);
    for (const k in F) out.push(`  style ${k} fill:${hex[F[k]]}`);
  }
  return out.join("\n");
}

export function excalidraw(d, { colored } = {}) {
  const L = linesOf(d), F = colored ? d.fills || fills(d) : {}, out = [];
  const shape = (type, id, b, text, more) => out.push({ type, id, x: b[0], y: b[1], width: b[2], height: b[3], ...more, ...(text ? { label: { text, fontSize: 18 } } : {}) });
  const text = (id, x, y, s) => out.push({ type: "text", id, x, y, text: s, fontSize: 18 });
  const line = (i, x, p, bind) => out.push({ type: "arrow", id: "line" + i, x: p[0][0], y: p[0][1], width: Math.abs(p.at(-1)[0] - p[0][0]), height: Math.abs(p.at(-1)[1] - p[0][1]), points: p.map((q) => [q[0] - p[0][0], q[1] - p[0][1]]), endArrowhead: x.directed ? (heir(d, x) ? "triangle" : "arrow") : null, ...(bind ? { startBinding: { elementId: x.from, fixedPoint: [0.5, 1] }, endBinding: { elementId: x.to, fixedPoint: [0.5, 0] } } : {}), ...(x.label ? { label: { text: x.label, fontSize: 16 } } : {}) });
  const names = Object.keys(d.n);
  if (d.kind === "seq") {
    names.forEach((k, i) => { shape("rectangle", k, [i * 260, 0, 160, 60], d.n[k]); out.push({ type: "arrow", id: "life" + k, x: i * 260 + 80, y: 60, width: 0, height: L.length * 50 + 40, points: [[0, 0], [0, L.length * 50 + 40]], endArrowhead: null, strokeStyle: "dashed" }); });
    L.forEach((x, i) => line(i, x, [[names.indexOf(x.from) * 260 + 80, 100 + i * 50], [names.indexOf(x.to) * 260 + 80, 100 + i * 50]]));
    (d.says || []).forEach((s, i) => text("say" + i, -200, 100 + i * 50, s));
  } else if (d.kind === "wall") {
    Object.entries(d.in).forEach(([c, m], i) => { text("head" + i, i * 260, 0, c); m.split(" ").forEach((k, j) => shape("rectangle", k, [i * 260, 50 + j * 80, 200, 60], d.n[k])); });
  } else {
    const at = {}, pts = [];
    if (d.in) {
      const s = spots(d); Object.assign(at, s.at);
      s.frames.forEach(([t, b], i) => { shape("rectangle", "frame" + i, b, ""); text("title" + i, b[0] + 10, b[1] + 8, t); });
      L.forEach((x) => pts.push([[at[x.from][0] + 80, at[x.from][1] + 60], [at[x.to][0] + 80, at[x.to][1]]]));
    } else {
      const r = (v) => Math.round(v * 1.5);
      for (const x of render(board(d)).drawn) { if (x.node) at[x.node] = x.box.map(r); else if (x.points) pts.push(x.points.map((p) => p.map(r))); }
    }
    for (const k of names) shape(kindOf(d, k) === "diamond" ? "diamond" : "rectangle", k, at[k], body(d, k, "\n"), F[k] ? { backgroundColor: hex[F[k]], fillStyle: "solid" } : {});
    L.forEach((x, i) => line(i, x, pts[i], true));
  }
  return "[\n" + out.map((x) => "  " + JSON.stringify(x)).join(",\n") + "\n]";
}
