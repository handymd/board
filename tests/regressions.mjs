import assert from "node:assert/strict";
import { read, kindOf } from "../src/read.mjs";
import { render } from "../src/render.mjs";
import { aliases, kinds } from "../src/vocabulary.mjs";
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";

const one = (s) => read(s).items[0];
for (const k of kinds) assert.equal(one(k.toUpperCase() + " a").node.kind, k);
for (const [key, value] of Object.entries(aliases)) assert.equal(kindOf(key.toUpperCase()), value);
for (const line of [
  "rect a 0x10",
  "rect a 10x-2",
  "rect a.b",
  "a.top@0 -> b",
  "a.left@1 -> b",
  'rect a "open',
  "ink a 0,0 1x1 d=M1,1Z",
  "ink a 0,0 1x1 d=M1,1M2,2",
  "ink a 0,0 1x1 w=1001 d=M1,1",
  "rect नमस्ते",
]) {
  assert.equal(one(line).error, true, line);
}
assert.deepEqual(one("rect a 0.001x0.004").node.size, [0.01, 0.01]);
assert.equal(one('a->b: say "hi there" now->later').edge.label, "say hi there now->later");
assert.equal(one("a -->|one| b: two").ignored, 1);
assert.equal(one("a--b -> c").edge.from.node, "a--b");
assert.equal(one('rect 甲 "a\\tb"').node.text, "atb");
assert.equal(one("ink a 0,0 4x4 d=M0,0l.4,-.2").node.d, "M0,0l.4,-.2");
for (const newline of ["\n", "\r\n"]) {
  for (const last of ["", newline]) {
    const text =
      [" # comment", "", 'rect a "x" future="two words"', "a->b->c dashed", 'rect d "open', "d -> c"].join(
        newline,
      ) + last;
    const result = read(text);
    assert.equal(result.write(), text);
    assert.deepEqual(result.implied, ["b", "c"]);
    assert.deepEqual(
      result.items.map((i) => i.line),
      [3, 4, 4, 5, 6],
    );
    assert.equal(result.items[0].node.extra, 'future="two words"');
  }
}
const { svg } = render(
  'rect a "<script>&" fill=blue-soft width=3 opacity=0.4\nrect b\n a -> b "</text><script>" dashed',
);
assert.doesNotMatch(svg, /<script>/);
for (const token of [
  "&lt;script&gt;&amp;",
  "#eaeff6",
  // Twice the width, as the outside half is clipped away.
  'stroke-width="6"',
  'fill-opacity="0.4"',
  'stroke-dasharray="4 4"',
])
  assert.ok(svg.includes(token), token);
assert.ok(!render("image photo src=https://example.com/test.png").svg.includes("https://"));
assert.equal(render('rect a\nrect a "duplicate"\na -> b').drawn.length, 3);
assert.equal(render("row a: b\nrow b: a").drawn.length, 0);

// A label comes after every line, so none strikes it through.
{
  const { svg } = render("a -> b: go\nb -> a: back\na -> c");
  assert.ok(svg.lastIndexOf("<path") < svg.indexOf(">go<"));
  assert.ok(svg.lastIndexOf("<path") < svg.indexOf(">back<"));
}
// A line back doesn't lie on the line there.
{
  const [there, back] = render("rect a\nrect b\na -> b\nb -> a").drawn.filter((d) => d.from);
  const middle = ({ points }) => points.slice(1).map(([x, y], i) => [(x + points[i][0]) / 2, (y + points[i][1]) / 2]);
  for (const [x, y] of middle(there))
    for (const [u, v] of middle(back)) assert.ok(Math.hypot(x - u, y - v) > 8, "lines apart");
}
// The boards of one page don't share names, and the same board always gives
// the same picture.
{
  const ids = (s) => [...render(s).svg.matchAll(/clipPath id="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(!ids("rect a").includes(ids("rect b")[0]));
  assert.equal(render("rect a").svg, render("rect a").svg);
}
// Names that are also JavaScript's own are plain names.
for (const name of ["constructor", "__proto__", "toString"])
  assert.equal(render(`rect ${name} fill=${name}\n${name} -> b`).drawn.length, 3, name);
// Pictures: only what is one is embedded, and one that isn't says so.
{
  const png = "data:image/png;base64," + readFileSync("examples/cells-light.png").toString("base64");
  const [width, height] = [16, 20].map((i) => readFileSync("examples/cells-light.png").readUInt32BE(i));
  const { drawn, svg, warnings } = render(`image a src="${png}"`);
  assert.ok(svg.includes("<image") && !warnings.length);
  assert.ok(Math.abs(drawn[0].box[2] / drawn[0].box[3] - width / height) < 0.02);
  for (const src of ["data:text/html,<b>", "data:image/png;base64,AAAA", "https://example.com/a.png", "a.png"]) {
    const bad = render(`image a src="${src}"`);
    assert.ok(!bad.svg.includes("<image") && bad.warnings.length === 1, src);
  }
}
// A mind map's marks are read, not shown.
{
  const { svg, drawn } = render('mindmap m "- **Trip** ^t\\n  - [x] `pack` \\*\\n    - ~~fly~~"');
  assert.equal(drawn[0].parts.length, 3);
  assert.doesNotMatch(svg, /\*\*|~~|\[x\]|\^t|`/);
}

// Check that bad reports actually fail, including when other boards pass.
export function corruptReports(folder) {
  const path = (id) => join(folder, id + ".drawn.json");
  const change = (id, fn) => {
    const report = JSON.parse(readFileSync(path(id)));
    fn(report.drawn);
    writeFileSync(path(id), JSON.stringify(report));
  };
  change("kinds", (items) => (items[0].shape = "ellipse"));
  change("dashes", (items) => (items[1].dash = "solid"));
  change("names", (items) => items.pop());
  change("order", (items) => items.reverse());
  change("placed", (items) => (items[0].box[0] += 50));
  change(
    "routes",
    (items) =>
      (items[3].points = [
        [0, 0],
        [777, 777],
      ]),
  );
  change("labels", (items) => (items.find((i) => i.label).label = "wrong"));
  change("heads", (items) => (items[0].end = "none"));
  unlinkSync(path("cells"));
  writeFileSync(path("cycles"), "{");
  const run = spawnSync(
    process.execPath,
    ["tests/render/check.mjs", folder],
    { encoding: "utf8" },
  );
  assert.equal(run.status, 1);
  assert.match(run.stdout, /12 passed, 10 failed/);
  console.log("Rejected all 10 damaged or missing render reports");
}
