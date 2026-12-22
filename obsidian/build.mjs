// Puts the plugin and ../src into the one CommonJS file that Obsidian loads.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
const here = (path) => new URL(path, import.meta.url);
const done = new Map(),
  open = new Set();
function bundle(url) {
  if (done.has(url.href)) {
    if (open.has(url.href)) throw Error("Modules import each other: " + url.pathname);
    return "";
  }
  open.add(url.href);
  const id = "$" + basename(url.pathname, ".mjs");
  done.set(url.href, id);
  let before = "";
  const exported = [];
  const body = readFileSync(url, "utf8")
    .replace(/^import (\{[^}]*\}) from "([^"]+)";$/gm, (_, names, from) => {
      const what = names.replace(/ as /g, ": ");
      if (!from.startsWith(".")) return `const ${what} = require("${from}");`;
      const file = new URL(from, url);
      before += bundle(file);
      return `const ${what} = ${done.get(file.href)};`;
    })
    .replace(/^export (default )?(function|const|class) (\w+)/gm, (_, isDefault, kind, name) => {
      exported.push(isDefault ? "default: " + name : name);
      return kind + " " + name;
    });
  if (/^(import|export)\b/m.test(body)) throw Error("Unsupported import or export in " + url.pathname);
  open.delete(url.href);
  return `${before}const ${id} = (() => {\n${body}return { ${exported.join(", ")} };\n})();\n`;
}
const code = bundle(here("plugin.mjs"));
const out = here("dist/board-blocks/");
mkdirSync(out, { recursive: true });
writeFileSync(new URL("main.js", out), `"use strict";\n${code}module.exports = $plugin;\n`);
copyFileSync(here("../manifest.json"), new URL("manifest.json", out));
copyFileSync(here("styles.css"), new URL("styles.css", out));
