import { readFileSync, writeFileSync } from "node:fs";
const spec = readFileSync(new URL("../SPEC.md", import.meta.url), "utf8");
function rows(start, end) {
  return spec
    .slice(spec.indexOf(start), end ? spec.indexOf(end) : undefined)
    .split("\n")
    .filter((line) => line.startsWith("| `"))
    .map((line) =>
      line
        .split("|")
        .slice(1)
        .map((cell) => Array.from(cell.matchAll(/`([^`]+)`/g), (m) => m[1])),
    );
}
const kinds = rows("### 7.1 Core", "### 7.3 Other").flatMap(([names]) => names);
const aliases = { picture: "image", img: "image" };
for (const [names, [kind]] of [
  ...rows("### 7.3 Other", "### 7.4 Kinds"),
  ...rows("### 7.5 Earlier", "## 8. Lines"),
])
  for (const name of names) aliases[name] = kind;
// Each color's values in the light and the dark appearance.
const colors = {}, notes = {};
for (const [[name], ...cells] of rows("## Appendix B.", "Sticky notes, whose"))
  colors[name] = Object.fromEntries(["fill", "ink", "outline", "line"].map((k, i) => [k, cells[i].length ? cells[i] : null]));
for (const [[name], light, dark] of rows("Sticky notes, whose")) notes[name] = [light[0], dark[0]];
if (kinds.length !== 61 || !aliases["flow-chart-cylinder"] || !colors.card || Object.keys(notes).length !== 9)
  throw Error("Check SPEC.md table format");
const output =
  "// Generated from SPEC.md by node tests/vocabulary.mjs\n" +
  Object.entries({ kinds, aliases, colors, notes })
    .map(([k, v]) => "export const " + k + " = " + JSON.stringify(v, null, 2) + ";\n")
    .join("");
const path = new URL("../src/vocabulary.mjs", import.meta.url);
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8") !== output) throw Error("Run node tests/vocabulary.mjs");
} else writeFileSync(path, output);
