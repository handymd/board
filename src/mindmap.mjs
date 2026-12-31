// A mind map: a Markdown list laid out as a tree. The root is a pill and the
// other items cards, every subtree in the middle beside its parent, with
// elbows between them. An item's first line is its title, and the lines after
// it a description, set smaller and fainter under it.
import { layoutText, closing, opening } from "./text.mjs";
import { rect, bounds, polyline } from "./geometry.mjs";

const PAD = 6, // round the map
  CORNER = 6, // of the elbows
  MAX_TEXT = 260, // how wide an item's text is before it wraps
  EMPTY = 28; // the room an item without text keeps
export const CHECK = 15; // a check box's size
const CHECK_ROOM = CHECK + 7;
const levels = [
  { size: 16, weight: 600, pad: 16, h: 36, gap: 16, out: 40 },
  { size: 14.5, weight: 600, pad: 12, h: 32, gap: 8, out: 30 },
  { size: 14, weight: 400, pad: 12, h: 30, gap: 8, out: 30 },
];
const levelOf = (depth) => levels[Math.min(depth, 2)];
const DESC = { size: 12, weight: 400 }; // how a description is set
const highOf = ({ size }) => size * 1.4; // from one line to the next

// inline reads the marks in an item's text: its runs, each with how it is set.
export function inline(source, style = {}) {
  const runs = [];
  const add = (text, how = style) => {
    const last = runs.at(-1);
    if (last && JSON.stringify(last.style) === JSON.stringify(how)) last.text += text;
    else if (text) runs.push({ text, style: how });
  };
  const mark =
    /\\([!-/:-@[-`{-~])|(`+)(?!`)(.*?[^`])\2(?!`)|!?\[((?:\\.|[^\]\\])*)\]\((?:[^()\s]|\([^()]*\))*(?:\s+"[^"]*")?\)|(\*\*|__|~~)(?=\S)(.*?\S)\5|(?<![\p{L}\p{N}_])_(?=\S)([^_]*\S)_(?![\p{L}\p{N}_])|\*(?=\S)((?:\*\*.*?\*\*|[^*])*?[^\s*])\*(?!\*)/gu;
  let from = 0;
  for (const m of source.matchAll(mark)) {
    add(source.slice(from, m.index));
    from = m.index + m[0].length;
    const [, escaped, , code, words, pair, strong, under, em] = m;
    if (escaped) add(escaped);
    else if (code !== undefined) add(/^ .*\S.* $/.test(code) ? code.slice(1, -1) : code, { ...style, code: true });
    else {
      const [inner, how] = words !== undefined ? [words, {}] : pair ? [strong, pair === "~~" ? { strike: true } : { bold: true }] : [under ?? em, { italic: true }];
      for (const r of inline(inner, { ...style, ...how })) add(r.text, r.style);
    }
  }
  add(source.slice(from));
  return runs;
}

// readList reads a map's text as its tree. A text that is no list is a root
// alone, and several items at the top have an empty root over them.
export function readList(text) {
  const top = { lines: [], in: [] },
    stack = [{ indent: -1, item: top }];
  const lines = text.split(/\r\n|[\n\r]/);
  const item = /^(\s*)(?:[-+*]|\d{1,9}[.)])(?:\s+(.*))?$/;
  if (!item.test(lines.find((l) => l.trim()) ?? "")) {
    const plain = lines.map((l) => l.trim()).filter(Boolean);
    return { lines: plain.map((t) => [{ text: t, style: {} }]), in: [] };
  }
  for (const line of lines) {
    if (!line.trim()) continue;
    const m = line.match(item);
    if (!m) {
      stack.at(-1).item.lines.push(inline(line.trim()));
      continue;
    }
    const indent = m[1].replace(/\t/g, "    ").length;
    while (stack.at(-1).indent >= indent) stack.pop();
    let words = (m[2] ?? "").trimEnd();
    const name = words.match(/(?:^|\s)\^([\p{L}\p{N}_-]+)$/u);
    if (name && !/^\d+$/.test(name[1])) words = words.slice(0, name.index).trimEnd();
    const n = { in: [] },
      task = words.match(/^\[([ xX])\](?:\s+(.*))?$/);
    if (task) {
      n.todo = true;
      n.checked = task[1] !== " ";
      words = task[2] ?? "";
    }
    n.lines = [inline(words)];
    stack.at(-1).item.in.push(n);
    stack.push({ indent, item: n });
  }
  return top.in.length === 1 ? top.in[0] : top;
}

// setRuns gives each run of a line its place, and says how wide the line is.
function setRuns(runs, { size, weight }) {
  let x = 0,
    w = 0;
  const set = runs.map(({ text, style }) => {
    const how = {
      text,
      size: style.code ? size * 0.92 : size,
      weight: style.bold ? 700 : weight,
      italic: style.italic,
      mono: style.code,
    };
    const block = layoutText(how),
      run = { ...how, strike: style.strike, x, w: block.w };
    w = x + block.w;
    x += block.adv;
    return run;
  });
  return { runs: set, w, size, weight };
}
// cut is the runs from one place in their text to another, without the spaces
// at its ends.
function cut(runs, text, from, to) {
  const part = text.slice(from, to);
  from += part.length - part.trimStart().length;
  to = from + part.trim().length;
  const out = [];
  let at = 0;
  for (const r of runs) {
    const t = r.text.slice(Math.max(from - at, 0), Math.max(to - at, 0));
    if (t) out.push({ text: t, style: r.style });
    at += r.text.length;
  }
  return out;
}
const spaceless = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff00-\uffef]/u;
const HELD = 8; // how many breaks in a row marks take away
// tokens splits a text where its line may break: before a space, and beside a
// letter of a script written without them, but not before a mark that closes
// nor after one that opens. A long run of such marks breaks all the same. It
// is the text of the whole line, as a mark may be in another run than the
// letter it stands by.
function tokens(text) {
  const out = [];
  let part = "",
    last = "",
    held = 0;
  for (const c of text) {
    let breaks = c === " ";
    if (!breaks && part && (spaceless.test(c) || spaceless.test(last)))
      breaks = last === " " || !(closing.test(c) || opening.test(last)) || ++held > HELD;
    if (part && breaks) {
      out.push(part);
      part = "";
      held = 0;
    }
    part += c;
    last = c;
  }
  if (part) out.push(part);
  return out;
}
// wrap breaks a line of runs into lines no wider than an item's text goes.
function wrap(runs, how) {
  const whole = runs.map((r) => r.text).join("");
  runs = cut(runs, whole, 0, whole.length);
  const text = whole.trim(),
    line = (from, to) => setRuns(cut(runs, text, from, to), how);
  const one = line(0, text.length);
  if (one.w <= MAX_TEXT) return [one];
  const lines = [];
  let from = 0,
    to = 0;
  for (const token of tokens(text)) {
    if (to > from && line(from, to + token.length).w > MAX_TEXT) {
      lines.push(line(from, to));
      from = to + token.length - token.trimStart().length;
    }
    to += token.length;
  }
  lines.push(line(from, to));
  return lines;
}
const span = (kids, gap) => kids.reduce((sum, k) => sum + k.room + gap, kids.length ? -gap : 0);
// balanced is how many of the root's branches go to the right for the sides to
// be about as high as each other.
function balanced(kids, gap) {
  let best = 0,
    off = Infinity;
  for (let k = 0; k <= kids.length; k++) {
    const d = Math.abs(span(kids.slice(0, k), gap) - span(kids.slice(k), gap));
    if (d <= off) [best, off] = [k, d];
  }
  return best;
}
function elbow(x1, y1, x2, y2, upright) {
  // Drawn as for a branch to a side; upright has x and y changed about.
  const mid = (x1 + x2) / 2,
    r = Math.min(CORNER, Math.abs(y2 - y1) / 2, Math.abs(mid - x1)),
    dx = Math.sign(x2 - x1),
    dy = Math.sign(y2 - y1);
  const path = [["M", x1, y1]];
  if (r < 0.5) path.push(["L", mid, y1], ["L", mid, y2]);
  else {
    const turn = (ax, ay, cx, cy, bx, by) =>
      path.push(["L", ax, ay], ["C", ax + (cx - ax) * (2 / 3), ay + (cy - ay) * (2 / 3), bx + (cx - bx) * (2 / 3), by + (cy - by) * (2 / 3), bx, by]);
    turn(mid - dx * r, y1, mid, y1, mid, y1 + dy * r);
    turn(mid, y2 - dy * r, mid, y2, mid + dx * r, y2);
  }
  path.push(["L", x2, y2]);
  return upright ? path.map(([op, ...v]) => [op, ...v.map((_, i) => v[i ^ 1])]) : path;
}

// layoutMap lays a list out: its items, the root first and each before those
// under it, with their boxes, the elbows, and how large it all is.
export function layoutMap(text, way = "right", split) {
  const upright = way === "down" || way === "up",
    items = [],
    elbows = [];
  const build = (item, depth) => {
    const level = levelOf(depth),
      lines = [];
    // The title is the first line that says something, wrapped.
    let title = 0;
    for (const runs of item.lines.length ? item.lines : [[]]) {
      lines.push(...wrap(runs, title ? DESC : level));
      if (!title && lines.at(-1).runs.length) title = lines.length;
    }
    title ||= lines.length;
    let w = Math.max(...lines.map((l) => l.w));
    if (depth > 0 && !w) w = EMPTY;
    if (item.todo) w += CHECK_ROOM;
    const n = {
      depth, lines, title, level, x: 0, y: 0, todo: item.todo, checked: item.checked,
      w: Math.ceil(w) + 2 * level.pad,
      h: level.h + (title - 1) * highOf(level) + (lines.length - title) * highOf(DESC),
    };
    // Lines over a description start at the item's left, as its own do. The
    // root keeps them in its middle.
    if (depth > 0 && title < lines.length) n.left = level.pad + (item.todo ? CHECK_ROOM : 0);
    items.push(n);
    n.kids = item.in.map((k) => build(k, depth + 1));
    n.room = Math.max(upright ? n.w : n.h, span(n.kids, level.gap));
    return n;
  };
  const place = (n, kids, way) => {
    const { gap, out } = n.level,
      cx = n.x + n.w / 2,
      cy = n.y + n.h / 2;
    let at = (upright ? cx : cy) - span(kids, gap) / 2;
    for (const k of kids) {
      const mid = at + k.room / 2;
      if (upright) {
        const from = way === "down" ? n.y + n.h : n.y,
          to = way === "down" ? from + out : from - out;
        k.x = mid - k.w / 2;
        k.y = way === "down" ? to : to - k.h;
        elbows.push(elbow(from, cx, to, mid, true));
      } else {
        const from = way === "right" ? n.x + n.w : n.x,
          to = way === "right" ? from + out : from - out;
        k.x = way === "right" ? to : to - k.w;
        k.y = mid - k.h / 2;
        elbows.push(elbow(from, cy, to, mid));
      }
      place(k, k.kids, way);
      at += k.room + gap;
    }
  };
  const root = build(readList(text), 0);
  if (way === "both") {
    const k = Math.min(split ?? balanced(root.kids, root.level.gap), root.kids.length);
    place(root, root.kids.slice(0, k), "right");
    place(root, root.kids.slice(k), "left");
  } else place(root, root.kids, way);
  const all = bounds(items.flatMap((n) => polyline([{ x: n.x, y: n.y }, { x: n.x + n.w, y: n.y + n.h }])));
  return {
    items,
    elbows,
    // The box round the map, its root's top left at 0,0.
    box: rect(all.x - PAD, all.y - PAD, Math.ceil(all.w + 2 * PAD), Math.ceil(all.h + 2 * PAD)),
  };
}
export function middleOfLine(n, i) {
  const [high, small] = [highOf(n.level), highOf(DESC)],
    top = n.y + (n.h - n.title * high - (n.lines.length - n.title) * small) / 2;
  return i < n.title ? top + (i + 0.5) * high : top + n.title * high + (i - n.title + 0.5) * small;
}
export const middleOfText = (n) => n.x + (n.w + (n.todo ? CHECK_ROOM : 0)) / 2;
export const checkAt = (n) => ({ x: n.x + n.level.pad + CHECK / 2, y: middleOfLine(n, 0) });
