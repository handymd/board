// A board as an SVG. A shape is its fill, then its outline inside it, so that
// two shapes side by side don't overlap, then the lines it only strokes, then
// its text. A line is its path and its heads, and every label comes last, on a
// patch of the page, so that no line strikes it through.
import { rect, union, inset, contains, overlaps, bounds, move, pathData, number, polyline, times, minus } from "./geometry.mjs";
import { boardOf, partBox, report } from "./layout.mjs";
import { LINE, LABEL_SIZE, isRule, layoutText, wholeLines } from "./text.mjs";
import { trimmed, headPath, headInset } from "./route.mjs";
import { pictureSign } from "./shapes.mjs";
import { palette, defaultFill } from "./palette.mjs";
import { drawInk } from "./ink.mjs";
import { CHECK, checkAt, middleOfLine, middleOfText } from "./mindmap.mjs";

const PAD = 16, // round the board
  LINE_WIDTH = 1.25,
  HEAD_GAP = 4; // how far short of a node a head stops
const SANS = "Figtree, system-ui, -apple-system, 'Segoe UI', Roboto, 'PingFang SC', 'Hiragino Sans', 'Microsoft YaHei', 'Noto Sans CJK SC', sans-serif";
const MONO = "ui-monospace, Menlo, Consolas, monospace";

const escape = (s) =>
  s
    .replace(/[\0-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, "")
    .replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const tag = (name, attrs, inner) => {
  const list = Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => ` ${k}="${typeof v === "number" ? number(v) : v}"`);
  return `<${name}${list.join("")}${inner === undefined ? "/>" : ">" + inner + `</${name}>`}`;
};
const opacity = (a) => (a < 1 ? String(+a.toFixed(4)) : undefined);
const fill = (c) => ({ fill: c[0], "fill-opacity": opacity(c[1]) });
const stroke = (c, width) => ({ fill: "none", stroke: c[0], "stroke-opacity": opacity(c[1]), "stroke-width": width });
function dashes(dash, width) {
  if (dash === "dotted") return number(width) + " " + number(width + 2);
  const l = width >= 5 ? 8 : width >= 3 ? 6 : 4;
  return dash === "dashed" ? l + " " + l : undefined;
}
const boxed = (b) => ({ x: b.x, y: b.y, width: b.w, height: b.h });

// write is a text as nodeText or labelText set it, a text element a line.
function write({ block, align, x, y }, color, n = {}) {
  const lines = block.lines.map(({ s }, i) =>
    s && !isRule(s)
      ? tag("text", { x, y: y + (i + 0.5) * block.size * LINE + block.size * 0.37, "xml:space": "preserve" }, escape(s))
      : "",
  );
  const under = [n.underline && "underline", n.strike && "line-through"].filter(Boolean).join(" ");
  return tag(
    "g",
    {
      "font-size": block.size,
      "font-weight": block.weight === 400 ? undefined : block.weight,
      "font-style": n.italic ? "italic" : undefined,
      "text-decoration": under,
      "text-anchor": { left: undefined, center: "middle", right: "end" }[align],
      ...fill(color),
    },
    lines.join(""),
  );
}

function drawShape(n, colors, ink, id) {
  const { fill: outline, strokes, text } = n.outline,
    width = n.width ?? 1,
    out = [];
  const look = colors.stroke && { "stroke-miterlimit": 10, "stroke-dasharray": dashes(n.dash, width) };
  if (outline.length) {
    const d = pathData(move(outline, n.x, n.y));
    if (colors.fill) out.push(tag("path", { d, ...fill(colors.fill) }));
    if (n.kind === "image") out.push(drawPicture(n, ink));
    if (look) {
      out.push(tag("clipPath", { id }, tag("path", { d })));
      out.push(tag("path", { d, ...stroke(colors.stroke, 2 * width), ...look, "clip-path": `url(#${id})` }));
    }
  }
  if (look) {
    // A line of dashes in the text is a rule across the shape.
    const [x0, x1] = ["rect", "round-rect", "component-box"].includes(n.kind)
      ? [0, n.w]
      : [text.x, text.x + text.w].map((x, i) => (n.kind === "cube" ? x + (i ? 6 : -6) : x));
    const rules = (n.words?.block.lines ?? []).flatMap(({ s }, i) => {
      const y = n.words?.y - n.y + (i + 0.5) * n.words?.block.size * LINE;
      return isRule(s) ? [polyline([{ x: x0, y }, { x: x1, y }])] : [];
    });
    for (const s of [...strokes, ...rules])
      out.push(tag("path", { d: pathData(move(s, n.x, n.y)), ...stroke(colors.stroke, width), ...look }));
  }
  if (n.words && ink) out.push(write(n.words, ink, n));
  return out.join("");
}
function drawPicture(n, p) {
  const fade = n.opacity ?? 1;
  if (n.picture) {
    const [h, v] = ["h", "v"].map((f) => n.flip?.includes(f));
    return tag(
      "image",
      {
        ...boxed(n),
        preserveAspectRatio: { cover: "xMidYMid slice", fill: "none" }[n.fit],
        opacity: opacity(fade),
        transform: h || v ? `matrix(${h ? -1 : 1} 0 0 ${v ? -1 : 1} ${number(h ? 2 * n.x + n.w : 0)} ${number(v ? 2 * n.y + n.h : 0)})` : undefined,
        href: escape(n.picture.href),
      },
      n.text ? tag("title", {}, escape(n.text)) : undefined,
    );
  }
  // What stands for a picture that can't be shown, with what the board says of
  // it.
  const out = [tag("rect", { ...boxed(n), rx: 4, ...fill([p.ink, 0.06 * fade]) })];
  const ink = [p.label, fade],
    room = n.w - 20,
    name = n.text || (/^data:/i.test(n.src ?? "") ? "" : (n.src ?? "").split(/[?#]/)[0].split(/[\\/]/).pop());
  let block;
  if (name && room >= 40 && n.h >= 20 + LABEL_SIZE * LINE) {
    const style = { text: name, size: LABEL_SIZE, weight: 500, width: room };
    block = wholeLines(style, layoutText(style), room, n.h - 20);
  }
  const h = 20 + (block ? block.h + 8 : 0),
    x = n.x + n.w / 2,
    sign = n.w >= 46 && n.h >= h + 20,
    top = n.y + (n.h - h) / 2;
  if (sign)
    out.push(tag("path", { d: pathData(pictureSign(x - 13, top, 26, 20)), ...stroke(ink, LINE_WIDTH), "stroke-linecap": "round", "stroke-linejoin": "round" }));
  if (block) out.push(write({ block, align: "center", x, y: sign ? top + 28 : n.y + (n.h - block.h) / 2 }, ink));
  return out.join("");
}
function drawMap(n, c) {
  const dx = n.x - n.map.box.x,
    dy = n.y - n.map.box.y,
    out = [];
  if (n.map.elbows.length && c.edge)
    out.push(tag("path", { d: n.map.elbows.map((e) => pathData(move(e, dx, dy))).join(""), ...stroke(c.edge, 1.5) }));
  for (const p of n.map.items) {
    const root = p.depth === 0,
      b = partBox(n, p);
    if (root) c.root && out.push(tag("rect", { ...boxed(b), rx: p.level.h / 2, ...fill(c.root) }));
    else
      out.push(
        tag("rect", { ...boxed({ ...b, y: b.y + 1 }), rx: 8, ...fill(c.shadow) }),
        tag("rect", { ...boxed(b), rx: 8, ...fill(c.card) }),
        tag("rect", { ...boxed(inset(b, 0.5)), rx: 7.5, ...stroke(c.border, 1) }),
      );
    if (p.todo) {
      const { x, y } = checkAt(p),
        r = CHECK / 2,
        [box, mark] = root ? [c.rootText, c.root ?? c.card] : [c.root ?? c.check, c.rootText],
        at = { cx: x + dx, cy: y + dy };
      if (p.checked) {
        const tick = [[-0.4, 0.02], [-0.1, 0.32], [0.42, -0.3]].map(([u, v]) => ({ x: at.cx + r * u, y: at.cy + r * v }));
        out.push(tag("circle", { ...at, r, ...fill(box) }), tag("path", { d: pathData(polyline(tick)), ...stroke(mark, 1.5) }));
      } else out.push(tag("circle", { ...at, r: r - 0.75, ...stroke(root ? c.rootText : c.check, 1.5) }));
    }
    p.lines.forEach((line, i) => {
      if (!line.runs.some((r) => r.text)) return;
      const ink = i < p.title ? (root ? c.rootText : c.text) : root ? c.rootDesc : c.desc,
        lead = p.left !== undefined;
      const runs = line.runs.map((r) =>
        tag(
          "tspan",
          {
            "font-size": r.size === line.size ? undefined : r.size,
            "font-weight": r.weight === line.weight ? undefined : r.weight,
            "font-style": r.italic ? "italic" : undefined,
            "font-family": r.mono ? MONO : undefined,
            "text-decoration": r.strike ? "line-through" : undefined,
          },
          escape(r.text),
        ),
      );
      out.push(
        tag(
          "text",
          {
            x: lead ? b.x + p.left : middleOfText(p) + dx, y: middleOfLine(p, i) + dy + line.size * 0.37, "text-anchor": lead ? undefined : "middle",
            "font-size": line.size, "font-weight": line.weight === 400 ? undefined : line.weight, ...fill(ink), "xml:space": "preserve",
          },
          runs.join(""),
        ),
      );
    });
  }
  return out.join("");
}
function drawStroke(n, color) {
  if (!color) return "";
  const s = drawInk(n);
  if (s.dot) return tag("circle", { cx: s.dot.x, cy: s.dot.y, r: s.r, ...fill(color) });
  if (s.fill) return tag("path", { d: pathData(s.fill), ...fill(color) });
  return tag("path", { d: pathData(s.line), ...stroke(color, s.width), "stroke-linecap": "round", "stroke-linejoin": "round" });
}

// edgeLook is a line's path, stopped short under its heads, and the heads.
function edgeLook(e) {
  const width = e.width ?? LINE_WIDTH,
    { path, points, dirs } = e.shape;
  const heads = [
    [e.start, e.from, points[0], dirs[0]],
    [e.end, e.to, points.at(-1), dirs[1]],
  ].map(([head, end, tip, dir]) => {
    if (head === "none") return { back: 0 };
    const gap = end.node ? HEAD_GAP : 0;
    return { head, back: gap + headInset(head, width), path: headPath(head, minus(tip, times(dir, gap)), dir, width) };
  });
  return { width, line: trimmed(path, heads[0].back, heads[1].back), heads: heads.filter((h) => h.path) };
}
function drawEdge(e, p) {
  const color = p.edge(e.color);
  if (!color) return "";
  const { width, line, heads } = e.look,
    join = e.route === "sharp" ? "miter" : "round",
    out = [];
  if (line) out.push(tag("path", { d: pathData(line), ...stroke(color, width), "stroke-linejoin": join, "stroke-dasharray": dashes(e.dash, width) }));
  for (const h of heads) {
    const d = pathData(h.path),
      open = h.head.endsWith("-open"),
      solid = !open && h.head !== "arrow";
    const round = h.head === "arrow" ? {} : { "stroke-linecap": "round", "stroke-linejoin": "round" };
    out.push(tag("path", { d, ...stroke(color, width), ...round, ...(open ? fill([p.page, 1]) : solid ? fill(color) : {}) }));
  }
  return out.join("");
}
const drawLabel = (e, p) =>
  tag("rect", { ...boxed(e.words.box), rx: 3, ...fill([p.page, 1]) }) + write(e.words, [p.label, 1]);

// onGround finds the texts with no fill of their own that lie on a shape the
// page's ink can't be read on, and the ink that can be.
function onGround(order, p) {
  const inks = new Map(),
    seen = [];
  for (const n of order) {
    if (n.id === undefined || n.kind === "ink" || n.map) continue;
    const bare = n.text && !n.color && (n.fill ?? defaultFill(n.kind)) === "none";
    if (!bare) {
      const { fill } = p.node(n);
      if (fill) seen.push({ box: n, fill });
      continue;
    }
    if (!n.words) continue;
    const b = n.words.box,
      mid = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    const under = seen.findLast((g) => overlaps(g.box, n) && contains(g.box, mid));
    if (under && !p.legible(under.fill)) inks.set(n, [p.contrasting(under.fill), 1]);
  }
  return inks;
}
// The clips of two boards on one page have different names.
function nameOf(source) {
  let h = 0x811c9dc5;
  for (let i = 0; i < source.length; i++) h = Math.imul(h ^ source.charCodeAt(i), 0x01000193);
  return "b" + (h >>> 0).toString(36);
}

// render draws a board. Its options:
//   dark        the dark appearance
//   page        the color of the page the board lies on, "#rrggbb"
//   background  whether the page is drawn behind the board
//   picture     a function from an image's src= to { href, width, height }, or
//               nothing where it can't be shown (pictures.mjs)
//   measure     a function from a text and { size, weight, italic, mono } to its
//               width; without it widths come from a table
// It returns the SVG, a report of what was drawn, and warnings.
export function render(source, options = {}) {
  const { board, warnings } = boardOf(source, options),
    p = palette(options.dark, options.page),
    { order } = board,
    inks = onGround(order, p),
    prefix = nameOf(source);
  let extent;
  const add = (b) => (extent = union(extent, b));
  const drawn = order.map((x, i) => {
    if (x.id === undefined) {
      x.look = edgeLook(x);
      add(inset(bounds(x.shape.path), -x.look.width / 2));
      for (const h of x.look.heads) add(inset(bounds(h.path), -x.look.width / 2));
      if (x.words) add(x.words.box);
      return drawEdge(x, p);
    }
    add(rect(x.x, x.y, x.w, x.h));
    if (x.words) add(x.words.box);
    if (x.kind === "ink") return drawStroke(x, p.pen(x));
    if (x.map) return drawMap(x, p.map(x));
    const colors = p.node(x);
    return drawShape(x, colors, x.kind === "image" ? p : (inks.get(x) ?? colors.text), prefix + "-" + i);
  });
  const labels = order.filter((x) => x.id === undefined && x.words).map((e) => drawLabel(e, p));
  const b = inset(extent ?? rect(0, 0, 0, 0), -PAD);
  const page = options.background ? [tag("rect", { ...boxed(b), ...fill([p.page, 1]) })] : [];
  const svg = tag(
    "svg",
    { xmlns: "http://www.w3.org/2000/svg", width: b.w, height: b.h, viewBox: [b.x, b.y, b.w, b.h].map(number).join(" "), "font-family": SANS },
    ["", ...page, ...drawn.filter(Boolean), ...labels, ""].join("\n"),
  );
  return { svg, drawn: report(board), warnings };
}
