// The colors of a board in the light and the dark appearance. A color is
// ["#rrggbb", opacity], and null is none. The values are those of the
// specification's appendix B (vocabulary.mjs).
import { colors, notes } from "./vocabulary.mjs";

const INK = "#1c1917";
const paper = [
  { page: "#fffdf8", ink: INK, line: "#898683", label: "#73716d", other: INK },
  { page: "#000000", ink: "#efebe3", line: "#7c7a76", label: "#94928d", other: "#000000" },
];
const PENS = {
  text: ["#2b2f36", "#e8e8e8"], gray: ["#646a73", "#a6a6a6"], "gray-mid": ["#bbbfc4", "#5f5f5f"],
  purple: ["#9f6ff1", "#8c55ec"], blue: ["#5083fb", "#3370eb"], green: ["#32a645", "#35872a"],
  yellow: ["#ffe928", "#9c8702"], orange: ["#ed6d0c", "#b85e1a"], red: ["#f54a45", "#d14642"],
};
// The note a shape's color stands for.
const NOTE = { indigo: "blue" };
const noteName = (c) => {
  const name = c.replace(/-soft$/, "");
  return NOTE[name] ?? (Object.hasOwn(notes, name) ? name : c);
};
const FILLS = {
  capsule: "gray-soft", ellipse: "gray-soft", cylinder: "gray-soft", queue: "gray-soft", cloud: "gray-soft", actor: "gray-soft",
  start: "text", end: "text", fork: "text",
  "data-store": "none", brace: "none", "brace-reverse": "none", text: "none", image: "none", note: "yellow",
};
export const defaultFill = (kind) => FILLS[kind] ?? "card";

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
const over = ([c, a], bg) => {
  const [p, q] = [channels(c), channels(bg)];
  return hex(p.map((v, i) => v * a + q[i] * (1 - a)));
};
function luminance(c) {
  const [r, g, b] = channels(c).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const swatch = (c) => (c && Object.hasOwn(colors, c) ? colors[c] : null);

// palette resolves colors in one appearance.
export function palette(dark = false, page) {
  const at = dark ? 1 : 0,
    base = { ...paper[at], ...(page && { page }) },
    outline = [dark ? "#cbc8c1" : "#3e3b39", 1];
  // resolve is a color's fill: undefined for a name nobody knows.
  const resolve = (c) => {
    if (!c) return undefined;
    if (c === "none") return null;
    if (c.startsWith("#")) return [c, 1];
    const s = swatch(c);
    return s ? [s.fill[at], 1] : undefined;
  };
  const line = (c) => {
    const s = swatch(c)?.line;
    return s ? [s[at], 1] : resolve(c);
  };
  const contrasting = (fill) => {
    const seen = over(fill, base.page);
    return contrast("#ffffff", seen) > contrast(base.other, seen) ? "#ffffff" : base.other;
  };
  // on is the text on a fill of color c.
  const on = (c, fill) => {
    const s = swatch(c);
    if (s) return s.ink ? s.ink[at] : INK;
    return fill ? contrasting(fill) : base.ink;
  };
  function node(n) {
    const known = resolve(n.fill) !== undefined,
      name = known ? n.fill : defaultFill(n.kind);
    let fill = resolve(name),
      text = on(name, fill),
      stroke = null;
    if (n.kind === "note") {
      const note = notes[noteName(name)];
      if (note) [fill, text] = [[note[at], 1], INK];
    } else if (n.kind !== "text" && n.kind !== "image") {
      const s = swatch(name);
      if (name.startsWith("#")) stroke = ["#000000", 0.15];
      else if (!s || !s.line) stroke = outline;
      else stroke = s.outline && [s.outline[at], 1];
      // The ring round the dot tells the end from the start.
      if (n.kind === "end") stroke ??= fill;
    }
    const own = line(n.stroke),
      ink = resolve(n.color);
    if (own !== undefined) stroke = own;
    let color = ink === undefined ? [text, 1] : ink;
    if (n.opacity < 1) {
      const faded = (c) => c && [c[0], c[1] * n.opacity];
      [fill, stroke] = [faded(fill), faded(stroke)];
      // White on a strong fill can't be read on the same fill faded.
      if (ink === undefined && fill && contrast(text, over(fill, base.page)) < 4.5) color = [contrasting(fill), 1];
    }
    return { fill, stroke, text: color };
  }
  return {
    ...base,
    dark,
    node,
    contrasting,
    legible: (fill) => contrast(base.ink, over(fill, base.page)) >= 4.5,
    edge: (c) => {
      const own = line(c);
      return own === undefined ? [base.line, 1] : own;
    },
    // A highlighter is drawn in its light color in both appearances.
    pen(n) {
      const name = n.color ?? (n.highlight ? "yellow" : "text"),
        i = n.highlight ? 0 : at;
      const c = Object.hasOwn(PENS, name) ? PENS[name][i] : name === "none" ? null : name.startsWith("#") ? name : (swatch(name)?.fill[i] ?? PENS.text[at]);
      return c && [c, (n.highlight ? (dark ? 0.35 : 0.4) : 1) * (n.opacity ?? 1)];
    },
    map(n) {
      const fill = resolve(n.fill),
        root = fill ?? [dark ? "#f5bc3f" : "#ffc53d", 1],
        rootText = [fill ? on(n.fill, fill) : INK, 1],
        card = [dark ? INK : "#fffefb", 1],
        text = resolve(n.color) ?? [base.ink, 1];
      // A description is its title's ink, let through to what it is on.
      const faint = ([c, a], much, ground) => [over([c, a * much], ground[0]), 1];
      return {
        root,
        rootText,
        rootDesc: faint(rootText, 0.8, root),
        card,
        border: dark ? ["#ffffff", 0.16] : [INK, 0.14],
        shadow: dark ? ["#000000", 0.21] : ["#3a2a10", 0.0126],
        text,
        desc: faint(text, 0.64, card),
        edge: resolve(n.stroke) ?? (dark ? ["#ffffff", 0.28] : [INK, 0.26]),
        check: [dark ? "#6e6c68" : "#9a948a", 1],
      };
    },
  };
}
