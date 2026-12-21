// What the playground is made of, besides its page: the reasons it gives for a
// line that can't be read, its links, and its prompt.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { read } from "../src/read.mjs";
import { problems } from "../src/problems.mjs";
import { pack, unpack, fence, unfence } from "../playground/link.mjs";
import { words, prompt, correction } from "../playground/words.mjs";

// Every line that is wrong is given a reason, in both languages, and no other
// line is.
const boards = readdirSync("tests/read")
  .filter((f) => f.endsWith(".board"))
  .map((f) => readFileSync("tests/read/" + f, "utf8"));
for (const source of boards) {
  const lines = (list) => [...new Set(list.map((i) => i.line))];
  const wrong = lines(read(source).items.filter((i) => i.error || i.ignored));
  for (const language of ["en", "zh"]) {
    const found = problems(source, language);
    assert.deepEqual(lines(found), wrong);
    for (const p of found) assert.doesNotMatch(p.message, /undefined/);
  }
}
for (const [line, code] of [
  ['rect a "open', "quote"],
  ["A[Start here]", "mermaid"],
  ["graph LR", "mermaid"],
  ["end", "frame"],
  ["layout sideways", "layout"],
  ["rect", "noname"],
  ['rect a.b "x"', "name"],
  ["row r a b", "colon"],
  ["grid g: a b", "columns"],
  ["a -> ", "end"],
  ["rect a big", "size"],
  ["recct a", "kind"],
  ["rect a fill=blu-soft", "color"],
  ['rect a "x" glow', "option"],
  ["image a", "src"],
])
  assert.deepEqual(problems(line).map((p) => p.code), [code], line);
assert.match(problems("rect a\nrect a")[0].message, /line 1/);
// What is said to write instead of Mermaid can be read.
for (const line of ["A[Start here]", "B{Ok?}", "C(Round)", "D((Dot))", "graph TD", "flowchart LR"]) {
  const instead = problems(line)[0].message.split("it is: ")[1];
  assert.deepEqual(problems(instead), [], instead);
}

for (const source of [...boards, "", "文字 👩‍👩‍👧"]) assert.equal(await unpack(await pack(source)), source);
assert.equal(await pack("x".repeat(200_001)), null);
for (const bad of ["", "zzzz", "%%%"]) assert.equal(await unpack(bad), null);
const bomb = new Blob([new Uint8Array(5e6)]).stream().pipeThrough(new CompressionStream("deflate-raw"));
assert.equal(await unpack(Buffer.from(await new Response(bomb).arrayBuffer()).toString("base64url")), null);

for (const source of ["rect a\n", 'text a "```"\n', "```\nrect a\n", ""]) assert.equal(unfence(fence(source)).trim(), source.trim());
assert.equal(unfence("Here:\n\n```board\nrect a\n```\nDone"), "rect a\n");
assert.equal(unfence("rect a"), "rect a");

const example = unfence(prompt.slice(prompt.indexOf("An example:")));
assert.ok(read(example).items.length > 6);
assert.deepEqual(problems(example), []);
for (const line of ["row wall: todo done", "column todo: a b", "grid table 3: a b c d e f"]) {
  assert.ok(prompt.includes(line));
  assert.deepEqual(problems(line), []);
}
assert.ok(correction(problems("rect"), fence("rect")).includes("line 1"));
assert.deepEqual(Object.keys(words.zh), Object.keys(words.en));
console.log("Playground: reasons, links and prompt checked");
