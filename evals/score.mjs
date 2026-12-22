// Compares a diagram with an answer. It says every difference, so that a
// wrong mark can be found by reading.
import { form } from "./forms.mjs";
import { parts } from "./tasks.mjs";

export const plain = (s) =>
  String(s ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/&nbsp;|\u00a0/g, " ").replace(/#quot;|&quot;/g, '"').replace(/&amp;/g, "&").replace(/<\/?[a-z][^>]*>/gi, "").replace(/#(\d+);/g, (_, n) => String.fromCodePoint(n)).normalize("NFKC").replace(/\*\*|__|`/g, "").replace(/\\([+#~-])/g, "$1");
export const same = (s) => plain(s).toLowerCase().replace(/["'“”‘’\s]+/g, "").replace(/[。.]$/, "");
const words = (s) => plain(s).toLowerCase().split(/[^\p{L}\p{N}_-]+/u).map((w) => w.replace(/^[-_]+|[-_]+$/g, "")).filter(Boolean);
const step = (s) => plain(s).replace(/^\s*\(?\d+[.、:)）\s]+/, "");

// A word of the request itself on a line that was to have none ("the phone
// visits the gateway") is a fair reading, in any format. An edit has no such
// leave: its key has no request.
const sameEdge = (d, want, got) => {
  if (same(got.label) !== same(want.label) && !(d.kind === "seq" && same(step(got.label)) === same(want.label)) && !(!want.label && d.ask && same(d.ask).includes(same(got.label)) && !(Array.isArray(d.e) ? d.e : parts(d.e)).some((x) => same(x.label) === same(got.label)))) return false;
  const ends = got.a === want.from && got.b === want.to, back = got.a === want.to && got.b === want.from;
  if (!want.directed || (d.either || []).includes(want.from + want.to)) return ends || back;
  const [s, e] = got.heads;
  return (ends && e && !s) || (back && s && !e);
};

// between reads a relation drawn as a shape of its own, on the way from one
// table to another, as the line it stands for.
function between(g, L) {
  for (const w of L.filter((x) => x.label)) for (const n of g.nodes.filter((n) => same(n.text) === same(w.label))) {
    const at = g.edges.filter((e) => e.from === n.id || e.to === n.id);
    if (at.length !== 2 || at.some((e) => e.label)) continue;
    const [p, q] = at.map((e) => (e.from === n.id ? e.to : e.from));
    g.edges = g.edges.filter((e) => !at.includes(e)).concat({ from: p, to: q, label: n.text, heads: [false, false] });
    g.nodes = g.nodes.filter((m) => m !== n);
  }
}

// petals reads fields drawn round their table, each joined to it alone, as the
// table's own.
function petals(g, d) {
  const fields = Object.values(d.f).join(" ").split(" ").map(same), names = Object.values(d.n).map(same);
  for (const t of g.nodes.filter((n) => names.includes(same(n.text)))) for (const n of [...g.nodes]) {
    const at = g.edges.filter((e) => e.from === n.id || e.to === n.id);
    if (n === t || at.length !== 1 || at[0].label || !fields.includes(same(n.text)) || ![at[0].from, at[0].to].includes(t.id)) continue;
    t.text += "\n" + n.text;
    g.nodes = g.nodes.filter((m) => m !== n);
    g.edges = g.edges.filter((e) => e !== at[0]);
  }
}

export async function score(d, source, format) {
  const g = await form(source, format), bad = [];
  if (g.errors.length) return { g, valid: false, right: false, bad: g.errors.map((e) => "unreadable: " + e) };
  const L = Array.isArray(d.e) ? d.e : parts(d.e);
  if (d.f) { petals(g, d); between(g, L); }
  const found = {}, used = new Set();
  const titles = Object.keys(d.in || {}), seq = d.kind === "seq";
  for (const k in d.n) {
    const want = same(d.n[k]);
    const hits = g.nodes.filter((n) => !n.label && !n.frame && (d.f?.[k] ? same(plain(n.text).split("\n").find((x) => x.trim() && !/^[-<«]+/.test(x.trim())) ?? "") === want : same(n.text) === want));
    if (!hits.length) { bad.push(`missing: ${d.n[k]}`); continue; }
    if (hits.length > 1 && !seq) { bad.push(`twice: ${d.n[k]}`); }
    found[k] = hits; hits.forEach((h) => used.add(h));
    if (d.f?.[k]) { const w = words(hits[0].text); for (const f of d.f[k].split(" ")) if (!w.includes(plain(f).toLowerCase())) bad.push(`missing field: ${d.n[k]}.${f}`); }
  }
  const keyOf = (id) => Object.keys(found).find((k) => found[k].some((h) => h.id === id));
  // The messages of a sequence drawn by position go from lifeline to lifeline.
  let edges = g.edges.map((e) => ({ ...e, a: keyOf(e.from), b: keyOf(e.to) }));
  if (seq && format === "excalidraw") {
    const xs = Object.entries(found).map(([k, h]) => [k, h[0].box[0] + h[0].box[2] / 2]), gap = Math.min(...xs.flatMap(([, x], i) => xs.slice(i + 1).map(([, y]) => Math.abs(x - y))));
    const at = (x) => xs.map(([k, y]) => [Math.abs(x - y), k]).filter(([v]) => v < gap * 0.4).sort((a, b) => a[0] - b[0])[0]?.[1];
    edges = g.arrows.filter((a) => a.heads[0] || a.heads[1]).map((a) => ({ label: a.label, heads: a.heads, a: at(a.points[0][0]), b: at(a.points.at(-1)[0]), y: a.points[0][1] })).sort((p, q) => p.y - q.y);
  } else if (seq && !g.sequence) bad.push("not a sequence: nothing says the order");
  const left = [...edges], order = [];
  for (const w of L) {
    const i = left.findIndex((x) => sameEdge(d, w, x));
    if (i < 0) bad.push(`missing line: ${d.n[w.from]} ${w.directed ? "->" : "--"} ${d.n[w.to]}${w.label ? ` "${w.label}"` : ""}`);
    else {
      const [e] = left.splice(i, 1);
      order.push(edges.indexOf(e));
      // Inheritance is a triangle: a plain arrow says that one refers to the other.
      if (d.kind === "class" && w.directed && !e.triangle) bad.push(`not an inheritance arrow: ${d.n[w.from]} -> ${d.n[w.to]}`);
    }
  }
  if (seq && order.some((v, i) => i && v < order[i - 1])) bad.push("messages out of order");
  // A line without a head from a note of what is said to what it is about.
  const saying = (id) => { const n = g.nodes.find((n) => n.id === id); return n && (d.says || []).some((s) => same(n.text).includes(same(s))); };
  for (const e of left) if (!(!e.heads[0] && !e.heads[1] && (saying(e.from) || saying(e.to)))) bad.push(`extra line: ${d.n[e.a] ?? e.from ?? "?"} ${e.heads.map((h) => (h ? 1 : 0)).join("")} ${d.n[e.b] ?? e.to ?? "?"} "${plain(e.label)}"`);
  const everything = [...g.nodes.map((n) => n.text), ...g.edges.map((e) => e.label), ...(g.arrows || []).map((a) => a.label), ...g.says, ...g.frames.flatMap((f) => f.titles)].map(same);
  for (const s of d.says || []) if (!everything.some((x) => x.includes(same(s)))) bad.push(`not said: ${s}`);
  if (d.in) {
    const fits = (t) => (s) => same(s) === same(t);
    for (const t of titles) {
      const f = g.frames.find((f) => f.titles.some(fits(t))), names = d.in[t].split(" ");
      if (d.kind === "wall") {
        if (!f && !g.nodes.some((n) => fits(t)(n.text))) { bad.push(`missing title: ${t}`); continue; }
        for (const k of names) { const n = found[k]?.[0]; if (!n) continue; const is = f ? f.members.includes(n.id) : n.box && g.near && fits(t)(g.near(titles.map(fits), n)); if (!is) bad.push(`not in ${t}: ${d.n[k]}`); }
      } else if (!f) bad.push(`missing frame: ${t}`);
      else for (const k in d.n) { const n = found[k]?.[0]; if (n && f.members.includes(n.id) !== names.includes(k)) bad.push(`${names.includes(k) ? "not in" : "wrongly in"} ${t}: ${d.n[k]}`); }
    }
  }
  for (const n of g.nodes) {
    if (used.has(n) || n.frame || n.label || n.dot || n.plain || !same(n.text)) continue;
    if (titles.some((t) => same(t) === same(n.text)) || (d.says || []).some((s) => same(n.text).includes(same(s)))) continue;
    if (seq && format === "excalidraw") continue;
    bad.push(`extra: ${plain(n.text).replace(/\n/g, " / ")}`);
  }
  return { g, valid: true, right: !bad.length, bad };
}

const hues = { gray: /gray|grey/, red: /red/, orange: /orange/, yellow: /yellow/, green: /green/, blue: /blue/, purple: /purple|violet/ };
export function hue(c) {
  c = String(c || "").toLowerCase();
  for (const k in hues) if (hues[k].test(c)) return k;
  let m = /^#([0-9a-f]{3}|[0-9a-f]{6})\b/.exec(c);
  if (!m) return c;
  const h = m[1].length === 3 ? [...m[1]].map((x) => x + x).join("") : m[1], [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b);
  if (hi - lo < 10) return "gray";
  let t = hi === r ? ((g - b) / (hi - lo)) * 60 : hi === g ? 120 + ((b - r) / (hi - lo)) * 60 : 240 + ((r - g) / (hi - lo)) * 60;
  t = (t + 360) % 360;
  return t < 15 || t >= 330 ? "red" : t < 41 ? "orange" : t < 70 ? "yellow" : t < 170 ? "green" : t < 255 ? "blue" : "purple";
}

// scoreEdit asks two things: is what was asked for there, and is everything
// else as it was?
export async function scoreEdit(edit, { key, base }, before, after, format) {
  const s = await score(key, after, format), old = (await score({ ...base, e: parts(base.e) }, before, format)).g, g = s.g;
  if (!s.valid) return { ...s, done: false, side: [] };
  const side = [], wrong = [];
  const target = edit.node, find = (f, t) => f.nodes.find((n) => same(n.text) === same(t));
  const touched = (line) => (edit.op === "label" ? [edit.label, base.n[edit.edge.split(">")[0]]].every((w) => line.includes(w)) : false);
  for (const b of s.bad) {
    const about = edit.op === "rename" ? [base.n[target], key.n[target]] : edit.op === "insert" ? [edit.text] : edit.op === "remove" ? [base.n[target]] : [];
    const [f, t] = (edit.edge || "").split(">").map((k) => base.n[k]);
    const onEdge = edit.edge && b.includes("line:") && b.includes(f) && (b.includes(t) || (edit.to && b.includes(base.n[edit.to])));
    (about.some((w) => b.includes(w)) || onEdge || touched(b) ? wrong : side).push(b);
  }
  for (const k in key.n) {
    if (k === "zz") continue;
    const a = find(old, base.n[k]), b = find(g, key.n[k]);
    if (!a || !b) continue;
    if (a.shape !== b.shape) side.push(`shape of ${key.n[k]}: ${a.shape} -> ${b.shape}`);
    if (edit.op === "color" && k === target) { if (hue(b.fill) !== edit.color) wrong.push(`fill is ${b.fill || "none"}`); }
    else if ((a.fill || "") !== (b.fill || "")) side.push(`fill of ${key.n[k]}: ${a.fill || "none"} -> ${b.fill || "none"}`);
    if (edit.placed && a.box && b.box) {
      const moved = Math.hypot(a.box[0] - b.box[0], a.box[1] - b.box[1]) > 1, sized = Math.hypot(a.box[2] - b.box[2], a.box[3] - b.box[3]) > 1;
      if (moved || (sized && k !== target)) side.push(`moved: ${key.n[k]}`);
    }
  }
  return { ...s, done: !wrong.length, side, wrong, right: !wrong.length && !side.length };
}
