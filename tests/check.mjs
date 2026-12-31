import { readFileSync, readdirSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { read, kindOf } from "../src/read.mjs";
import { render } from "../src/render.mjs";
import { readPicture } from "../src/pictures.mjs";
import { corruptReports } from "./regressions.mjs";
import { families } from "../examples/catalog.mjs";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("../", import.meta.url)));
const get = (file) => readFileSync(file, "utf8");
const cover = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
const run = (...args) => execFileSync(process.execPath, args, { stdio: "inherit" });
run("tests/vocabulary.mjs", "--check");
run("tests/around.mjs");
function boards(dir) {
  const files = readdirSync(dir);
  const names = (ext) =>
    files
      .filter((f) => f.endsWith(ext))
      .map((f) => f.slice(0, -ext.length))
      .sort();
  const list = names(".board");
  assert.deepEqual(list, names(".json"), dir + " needs matching boards and answers");
  assert.ok(list.length);
  return list;
}
const input = process.argv[2];
let failures = 0;
const cases = boards("tests/read");
for (const name of cases) {
  try {
    const root = "tests/read/" + name;
    const source = get(root + ".board");
    const parsed = input ? JSON.parse(get(join(input, name + ".read.json"))) : read(source);
    const { write, source: copy, ...report } = parsed;
    if (input) {
      assert.equal(typeof copy, "string");
      const normalize = (s) => s.replace(/\r\n/g, "\n").replace(/\n$/, "");
      assert.equal(normalize(copy), normalize(source), name + " round trip");
    } else assert.equal(write(), source, name + " round trip");
    const expected = JSON.parse(get(root + ".json"));
    for (const result of [report, expected])
      for (const item of result.items) {
        if (item.node && item.written)
          item.written = item.written.replace(/^\S+/, (k) => (k === "circle" ? k : kindOf(k)));
      }
    assert.deepEqual(report, expected);
    if (!input)
      for (const i of parsed.items) if (i.written) assert.equal(read(i.written).items[0].written, i.written);
  } catch (error) {
    console.error(name, error.message);
    failures++;
  }
}
console.log("Reader:", cases.length - failures, "passed,", failures, "failed");
if (failures) process.exitCode = 1;
if (!input) {
  run("tests/random.mjs");
  run("tests/playground.mjs");
  run("tests/mindmap.mjs");
  const examples = families.flatMap((f) => f[4].map((s) => s[2]));
  assert.deepEqual(
    [...examples].sort(),
    readdirSync("examples")
      .filter((f) => f.endsWith(".board"))
      .map((f) => f.slice(0, -6))
      .sort(),
  );
  for (const name of [
    ...examples,
    ...readdirSync("examples/saturday")
      .filter((f) => f.endsWith(".board"))
      .map((f) => "saturday/" + f.slice(0, -6)),
  ]) {
    const source = get("examples/" + name + ".board");
    const result = read(source);
    assert.equal(result.write(), source);
    const folder = "examples/" + (name.includes("/") ? "saturday/" : "");
    const { svg, drawn, warnings } = render(source, { picture: (src) => readPicture(readFileSync(folder + src)) });
    assert.deepEqual(warnings, [], name);
    // No label lies on a node its line doesn't end on.
    for (const e of drawn.filter((d) => d.label && !d.own))
      for (const n of drawn.filter((d) => d.node && d.text && ![e.from, e.to].some((x) => x.split(/[./]/)[0] === d.node)))
        assert.ok(!cover(e.labelBox, n.textBox ?? n.box), name + ": the label " + e.label + " is on " + n.node);
    assert.match(svg, /^<svg .*<\/svg>$/s);
    assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
    assert.ok(result.items.length);
    for (const i of result.items) assert.ok(!i.error && !i.ignored, name + " line " + i.line);
    for (const theme of ["light", "dark"])
      assert.equal(readFileSync("examples/" + name + "-" + theme + ".png").subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  }
  console.log(examples.length, "gallery entries plus Saturday walkthrough checked");
  const folder = mkdtempSync(join(tmpdir(), "board-"));
  try {
    for (const name of boards("tests/render")) {
      const source = get("tests/render/" + name + ".board");
      const { svg, ...report } = render(source);
      assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
      const answer = JSON.parse(get("tests/render/" + name + ".json"));
      assert.deepEqual(
        report.drawn.filter((d) => !d.own).map((d) => d.node ?? [d.from, d.to]),
        answer.draws.map((d) => d.node ?? [d.from, d.to]),
        name + " item order",
      );
      assert.ok(!report.warnings.length || name === "not-drawn", name);
      writeFileSync(join(folder, name + ".drawn.json"), JSON.stringify(report));
    }
    run("tests/render/check.mjs", folder);
    corruptReports(folder);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}
