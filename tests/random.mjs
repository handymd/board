import assert from "node:assert/strict";
import { vectors, boundary, common, generated, mutations, seed } from "./corpus.mjs";
import { read } from "../src/read.mjs";
import { render } from "../src/render.mjs";

function check(source, group) {
  const { write, ...report } = read(source);
  assert.equal(write(), source);
  const { write: again, ...second } = read(write());
  assert.deepEqual(report, second);
  assert.equal(again(), source);
  assert.deepEqual(JSON.parse(JSON.stringify(report)), report);
  const lines = source.split("\n");
  let last = 0;
  for (const item of report.items) {
    assert.ok(item.line >= last && item.line <= lines.length);
    last = item.line;
    if (item.error) {
      assert.deepEqual(Object.keys(item).sort(), ["error", "line"]);
      continue;
    }
    assert.ok(item.written && !/[\r\n]/.test(item.written), item.written);
    if (group === "shared" || group === "generated") {
      const canonical = read(item.written).items;
      assert.equal(canonical.length, 1);
      assert.equal(canonical[0].written, item.written);
    }
  }
  if (group === "shared") {
    assert.equal(report.items.length, 3);
    assert.ok(report.items[0].node && report.items[1].node && report.items[2].edge);
    assert.ok(!report.implied);
  }
  const { svg, drawn } = render(source);
  assert.ok(svg.startsWith("<svg ") && svg.endsWith("</svg>"));
  assert.doesNotMatch(svg, /<script\b|<foreignObject\b|\bonload="/i);
  for (const d of drawn) {
    if (d.node) {
      assert.ok(d.box.every(Number.isFinite) && d.box[2] > 0 && d.box[3] > 0);
    } else {
      assert.ok(d.points.length >= 2 && d.points.every((p) => p.length === 2 && p.every(Number.isFinite)));
    }
  }
}

for (const { source, expected, board } of vectors) {
  const { write, ...result } = read(source);
  assert.deepEqual(result, board ?? expected, JSON.stringify(source));
}
const one = (s) => read(s).items[0];
assert.equal(read('rect a "open\nrect a "ok"').items[1].node.text, "ok");
assert.deepEqual(read("rect bad typo\nbad -> good").implied, ["good"]);
assert.deepEqual(read("row a: b\ncolumn b: |").implied, ["b"]);
assert.equal(one("rect a 1e2,-.25 3x4").written, "rect a 100,-0.25 3x4");
assert.equal(one('rect a 0,0 ""').written, "rect a 0,0");
assert.equal(one('rect a ""').written, 'rect a ""');
assert.equal(one('a -> b ""').written, "a -> b");
assert.equal(one("rect a color=teal color=teal").ignored, 1);
assert.equal(one('image a src=""').ignored, 1);
assert.equal(one('mindmap m 0,0 40x50 "- R"').written, 'mindmap m 0,0 "- R"');
assert.deepEqual(one('mindmap m "- A ^a\\n- B ^b"').node.items, { a: 1, b: 2 });
assert.equal(one('a -->|"x|y"| b').edge.label, "x|y");
assert.equal(one('rect a "text" extra="tw\\ o"').node.extra, 'extra="tw\\ o"');
assert.equal(one("a.top@0.0001 -> b.bottom@0.9999").written, "a.top@0.001 -> b.bottom@0.999");
assert.equal(one("rect a width=0.004 opacity=0.001").written, 'rect a "a" opacity=0.01 width=0.01');
for (const s of ["rect a width=0.004", "a.top@0.0001 -> b.bottom@0.9999", "rect a 0.001x0.004"]) {
  const written = one(s).written;
  assert.equal(one(written).written, written);
  assert.ok(!one(written).ignored);
}
let total = 0;
for (const [group, stream] of Object.entries({
  boundary,
  shared: common(),
  generated: generated(),
  mutations: mutations(),
})) {
  let index = 0;
  for (const source of stream) {
    try {
      check(source, group);
    } catch (error) {
      console.error("BOARD_SEED=" + seed, group + "/" + index, JSON.stringify(source));
      throw error;
    }
    index++;
    total++;
  }
}
console.log("Seed", seed, total, "boundary and randomized boards passed");
