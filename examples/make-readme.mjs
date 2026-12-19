// Writes the pages of this folder from the .board files, and the list of
// scenes in the two READMEs at the top of the repository (between the lines
// <!-- scenes --> and <!-- /scenes -->). Run it after changing an example:
//
//   node examples/make-readme.mjs
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// A family of scenes: its page, its name in English and Chinese, the files
// whose pictures stand for it in the README, and its scenes: title, title in
// Chinese, file, the picture's width, what it shows, and its description for
// those who can't see it.
import {families} from './catalog.mjs';

// Each kind of diagram in Mermaid 13's documentation, what a board does for
// it, and what is left out. "no" says that a board doesn't draw it.
const mermaid = [
  ["Flowchart", "feedback", "Subgraphs have no frame unless you place a rectangle behind them"],
  ["Swimlanes", "swimlane", "Lanes have no frames"],
  ["Sequence diagram", "sign-in", "No loops, alternatives or activation bars. Notes stand under the diagram, not beside a message"],
  ["ZenUML", "sign-in", "As a sequence diagram"],
  ["Class diagram", "tracks", ""],
  ["State diagram", "sourdough", "No states inside states"],
  ["Entity relationship diagram", "loans", "Labels such as `1 : N` in place of crow's feet"],
  ["Use case diagram", "library", "The system's frame needs a place"],
  ["Requirement diagram", "speed", ""],
  ["Architecture", "shop", "Shapes in place of icons"],
  ["C4", "containers", "Frames need places"],
  ["Block diagram", "parts", ""],
  ["Agentflow", "agent", "No containers"],
  ["Event modeling", "booking", "One chain, without lanes"],
  ["Git graph", "branches", "Each commit needs a place"],
  ["Packet", "udp", "You work out the widths"],
  ["Railroad diagram", "number", ""],
  ["Mindmap", "meeting", ""],
  ["TreeView", "folder", "As a mind map"],
  ["JSON and YAML", "folder", "Only as a mind map you write: a board doesn't read data"],
  ["Ishikawa (fishbone)", "late", "Everything needs a place"],
  ["Kanban", "kanban", ""],
  ["Timeline", "company", ""],
  ["User journey", "journey", "A color in place of a score"],
  ["Gantt", "plan", "Bars need places, and nothing knows about dates"],
  ["Quadrant chart", "effort", "Items need places"],
  ["Cynefin", "kinds-of-problem", "Everything needs a place"],
  ["Wardley map", "tea", "Everything needs a place"],
  ["Venn diagram", "talents", "Circles need places"],
  ["Treemap", "disk", "You work out the areas"],
  ["XY chart", "reading", "Bars only, with heights you work out. No line graphs"],
  ["Pie chart", "day", "no: one bar in parts says the same"],
  ["Radar chart", "", "no"],
  ["Sankey diagram", "", "no"],
];

const FOLD = 20; // a text of more lines than this is folded
const NOTE = "<!-- Written by make-readme.mjs from the .board files. Change those, and run it again. -->";

const source = (name) => readFileSync(join(here, `${name}.board`), "utf8").trimEnd();
const anchor = (title) => title.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-");
const picture = (name, width, alt, dir = "") =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="${dir}${name}-dark.png"><img src="${dir}${name}-light.png" width="${width}" alt="${alt}"></picture>`;

// How a board is written: with a position for its nodes, with rows, columns
// or grids, or with neither. A mind map alone is none of these.
function way(name) {
  const lines = source(name).split("\n");
  if (lines.every((l) => /^mindmap /.test(l))) return "list";
  if (lines.some((l) => /^ink /.test(l))) return "pen";
  if (lines.some((l) => !/^(mindmap|ink|#)/.test(l) && /^[\w-]+ [\p{L}\p{N}_-]+ -?[\d.]+,-?[\d.]+/u.test(l))) return "places";
  if (lines.some((l) => /^(row|column|grid) /.test(l))) return "rows";
  return "lines";
}
const ways = { lines: "Lines", rows: "Rows and columns", places: "Places", list: "A list", pen: "A pen" };

const all = new Map();
for (const [page, , , , scenes] of families) for (const s of scenes) all.set(s[2], { page, title: s[0], alt: s[5] });
for (const f of readdirSync(here)) {
  const name = f.replace(/\.board$/, "");
  if (f.endsWith(".board") && name !== "saturday" && !all.has(name)) throw new Error(`${f} is in no family`);
}
for (const name of all.keys()) for (const t of ["light", "dark"]) if (!existsSync(join(here, `${name}-${t}.png`))) throw new Error(`${name} has no ${t} picture`);

const to = (name, dir = "") => `${dir}${all.get(name).page}.md#${anchor(all.get(name).title)}`;

for (const [page, heading, , , scenes] of families) {
  let out = `# ${heading}\n\n${NOTE}\n\n[All the families](README.md)\n`;
  for (const [title, , name, width, shows, alt] of scenes) {
    const text = source(name), lines = text.split("\n").length, code = "```\n" + text + "\n```\n";
    out += `\n## ${title}\n\n${shows}\n\n${picture(name, width, alt)}\n\n`;
    out += lines > FOLD ? `<details>\n<summary>The text of <code>${name}.board</code>, ${lines} lines</summary>\n\n${code}\n</details>\n` : `[\`${name}.board\`](${name}.board)\n\n${code}`;
  }
  writeFileSync(join(here, `${page}.md`), out);
}

let index = `# Examples

${NOTE}

${all.size} scenes, each a file of its own here, with its picture for a light and a dark page. handy.md drew the pictures. [One board in three steps](../README.md#one-board-in-three-steps) is in [\`saturday\`](saturday).

The last column says how a board is written:

- **Lines:** what there is and what joins what. The app finds the places.
- **Rows and columns:** \`row\`, \`column\` and \`grid\` set things out. The app finds the places.
- **A list:** a mind map. The app finds the places.
- **Places:** each thing says where it is, because that means something, or because no layout does it yet.
- **A pen:** strokes, which an editor writes.

If you know Mermaid, see [its kinds of diagram, one by one](mermaid.md).
`;
for (const [page, heading, , , scenes] of families) {
  index += `\n## [${heading}](${page}.md)\n\n| Scene | What to see in it | Written with |\n|---|---|---|\n`;
  for (const [title, , name, , shows] of scenes) index += `| [${title}](${to(name)}) | ${shows} | ${ways[way(name)]} |\n`;
}
writeFileSync(join(here, "README.md"), index);

const isNot = (m) => /^no(:|$)/.test(m[2]);
let table = `# Mermaid's diagrams as boards

${NOTE}

The ${mermaid.length} kinds of diagram in the documentation of Mermaid 13, and what a board does for each. A board doesn't have a syntax for each kind: the same few lines draw all of them, and you can move and change what they draw. Where the last column is empty, the plain form of the diagram is there. Mermaid has more options for most.

handy.md turns a flowchart, a sequence diagram, a state diagram and a mindmap written in Mermaid into a board. The others are written anew.

| Mermaid | As a board | Written with | What differs |
|---|---|---|---|
`;
for (const m of mermaid) {
  const no = isNot(m), rest = m[2].replace(/^no:? ?/, "");
  table += `| ${m[0]} | ${no ? (m[1] ? `no, but [${all.get(m[1]).title.toLowerCase()}](${to(m[1])})` : "no") : `[${all.get(m[1]).title}](${to(m[1])})`} | ${m[1] ? ways[way(m[1])] : ""} | ${no ? (rest ? rest[0].toUpperCase() + rest.slice(1) : "Use Mermaid") : m[2]} |\n`;
}
writeFileSync(join(here, "mermaid.md"), table);

// The READMEs: for each family three pictures and every scene by name.
for (const [file, zh] of [["README.md", false], ["README.zh-Hans.md", true]]) {
  let out = "";
  for (const [page, heading, headingZh, shown, scenes] of families) {
    out += `\n### ${zh ? headingZh : heading}\n\n<table><tr>\n`;
    for (const name of shown) {
      const s = scenes.find((x) => x[2] === name);
      out += `<td width="33%" valign="top"><b>${zh ? s[1] : s[0]}</b><br><br><a href="${to(name, "examples/")}">${picture(name, 250, s[5], "examples/")}</a></td>\n`;
    }
    out += "</tr></table>\n\n";
    const item = ([title, titleZh, name]) => {
      const l = `[${zh ? titleZh : title}](${to(name, "examples/")})`;
      return way(name) === "places" ? `${l}†` : l;
    };
    out += scenes.map(item).join(" · ") + "\n";
  }
  const path = join(here, "..", file), text = readFileSync(path, "utf8");
  const a = text.indexOf("<!-- scenes -->"), b = text.indexOf("<!-- /scenes -->");
  if (a < 0 || b < a) throw new Error(`${file} has no place for the scenes`);
  writeFileSync(path, text.slice(0, a) + "<!-- scenes -->\n" + out + "\n" + text.slice(b));
}
console.log(`${all.size} scenes, ${mermaid.length} kinds of Mermaid, ${mermaid.filter(isNot).length} not drawn`);
