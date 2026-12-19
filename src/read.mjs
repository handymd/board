import { aliases, kinds, colors } from "./vocabulary.mjs";
const known = new Set([...kinds, "image", "mindmap", "ink"]);
export function kindOf(word) {
  const key = word.toLowerCase();
  return Object.hasOwn(aliases, key) ? aliases[key] : known.has(key) ? key : word;
}
const name = (s) => !!s && /^[\p{L}\p{Nd}_-]+$/u.test(s);
const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const num = (s) => decimal.test(s) && Number.isFinite(+s);
const round = (n, d = 2) => {
  const scale = 10 ** d;
  if (Math.abs(n) > Number.MAX_SAFE_INTEGER / scale) return n;
  return (Math.sign(n) * Math.round(Math.abs(n) * scale)) / scale || 0;
};
function pair(s, sep = ",") {
  const a = s?.split(sep);
  if (a?.length === 2 && a.every(num))
    return a.map((n) => (sep === "x" && +n > 0 ? Math.max(0.01, round(+n)) : round(+n)));
}
function requireValid(ok) {
  if (!ok) throw new SyntaxError("Invalid board line");
}
const quoted = (s) => s?.startsWith('"');
const decode = (s) =>
  quoted(s) ? s.slice(1, -1).replace(/\\(.)/gu, (_, c) => (c === "n" ? "\n" : c === "r" ? "\r" : c)) : s;
const quote = (s) =>
  '"' + s.replace(/["\\\n\r]/g, (c) => "\\" + (c === "\n" ? "n" : c === "\r" ? "r" : c)) + '"';
const join = (...parts) => parts.filter((p) => p !== undefined && p !== false && p !== "").join(" ");
const arrow = /^(?:<?-{1,2}>|<-{1,2}|-{2,3}|<?-\.->?)$/;
function tokens(line) {
  const words = [];
  for (const m of line.matchAll(/"(?:\\.|[^"\\])*"|[^\s"]+|"/gu)) {
    const s = m[0];
    requireValid(s !== '"');
    if (quoted(s) && words.at(-1)?.endsWith("=")) words[words.length - 1] += s;
    else words.push(s);
  }
  return words;
}
function endpoint(s) {
  const at = pair(s);
  if (at) return { at };
  const m = s?.match(/^([^./@]+)(?:\/([^./@]+))?(?:\.(top|left|bottom|right)(?:@(.+))?)?$/);
  requireValid(m && name(m[1]));
  const [, node, part, side, along] = m,
    e = { node };
  if (part) {
    requireValid(name(part));
    if (!/^0+$/.test(part)) e.part = /^\d+$/.test(part) ? +part : part;
  }
  if (side) e.side = side;
  if (along) {
    const value = along.replace(/(?<=\d)_(?=\d)/g, "");
    requireValid(num(value) && +value > 0 && +value < 1);
    // The rounded spelling must still lie strictly inside the side.
    e.along = Math.min(0.999, Math.max(0.001, round(+value, 3)));
  }
  return e;
}
export const endText = (e) =>
  e.at
    ? e.at.join(",")
    : e.node + (e.part ? "/" + e.part : "") + (e.side ? "." + e.side : "") + (e.along ? "@" + e.along : "");
const flags = ["bold", "italic", "underline", "strike", "locked"];
const routes = ["elbow", "sharp", "straight", "curve"];
const align = { align: ["left", "center", "right"], valign: ["top", "middle", "bottom"] };
const values = {
  ...align,
  flip: ["h", "v", "hv"],
  fit: ["cover", "contain", "fill"],
  layout: ["right", "both", "down", "left", "up"],
};
function options(o, words, type) {
  const extra = [];
  let ignored = 0;
  const edge = type === "edge",
    row = type === "arrange",
    ink = o.kind === "ink";
  function accept(raw) {
    const i = raw.indexOf("="),
      k = i < 0 ? "" : raw.slice(0, i),
      v = decode(raw.slice(i + 1));
    if (edge) {
      if (routes.includes(raw)) {
        o.route = raw;
        return true;
      }
      if ((quoted(raw) || k === "label") && o.label === undefined) {
        o.label = quoted(raw) ? decode(raw) : v;
        return true;
      }
      if (k === "via" && pair(v)) {
        (o.via ??= []).push(pair(v));
        return true;
      }
      if (["start", "end"].includes(k) && /^(none|arrow|(?:triangle|circle|diamond)(?:-open)?)$/.test(v)) {
        o[k] = v;
        return true;
      }
    }
    if (row && k === "gap" && num(v) && +v >= 0) {
      o.gap = round(+v);
      return true;
    }
    if (!row && !ink && ["dashed", "dotted"].includes(raw)) {
      o.dash = raw;
      return true;
    }
    if (ink && raw === "highlight") {
      o.highlight = true;
      return true;
    }
    if (ink && ["w", "d"].includes(k)) {
      o[k] = v;
      return true;
    }
    if (!edge && !row && !ink && flags.includes(raw)) {
      o[raw] = true;
      return true;
    }
    if (i < 1) return false;
    if (!row && (k === "color" || (!ink && !edge && ["fill", "stroke"].includes(k)))) {
      let c = v.toLowerCase();
      if (/^#[0-9a-f]{3}$/.test(c)) c = c.replace(/[0-9a-f]/g, (x) => x + x);
      if (!/^#[0-9a-f]{6}$/.test(c)) {
        if (!name(c)) return false;
      }
      o[k] = c;
      return true;
    }
    const numeric = v.replace(/(?<=\d)_(?=\d)/g, "");
    if (
      !row &&
      num(numeric) &&
      +numeric > 0 &&
      (k === "width" || (!edge && ((k === "opacity" && +numeric <= 1) || (!ink && k === "size"))))
    ) {
      o[k === "size" ? "fontSize" : k] = Math.max(0.01, round(+numeric));
      return true;
    }
    if (edge || ink) return false;
    if (o.kind === "image" && k === "src") {
      if (v) o.src = v;
      else delete o.src;
      return true;
    }
    if (
      o.kind === "mindmap" &&
      k === "split" &&
      /^\d+$/.test(v) &&
      words.some((w) => /^layout=(both|"both")$/.test(w))
    ) {
      o.split = +v;
      return true;
    }
    if (!Object.hasOwn(values, k) || !values[k].includes(v)) return false;
    if (
      (row && !Object.hasOwn(align, k)) ||
      (k === "layout" && o.kind !== "mindmap") ||
      (k === "fit" && o.kind !== "image")
    )
      return false;
    if ((k === "fit" && v === "contain") || (k === "layout" && v === "right")) delete o[k];
    else o[k] = v;
    return true;
  }
  for (const w of words) if (!accept(w)) extra.push(w);
  for (const key of ["fill", "stroke", "color"]) {
    const c = o[key];
    if (c && c !== "none" && !c.startsWith("#") && !Object.hasOwn(colors, c)) ignored++;
  }
  if (extra.length) o.extra = extra.join(" ");
  return ignored + extra.length;
}
const opts = (o, keys) =>
  keys
    .split(" ")
    .map((k) => {
      const v = o[k];
      if (v === undefined) return;
      if (k === "dash" || k === "extra") return v;
      if (v === true) return k;
      return (k === "fontSize" ? "size" : k) + "=" + (k === "src" && /[\s"\\]/.test(v) ? quote(v) : v);
    })
    .filter(Boolean)
    .join(" ");
function validInk(o) {
  requireValid(o.at && o.size && /^[Mm]/.test(o.d));
  let segments = -1;
  for (const part of o.d.split(/(?=[lLcC])/)) {
    const coords = part
      .slice(1)
      .replace(/([^,])-/g, "$1,-")
      .split(",");
    const count = /[cC]/.test(part[0]) ? 6 : 2;
    requireValid(
      coords.length % count === 0 &&
        coords.every((n) => /^-?(?:\d+\.?\d*|\.\d+)$/.test(n) && Math.abs(+n) <= 1e7),
    );
    segments += coords.length / count;
  }
  if (o.w !== undefined) {
    const widths = o.w.split(",");
    requireValid(widths.length === 1 + segments * 3 && widths.every((n) => num(n) && +n >= 0 && +n <= 1000));
  }
}
function nodeItem([raw, id, ...words]) {
  const kind = kindOf(raw),
    node = { kind, name: id };
  const at = pair(words[0]);
  if (at) {
    node.at = at;
    words.shift();
  }
  const size = pair(words[0], "x");
  if (size) {
    requireValid(size.every((n) => n > 0));
    if (kind !== "mindmap") node.size = size;
    words.shift();
  }
  const w = words[0];
  requireValid(
    !w ||
      size ||
      (at && kind === "mindmap") ||
      quoted(w) ||
      w.includes("=") ||
      [...flags, "dashed", "dotted", "highlight"].includes(w),
  );
  const label =
    quoted(w) && kind !== "ink" ? decode(words.shift()) : !at && kind !== "image" ? id : undefined;
  if (label) node.text = label;
  let ignored = options(node, words, "node") + Number(!known.has(kind));
  if (kind === "image" && !node.src) ignored++;
  if (kind === "ink") validInk(node);
  if (kind === "mindmap" && /^\s*(?:[-+*]|\d+[.)])\s+/.test(label ?? "")) {
    const names = new Map();
    const lines = label.split("\n");
    const bullet = /^(\s*)(?:[-+*]|\d+[.)])\s+/;
    const indent = lines[0].match(bullet)?.[1].length ?? 0;
    const roots = lines.filter((line) => line.match(bullet)?.[1].length === indent);
    let index = roots.length > 1 ? 1 : 0;
    for (const line of lines) {
      if (/^\s*\|/.test(line)) {
        names.clear();
        break;
      }
      if (!/^\s*(?:[-+*]|\d+[.)])\s+/.test(line)) continue;
      const key = line.match(/\s\^(\S+)\s*$/)?.[1];
      if (name(key) && !/^\d+$/.test(key) && !names.has(key)) names.set(key, index);
      index++;
    }
    if (names.size) node.items = Object.fromEntries(names);
  }
  const written = join(
    raw.toLowerCase() === "circle" ? "circle" : kind,
    id,
    at?.join(","),
    node.size?.join("x"),
    label !== undefined && (label || !at) && quote(label),
    opts(
      node,
      kind === "ink"
        ? "highlight color width opacity w extra d"
        : "src fit layout split fill stroke color opacity fontSize align valign dash width bold italic underline strike flip locked extra",
    ),
  );
  return { node, written, ignored };
}

function edges(words) {
  let from = endpoint(words.shift()),
    label;
  const list = [];
  while (arrow.test(words[0])) {
    const a = words.shift();
    const edge = {
      from,
      start: a.startsWith("<") ? "arrow" : "none",
      end: a.endsWith(">") ? "arrow" : "none",
    };
    if (a.includes(".")) edge.dash = "dashed";
    if (words[0]?.startsWith("|")) {
      let pipe = words.shift(); // quoted pipe labels are separate tokens
      while (words.length && (pipe === "|" || !pipe.endsWith("|"))) pipe += " " + words.shift();
      requireValid(pipe.endsWith("|"));
      edge.label = tokens(pipe.slice(1, -1)).map(decode).join(" ");
    }
    const next = words.shift();
    requireValid(next);
    const colon = next.endsWith(":") ? next.length - 1 : -1;
    edge.to = endpoint(colon < 0 ? next : next.slice(0, colon));
    list.push(edge);
    from = edge.to;
    if (colon >= 0 || words[0]?.startsWith(":")) {
      const first = colon >= 0 ? next.slice(colon + 1) : words.shift().slice(1);
      label = join(...[first, ...words].map(decode));
      words = [];
      break;
    }
  }
  return list.map((edge, i) => {
    const free = edge.from.at && edge.to.at;
    if (label !== undefined && edge.label === undefined) edge.label = label;
    const ignored = options(
      edge,
      label !== undefined && edge.label !== label ? [quote(label), ...words] : words,
      "edge",
    );
    if (edge.label === "") delete edge.label;
    edge.route ??= free && !edge.via ? "straight" : "elbow";
    const left = edge.start !== "none",
      right = edge.end !== "none";
    const head = (k) => !["none", "arrow"].includes(edge[k]) && k + "=" + edge[k];
    const written = join(
      endText(edge.from),
      left ? (right ? "<->" : "<-") : right ? "->" : "--",
      endText(edge.to),
      (free || edge.route !== "elbow") && edge.route,
      edge.label !== undefined && quote(edge.label),
      edge.via?.map((p) => "via=" + p.join(",")).join(" "),
      head("start"),
      head("end"),
      opts(edge, "color dash width extra"),
    );
    return { edge, written, ignored: i ? 0 : ignored };
  });
}
function arrangement(line) {
  const i = line.indexOf(":");
  requireValid(i >= 0 && (i === line.length - 1 || /\s/.test(line[i + 1])));
  const [way, id, ...words] = tokens(line.slice(0, i)),
    members = tokens(line.slice(i + 1));
  requireValid(name(id) && members.every((m) => name(m) || (way !== "group" && m === ".")));
  const o = { name: id, members };
  if (way === "group") {
    requireValid(!words.length);
    return { group: o, written: join("group", id + ":", ...members) };
  }
  o.way = way;
  if (way === "grid") {
    requireValid(/^\+?\d+$/.test(words[0]) && +words[0] > 0 && Number.isSafeInteger(+words[0]));
    o.columns = +words.shift();
  }
  const ignored = options(o, words, "arrange");
  return {
    arrange: o,
    ignored,
    written: join(join(way, id, o.columns, opts(o, "gap align valign extra")) + ":", ...members),
  };
}
const directions = new Map(
  ["down TD TB vertical", "right LR horizontal", "up BT", "left RL", "sequence"].flatMap((s) =>
    s.split(" ").map((k) => [k.toLowerCase(), s.split(" ")[0]]),
  ),
);
function parseLine(line, taken) {
  const [first, second] = line.split(/\s+/, 2);
  const isEdge =
    arrow.test(second) ||
    /^[^<>]+?(?:<[-.]|-(?:\.-)?>)./u.test(first) ||
    /^(?:<--?>?|<-\.->?|--?>|-\.->|--|-\.-)\|/.test(second);
  if (isEdge) {
    // Leave arrows in quoted text, colon labels and incomplete tokens alone.
    const expanded = line.replace(
      /:.*|"(?:\\.|[^"\\])*"|\|(?:[^"|]|"(?:\\.|[^"\\])*")*\||<-\.->?|<--?>?|--?>|-\.->|--(?=\|)/gu,
      (s, at) => {
        if (quoted(s) || s.startsWith(":")) return s;
        if (
          !s.startsWith("|") &&
          !line.startsWith("|", at + s.length) &&
          /\s/.test(line[at - 1]) !== /\s/.test(line[at + s.length] ?? " ")
        )
          return s;
        return " " + s + " ";
      },
    );
    const words = tokens(expanded);
    if (words.length >= 3 && arrow.test(words[1]) && !quoted(words[2])) return edges(words);
  }
  if (first === "layout" || (first === "direction" && tokens(line).length === 2)) {
    const w = tokens(line);
    const layout = directions.get((w[1] ?? "down").toLowerCase());
    requireValid(layout && w.length <= 2);
    return [{ layout, written: "layout " + layout }];
  }
  const container = ["row", "column", "grid", "group"].includes(first);
  const id = container ? second?.split(":")[0] : second?.split('"')[0];
  requireValid(name(first) && name(id) && !taken.has(id));
  const item = container ? arrangement(line) : nodeItem(tokens(line));
  taken.add(id);
  return [item];
}
export function read(source) {
  const items = [],
    taken = new Set(),
    invalid = new Set(),
    refs = new Set();
  const lines = source.match(/[^\n]*(?:\n|$)/g);
  for (const [i, raw] of lines.entries()) {
    const line = raw.trim();
    if (!line || /^(#|%%|\/\/)/.test(line)) continue;
    try {
      for (const item of parseLine(line, taken)) {
        if (!item.ignored) delete item.ignored;
        items.push({ line: i + 1, ...item });
        if (item.edge)
          for (const end of [item.edge.from, item.edge.to]) if (end.node && !end.part) refs.add(end.node);
        if (item.arrange) for (const m of item.arrange.members) if (m !== ".") refs.add(m);
      }
    } catch (e) {
      if (!(e instanceof SyntaxError)) throw e;
      // An invalid declaration prevents inference, but a later valid one can still use its name.
      const [first, second] = line.split(/\s+/, 2);
      const id = second?.split('"')[0];
      if (
        !first.includes('"') &&
        first !== "layout" &&
        !arrow.test(id) &&
        !/.(?:<-|->)./.test(first) &&
        name(id)
      )
        invalid.add(id);
      items.push({ line: i + 1, error: true });
    }
  }
  const implied = [...refs].filter((n) => !taken.has(n) && !invalid.has(n));
  return { items, ...(implied.length ? { implied } : {}), write: () => lines.join("") };
}
