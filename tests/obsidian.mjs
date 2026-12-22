// Builds the Obsidian plugin and checks that the bundle loads and draws what ../src draws.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { render } from "../src/render.mjs";
await import("../obsidian/build.mjs");
const get = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const manifest = JSON.parse(get("manifest.json"));
assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
assert.match(manifest.id, /^[a-z-]+$/);
const blocks = {};
class Plugin {
  registerMarkdownCodeBlockProcessor(language, show) {
    blocks[language] = show;
  }
}
const module = {};
const bundled = new Function("module", "require", get("obsidian/dist/board-blocks/main.js") + "\nreturn $render.render;")(
  module,
  (name) => {
    assert.equal(name, "obsidian");
    return { Plugin, MarkdownRenderChild: class {} };
  },
);
new module.exports.default().onload();
assert.equal(typeof blocks.board, "function");
const boards = readdirSync(new URL("../examples/", import.meta.url)).filter((f) => f.endsWith(".board"));
for (const file of boards)
  for (const dark of [false, true]) {
    const source = get("examples/" + file);
    assert.deepEqual(bundled(source, { dark }), render(source, { dark }), file);
  }
console.log(`Obsidian plugin: the bundle draws ${boards.length} boards like src`);
