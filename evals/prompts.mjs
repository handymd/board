// What a model is told. board gets the playground's prompt as it stands.
// Mermaid is tried with no instructions, as people use it, and with some of
// the same length. Excalidraw gets the sheet its own MCP server hands out,
// which is fetched and not kept here.
import fs from "node:fs";
import { prompt as playground } from "../playground/words.mjs";

const rule = "Use the texts in quotes exactly as they are, and add nothing that isn't asked for.";
const [boardHelp] = playground.split("\n\nWrite the texts in the language");

export const mermaidHelp = `Draw a diagram in Mermaid. Answer with one code block that starts with \`\`\`mermaid and nothing else.

The first line says which kind it is:
- flowchart TD (or LR): steps, decisions, architecture.
- sequenceDiagram: messages in order.
- erDiagram: tables. classDiagram: classes.
- mindmap: a tree, by indentation. kanban: columns with cards.

Flowcharts:
- A node: name["text"]. The name is one word of letters and digits, and not "end". Put every text in double quotes, so that brackets and colons in it are safe.
- Shapes: a["step"], a(["start or end"]), a{"decision"}, a[("database")], a(("circle")).
- Arrows: a --> b, or a -->|"label"| b. A line with no arrowhead: a --- b.
- A frame: subgraph f["Title"], then its nodes, then end.
- A color: style a fill:#ffd8a8.

Sequences: participant a as Name, then a->>b: text, and a-->>b: text for an answer. loop text, or alt text with else text, go round messages and close with end.
Tables: a["Name"] { string field } and a ||--o{ b : "label".
Classes: class a["Name"] { field }, then parent <|-- child, and a -- b : label.
Mind maps: root(("text")) and under it, two spaces further in, b["text"].
Kanban: a column c1["Title"], and under it, further in, its cards k1["text"].

An example:
\`\`\`mermaid
flowchart TD
  start(["Feedback arrives"]) --> ok{"Can we reproduce it?"}
  ok -->|"yes"| fix["Fix it"]
  ok -->|"no"| ask["Ask for details"]
  ask --> ok
  style fix fill:#fff3bf
\`\`\``;

// sheet is Excalidraw's own text without what only makes sense with its tools.
function sheet() {
  const file = process.env.EXCALIDRAW_SERVER;
  const s = /const RECALL_CHEAT_SHEET = `([\s\S]*?)\n`;/.exec(fs.readFileSync(file, "utf8"))[1].replace(/\\`/g, "`").replace(/\\\$/g, "$");
  return s.split("\n").filter((l) => !/read_me/.test(l)).join("\n").replace(/## (Checkpoints|Deleting)[\s\S]*?(?=\n## )/g, "") +
    "\n\nDraw a diagram as an Excalidraw array of elements. Answer with one code block that starts with ```json and holds the whole array, and nothing else.";
}

// OLD_WORDS is an earlier playground/words.mjs, to see what a change did.
const old = process.env.OLD_WORDS && (await import(process.env.OLD_WORDS)).prompt.split("\n\nWrite the texts in the language")[0];
const help = {
  board: () => boardHelp,
  mermaid: () => mermaidHelp,
  "mermaid-bare": () => "Draw a diagram in Mermaid. Answer with one code block that starts with ```mermaid and nothing else.",
  excalidraw: sheet,
  ...(old && { "board-old": () => old }),
};
export const arms = Object.keys(help);
export const formatOf = (arm) => arm.replace(/-(bare|old)$/, "");
const fence = { board: "board", mermaid: "mermaid", excalidraw: "json" };

export const drawPrompt = (arm, ask) => `${help[arm]()}\n\n${rule}\n\nWhat to draw: ${ask}`;
export const editPrompt = (arm, ask, source) => `${help[arm]()}\n\nThis diagram is already there:\n\n\`\`\`${fence[formatOf(arm)]}\n${source}\n\`\`\`\n\nMake this one change and leave everything else exactly as it is. Answer with the whole diagram.\n\n${ask}`;
export const fixPrompt = (first, answer, errors) => `${first}\n\nYour answer was:\n\n${answer}\n\nIt can't be read:\n${errors.map((e) => "- " + e).join("\n")}\n\nPut that right, change nothing else, and answer with the whole diagram again.`;
