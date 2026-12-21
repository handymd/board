// Rows, columns and grids: each is one block to the layout, its members set out
// in it, and the lines to what is in it are lines to it.
import { round, rect, length, minus } from "./geometry.mjs";
import { labelText } from "./text.mjs";
import { fit, PAD_X, MIN_W } from "./fit.mjs";
import { layer, freeOrigin, WIDE } from "./flow.mjs";
import { blocked, edgeShape } from "./route.mjs";

const GAP = 16, // between two nodes side by side
  FAR = 28, // where one of them is a row, a column or a grid
  ARROW = 44, // where a line goes between them
  LABEL = 36; // what that line needs besides its label
const { max } = Math;
const share = { left: 0, center: 0.5, right: 1, top: 0, middle: 0.5, bottom: 1 };
// Boxes sized to their texts are made as wide and as high as the ones beside
// them.
const boxes = new Set(["rect", "round-rect", "capsule", "note", "chevron"]);
const stretches = (n) => !!n && n.autoSize && !n.round && boxes.has(n.kind);

class Block {
  constructor(a, n) {
    Object.assign(this, { a, n, w: 0, h: 0, x: 0, y: 0, in: [], linkedX: 0, linkedY: 0 });
  }
  gaps() {
    if (this.a.gap !== undefined) return [this.a.gap, this.a.gap];
    const g = this.in.some((c) => c.a) ? FAR : GAP;
    return [max(g, this.linkedX), max(g, this.linkedY)];
  }
  measure() {
    const { a, n } = this;
    if (n) {
      if (n.kind === "note" && n.autoSize && n.text) fit(n, undefined, false);
      [this.w, this.h] = [n.w, n.h];
    }
    if (!a) return;
    for (const c of this.in) c.measure();
    this.narrow();
    const cols = a.way === "row" ? this.in.length : (a.columns ?? 1),
      rows = Math.ceil(this.in.length / cols);
    // A grid of more columns than members keeps no room for the others.
    const ws = Array(cols).fill(0),
      hs = Array(rows).fill(0);
    this.in.forEach((c, i) => {
      const r = Math.floor(i / cols);
      ws[i % cols] = max(ws[i % cols], c.w);
      hs[r] = max(hs[r], c.h);
    });
    const [gx, gy] = this.gaps();
    this.even(ws, gx);
    const tall = this.in.some((c) => c.a && c.a.way !== "row");
    let y = 0;
    hs.forEach((h, r) => {
      let x = 0;
      for (let i = 0; i < cols && r * cols + i < this.in.length; i++) {
        const c = this.in[r * cols + i];
        if (stretches(c.n)) {
          c.n.w = c.w = ws[i];
          if (a.way !== "column") c.n.h = c.h = h;
        }
        c.x = x + (ws[i] - c.w) * this.across(c, i);
        c.y = y + (h - c.h) * (share[a.valign] ?? (tall ? 0 : 0.5));
        x += ws[i] + gx;
      }
      y += h + gy;
    });
    this.w = ws.reduce((s, w) => s + w + gx, -gx);
    this.h = hs.reduce((s, h) => s + h + gy, -gy);
  }
  // narrow wraps the texts of a row of boxes sooner when it is wider than the
  // page.
  narrow() {
    const n = this.in.length;
    if (this.a.way !== "row" || n < 2 || !this.in.every((c) => stretches(c.n) && c.n.text)) return;
    const [gap] = this.gaps(),
      total = this.in.reduce((s, c) => s + c.w + gap, -gap),
      most = (WIDE - gap * (n - 1)) / n - 2 * PAD_X;
    if (total <= WIDE || most < MIN_W) return;
    for (const c of this.in) {
      fit(c.n, most, false);
      [c.w, c.h] = [c.n.w, c.n.h];
    }
  }
  // even makes the boxes side by side as wide as the widest, while the block is
  // no wider than the page.
  even(ws, gap) {
    if (this.a.way === "column") return;
    const inColumn = (i) => this.in.filter((_, k) => k % ws.length === i);
    const isColumn = (c) => c.a?.way === "column";
    const boxy = ws.map((_, i) =>
      inColumn(i).some((c) => stretches(c.n) || (isColumn(c) && c.in.some((k) => stretches(k.n)))),
    );
    const wide = max(0, ...ws.filter((_, i) => boxy[i]));
    if (ws.reduce((s, w, i) => s + (boxy[i] ? wide : w) + gap, -gap) > WIDE) return;
    boxy.forEach((is, i) => {
      if (!is) return;
      ws[i] = wide;
      for (const c of inColumn(i)) if (isColumn(c)) c.widen(wide);
    });
  }
  widen(w) {
    this.in.forEach((c, i) => {
      if (stretches(c.n)) c.n.w = c.w = w;
      c.x = (w - c.w) * this.across(c, i);
    });
    this.w = w;
  }
  // across is how far over a narrower member goes: a text and a row at the
  // left, a shape in the middle.
  across(c, col) {
    const text = c.n?.kind === "text",
      align = (text && c.n.align) || this.a.align;
    if (align) return share[align];
    return c.a || (text && (this.a.way !== "grid" || col === 0)) ? 0 : 0.5;
  }
  put(x, y) {
    if (this.n) [this.n.x, this.n.y] = [round(x), round(y)];
    for (const c of this.in) c.put(x + c.x, y + c.y);
  }
}

function build(board) {
  const { arranges } = board,
    as = new Map(arranges.map((a) => [a.name, a])),
    nodes = new Map(board.nodes.map((n) => [n.id, n]));
  const owner = new Map(); // what each name is a member of: the first that names it
  for (const a of arranges)
    for (const m of a.members) if (m !== "." && m !== a.name && !owner.has(m)) owner.set(m, a.name);
  const blocks = new Map(),
    root = new Map(),
    roots = [];
  const make = (id, top) => {
    const k = new Block(as.get(id));
    blocks.set(id, k);
    top ??= k;
    const taken = new Set();
    for (const m of k.a.members) {
      if (m === ".") {
        k.in.push(new Block());
        continue;
      }
      if (owner.get(m) !== id || taken.has(m)) continue;
      taken.add(m);
      if (as.has(m)) {
        if (blocks.has(m)) continue;
        const c = make(m, top);
        if (c.in.length) k.in.push(c);
      } else if (nodes.get(m)?.autoPlace) {
        k.in.push(new Block(undefined, nodes.get(m)));
        root.set(m, top.a.name);
      }
    }
    return k;
  };
  const start = (id) => {
    const k = make(id);
    if (k.in.length) roots.push(k);
  };
  for (const id of as.keys()) if (!owner.has(id)) start(id);
  for (const id of as.keys()) if (!blocks.has(id)) start(id); // those in each other

  // The gaps of the innermost block that holds both ends of a line have room
  // for it and its label.
  const owners = (id) => {
    const list = new Set();
    while ((id = owner.get(id)) && !list.has(id)) list.add(id);
    return list;
  };
  for (const e of board.edges) {
    if (e.from.node === e.to.node) continue;
    const over = owners(e.from.node),
      k = blocks.get([...owners(e.to.node)].find((id) => over.has(id) && blocks.has(id)));
    if (!k) continue;
    const label = e.label ? labelText(e.label).box : { w: 0, h: 0 };
    k.linkedX = max(k.linkedX, ARROW, e.label ? label.w + LABEL : 0);
    k.linkedY = max(k.linkedY, ARROW, e.label ? label.h + LABEL : 0);
  }
  for (const k of roots) k.measure();
  return { roots, root };
}

export function arrange(board, free, nodeOf) {
  const { roots, root } = build(board);
  const units = [
    ...roots.map((k) => ({ id: k.a.name, kind: "rect", w: k.w, h: k.h, x: 0, y: 0, line: k.a.line, block: k })),
    ...free.filter((n) => !root.has(n.id)),
  ].sort((a, c) => a.line - c.line);
  const ids = new Set(units.map((n) => n.id)),
    unitOf = (id) => root.get(id) ?? id;
  const between = board.edges.some(({ from, to }) => {
    const [f, t] = [unitOf(from.node), unitOf(to.node)];
    return f !== t && ids.has(f) && ids.has(t);
  });
  if (between) layer(board, units, root);
  else {
    // With no lines between them they follow each other as they are written.
    const p = freeOrigin(board.nodes);
    for (const n of units) {
      [n.x, n.y] = [p.x, p.y];
      if (board.flow === "right") p.x += n.w + FAR;
      else p.y += n.h + FAR;
    }
  }
  for (const { block, x, y } of units) block?.put(x, y);
  goRound(board, root, nodeOf);
}
// goRound has a line to what is in a block leave and come in by other sides
// where it would go through a node between.
function goRound(board, root, nodeOf) {
  const sides = ["top", "right", "bottom", "left"];
  for (const e of board.edges) {
    const { from, to } = e;
    if (!root.has(from.node) && !root.has(to.node)) continue;
    if (e.hint || e.route === "straight" || e.via.length || from.side || to.side || from.node === to.node) continue;
    const others = board.nodes
      .filter((n) => n.id !== from.node && n.id !== to.node && n.kind !== "ink")
      .map((n) => rect(n.x, n.y, n.w, n.h));
    const through = () => {
      const s = edgeShape(e, nodeOf);
      if (!s) return null;
      const p = s.points,
        on = p.slice(1).map((q, i) => [p[i], q]);
      return [
        others.filter((r) => on.some(([a, b]) => blocked(a, b, [r]))).length,
        on.reduce((sum, [a, b]) => sum + length(minus(b, a)), 0) + ARROW * p.length,
      ];
    };
    let best = through()?.[0];
    if (!best) continue;
    let found,
      least = Infinity;
    for (const a of sides)
      for (const b of sides) {
        e.hint = { from: a, to: b };
        const [n, l] = through();
        if (n < best || (n === best && found && l < least)) [best, least, found] = [n, l, e.hint];
      }
    e.hint = found;
  }
}
