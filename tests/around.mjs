// Lines go round the nodes they don't join, and only those lines change.
import assert from "node:assert/strict";
import { layout } from "../src/layout.mjs";

const drawn = (s) => layout(s).drawn;
const through = (points, [x, y, w, h]) =>
  points.slice(1).some(([x1, y1], i) => {
    const [x0, y0] = points[i];
    return Math.max(x0, x1) > x + 1 && Math.min(x0, x1) < x + w - 1 && Math.max(y0, y1) > y + 1 && Math.min(y0, y1) < y + h - 1;
  });
// crossings are the nodes lines run through without joining them. A frame, which
// has another node inside it, is not one.
function crossings(s) {
  const all = drawn(s),
    nodes = all.filter((d) => d.node);
  const inside = ([x, y, w, h], b) => b[0] >= x && b[1] >= y && b[0] + b[2] <= x + w && b[1] + b[3] <= y + h;
  const boxes = nodes.filter((n) => !nodes.some((m) => m !== n && inside(n.box, m.box)));
  return all.filter((d) => d.from).flatMap((l) =>
    boxes.filter((n) => ![l.from, l.to].includes(n.node) && through(l.points, n.box)).map((n) => `${l.from} -> ${l.to} through ${n.node}`),
  );
}
const lineOf = (s, from, to) => drawn(s).find((d) => d.from === from && d.to === to);

const column = 'rect a 0,0 120x48 "A"\nrect b 0,100 120x48 "B"\nrect c 0,200 120x48 "C"\n';
const frame = 'rect f -40,-60 200x340 "Frame" valign=top\n' + column;
assert.deepEqual(crossings(column + "a -> c\nb -> c"), []);
assert.deepEqual(crossings(frame + "a -> c\nb -> c"), []);
// Its frame is not in its way: the line stays inside.
for (const [x, y] of lineOf(frame + "a -> c", "a", "c").points) assert.ok(x > -40 && x < 160 && y > -60 && y < 280);
// Between two frames, from one to the other.
assert.deepEqual(
  crossings(
    'rect f 0,0 200x260 "F" valign=top\nrect a 40,40 120x48 "A"\nrect b 40,160 120x48 "B"\nrect g 280,0 380x260 "G" valign=top\nrect c 320,40 120x48 "C"\nrect d 500,40 120x48 "D"\na -> d: far\nb -> d\na -> c',
  ),
  [],
);
// A label goes with its line, and covers no node.
{
  const all = drawn(column + "a -> c: a longer label"),
    [x, y, w, h] = all.find((d) => d.label).labelBox;
  for (const { box: b } of all.filter((d) => d.node)) assert.ok(x >= b[0] + b[2] || b[0] >= x + w || y >= b[1] + b[3] || b[1] >= y + h);
}
// The sides a line names are kept.
{
  const { points } = lineOf(column + "a.left -> c.left", "a.left", "c.left");
  assert.deepEqual([points[0], points.at(-1)], [[0, 24], [0, 224]]);
  assert.ok(!through(points, [0, 100, 120, 48]));
}
// A way the board says is kept, through a node or not.
assert.deepEqual(lineOf(column + "a -> c straight", "a", "c").points, [[60, 48], [60, 200]]);
assert.deepEqual(lineOf(column + "a -> c via=60,120", "a", "c").points, [[60, 48], [60, 200]]);
// So is a line that runs through nothing, whatever the others do.
assert.deepEqual(lineOf(column + "a -> b\na -> c", "a", "b").points, lineOf(column + "a -> b", "a", "b").points);
// With no way out there is still a line.
assert.ok(lineOf('rect a 0,0 40x40 "A"\nrect t -30,-20 100x15\nrect u -30,45 100x15\nrect v -25,-10 20x60\nrect w 45,-10 20x60\nrect z 200,0 40x40 "Z"\na -> z', "a", "z"));

// Boards placed at random, the same ones every time.
let seed = 7;
const random = (n) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
let lines = 0;
for (let k = 0; k < 40; k++) {
  const boxes = [],
    n = 6 + random(12);
  for (let t = 0; t < 2000 && boxes.length < n; t++) {
    const b = [random(1100), random(770), 80 + random(100), 40 + random(40)];
    if (!boxes.some((o) => b[0] < o[0] + o[2] + 16 && o[0] < b[0] + b[2] + 16 && b[1] < o[1] + o[3] + 16 && o[1] < b[1] + b[3] + 16)) boxes.push(b);
  }
  const s = boxes.map(([x, y, w, h], i) => `rect n${i} ${x},${y} ${w}x${h}`);
  for (let i = 0; i < n; i++) {
    const [a, b] = [random(boxes.length), random(boxes.length)];
    if (a !== b) s.push(`n${a} -> n${b}`), lines++;
  }
  assert.deepEqual(crossings(s.join("\n")), [], s.join("\n"));
}
assert.ok(lines > 300);
console.log("Lines go round the nodes in their way: " + lines + " at random, none through one");
