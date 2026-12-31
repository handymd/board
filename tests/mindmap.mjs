// A mind map's items: a title, and under it the lines of its description.
import assert from "node:assert/strict";
import { layoutMap, middleOfLine } from "../src/mindmap.mjs";
import { render } from "../src/render.mjs";
import { useMeasure } from "../src/text.mjs";

const TITLE = 14.5 * 1.4, // from line to line in a branch of the root
  SMALL = 12 * 1.4; // and in a description
const near = (a, b, what) => assert.ok(Math.abs(a - b) < 0.01, `${what}: ${a}, not ${b}`);
const said = (line) => line.runs.map((r) => r.text).join("");
const draw = (list, options) => render("mindmap m 0,0 " + JSON.stringify(list), options).svg;
// The texts an SVG draws, each with its place and how it is set.
const texts = (svg) =>
  [...svg.matchAll(/<text ([^>]*)>(.*?)<\/text>/g)].map(([, attrs, inner]) => ({
    ...Object.fromEntries([...attrs.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, k, v]) => [k, v])),
    text: inner.replace(/<[^>]*>/g, ""),
  }));
// ink checks a color against handy.md's own, which may round another way.
const ink = (text, native) => {
  const [a, b] = [text.fill, native].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  assert.ok(a.every((v, i) => Math.abs(v - b[i]) <= 1), `${text.text} is ${text.fill}, not ${native}`);
};
useMeasure();

// A title with a description, beside a title alone.
{
  const list = "- Trip\n  - Tickets\n    Book them by the first of March\n    or by April\n  - Tickets";
  const [, node, plain] = layoutMap(list).items;
  assert.deepEqual(node.lines.map(said), ["Tickets", "Book them by the first of March", "or by April"]);
  assert.equal(node.title, 1);
  assert.deepEqual(node.lines.map((l) => [l.size, l.weight]), [[14.5, 600], [12, 400], [12, 400]]);
  near(node.h, plain.h + 2 * SMALL, "height");
  near(node.w, Math.ceil(node.lines[1].w) + 24, "width");
  near(middleOfLine(node, 0) - node.y, plain.h / 2, "the title's middle");
  near(middleOfLine(plain, 0) - plain.y, plain.h / 2, "the middle of a title alone");
  near(middleOfLine(node, 1) - middleOfLine(node, 0), (TITLE + SMALL) / 2, "from the title to the description");
  near(middleOfLine(node, 2) - middleOfLine(node, 1), SMALL, "from line to line");

  const [, title, first, second, alone] = texts(draw(list));
  assert.deepEqual([title, first, second].map((t) => t["font-size"]), ["14.5", "12", "12"]);
  assert.deepEqual([title, first, second].map((t) => t["font-weight"]), ["600", undefined, undefined]);
  assert.deepEqual([first.x, second.x], [title.x, title.x], "all start at the left");
  assert.ok([title, first, second].every((t) => !t["text-anchor"]));
  assert.equal(alone["text-anchor"], "middle");
  ink(title, "#1c1917");
  ink(first, "#6e6c69");
  ink(second, "#6e6c69");
  const dark = texts(draw(list, { dark: true }));
  ink(dark[1], "#efebe3");
  ink(dark[2], "#a39f99");
}

// A check box stands before the title, and the description under the title.
{
  const list = "- Trip\n  - [x] Tickets\n    Book by March";
  const node = layoutMap(list).items[1];
  assert.equal(node.left, 12 + 22);
  const svg = draw(list),
    [, title, desc] = texts(svg);
  assert.equal(title.x, desc.x);
  const [, y] = svg.match(/<circle [^>]*cy="([^"]+)"/);
  near(+y, +title.y - 14.5 * 0.37, "the box's middle");
}

// A title that wraps is all title, and a description wraps for itself.
{
  const title = "长".repeat(50),
    desc = "说".repeat(80);
  const node = layoutMap(`- 根\n  - 甲\n    - ${title}\n      **${desc}**`).items[2];
  assert.equal(node.title, 3);
  assert.equal(node.lines.slice(0, 3).map(said).join(""), title);
  assert.equal(node.lines.slice(3).map(said).join(""), desc);
  assert.ok(node.lines.length > 4);
  for (const [i, line] of node.lines.entries()) {
    assert.ok(line.w <= 260);
    assert.equal(line.size, i < 3 ? 14 : 12);
    assert.ok(line.runs.every((r) => r.weight === (i < 3 ? 400 : 700)));
  }
  near(node.h, 30 + 2 * 14 * 1.4 + (node.lines.length - 3) * SMALL, "height");
}

// The root keeps its lines in its middle, fainter on its own fill.
{
  const list = "- Trip\n  Five days in spring\n  - Tickets";
  const [root] = layoutMap(list).items;
  assert.equal(root.left, undefined);
  near(root.h, 36 + SMALL, "height");
  const [title, desc] = texts(draw(list));
  assert.deepEqual([title.x, title["text-anchor"], desc["text-anchor"]], [desc.x, "middle", "middle"]);
  assert.deepEqual([title["font-size"], desc["font-size"]], ["16", "12"]);
  ink(title, "#1c1917");
  ink(desc, "#493b1f");
  const blue = texts(render("mindmap m 0,0 " + JSON.stringify(list) + " fill=blue").svg);
  ink(blue[0], "#ffffff");
  ink(blue[1], "#d5e2f9");
  // A text that is no list is a root alone, its later lines a description too.
  assert.equal(layoutMap("Trip\nFive days in spring").items[0].title, 1);
}

// The title is the first line that says something.
{
  const [, late, empty] = layoutMap("- R\n  - \n    Late\n    and more\n  - ").items;
  assert.deepEqual([late.title, late.lines.length], [2, 3]);
  assert.deepEqual([empty.title, empty.lines.length, empty.w], [1, 1, 28 + 24]);
}

// No line begins with a mark that closes nor ends with one that opens, also
// where the mark is set in another style than the letter beside it.
for (const phrase of ["一句话，又一句。（括号里的）“引号里的”——还有……再来：完了！", "**粗体**。又`代码`，（*斜体*）《**书名**》、~~划掉~~！"])
  for (let n = 0; n < 60; n++) {
    const text = "字".repeat(n) + phrase.repeat(6);
    const { lines, title } = layoutMap(`- 根\n  - ${text}\n    ${text}`).items[1];
    const all = lines.map(said);
    assert.equal(all.join(""), ("字".repeat(n) + phrase.repeat(6).replace(/[*`~]/g, "")).repeat(2));
    assert.ok(title > 1 && lines.length > title + 1);
    for (const [i, line] of all.entries()) {
      assert.doesNotMatch(line, /^[，。）”…：！》、]|[（“《]$/u, `line ${i} of ${JSON.stringify(all)}`);
      assert.ok(lines[i].w <= 260);
    }
  }
// A run of them that fills lines breaks as it must.
assert.ok(layoutMap("- 根\n  - " + "。".repeat(300)).items[1].lines.length > 3);
// Words break at their spaces, and not where their style changes.
{
  const node = layoutMap("- R\n  - " + "one two**three** ".repeat(12)).items[1];
  for (const line of node.lines) assert.match(said(line), /^(one|twothree)( (one|twothree))*$/);
}
console.log("Mind maps: titles, descriptions and where their lines break checked");
