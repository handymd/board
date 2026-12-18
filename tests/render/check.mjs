// Checks what a renderer drew of the boards in this folder against their answers.
//
//   node check.mjs folder
//
// The folder holds a report for each board, name.drawn.json, which the
// renderer wrote. README.md says what is in a report and what is compared.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const folder = process.argv[2];
const skip = new Set(process.argv.filter((a) => a.startsWith("--without=")).flatMap((a) => a.slice(10).split(",")));
if (!folder || folder.startsWith("--")) {
  console.error("usage: node check.mjs folder-of-reports [--without=sequence,mindmap,ink]");
  process.exit(2);
}

const SAME = 0.5; // how far a position or a size may be off, in board units
const REACH = 8; // how far from its node a line may stop, as where a head leaves a gap

// Names of one kind: a report may use any of them.
const kinds = [
  ["rect", "rectangle", "box", "square"],
  ["rounded", "roundrect", "round-rect"],
  ["capsule", "stadium", "pill", "round-rect-2"],
  ["ellipse", "oval", "circle"],
  ["diamond", "decision", "rhombus"],
  ["db", "database", "cylinder"],
  ["document", "document-shape"],
  ["person", "user", "actor"],
  ["note", "sticky"],
];
const kindOf = (k) => kinds.find((names) => names.includes(String(k).toLowerCase()))?.[0] ?? String(k).toLowerCase();

const near = (a, b, by = SAME) => Math.abs(a - b) <= by;
const pair = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
const isBox = (b) => Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;
const middle = ([x, y, w, h]) => [x + w / 2, y + h / 2];
const overlap = (a, b, by = SAME) => a[0] + by < b[0] + b[2] && b[0] + by < a[0] + a[2] && a[1] + by < b[1] + b[3] && b[1] + by < a[1] + a[3];
const distance = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// toSegment is how far p is from the segment a b.
function toSegment(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const t = l === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l));
  return distance(p, [a[0] + t * dx, a[1] + t * dy]);
}
const toPath = (p, points) => Math.min(...points.slice(1).map((q, i) => toSegment(p, points[i], q)));

// crosses tells whether the segment a b passes through a box.
function crosses(a, b, [x, y, w, h]) {
  let t0 = 0, t1 = 1;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  for (const [d, r] of [[-dx, a[0] - x], [dx, x + w - a[0]], [-dy, a[1] - y], [dy, y + h - a[1]]]) {
    if (d === 0) { if (r < 0) return false; } else if (d < 0) t0 = Math.max(t0, r / d); else t1 = Math.min(t1, r / d);
  }
  return t0 < t1;
}

// readEnd reads an end as a board writes it: a, a.top, a.top@0.25, m/2.right or x,y.
function readEnd(s) {
  const at = /^(-?[\d.]+),(-?[\d.]+)$/.exec(s);
  if (at) return { at: [Number(at[1]), Number(at[2])] };
  const [, node, part, side, along] = /^([^./]+)(?:\/(\d+))?(?:\.(top|right|bottom|left)(?:@([\d.]+))?)?$/.exec(s) ?? [];
  return { node, part: Number(part ?? 0), side, along: along === undefined ? undefined : Number(along) };
}
const sameEnd = (a, b) => JSON.stringify(readEnd(a)) === JSON.stringify(readEnd(b));

const called = (x) => (x.node !== undefined ? `node ${x.node}` : `line ${x.from} to ${x.to}`);

function check(answer, report) {
  const wrong = [], look = [];
  const want = answer.draws, all = report.drawn;
  if (!Array.isArray(all)) return { wrong: ["the report has no list named drawn"], look };
  const drawn = all.filter((d) => !d.own);

  // The same items, and those the board has lines for in the order of their lines.
  const implied = new Map(want.filter((x) => x.implied).map((x) => [x.node, x]));
  const matched = [];
  const listed = drawn.filter((d) => !(d.node !== undefined && implied.has(d.node)));
  const ordered = want.filter((x) => !x.implied);
  for (let i = 0; i < Math.max(listed.length, ordered.length); i++) {
    const x = ordered[i], d = listed[i];
    const same = x && d && (x.node !== undefined ? x.node === d.node : d.node === undefined && sameEnd(x.from, d.from) && sameEnd(x.to, d.to));
    if (!same) {
      wrong.push(`drawn item ${i + 1} is ${d ? called(d) : "missing"}, not ${x ? called(x) : "expected"}`);
      return { wrong, look };
    }
    matched.push([x, d]);
  }
  for (const x of implied.values()) {
    const found = drawn.filter((d) => d.node === x.node);
    if (found.length !== 1) wrong.push(`node ${x.node}, which only lines name, is drawn ${found.length} times`);
    else matched.push([x, found[0]]);
  }

  const boxes = new Map(), answers = new Map(), parts = new Map();
  for (const [x, d] of matched) {
    if (x.node === undefined) continue;
    const bad = (s) => wrong.push(`node ${x.node} ${s}`);
    if (!isBox(d.box)) { bad("has no box"); continue; }
    boxes.set(x.node, d.box);
    answers.set(x.node, x);
    const [left, top, width, height] = d.box;
    if (kindOf(d.shape) !== kindOf(x.shape)) bad(`is drawn as ${d.shape}, not ${x.shape}`);
    if ((d.text ?? "") !== (x.text ?? "")) bad(`shows ${JSON.stringify(d.text ?? "")}, not ${JSON.stringify(x.text ?? "")}`);
    if (x.dash && (d.dash ?? "solid") !== x.dash) bad(`has a ${d.dash ?? "solid"} outline, not ${x.dash}`);
    if (x.at && !(near(left, x.at[0]) && near(top, x.at[1]))) bad(`is at ${left},${top}, not where it was placed, ${x.at}`);
    if (x.size && !(near(width, x.size[0]) && near(height, x.size[1]))) bad(`is ${width}x${height}, not ${x.size.join("x")}`);
    if (x.square && !near(width, height)) bad(`is ${width}x${height}, not as high as it is wide`);
    if (x.highlight && !d.highlight) bad("is not drawn as a highlighter");
    if (x.parts) {
      if (d.parts?.length !== x.parts || !d.parts.every(isBox)) bad(`has ${d.parts?.length ?? 0} parts, not ${x.parts}`);
      else {
        parts.set(x.node, d.parts);
        if (x.root && !(near(d.parts[0][0], x.root[0]) && near(d.parts[0][1], x.root[1]))) bad(`has its root at ${d.parts[0].slice(0, 2)}, not ${x.root}`);
        d.parts.forEach((p, i) => d.parts.slice(i + 1).forEach((q, j) => overlap(p, q) && bad(`has parts ${i} and ${i + j + 1} over each other`)));
      }
    }
    // A node sized to its text holds it.
    if (!x.size && d.textBox) {
      const [tx, ty, tw, th] = d.textBox;
      if (tx < left - 1 || ty < top - 1 || tx + tw > left + width + 1 || ty + th > top + height + 1) bad("is too small for its text");
    }
  }

  // What the renderer placed is over nothing else.
  const names = [...boxes.keys()];
  names.forEach((a, i) => names.slice(i + 1).forEach((b) => {
    if (answers.get(a).at && answers.get(b).at) return;
    if (overlap(boxes.get(a), boxes.get(b))) wrong.push(`nodes ${a} and ${b} are over each other`);
  }));

  const sequence = answer.columns !== undefined;
  let row = -Infinity;
  for (const [x, d] of matched) {
    if (x.node !== undefined) continue;
    const bad = (s) => wrong.push(`${called(x)} ${s}`);
    for (const what of ["start", "end"]) if ((d[what] ?? "none") !== x[what]) bad(`has the head ${d[what] ?? "none"} at its ${what}, not ${x[what]}`);
    if ((d.dash ?? "solid") !== x.dash) bad(`is ${d.dash ?? "solid"}, not ${x.dash}`);
    if ((d.label ?? "") !== (x.label ?? "")) bad(`is labelled ${JSON.stringify(d.label ?? "")}, not ${JSON.stringify(x.label ?? "")}`);
    const points = d.points;
    if (!Array.isArray(points) || points.length < 2 || !points.every(pair)) { bad("has no points"); continue; }
    const ends = [[readEnd(x.from), points[0], "starts"], [readEnd(x.to), points.at(-1), "ends"]];

    if (sequence) {
      // A message runs from under one participant to under another, below the one before.
      for (const [end, p, does] of ends) {
        const box = boxes.get(end.node);
        if (!box) continue;
        if (!near(p[0], middle(box)[0], REACH)) bad(`${does} at ${p}, not under ${end.node}`);
        if (p[1] < box[1] + box[3]) bad(`${does} at ${p}, above the foot of ${end.node}`);
      }
      const top = Math.min(...points.map((p) => p[1]));
      if (top <= row) bad("is not below the message before it");
      row = Math.max(...points.map((p) => p[1]));
      continue;
    }

    for (const [end, p, does] of ends) {
      if (end.at) {
        if (!near(p[0], end.at[0]) || !near(p[1], end.at[1])) bad(`${does} at ${p}, not ${end.at}`);
        continue;
      }
      const box = parts.get(end.node)?.[end.part] ?? boxes.get(end.node);
      if (!box) continue;
      const [l, t, w, h] = box;
      if (p[0] < l - REACH || p[0] > l + w + REACH || p[1] < t - REACH || p[1] > t + h + REACH) {
        bad(`${does} at ${p}, away from ${end.node}, whose box is ${box}`);
        continue;
      }
      const inside = Math.min(p[0] - l, l + w - p[0], p[1] - t, t + h - p[1]);
      const square = ["rect", "rounded", "note"].includes(kindOf(answers.get(end.node).shape)) || parts.has(end.node);
      if (square && inside > REACH) bad(`${does} at ${p}, inside ${end.node}`);
      if (end.side && square) {
        const level = end.side === "top" || end.side === "bottom";
        const edge = { top: t, bottom: t + h, left: l, right: l + w }[end.side];
        const along = level ? l + w * (end.along ?? 0.5) : t + h * (end.along ?? 0.5);
        if (!near(level ? p[1] : p[0], edge, REACH) || !near(level ? p[0] : p[1], along, 1)) bad(`${does} at ${p}, not at ${end.node}.${end.side}${end.along ? "@" + end.along : ""}`);
      }
    }

    const through = [points[0], ...(x.via ?? []), points.at(-1)];
    let from = 0;
    for (const v of x.via ?? []) {
      const i = points.findIndex((p, i) => i > from - 1 && i > 0 && toSegment(v, points[i - 1], p) <= 2);
      if (i < 0) bad(`does not pass ${v}, or not in order`);
      else from = i;
    }
    if (x.route === "elbow" || x.route === "sharp") {
      for (let i = 1; i < points.length; i++)
        if (!near(points[i][0], points[i - 1][0]) && !near(points[i][1], points[i - 1][1])) { bad(`is not at right angles from ${points[i - 1]} to ${points[i]}`); break; }
    } else if (x.route === "straight") {
      const off = points.find((p) => toPath(p, through) > 1);
      if (off) bad(`is not straight at ${off}`);
    } else if (x.route === "curve" && Math.max(...points.map((p) => toPath(p, through))) < 1) bad("is not a curve");

    // Not a mistake by the specification, but worth a look.
    for (const [name, box] of boxes) {
      if (parts.has(name) || ends.some(([end]) => end.node === name)) continue;
      if (answers.get(name).at && x.route !== "elbow") continue;
      const inner = [box[0] + 2, box[1] + 2, box[2] - 4, box[3] - 4];
      if (points.slice(1).some((p, i) => crosses(points[i], p, inner))) look.push(`${called(x)} goes through ${name}`);
    }
    if (isBox(d.labelBox)) for (const [name, box] of boxes) if (!parts.has(name) && overlap(d.labelBox, box, 1)) look.push(`the label of ${called(x)} is over ${name}`);
  }

  // Which way the layout goes.
  const way = { down: [0, 1], up: [0, -1], right: [1, 0], left: [-1, 0] }[answer.flow];
  for (const [a, b] of answer.ahead ?? []) {
    if (!boxes.has(a) || !boxes.has(b)) continue;
    const p = middle(boxes.get(a)), q = middle(boxes.get(b));
    if (!((q[0] - p[0]) * way[0] + (q[1] - p[1]) * way[1] > 0)) wrong.push(`${b} is not further ${answer.flow} than ${a}`);
  }
  (answer.cells ?? []).forEach((row, r, rows) => row.forEach((name, c) => {
    const at = name && boxes.get(name);
    if (!at) return;
    const left = row.slice(0, c).findLast(Boolean), above = rows.slice(0, r).map((up) => up[c]).findLast(Boolean);
    const [l, u] = [boxes.get(left), boxes.get(above)];
    if (l && l[0] + l[2] > at[0] + SAME) wrong.push(`${name} is not to the right of ${left}`);
    if (u && u[1] + u[3] > at[1] + SAME) wrong.push(`${name} is not below ${above}`);
  }));
  for (let i = 1; sequence && i < answer.columns.length; i++) {
    const [a, b] = [boxes.get(answer.columns[i - 1]), boxes.get(answer.columns[i])];
    if (a && b && a[0] + a[2] > b[0] + SAME) wrong.push(`${answer.columns[i]} is not to the right of ${answer.columns[i - 1]}`);
  }
  return { wrong, look };
}

let failed = 0, passed = 0, left = 0;
for (const file of readdirSync(here).filter((f) => f.endsWith(".json")).sort()) {
  const name = file.slice(0, -5);
  const answer = JSON.parse(readFileSync(join(here, file), "utf8"));
  if (answer.needs?.some((n) => skip.has(n))) { left++; continue; }
  const path = join(folder, name + ".drawn.json");
  const { wrong, look } = existsSync(path) ? check(answer, JSON.parse(readFileSync(path, "utf8"))) : { wrong: ["there is no " + name + ".drawn.json"], look: [] };
  if (wrong.length) failed++; else passed++;
  console.log(`${wrong.length ? "FAIL" : "ok  "} ${name}`);
  for (const w of wrong) console.log(`     ${w}`);
  for (const l of look) console.log(`     look: ${l}`);
}
console.log(`${passed} passed, ${failed} failed${left ? `, ${left} left out` : ""}`);
process.exit(failed ? 1 : 0);
