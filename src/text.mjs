// Setting text: how wide it is, and where its lines break. There is no font
// here to ask, so widths come from a table (widths.mjs), or from the measure
// a caller gives (useMeasure), as a page can with a canvas.
import { ascii, others } from "./widths.mjs";

export const LINE = 1.5; // the height of a line, in font sizes
export const TEXT_SIZE = 14;
export const NOTE_SIZE = 16;
export const LABEL_SIZE = 12;
export const LABEL_WIDE = 200; // how wide a label is before it wraps
const MONO = 0.6;

// A letter of Chinese, Japanese or Korean is as wide as it is high, and so is
// an emoji.
const square = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff00-\uff60\uffe0-\uffe6\p{Extended_Pictographic}]/u;
const mark = /[\p{M}\u200b-\u200f\ufe00-\ufe0f]/u;
function letter(c, bold) {
  const code = c.codePointAt(0),
    i = bold ? 1 : 0;
  const plain = (n) => ascii[400][n] + (ascii[700][n] - ascii[400][n]) * bold;
  if (code >= 32 && code < 127) return plain(code - 32);
  const other = others.get(code);
  if (other) return other[0] + (other[1] - other[0]) * bold;
  if (mark.test(c)) return 0;
  if (square.test(c)) return 1000;
  const base = c.normalize("NFD").charCodeAt(0);
  return base >= 32 && base < 127 ? plain(base - 32) : code < 32 ? 0 : 580 + 20 * i;
}
function tableMeasure(text, { size, weight, mono }) {
  const bold = Math.max(0, Math.min(1, (weight - 400) / 300));
  let sum = 0;
  for (const c of text) sum += mono && !square.test(c) ? MONO * 1000 : letter(c, bold);
  return (sum * size) / 1000;
}
let measure = tableMeasure;
export const cache = new Map();
// useMeasure has widths come from fn(text, { size, weight, italic, mono }), or
// from the table again without one.
export function useMeasure(fn = tableMeasure) {
  if (fn !== measure) cache.clear();
  measure = fn;
}

// A line may break after a space or a hyphen, and beside a square letter, but
// not before a mark that closes nor after one that opens. Korean breaks at its
// spaces.
export const closing = /^[\p{Pe}\p{Pf}、。，．：；！？!?,.:;%…‥・ー〜～」』】》〉）ぁぃぅぇぉっゃゅょァィゥェォッャュョ々]/u;
export const opening = /[\p{Ps}\p{Pi}「『【《〈（$¥￥]$/u;
const hangul = /[\uac00-\ud7a3]/;
export function pieces(text) {
  const out = [],
    korean = hangul.test(text);
  let part = "";
  for (const c of text) {
    const last = part.at(-1);
    const wide = !korean && (square.test(c) || square.test([...part].at(-1) ?? ""));
    const breaks =
      part &&
      ((last === " " && c !== " ") ||
        (/[\p{L}\p{N}][-–—]$/u.test(part) && /[\p{L}]/u.test(c)) ||
        (wide && c !== " " && !mark.test(c) && !closing.test(c) && !opening.test(part)));
    if (breaks) {
      out.push(part);
      part = "";
    }
    part += c;
  }
  if (part) out.push(part);
  return out;
}

export const keyOf = ({ text, size, width = 0, weight = 400, italic, mono }) =>
  [text, size, width, weight, italic ? "i" : "", mono ? "m" : ""].join("\x1f");
// layoutText sets text on lines, wrapped to width when there is one. Its w is
// the widest line without the spaces it ends with, and adv with them.
export function layoutText(style) {
  const key = keyOf(style),
    known = cache.get(key);
  if (known) return known;
  const { size, width = 0, weight = 400, italic, mono } = style;
  const wide = (s) => measure(s, { size, weight, italic, mono });
  const lines = [];
  let adv = 0;
  const add = (s) => {
    adv = Math.max(adv, wide(s));
    s = s.replace(/[ \t]+$/, ""); // not a rule's place
    lines.push({ s, w: s ? wide(s) : 0 });
  };
  for (const para of style.text.split(/\r\n|[\n\r]/)) {
    if (!width || wide(para.trimEnd()) <= width) {
      add(para);
      continue;
    }
    let line = "";
    for (let piece of pieces(para)) {
      if (line && wide((line + piece).trimEnd()) > width) {
        add(line);
        line = "";
      }
      // A word wider than the room breaks where it has to.
      while (wide(piece.trimEnd()) > width) {
        const chars = [...piece];
        let n = 1;
        while (n < chars.length && wide(chars.slice(0, n + 1).join("")) <= width) n++;
        if (n >= chars.length) break;
        add(chars.slice(0, n).join(""));
        piece = chars.slice(n).join("");
      }
      line += piece;
    }
    if (line) add(line);
  }
  const block = {
    lines,
    size,
    weight,
    adv,
    w: Math.max(0, ...lines.map((l) => l.w)),
    h: lines.length * size * LINE,
  };
  if (cache.size >= 4096) cache.clear();
  cache.set(key, block);
  return block;
}

const RULE = "\u00a0"; // a line that is a rule keeps its place with this
export const isRule = (s) => s === RULE;
// A line of three dashes or more in a shape is a rule across it, as people
// write between a class's name and its members.
const shown = (n) =>
  n.kind === "text" || n.kind === "note" || !n.text.includes("\n")
    ? n.text
    : n.text
        .split("\n")
        .map((l) => (/^\s*([─━—-])\1{2,}\s*$/.test(l) ? RULE : l))
        .join("\n");
export const styleOf = (n) => ({
  text: shown(n),
  size: n.fontSize ?? (n.kind === "note" ? NOTE_SIZE : TEXT_SIZE),
  // A shape's text is its name, a little heavier than prose.
  weight: n.bold ? 700 : n.kind === "text" || n.kind === "note" ? 400 : 500,
  italic: n.italic,
});

// wholeLines is as many lines of a text as a box holds, one at the least, the
// last ending in an ellipsis.
export function wholeLines(style, block, w, h) {
  const fit = Math.max(Math.trunc(h / (style.size * LINE) + 1e-6), 1);
  if (fit >= block.lines.length) return block;
  const keep = block.lines.slice(0, fit).map((l) => l.s);
  const last = [...keep[fit - 1]];
  while (last.length && layoutText({ ...style, width: 0, text: last.join("") + "…" }).w > w) last.pop();
  keep[fit - 1] = last.join("") + "…";
  return layoutText({ ...style, width: 0, text: keep.join("\n") });
}

// nodeText places a node's text in the text box of its shape: its lines, the
// point each is held by, and which end of it that point is.
export function nodeText(n, room) {
  if (!n.text || room.w <= 0) return null;
  const box = { x: n.x + room.x, y: n.y + room.y, w: room.w, h: room.h };
  const align = n.align ?? (n.kind === "text" ? "left" : "center");
  let style = { ...styleOf(n), width: box.w },
    block;
  if (n.kind === "text") {
    // A text box is as wide as its text. A line only a little wider than it
    // stays whole, as another font may set it so.
    const least = box.w * 1.1;
    const text = style.text
      .split("\n")
      .flatMap((l) =>
        layoutText({ ...style, text: l, width: 0 }).w <= least
          ? [l]
          : layoutText({ ...style, text: l, width: box.w + 1 }).lines.map((x) => x.s),
      )
      .join("\n");
    block = layoutText({ ...style, text, width: 0 });
  } else {
    block = layoutText(style);
    // A note with more text than it holds sets it smaller.
    if (n.kind === "note" && !n.fontSize)
      while (block.h > box.h && style.size > 12) {
        style = { ...style, size: Math.max(style.size - 2, 12) };
        block = layoutText(style);
      }
    if (block.h > box.h) block = wholeLines(style, block, box.w, box.h);
  }
  const pad =
    n.kind === "text" || n.kind === "note" ? 0 : Math.max(0, Math.min(5, (box.w - block.w) / 2));
  const x = align === "left" ? box.x + pad : align === "right" ? box.x + box.w - pad : box.x + box.w / 2;
  let y = box.y;
  if (n.kind !== "text" || block.h <= box.h) {
    const valign = block.h > box.h ? "middle" : (n.valign ?? "middle");
    y += (box.h - block.h) * { top: 0, middle: 0.5, bottom: 1 }[valign];
  }
  return { block, align, x, y, box: textBox(block, align, x, y) };
}
export const textBox = (block, align, x, y) => ({
  x: x - block.w * { left: 0, center: 0.5, right: 1 }[align],
  y,
  w: block.w,
  h: block.h,
});

// labelText sets the label of a line about a point: its box is the patch of the
// page behind it.
export function labelText(label, at = { x: 0, y: 0 }, wide = LABEL_WIDE) {
  const style = { text: label, size: LABEL_SIZE, weight: 500 };
  let block = layoutText(style);
  if (block.w > wide) block = layoutText({ ...style, width: wide });
  const y = at.y - block.h / 2;
  return {
    block,
    align: "center",
    x: at.x,
    y,
    box: { x: at.x - block.w / 2 - 4, y, w: block.w + 8, h: block.h },
  };
}
