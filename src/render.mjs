import { layout } from "./layout.mjs";
import { colors } from "./vocabulary.mjs";
const escape = (s) =>
  s
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "�")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const color = (c, i, fallback) =>
  c === "none" ? "none" : c?.startsWith("#") ? c : (colors[c]?.[i] ?? fallback);
const dash = (d) => (d.dash === "dashed" ? "8 5" : d.dash === "dotted" ? "2 4" : "none");
function outline(shape, w, h) {
  const rect = (r) => `<rect width="${w}" height="${h}" rx="${r}"/>`;
  const paths = {
    diamond: "M50 0L100 50 50 100 0 50Z",
    parallelogram: "M15 0H100L85 100H0Z",
    hexagon: "M15 0H85L100 50 85 100H15L0 50Z",
    trapezoid: "M15 0H85L100 100H0Z",
    triangle: "M50 0L100 100H0Z",
    cylinder: "M0 14A50 14 0 0 1 100 14V86A50 14 0 0 1 0 86ZM0 14A50 14 0 0 0 100 14",
    queue: "M10 0H90A10 50 0 0 1 90 100H10A10 50 0 0 1 10 0ZM10 0A10 50 0 0 1 10 100",
    document: "M0 0H100V88C60 60 40 116 0 88Z",
    cloud: "M15 80C-6 80 -4 32 15 32Q22 0 40 14Q65 -13 79 25C100 20 109 78 86 80Q73 107 53 89Q30 108 15 80Z",
    actor: "M50 2a10 12 0 1 0 .01 0ZM50 26V55M27 35H73M30 78L50 55 70 78",
  };
  if (shape === "ellipse") return `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}"/>`;
  if (paths[shape])
    return `<path vector-effect="non-scaling-stroke" transform="scale(${w / 100} ${h / 100})" d="${paths[shape]}"/>`;
  return rect(
    shape === "round-rect" ? 10 : shape === "capsule" ? Math.min(w, h) / 2 : shape === "note" ? 3 : 0,
  );
}
function node(n) {
  const [x, y, w, h] = n.box;
  const key =
    n.fill ??
    (n.shape === "text"
      ? "none"
      : n.shape === "note"
        ? "yellow-soft"
        : ["capsule", "ellipse"].includes(n.shape)
          ? "gray-soft"
          : "card");
  const fill = color(key, 0, "white"),
    stroke = color(
      n.stroke,
      3,
      n.shape === "note" || key === "none"
        ? "none"
        : (colors[key]?.[2] ?? (colors[key] ? "none" : "#373432")),
    );
  const ink = color(n.color, 0, colors[key]?.[1] ?? "#1c1917");
  const anchor = n.align === "left" ? "start" : n.align === "right" ? "end" : "middle";
  const tx = anchor === "middle" ? w / 2 : anchor === "start" ? 6 : w - 6;
  const dy = n.font * 1.3;
  const ty =
    n.shape === "actor"
      ? h * 0.93
      : n.shape === "triangle"
        ? h * 0.65
        : n.valign === "top"
          ? dy / 2
          : n.valign === "bottom"
            ? h - dy / 2 - (n.lines.length - 1) * dy
            : (h - (n.lines.length - 1) * dy) / 2;
  return `<g transform="translate(${x} ${y})"><g fill="${fill}" stroke="${stroke}" stroke-width="${n.width ?? 1.5}" stroke-dasharray="${dash(n)}" opacity="${n.opacity ?? 1}">${outline(n.shape, w, h)}</g>
  <text fill="${ink}" text-anchor="${anchor}" font-size="${n.font}" font-weight="${n.bold ? 700 : 400}" font-style="${n.italic ? "italic" : "normal"}" text-decoration="${[n.underline ? "underline" : "", n.strike ? "line-through" : ""].join(" ").trim() || "none"}">${n.lines.map((s, i) => `<tspan x="${tx}" y="${ty + i * dy}" dominant-baseline="central">${escape(s)}</tspan>`).join("")}</text></g>`;
}
function head(type, [x, y], points, c) {
  const p = points.find(([u, v]) => u !== x || v !== y);
  if (!p || type === "none") return "";
  const angle = (Math.atan2(y - p[1], x - p[0]) * 180) / Math.PI;
  const d = type.startsWith("circle")
    ? "M0 0a5 5 0 1 1 -10 0a5 5 0 1 1 10 0"
    : type.startsWith("diamond")
      ? "M0 0L-7 -5 -14 0 -7 5Z"
      : type === "arrow"
        ? "M-9 -5L0 0 -9 5"
        : "M0 0L-10 -5 -10 5Z";
  return `<path transform="translate(${x} ${y}) rotate(${angle})" d="${d}" stroke="${c}" stroke-width="1.8" fill="${type === "arrow" ? "none" : type.endsWith("-open") ? "white" : c}"/>`;
}
function edge(e) {
  const p = e.points,
    c = color(e.color, 3, "#827f79");
  const i = Math.floor(p.length / 2),
    x = (p[i][0] + p[i - 1][0]) / 2,
    y = (p[i][1] + p[i - 1][1]) / 2;
  const label = (e.label ?? "")
    .split("\n")
    .map(
      (s, i) =>
        `<text x="${x}" y="${y + 4 + i * 16}" font-size="13" text-anchor="middle" fill="#393631" stroke="white" stroke-width="5" paint-order="stroke">${escape(s)}</text>`,
    )
    .join("");
  return (
    `<polyline points="${p.join(" ")}" stroke="${c}" stroke-width="${e.width ?? 1.8}" stroke-dasharray="${dash(e)}" fill="none"/>` +
    head(e.start, p[0], p, c) +
    head(e.end, p.at(-1), [...p].reverse(), c) +
    (e.label ? label : "")
  );
}
export function render(source) {
  const report = layout(source);
  const points = report.drawn.flatMap((d) => {
    if (d.points) return d.points;
    const [x, y, w, h] = d.box;
    return [
      [x, y],
      [x + w, y + h],
    ];
  });
  if (!points.length) points.push([0, 0]);
  const bounds = [0, 1].map((i) => points.map((p) => p[i]));
  const [x, y] = bounds.map((a) => Math.min(...a) - 30);
  const [w, h] = bounds.map((a, i) => Math.max(...a) - [x, y][i] + 30);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" font-family="system-ui,sans-serif" stroke-linejoin="round">${report.drawn.map((d) => (d.node ? node(d) : edge(d))).join("\n")}</svg>`;
  return { ...report, svg };
}
