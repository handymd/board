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
  'stroke-width="3"',
  'opacity="0.4"',
  'stroke-dasharray="8 5"',
])
  assert.ok(svg.includes(token), token);
assert.ok(!render("image photo src=https://example.com/test.png").svg.includes("https://"));
assert.equal(render('rect a\nrect a "duplicate"\na -> b').drawn.length, 3);
assert.equal(render("row a: b\nrow b: a").drawn.length, 0);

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
    ["tests/render/check.mjs", folder, "--without=sequence,mindmap,ink"],
    { encoding: "utf8" },
  );
  assert.equal(run.status, 1);
  assert.match(run.stdout, /8 passed, 10 failed, 4 left out/);
  console.log("Rejected all 10 damaged or missing render reports");
}
